// Cała komunikacja z Firebase (Firestore + logowanie)
import { firebaseConfig, adminEmail } from './config.js';
import * as F from './firebase.js';
import { rid, shuffle, timeline, drawnSet, boardSize, lines, picAt, keyGame, keyFrom } from './game.js';

export const configured = !Object.values(firebaseConfig).some((v) => !v || String(v).includes('WKLEJ'));

let app, auth, db;
if (configured) {
  app = F.initializeApp(firebaseConfig);
  auth = F.getAuth(app);
  db = F.getFirestore(app);
}
const gameRef = () => F.doc(db, 'bingo', 'game');

export const DEFAULTS = {
  status: 'idle', order: [], intervalMs: 10000, startAt: 0, pausedAt: null, finalIndex: null, startedAt: 0, endedAt: 0,
  breakUntil: 0, autoStart: true, autoPlayers: 0, autoDelaySec: 30, autoFor: '', continuous: false, continuousGapSec: 10, autoEnded: false, stream: false, lastWinners: [], tutorialOnBreak: false, tutorialAt: 0, phoneTutorial: false, phoneTutorialAt: 0,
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
  return { gameId: rid(8), status: 'idle', order: shuffle(g.images.map((i) => i.id)), startAt: 0, pausedAt: null, finalIndex: null, startedAt: 0, endedAt: 0,
    winners: [], lastWinners: g.winners && g.winners.length ? g.winners : (g.lastWinners || []) };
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
    return { ...p, status: 'running', startAt: now(), startedAt: now(), pausedAt: null, breakUntil: 0 };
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
    return { status: 'finished', finalIndex: timeline(g, now()).index, endedAt: now(), autoEnded: false };
  }),
  kickAll: () => mutateGame((g) => {
    if (g.status === 'running') throw new Error('Pause or end the game first.');
    return { epoch: (g.epoch || 1) + 1, winners: [] };
  }),
  /** Przerwa między rundami: odliczanie na TV i telefonach; po zakończonej grze od razu nowe plansze */
  startBreak: (minutes, autoStart) => mutateGame((g) => {
    if (g.status === 'running' || g.status === 'paused') throw new Error('End the game first.');
    const p = { breakUntil: now() + Math.round(minutes * 60000), autoStart: !!autoStart };
    if (g.status === 'finished') { needImages(g); Object.assign(p, newGamePatch(g)); }
    return p;
  }),
  cancelBreak: () => mutateGame(() => ({ breakUntil: 0 })),
  /** Gra ciągła: runda skończyła się sama (wszystkie obrazki) → nowe plansze i minutnik do następnej rundy */
  continueNext: () => mutateGame((g) => {
    if (g.status !== 'finished' || !g.continuous || !g.autoEnded) return null;
    needImages(g);
    return { ...newGamePatch(g), breakUntil: now() + Math.max(3, g.continuousGapSec || 10) * 1000, autoStart: true, autoEnded: false };
  }),
  /** Start automatyczny po dołączeniu N graczy: raz na grę (autoFor = gameId), z minutnikiem albo od razu */
  autoPlayersStart: (count) => mutateGame((g) => {
    if (g.status !== 'idle' || !g.autoPlayers || count < g.autoPlayers || g.autoFor === g.gameId || (g.breakUntil && g.breakUntil > now())) return null;
    needImages(g);
    const d = Math.max(0, g.autoDelaySec || 0);
    if (!d) return { status: 'running', startAt: now(), startedAt: now(), pausedAt: null, breakUntil: 0, autoFor: g.gameId };
    return { breakUntil: now() + d * 1000, autoStart: true, autoFor: g.gameId };
  }),
  showTutorial: () => mutateGame((g) => {
    if (g.status === 'running') throw new Error('Pause or end the game first.');
    return { tutorialAt: now() };
  }),
  stopTutorial: () => mutateGame(() => ({ tutorialAt: 0 })),
  showPhoneTutorial: () => mutateGame(() => ({ phoneTutorialAt: now() })),
  settings: (s) => mutateGame((g) => {
    const p = { ...s };
    if (s.stream != null && !!s.stream !== !!g.stream) {
      if (g.status === 'running' || g.status === 'paused') throw new Error('You can switch non-stop play only before the game starts or after it ends.');
      Object.assign(p, newGamePatch({ ...g, ...s }));
    }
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
  return mutateGame((x) => (x.status === 'running' && timeline(x, now()).over ? { status: 'finished', finalIndex: x.order.length - 1, endedAt: now(), autoEnded: true } : null)).catch(() => {});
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
export async function addImage(packs, thumb, big, fileName) {
  const id = rid(10);
  let packId = Object.keys(packs).find((p) => JSON.stringify(packs[p]).length + thumb.length + 40 < PACK_LIMIT);
  if (!packId) { let n = 0; while (packs['p' + n]) n++; packId = 'p' + n; packs[packId] = {}; }
  packs[packId][id] = thumb; // lokalnie od razu, żeby kolejny plik liczył dobrze
  await F.setDoc(F.doc(db, 'big', id), { data: big });
  await F.setDoc(F.doc(db, 'packs', packId), { items: { [id]: thumb } }, { merge: true });
  await mutateGame((g) => {
    const images = [...g.images, { id, name: '', file: String(fileName || '').replace(/\.[^.]+$/, '').slice(0, 60) }];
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
const countOn = async (dbx, epoch) =>
  (await F.getCountFromServer(F.query(F.collection(dbx, 'slots'), F.where('epoch', '==', epoch)))).data().count;
export const countPlayers = (epoch) => countOn(db, epoch);

/** Zajmuje wolne miejsce (numer gracza). Zwraca numer albo null, gdy brak miejsc.
 *  Numery losowane, żeby setki osób wchodzących naraz nie walczyły o ten sam numer. */
async function takeSlotOn(dbx, epoch, maxPlayers) {
  let count = 0;
  try { count = await countOn(dbx, epoch); } catch (_) {}
  if (count >= maxPlayers) return null;
  const tried = new Set();
  const attempt = async (n) => {
    tried.add(n);
    try { await F.setDoc(F.doc(dbx, 'slots', `${epoch}_${n}`), { epoch, n }); return true; }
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
export const takeSlot = (epoch, maxPlayers) => takeSlotOn(db, epoch, maxPlayers);

async function sendClaimOn(dbx, c) {
  try { await F.setDoc(F.doc(dbx, 'claims', `${c.gameId}_${c.token}`), { ...c, game: keyGame(c.gameId), at: F.serverTimestamp() }); }
  catch (e) { if (e.code !== 'permission-denied') throw e; } // już zgłoszone
}

/** Osobne połączenie z Firebase, jak osobny telefon (do testu obciążenia) */
const vclients = [];
export function virtualClient(i) {
  if (!vclients[i]) {
    const app2 = F.initializeApp(firebaseConfig, 'virtual-' + i);
    const dbx = F.getFirestore(app2);
    vclients[i] = {
      takeSlot: (epoch, max) => takeSlotOn(dbx, epoch, max),
      savePlayer: (token, data) => F.setDoc(F.doc(dbx, 'players', token), data, { merge: true }),
      sendClaim: (c) => sendClaimOn(dbx, c),
    };
  }
  return vclients[i];
}
export const getPlayer = async (uid) => { const s = await F.getDoc(F.doc(db, 'players', uid)); return s.exists() ? s.data() : null; };
export const savePlayer = (uid, data) => F.setDoc(F.doc(db, 'players', uid), data, { merge: true });

// ---------- bingo ----------
export const sendClaim = (c) => sendClaimOn(db, c);
export function watchClaims(gameId, cb) {
  return F.onSnapshot(F.query(F.collection(db, 'claims'), F.where('game', '==', gameId)), (qs) => {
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
        if (g.gameId !== keyGame(c.gameId) || g.winners.some((w) => w.pub === c.pub && (w.ck || g.gameId) === c.gameId)) return null;
        if (!Array.isArray(c.line) || !Array.isArray(c.ids) || c.ids.length !== size) return null;
        if (!lines(size).some((l) => l.join() === c.line.join())) return null;
        if (!p || p.gameId !== c.gameId || !c.line.every((cell, i) => p.card[cell] === c.ids[i])) return null;
        const drawn = drawnSet(g, timeline(g, now() + 1500), keyFrom(c.gameId));
        if (!c.ids.every((id) => drawn.has(id))) return null;
        const patch = { winners: [...g.winners, { pub: c.pub, ck: c.gameId, n: p.n, name: p.name || c.name || '', at: now(), pic: timeline(g, now()).index + 1 }] };
        if (g.pauseOnBingo && !g.stream && g.status === 'running') Object.assign(patch, { status: 'paused', pausedAt: now() });
        return patch;
      });
    } catch (e) {
      console.warn(e); handled.delete(key); // np. kilka zgłoszeń naraz albo chwilowy brak sieci: spróbuj ponownie
      clearTimeout(retryTimer); retryTimer = setTimeout(() => processClaims(lastClaims), 1500 + Math.random() * 2000);
    }
  }
}

/** TV/panel: gdy liczba graczy osiągnie próg z ustawień, uruchamia start (transakcja pilnuje, żeby zadziałało raz) */
let autoPlTried = '';
export function autoStartOnPlayers(g, count) {
  if (!g || g.status !== 'idle' || !g.autoPlayers || count < g.autoPlayers || g.autoFor === g.gameId || autoPlTried === g.gameId) return;
  if (g.breakUntil && g.breakUntil > now()) return; // trwa już ręczny minutnik
  autoPlTried = g.gameId;
  commands.autoPlayersStart(count).catch(() => { autoPlTried = ''; });
}

/** TV/panel: w trybie ciągłym po samoczynnym końcu rundy przygotowuje następną (chwilę później, żeby runda trafiła do raportu) */
let contTried = '';
export function autoContinue(g) {
  if (g.status !== 'finished' || !g.continuous || !g.autoEnded || contTried === g.gameId || now() - g.endedAt < 1500) return;
  contTried = g.gameId;
  commands.continueNext().catch(() => { contTried = ''; });
}

/** Po zerze minutnika TV/panel startuje grę (transakcja pilnuje, żeby wystartowała tylko raz) */
let autoTried = 0;
export function autoStartAfterBreak(g) {
  if (g.status !== 'idle' || !g.autoStart || !g.breakUntil || now() < g.breakUntil || autoTried === g.breakUntil) return;
  autoTried = g.breakUntil;
  commands.start().catch(() => {});
}

// ---------- archiwum rund i raport ----------
const archived = new Set();
let prevGame = null;
async function archive(g) {
  if (!g.startedAt || archived.has(g.gameId)) return;
  archived.add(g.gameId);
  const tl = timeline(g, g.status === 'finished' ? now() : (g.pausedAt || now()));
  const drawn = []; for (let k = Math.max(0, tl.index - 1999); k <= tl.index; k++) drawn.push(picAt(g, k)); // non-stop: ostatnie 2000 losowań
  const label = Object.fromEntries(g.images.map((i) => [i.id, i.name || i.file || '']));
  let players = null;
  try { players = await countPlayers(g.epoch); } catch (_) {}
  try {
    await F.setDoc(F.doc(db, 'rounds', g.gameId), {
      gameId: g.gameId, startedAt: g.startedAt, endedAt: g.endedAt || now(), finished: g.status === 'finished',
      size: boardSize(g), intervalMs: g.intervalMs, players, poolSize: g.order.length,
      drawn: drawn.map((id) => ({ id, label: label[id] || '' })), winners: g.winners,
    }, { merge: true });
  } catch (e) { archived.delete(g.gameId); console.warn(e); }
}
/** Wywoływane przy każdej zmianie gry (TV i panel): zapisuje skończone albo przerwane rundy */
export function trackRounds(g) {
  if (prevGame && prevGame.gameId !== g.gameId && prevGame.startedAt) archive(prevGame);
  if (g.status === 'finished') archive(g);
  prevGame = g;
}
export async function loadRounds() {
  const qs = await F.getDocs(F.collection(db, 'rounds'));
  const list = []; qs.forEach((d) => list.push(d.data()));
  return list.sort((a, b) => a.startedAt - b.startedAt);
}
export async function clearRounds() {
  const qs = await F.getDocs(F.collection(db, 'rounds'));
  const ids = []; qs.forEach((d) => ids.push(d.id));
  await Promise.all(ids.map((id) => F.deleteDoc(F.doc(db, 'rounds', id))));
  return ids.length;
}
export async function loadPlayers(epoch) {
  const qs = await F.getDocs(F.query(F.collection(db, 'players'), F.where('epoch', '==', epoch)));
  const list = []; qs.forEach((d) => { const p = d.data(); list.push({ n: p.n, name: p.name || '', gameId: p.gameId, test: d.id.startsWith('test') }); });
  return list.sort((a, b) => a.n - b.n);
}
