// Cała komunikacja z Firebase (Firestore + logowanie)
import { firebaseConfig, adminEmail } from './config.js';
import * as F from './firebase.js';
import { rid, shuffle, timeline, drawnSet, boardSize, lines } from './game.js';

export const configured = !Object.values(firebaseConfig).some((v) => !v || String(v).includes('WKLEJ'));

let app, auth, db;
if (configured) {
  app = F.initializeApp(firebaseConfig);
  auth = F.getAuth(app);
  db = F.getFirestore(app);
}
const gameRef = () => F.doc(db, 'bingo', 'game');

export const DEFAULTS = {
  status: 'idle', order: [], intervalMs: 10000, startAt: 0, pausedAt: null, finalIndex: null,
  size: 5, maxPlayers: 400, requireName: false, pauseOnBingo: true, epoch: 1, winners: [], images: [], packVersion: 0,
};

// ---------- logowanie ----------
let firstAuth;
export function currentUser() {
  if (!firstAuth) firstAuth = new Promise((res) => { const off = F.onAuthStateChanged(auth, (u) => { off(); res(u); }); });
  return firstAuth.then(() => auth.currentUser);
}
// Gracze NIE logują się do Firebase (limit 100 nowych kont/h z jednego IP, a na imprezie wszyscy mają to samo Wi-Fi).
// Telefon trzyma losowy, tajny token (id dokumentu gracza) i osobny publiczny identyfikator (widoczny na liście zwycięzców).
function stored(key, len) {
  let v = null;
  try { v = localStorage.getItem(key); } catch (_) {}
  if (!v || v.length < len) { v = rid(len); try { localStorage.setItem(key, v); } catch (_) {} }
  return v;
}
let memToken = null, memPub = null;
export const playerToken = () => (memToken = memToken || stored('bingo_pid', 24));
export const playerPub = () => (memPub = memPub || stored('bingo_pub', 10));
export const isAdmin = (u) => !!(u && !u.isAnonymous && u.email && u.email.toLowerCase() === adminEmail.toLowerCase());
export async function adminLogin(email, pass) {
  const cred = await F.signInWithEmailAndPassword(auth, email.trim(), pass);
  if (!isAdmin(cred.user)) { await F.signOut(auth); throw new Error('This is not the organizer account (check adminEmail in js/config.js).'); }
  return cred.user;
}
export const logout = () => F.signOut(auth);

// ---------- zegar serwera ----------
let offset = 0;
export const now = () => Date.now() + offset;
export async function syncClock(uid) {
  const ref = F.doc(db, 'clocks', uid);
  const best = [];
  for (let i = 0; i < 2; i++) {
    const t0 = Date.now();
    await F.setDoc(ref, { t: F.serverTimestamp() });
    const t1 = Date.now();
    const s = await F.getDocFromServer(ref);
    const ts = s.data().t; const ms = ts && ts.toMillis ? ts.toMillis() : Date.now();
    best.push({ rtt: t1 - t0, off: ms - (t0 + t1) / 2 });
  }
  best.sort((a, b) => a.rtt - b.rtt);
  offset = best[0].off;
  return offset;
}

// ---------- gra ----------
export function watchGame(cb, onErr) {
  return F.onSnapshot(gameRef(), (s) => cb(s.exists() ? { ...DEFAULTS, ...s.data() } : null), onErr);
}
export async function initGameIfMissing() {
  const s = await F.getDoc(gameRef());
  if (!s.exists()) await F.setDoc(gameRef(), { ...DEFAULTS, gameId: rid(8) });
}
/** Zmiana dokumentu gry w transakcji. fn(g) zwraca obiekt ze zmianami albo null. */
export function mutateGame(fn) {
  return F.runTransaction(db, async (tx) => {
    const s = await tx.get(gameRef());
    const g = { ...DEFAULTS, ...s.data() };
    const patch = fn(g);
    if (patch) tx.update(gameRef(), patch);
    return patch;
  });
}

function needImages(g) {
  const s = boardSize(g), need = s * s;
  if (g.images.length < need) throw new Error(`At least ${need} pictures are needed for a ${s}×${s} card (you have ${g.images.length}).`);
}

function newGamePatch(g) {
  return { gameId: rid(8), status: 'idle', order: shuffle(g.images.map((i) => i.id)), startAt: 0, pausedAt: null, finalIndex: null, winners: [] };
}

