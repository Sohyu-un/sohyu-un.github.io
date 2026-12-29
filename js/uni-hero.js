// Uni Survey hero: pieces of the Results design float apart, then come together as the finished screen.
// Each frame is a pure function of time: hero.uniHero.seek(seconds) shows any moment.
(() => {
  const hero = document.querySelector('.uni-hero');
  if (!hero) return;
  const base = hero.dataset.assets || 'assets/uni-survey/hero/';
  const END = 3.6, JOIN = 1.5;
  const W = 2279, H = 1302; // units of the design that every box below is measured in

  // Pie slices are drawn to match their labels; the labels are cut from the design. [%, colour, label x, label y]
  const SLICES = [[35, '#53b2ac', 1180, 493], [20, '#ffc30f', 1136.5, 639.5], [15, '#fff200', 1010, 618], [20, '#078ad6', 988, 511], [10, '#4d6cf0', 1047.7, 438.8]];
  const BARS = [[101, '#078ad6'], [303, '#ffaa00'], [418, '#fff200'], [77, '#53b2ac']];
  const art = (x, y) => `background-image:url(${base}results.webp);background-size:${W}px ${H}px;background-position:${-x}px ${-y}px`;
  const at = (turn, r) => [165 + Math.sin(turn * 2 * Math.PI) * r, 165 - Math.cos(turn * 2 * Math.PI) * r];
  let sum = 0, paths = '', chips = '';
  SLICES.forEach(([v, c, x, y]) => {
    const a = sum / 100, b = (sum += v) / 100, m = at((a + b) / 2, 106);
    paths += `<path d="M165 165L${at(a, 148)}A148 148 0 0 1 ${at(b, 148)}Z" fill="${c}" stroke="#fff" stroke-width="1.5"/>`;
    chips += `<div class="uh-chip" style="left:${m[0]}px;top:${m[1]}px;width:45px;height:25px;${art(x, y)}"></div>`;
  });

  // settle: on a phone, the piece simply appears in place with the screen.
  // box: [x, y, w, h] in the design. from / slim: [centre x, centre y, size] while scattered, desktop / phone. r: corner radius while apart.
  const PIECES = [
    { box: [0, 0, 160, 340], from: [100, 560, .86], r: 34, end: '39px 0 0 0', bg: '#e4e7f2' },
    { box: [944, 395, 330, 330], from: [950, 396, 1.24], slim: [390, 420, 1.2], r: 165, pie: true },
    { box: [1285, 462, 190, 190], from: [1350, 178, 1.12], slim: [628, 706, 1], r: 26 },
    { box: [409, 218, 446, 141], from: [360, 146, .98], slim: [232, 112, .86], r: 16, end: '16px' },
    { box: [905, 950, 655, 240], from: [1540, 606, .94], settle: true, r: 22, bars: true },
    { box: [905, 303, 210, 56], from: [1660, 118, 1.06], slim: [608, 118, .98], r: 18 },
    { box: [1416, 303, 364, 56], from: [1690, 262, .92], settle: true, r: 18 },
    { box: [1850, 303, 118, 56], from: [1560, 384, 1.06], slim: [650, 220, 1], r: 18 },
    { box: [535, 146, 256, 37], from: [352, 312, 1.12], r: 19, end: '19px' },
    { box: [1869, 142, 124, 45], from: [700, 82, 1.08], settle: true, r: 7, end: '7px' },
    { box: [406, 632, 442, 82], from: [424, 432, .94], slim: [250, 690, .86], r: 18 },
    { box: [406, 714, 442, 83], from: [516, 554, .94], slim: [230, 804, .86], r: 18 },
    { box: [406, 797, 442, 83], from: [408, 680, .94], r: 18 },
  ];

  hero.setAttribute('role', 'img');
  hero.setAttribute('aria-label', 'Uni Survey: questions, charts and controls from the results page come together as the finished screen.');
  hero.innerHTML = `<div class="uh-stage" aria-hidden="true"><div class="uh-window" style="background-image:url(${base}base.webp)"></div>${PIECES.map(q => {
    const [x, y, w, h] = q.box;
    const inside = q.pie ? `<svg viewBox="0 0 330 330">${paths}</svg>${chips}`
      : `<div class="uh-art" style="${art(x, y)}"></div>${q.bars ? BARS.map(([n, c], i) => `<i class="uh-bar" style="top:${27.5 + i * 55.65}px;width:${n}px;background:${c}"></i>`).join('') : ''}`;
    return `<div class="uh-piece${q.pie ? ' uh-pie' : ''}" style="width:${w}px;height:${h}px;${q.bg ? `background:${q.bg}` : ''}">${inside}</div>`;
  }).join('')}</div>`;

  const stage = hero.firstChild, win = stage.firstChild, pieces = [...hero.querySelectorAll('.uh-piece')], bars = [...hero.querySelectorAll('.uh-bar')];
  const clamp = x => Math.max(0, Math.min(1, x));
  const out = x => 1 - (1 - x) ** 4;
  const glide = x => x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2;
  const p = (t, a, b, f = out) => f(clamp((t - a) / (b - a)));
  const mix = (a, b, k) => a + (b - a) * k;
  let narrow = null, now = 0, mx = 0, my = 0;
  // Where the design sits in the stage: position, size, scale, and the corner of the design it shows.
  let view;

  function layout() {
    view = narrow ? { x: 30, y: 92, w: 700, h: 716, k: 700 / 1160, ox: 860, oy: 116 } : { x: 380, y: 58, w: 1160, h: 663, k: 1160 / W, ox: 0, oy: 0 };
    win.style.cssText += `;left:${view.x}px;top:${view.y}px;width:${view.w}px;height:${view.h}px;background-size:${W * view.k}px ${H * view.k}px;background-position:${-view.ox * view.k}px ${-view.oy * view.k}px`;
    pieces.forEach((el, i) => { el.style.display = narrow && !PIECES[i].slim && !PIECES[i].settle ? 'none' : ''; });
  }

  function render(t) {
    now = t;
    pieces.forEach((el, i) => {
      const q = PIECES[i], from = narrow ? q.slim : q.from, [x, y, w, h] = q.box;
      if (!from) {
        if (q.settle) {
          el.style.transform = `translate(${view.x + (x - view.ox) * view.k}px, ${view.y + (y - view.oy) * view.k}px) scale(${view.k})`;
          el.style.opacity = p(t, JOIN + 1, JOIN + 1.5);
          el.style.setProperty('--lift', 0);
        }
        return;
      }
      const enter = p(t, i * .045, .75 + i * .045), join = p(t, JOIN + i * .03, JOIN + 1.35 + i * .03, glide), away = 1 - join;
      // On a phone, pieces outside the visible part of the design fade as they arrive
      const kept = !narrow || x >= view.ox;
      const drift = Math.sin(t * 1.1 + i * 1.7) * 6, size = from[2] * mix(.92, 1, enter);
      const k = mix(view.k, size, away);
      const cx = mix(view.x + (x + w / 2 - view.ox) * view.k, from[0] + mx * from[2] * 26, away);
      const cy = mix(view.y + (y + h / 2 - view.oy) * view.k, from[1] + drift + my * from[2] * 26, away) + (1 - enter) * 50;
      el.style.transform = `translate(${cx - w * k / 2}px, ${cy - h * k / 2}px) scale(${k})`;
      el.style.opacity = enter * (kept ? 1 : 1 - p(t, JOIN + .3, JOIN + .7));
      el.style.borderRadius = join > .97 ? q.end || '0' : q.r + 'px';
      el.style.setProperty('--lift', away);
    });
    const w = p(t, JOIN + .62, JOIN + 1.35);
    win.style.opacity = w; win.style.transform = `scale(${mix(.95, 1, w)})`;
    bars.forEach((el, i) => { el.style.transform = `scaleX(${p(t, .35 + i * .1, 1.3 + i * .1)})`; });
    hero.dispatchEvent(new CustomEvent('uni-hero-time', { detail: t }));
  }

  // Playback: once when seen, again when scrolled back to.
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, last = 0;
  const tick = n => { const t = Math.min(END, now + Math.min(.05, (n - last) / 1000)); last = n; render(t); raf = t < END ? requestAnimationFrame(tick) : 0; };
  const pause = () => { cancelAnimationFrame(raf); raf = 0; };
  const resume = () => { if (raf || now >= END || still.matches) return; last = performance.now(); raf = requestAnimationFrame(tick); };
  const play = () => { pause(); render(still.matches ? END : 0); resume(); };
  hero.uniHero = { play, pause, resume, seek(t) { pause(); render(t); }, duration: END };

  new ResizeObserver(() => {
    const slim = hero.clientWidth < 700;
    if (slim !== narrow) { narrow = slim; hero.classList.toggle('is-narrow', slim); layout(); }
    stage.style.transform = `scale(${hero.clientWidth / (narrow ? 760 : 1920)})`;
    render(still.matches ? END : now);
  }).observe(hero);
  let away = true;
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) { away = true; return pause(); }
    if (away && e.intersectionRatio > .4) { away = false; now >= END || !now ? play() : resume(); }
  }, { threshold: [0, .45] }).observe(hero);
  hero.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = hero.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5;
  });
})();
