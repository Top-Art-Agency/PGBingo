// Wspólna logika gry (bez Firebase)

export function rid(n = 10) {
  const a = new Uint8Array(n); crypto.getRandomValues(a);
  return Array.from(a, (b) => (b % 36).toString(36)).join('');
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const r = new Uint32Array(1); crypto.getRandomValues(r);
    const j = r[0] % (i + 1); [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Rozmiar planszy (4, 5 albo 6) */
export const boardSize = (g) => ([4, 5, 6].includes(g && g.size) ? g.size : 5);

export const makeCard = (ids, size = 5) => shuffle(ids).slice(0, size * size);

/** Wszystkie linie: wiersze, kolumny i 2 przekątne */
export function lines(size = 5) {
  const L = [], r = [...Array(size).keys()];
  for (const y of r) L.push(r.map((x) => y * size + x));
  for (const x of r) L.push(r.map((y) => y * size + x));
  L.push(r.map((i) => i * size + i), r.map((i) => i * size + (size - 1 - i)));
  return L;
}

export function findLine(marks, size = 5) {
  return lines(size).find((l) => l.every((c) => marks[c] && marks[c].valid)) || null;
}

/**
 * Oś czasu gry liczona z dokumentu gry, bez zapisywania każdego losowania.
 * startAt: czas serwera (ms) startu losowania (przesuwany przy pauzie/pominięciu)
 * Zwraca: index (aktualny obrazek, -1 = nic), remaining (ms do następnego), over (wszystko wylosowane)
 */
export function timeline(g, now) {
  const empty = { index: -1, remaining: 0, over: false, current: null };
  if (!g || !g.order || !g.order.length) return empty;
  if (g.status === 'idle') return empty;
  if (g.status === 'finished') {
    const i = Math.min(g.finalIndex ?? g.order.length - 1, g.order.length - 1);
    return { index: i, remaining: 0, over: true, current: null };
  }
  const t = g.status === 'paused' ? g.pausedAt : now;
  const el = Math.max(0, t - g.startAt);
  let index = Math.floor(el / g.intervalMs);
  let remaining = g.intervalMs - (el % g.intervalMs);
  let over = false;
  if (index >= g.order.length) { index = g.order.length - 1; remaining = 0; over = true; }
  return { index, remaining, over, current: over ? null : g.order[index] };
}

export const drawnSet = (g, tl) => new Set(tl.index >= 0 ? g.order.slice(0, tl.index + 1) : []);

/** Zmniejsza obrazek w przeglądarce i zwraca dataURL (WebP, a gdy przeglądarka nie umie, JPEG) */
export async function resizeImage(file, max, quality, maxBytes) {
  const bmp = await loadBitmap(file);
  let scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  for (let attempt = 0; attempt < 6; attempt++) {
    const w = Math.max(1, Math.round(bmp.width * scale)), h = Math.max(1, Math.round(bmp.height * scale));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bmp, 0, 0, w, h);
    let url = c.toDataURL('image/webp', quality);
    if (!url.startsWith('data:image/webp')) url = c.toDataURL('image/jpeg', quality);
    if (!maxBytes || url.length <= maxBytes) return url;
    scale *= 0.8; quality = Math.max(0.5, quality - 0.08);
  }
  throw new Error('The picture is too large');
}

function loadBitmap(file) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { res(img); URL.revokeObjectURL(img.src); };
    img.onerror = () => rej(new Error('Cannot read the file'));
    img.src = URL.createObjectURL(file);
  });
}

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