export const commands = {
  newGame: () => mutateGame((g) => {
    needImages(g);
    return newGamePatch(g);
  }),
  start: () => mutateGame((g) => {
    needImages(g);
    let p = {};
    if (g.status === 'finished' || !g.order.length) p = newGamePatch(g);
    else if (g.status !== 'idle') throw new Error('The game is already running.');
    return { ...p, status: 'running', startAt: now(), pausedAt: null };
  }),
  pause: () => mutateGame((g) => {
    if (g.status !== 'running') throw new Error('The game is not running.');
    return { status: 'paused', pausedAt: now() };
  }),
  resume: () => mutateGame((g) => {
    if (g.status !== 'paused') throw new Error('The game is not paused.');
    return { status: 'running', startAt: g.startAt + (now() - g.pausedAt), pausedAt: null };
  }),
  skip: () => mutateGame((g) => {
    if (g.status !== 'running') throw new Error('The game is not running.');
    const tl = timeline(g, now());
    if (tl.over) return null;
    return { startAt: g.startAt - tl.remaining };
  }),
  end: () => mutateGame((g) => {
    if (g.status !== 'running' && g.status !== 'paused') throw new Error('The game is not running.');
    return { status: 'finished', finalIndex: timeline(g, now()).index };
  }),
  kickAll: () => mutateGame((g) => {
    if (g.status === 'running') throw new Error('Pause or end the game first.');
    return { epoch: (g.epoch || 1) + 1, winners: [] };
  }),
  settings: (s) => mutateGame((g) => {
    const p = { ...s };
    if (s.size != null && s.size !== boardSize(g)) {
      if (g.status === 'running' || g.status === 'paused') throw new Error('You can change the card size only before the game starts or after it ends.');
      Object.assign(p, newGamePatch(g)); // nowe plansze w nowym rozmiarze
    }
    if (s.intervalMs && s.intervalMs !== g.intervalMs && (g.status === 'running' || g.status === 'paused')) {
      // nowy czas obrazka w trakcie gry: zachowujemy bieżący obrazek
      const t = g.status === 'paused' ? g.pausedAt : now();
      const tl = timeline(g, t);
      const inSlot = Math.min(g.intervalMs - tl.remaining, s.intervalMs - 500);
      p.startAt = t - Math.max(0, tl.index) * s.intervalMs - inSlot;
    }
    return p;
  }),
};

/** Wywoływane przez TV/panel co chwilę: kończy grę, gdy wszystkie obrazki minęły */
export function autoFinish(g) {
  if (g.status !== 'running') return;
  const tl = timeline(g, now());
  if (!tl.over) return;
  return mutateGame((x) => (x.status === 'running' && timeline(x, now()).over ? { status: 'finished', finalIndex: x.order.length - 1 } : null)).catch(() => {});
}

// ---------- obrazki ----------
const PACK_LIMIT = 850000; // dokument Firestore może mieć max ~1 MB

export function watchPacks(cb) {
  return F.onSnapshot(F.collection(db, 'packs'), (qs) => {
    const packs = {}; qs.forEach((d) => (packs[d.id] = d.data().items || {}));
    cb(packs);
  });
}
export async function loadThumbs() {
  const qs = await F.getDocs(F.collection(db, 'packs'));
  const map = {}; qs.forEach((d) => Object.assign(map, d.data().items || {}));
  return map;
}
const bigCache = new Map();
export function getBig(id) {
  if (!bigCache.has(id)) bigCache.set(id, F.getDoc(F.doc(db, 'big', id)).then((s) => (s.exists() ? s.data().data : null)).catch(() => { bigCache.delete(id); return null; }));
  return bigCache.get(id);
}

/** packs: aktualny stan paczek (z watchPacks) */
export async function addImage(packs, thumb, big) {
  const id = rid(10);
  let packId = Object.keys(packs).find((p) => JSON.stringify(packs[p]).length + thumb.length + 40 < PACK_LIMIT);
  if (!packId) { let n = 0; while (packs['p' + n]) n++; packId = 'p' + n; packs[packId] = {}; }
  packs[packId][id] = thumb; // lokalnie od razu, żeby kolejny plik liczył dobrze
  await F.setDoc(F.doc(db, 'big', id), { data: big });
  await F.setDoc(F.doc(db, 'packs', packId), { items: { [id]: thumb } }, { merge: true });
  await mutateGame((g) => {
    const images = [...g.images, { id, name: '' }];
    const p = { images, packVersion: (g.packVersion || 0) + 1 };
    if (g.status === 'idle') Object.assign(p, newGamePatch({ ...g, images })); // przed startem: od razu nowe plansze z pełnej puli
    return p;
  });
  return id;
}

