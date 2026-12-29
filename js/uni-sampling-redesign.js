// Uni Survey / Sampling redesign: a cursor works the settings and the table below answers, then the progress bar steps through.
(() => {
  const section = document.querySelector('.uni-sampling-redesign');
  const preview = section?.querySelector('.cs-redesign-preview');
  const image = preview?.querySelector('img');
  if (!image) return;
  const W = 1920, H = 1369; // boxes are [x, y, w, h] in this size of the design
  const SETTINGS = [456, 108, 1380, 958], BAR = [600, 46, 862, 56];
  const pc = (v, of) => `${v / of * 100}%`;
  const at = ([x, y, w, h], [ox, oy, ow, oh] = [0, 0, W, H]) => `left:${pc(x - ox, ow)};top:${pc(y - oy, oh)};width:${pc(w, ow)};height:${pc(h, oh)}`;
  const crop = ([x, y, w, h]) => `background-size:${W / w * 100}% ${H / h * 100}%;background-position:${x / (W - w) * 100}% ${y / (H - h) * 100}%`;
  const clip = ([x, y, w, h]) => `inset(${pc(y, H)} ${pc(W - x - w, W)} ${pc(H - y - h, H)} ${pc(x, W)} round 7px)`;

  // Census shares behind the design's own table: male and female across the three age groups
  const SHARE = [[130, 164, 206], [140, 158, 202]];
  const COLS = [808.5, 1167, 1525.5, 1740], ROWS = [859, 932.5, 998];
  const TABS = [[638, 132], [787, 184], [996, 118], [1171, 95], [1332, 104]];
  const TIMES = [8400, 4900];

  const box = (c, b, inner = '', extra = '') => `<div class="${c}" style="${at(b)}" ${extra}>${inner}</div>`;
  const cells = ROWS.map((y, r) => COLS.map((x, c) => box(`usr-num ${r === 2 ? 'usr-soft' : 'usr-white'} ${r < 2 && c < 3 ? 'is-blue' : r === 2 && c === 3 ? 'is-sum' : ''}`, [x - 42, y - 17, 84, 34], '', `data-cell="${r}${c}"`)).join('')).join('');
  const layer = document.createElement('div');
  layer.className = 'usr';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = `<div class="usr-dim"></div><div class="usr-lit"></div>
    <div class="usr-live">
      ${box('usr-white', [582, 316, 46, 36])}${box('usr-white', [497, 352, 134, 22])}
      ${box('usr-track', [501, 358.4, 134, 6])}${box('usr-fill', [501, 358, 104, 6.4])}${box('usr-handle', [601, 353.5, 7, 15])}
      ${box('usr-num is-tag', [574, 319, 60, 18])}
      ${box('usr-num usr-white is-people', [872, 404, 80, 31])}
      ${box('usr-off', [1466, 400, 73, 34], '', 'data-age')}
      ${box('usr-patch usr-soft', [1440, 784, 170, 32], '', 'data-age')}
      ${box('usr-off', [669, 713, 137, 34], '', 'data-method')}
      ${box('usr-patch usr-white', [998, 716, 592, 30], '', 'data-method')}
      ${box('usr-equal', [920.5, 713, 72, 33], 'Equal', 'data-method')}
      ${cells}
      ${box('usr-table', [496, 766, 1299, 258])}
      <div class="usr-ring"></div>
      <div class="usr-cursor"><svg viewBox="0 0 26 30"><path d="M2 2v22l6-5 4 9 5-2-4-9h8z" fill="#14161a" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg></div>
    </div>
    <div class="usr-zoom" style="${at(BAR)}">${TABS.map(([x, w]) => { const b = [x, 60, w, 32]; return `<div class="usr-tab" style="${at(b, BAR)};${crop(b)}"></div>`; }).join('')}<div class="usr-under"></div></div>`;
  preview.append(layer);
  const setImage = () => layer.style.setProperty('--usr-image', `url("${image.currentSrc || image.src}")`);
  setImage(); image.addEventListener('load', setImage);

  const $ = s => layer.querySelector(s), all = s => [...layer.querySelectorAll(s)];
  const lit = $('.usr-lit'), live = $('.usr-live'), fill = $('.usr-fill'), handle = $('.usr-handle'), tag = $('.is-tag'), people = $('.is-people');
  const cursor = $('.usr-cursor'), ring = $('.usr-ring'), table = $('.usr-table'), tabs = all('.usr-tab'), under = $('.usr-under');
  const cellEls = ROWS.map((_, r) => COLS.map((_, c) => $(`[data-cell="${r}${c}"]`)));
  const cards = [...section.querySelectorAll('.cs-redesign-card')];
  const still = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 767px)');
  const clamp = x => Math.max(0, Math.min(1, x)), ease = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  const mix = (a, b, k) => a + (b - a) * k;

  // Split a whole number by weight so that the parts always add back up to it
  function split(total, weights) {
    const sum = weights.reduce((a, b) => a + b, 0);
    const exact = weights.map(w => sum ? total * w / sum : 0), parts = exact.map(Math.floor);
    let left = total - parts.reduce((a, b) => a + b, 0);
    exact.map((v, i) => [v - parts[i], i]).filter(([, i]) => weights[i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { parts[i]++; left--; } });
    return parts;
  }

  // One set of numbers drives the slider, the count and the table. age: share of the third column; method: 0 equal, 1 proportional.
  function settings({ n, age, method }) {
    const genders = split(n, [1, 1]);
    const grid = genders.map((g, r) => split(g, SHARE[r].map((s, c) => mix(sumShare(r) / 3, s, method) * (c === 2 ? age : 1))));
    grid.push([0, 1, 2].map(c => grid[0][c] + grid[1][c]));
    cellEls.forEach((row, r) => row.forEach((el, c) => {
      const value = c < 3 ? grid[r][c] : r < 2 ? genders[r] : n;
      el.textContent = c === 2 && !age ? '' : value.toLocaleString('en-US');
    }));
    const x = mix(504, 601, n / 1000);
    handle.style.left = pc(x, W); fill.style.width = pc(x + 4 - 501, W); tag.style.left = pc(x + 3.5 - 30, W);
    tag.textContent = people.textContent = n;
  }
  const sumShare = r => SHARE[r].reduce((a, b) => a + b, 0);

  // Timeline, in seconds. A click lands at each CLICK time; the numbers follow it.
  const DRAG = [.9, 2.3], ADD = 3.2, AGE = 4.5, METHOD = 5.9;
  const PATH = [[0, 620, 470], [.75, 507, 364], [DRAG[0], 507, 364], [DRAG[1], 594, 364], [2.45, 594, 364], [3.05, 928, 274], [3.45, 928, 274], [4.35, 1506, 421], [4.75, 1506, 421], [5.75, 742, 734], [6.3, 742, 734], [7, 830, 1080]];
  const hits = [ADD, AGE, METHOD];
  let last = -1;
  function scene(t) {
    const k = (a, d) => ease(clamp((t - a) / d));
    const n = Math.round(t < ADD ? mix(1, 900, k(DRAG[0], DRAG[1] - DRAG[0])) : mix(900, 1000, k(ADD, .45)));
    settings({ n, age: k(AGE, .6), method: k(METHOD, .7) });
    all('[data-age]').forEach(el => el.classList.toggle('usr-gone', t >= AGE));
    all('[data-method]').forEach(el => el.classList.toggle('usr-gone', t >= METHOD));

    let i = PATH.findIndex(q => q[0] > t); if (i < 0) i = PATH.length;
    const a = PATH[Math.max(0, i - 1)], b = PATH[Math.min(PATH.length - 1, i)], m = a === b ? 1 : k(a[0], b[0] - a[0]);
    const x = mix(a[1], b[1], m), y = mix(a[2], b[2], m);
    cursor.style.left = ring.style.left = pc(x, W); cursor.style.top = ring.style.top = pc(y, H);
    cursor.classList.toggle('is-on', t > .15 && t < 6.7);
    cursor.classList.toggle('is-down', t > DRAG[0] && t < DRAG[1] || hits.some(h => t > h - .08 && t < h + .12));
    hits.forEach(h => { if (last < h && t >= h && t - last < .2) [ring, table].forEach(el => { el.classList.remove('is-hit'); void el.offsetWidth; el.classList.add('is-hit'); }); });
    last = t;
  }

  let raf = 0, beats = [], timer = 0, current = 0;
  function run() {
    const start = performance.now(); last = -1;
    const frame = now => { const t = (now - start) / 1000; scene(Math.max(0, t)); if (t < 7.2) raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame);
  }
  function tab(i) {
    tabs.forEach((el, k) => el.classList.toggle('is-on', k === i));
    under.style.cssText = at([TABS[i][0], 94, TABS[i][1], 6], BAR);
  }
  tab(0); scene(0); lit.style.clipPath = clip(SETTINGS);

  function show(step) {
    cancelAnimationFrame(raf); beats.forEach(clearTimeout); beats = [];
    current = step;
    cards.forEach((card, i) => card.classList.toggle('is-active', i + 1 === step));
    if (step) section.dataset.step = step; else delete section.dataset.step;
    if (step) lit.style.clipPath = clip(step === 1 ? SETTINGS : BAR);
    if (step === 1) still.matches ? scene(9) : run();
    if (step === 2) {
      tab(0);
      TABS.forEach((_, i) => { if (i) beats.push(setTimeout(tab, 900 + i * 650, i)); });
    }
    section.dispatchEvent(new CustomEvent('uni-sampling-step', { detail: step }));
  }

  const stop = () => { clearTimeout(timer); timer = 0; };
  function play(step = 1) {
    stop();
    show(step > 2 ? 0 : step);
    if (step <= 2) timer = setTimeout(play, TIMES[step - 1], step + 1);
  }
  section.uniSampling = { play: () => play(1), show(step) { stop(); show(step); } };

  // Reading a note shows its step; leaving it brings the whole screen back.
  cards.forEach((card, i) => {
    card.tabIndex = 0;
    const on = () => { if (phone.matches || (current === i + 1 && !timer)) return; stop(); show(i + 1); };
    const off = () => { if (!phone.matches && !timer) show(0); };
    card.addEventListener('pointerenter', on); card.addEventListener('focus', on); card.addEventListener('click', on);
    card.addEventListener('pointerleave', off); card.addEventListener('blur', off);
  });

  if (!('IntersectionObserver' in window)) return;
  let ready = true;
  new IntersectionObserver(([e]) => {
    if (phone.matches) return;
    if (!e.isIntersecting) { ready = true; stop(); if (current) show(0); }
    else if (ready && e.intersectionRatio > .55) { ready = false; if (!still.matches) play(1); }
  }, { threshold: [0, .6] }).observe(preview);

  // Phone: the note passing just below the pinned screen sets the step.
  let queued = false;
  const follow = () => {
    queued = false;
    if (!phone.matches) return;
    const head = document.querySelector('.site-header')?.getBoundingClientRect();
    section.style.setProperty('--usr-top', `${Math.max(0, head ? head.bottom : 0) + 14}px`);
    const line = preview.getBoundingClientRect().bottom + 150;
    let step = 0;
    cards.forEach((card, i) => { const r = card.getBoundingClientRect(); if (r.top < line && r.bottom > line - 130) step = i + 1; });
    if (step !== current) show(step);
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(follow); } }, { passive: true });
  phone.addEventListener('change', () => { stop(); show(0); follow(); });
  follow();
})();
