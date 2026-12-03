// Świąteczne dodatki: padający śnieg i girlanda światełek.
// Śnieg: <body data-snow="70"> (liczba płatków). Girlanda: <div class="lights"></div>.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function snow(count) {
  const cv = document.createElement('canvas');
  cv.className = 'snow';
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0';
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');
  let W, H, dpr;
  const resize = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; };
  resize(); addEventListener('resize', resize);
  const flakes = Array.from({ length: count }, () => ({
    x: Math.random(), y: Math.random(), r: .6 + Math.random() * 2.2, s: .02 + Math.random() * .05, w: Math.random() * 6.28, o: .35 + Math.random() * .55,
  }));
  let last = performance.now();
  (function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.s * dt * (reduce ? .3 : 1); f.w += dt * .8;
      if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
      const x = (f.x + Math.sin(f.w) * .01) * W, y = f.y * H;
      ctx.globalAlpha = f.o; ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x, y, f.r * dpr, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(tick);
  })(last);
}

function lights(el) {
  const colors = ['#e63946', '#f6c453', '#34c77b', '#4ea8ff'];
  const n = Math.max(8, Math.round(el.clientWidth / 46));
  for (let i = 0; i < n; i++) {
    const b = document.createElement('i');
    b.style.setProperty('--c', colors[i % 4]);
    b.style.animationDelay = (i % 4) * .35 + 's';
    el.appendChild(b);
  }
}

const n = parseInt(document.body.dataset.snow || '0', 10);
if (n > 0) snow(n);
document.querySelectorAll('.lights').forEach(lights);