export async function deleteImage(packs, id) {
  await mutateGame((g) => {
    if (g.status === 'running' || g.status === 'paused') throw new Error('You cannot delete pictures during a game. End the game or click “New game”.');
    const images = g.images.filter((i) => i.id !== id);
    const p = { images, packVersion: (g.packVersion || 0) + 1 };
    if (g.status === 'idle') Object.assign(p, newGamePatch({ ...g, images }));
    return p;
  });
  const packId = Object.keys(packs).find((p) => packs[p][id]);
  if (packId) await F.updateDoc(F.doc(db, 'packs', packId), { ['items.' + id]: F.deleteField() });
  await F.deleteDoc(F.doc(db, 'big', id));
}

export const renameImage = (id, name) => mutateGame((g) => ({ images: g.images.map((i) => (i.id === id ? { ...i, name: String(name).slice(0, 60) } : i)) }));

// ---------- gracze ----------
export const countPlayers = async (epoch) =>
  (await F.getCountFromServer(F.query(F.collection(db, 'slots'), F.where('epoch', '==', epoch)))).data().count;

/** Zajmuje wolne miejsce (numer gracza). Zwraca numer albo null, gdy brak miejsc.
 *  Numery losowane, żeby setki osób wchodzących naraz nie walczyły o ten sam numer. */
export async function takeSlot(epoch, maxPlayers) {
  let count = 0;
  try { count = await countPlayers(epoch); } catch (_) {}
  if (count >= maxPlayers) return null;
  const tried = new Set();
  const attempt = async (n) => {
    tried.add(n);
    try { await F.setDoc(F.doc(db, 'slots', `${epoch}_${n}`), { epoch, n }); return true; }
    catch (e) { if (e.code !== 'permission-denied') throw e; return false; } // zajęte
  };
  for (let i = 0; i < 30; i++) {
    const lo = Math.min(count + 1, maxPlayers);
    const n = lo + Math.floor(Math.random() * (maxPlayers - lo + 1));
    if (!tried.has(n) && await attempt(n)) return n;
  }
  for (let n = 1; n <= maxPlayers; n++) if (!tried.has(n) && await attempt(n)) return n; // prawie komplet
  return null;
}
export const getPlayer = async (uid) => { const s = await F.getDoc(F.doc(db, 'players', uid)); return s.exists() ? s.data() : null; };
export const savePlayer = (uid, data) => F.setDoc(F.doc(db, 'players', uid), data, { merge: true });

// ---------- bingo ----------
export async function sendClaim(c) {
  try { await F.setDoc(F.doc(db, 'claims', `${c.gameId}_${c.token}`), { ...c, at: F.serverTimestamp() }); }
  catch (e) { if (e.code !== 'permission-denied') throw e; } // już zgłoszone
}
export function watchClaims(gameId, cb) {
  return F.onSnapshot(F.query(F.collection(db, 'claims'), F.where('gameId', '==', gameId)), (qs) => {
    const list = []; qs.forEach((d) => list.push(d.data())); cb(list);
  });
}
const handled = new Set();
let lastClaims = [], retryTimer = null;
/** TV/panel zatwierdza zgłoszenia: linia musi być na planszy gracza i wszystkie jej obrazki muszą już być wylosowane */
export async function processClaims(claims) {
  lastClaims = claims;
  for (const c of claims) {
    const key = c.gameId + c.token;
    if (handled.has(key)) continue;
    handled.add(key);
    try {
      const p = await getPlayer(c.token);
      await mutateGame((g) => {
        const size = boardSize(g);
        if (g.gameId !== c.gameId || g.winners.some((w) => w.pub === c.pub)) return null;
        if (!Array.isArray(c.line) || !Array.isArray(c.ids) || c.ids.length !== size) return null;
        if (!lines(size).some((l) => l.join() === c.line.join())) return null;
        if (!p || p.gameId !== c.gameId || !c.line.every((cell, i) => p.card[cell] === c.ids[i])) return null;
        const drawn = drawnSet(g, timeline(g, now() + 1500));
        if (!c.ids.every((id) => drawn.has(id))) return null;
        const patch = { winners: [...g.winners, { pub: c.pub, n: p.n, name: p.name || c.name || '', at: now() }] };
        if (g.pauseOnBingo && g.status === 'running') Object.assign(patch, { status: 'paused', pausedAt: now() });
        return patch;
      });
    } catch (e) {
      console.warn(e); handled.delete(key); // np. kilka zgłoszeń naraz albo chwilowy brak sieci: spróbuj ponownie
      clearTimeout(retryTimer); retryTimer = setTimeout(() => processClaims(lastClaims), 1500 + Math.random() * 2000);
    }
  }
}
