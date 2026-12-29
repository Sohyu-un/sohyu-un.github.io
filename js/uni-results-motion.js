// Uni Survey / Results redesign: the separate Status and Results pages come together as one dashboard,
// responses fill the progress and every chart at once, and choosing a question points to its result.
// It ends on the design as it was. The questions and Q1's chart buttons can then be pressed.
(() => {
  const preview = document.querySelector('.uni-results-redesign .uni-results-preview');
  const image = preview?.querySelector(':scope > img');
  if (!image) return;
  const W = 2279, TOTAL = 100, GOAL = 120;
  // Boxes in the design, [x, y, w, h]
  const Q1 = [886, 218, 1106, 520], STATUS = [385, 124, 483, 1500], RESULTS = [868, 124, 1144, 1500];
  const ROWS = [[405, 631, 446, 83], [405, 714, 446, 83], [405, 797, 446, 83]];       // Q1 to Q3 in the question list
  const FRAMES = [Q1, [886, 769, 1106, 515], [886, 1315, 1106, 420]];                 // and their results
  const Q2 = [[101, 10, '#078ad6'], [303, 37, '#ffaa00'], [418, 45, '#fff200'], [77, 8, '#53b2ac']];
  // In pie order. option is the answer's number in the survey; legend is its line in the design's legend.
  const DATA = [
    { name: "Don't know", option: 1, value: 35, color: '#53b2ac', legend: 0 },
    { name: 'Know a little', option: 2, value: 20, color: '#ffc30f', legend: 1 },
    { name: 'Fairly familiar', option: 4, value: 15, color: '#fff200', legend: 3 },
    { name: 'Not at all', option: 5, value: 20, color: '#078ad6', legend: 2 },
    { name: 'Neutral', option: 3, value: 10, color: '#4d6cf0', legend: 4 },
  ];
  // Inside the Q1 card
  const PIE = { x: 223, y: 342, r: 148 }, BARS = { x: 200, y: 212, step: 58, h: 30, unit: 19 };
  const ICON = {
    pie: '<svg viewBox="0 0 24 24"><path d="M11 2V22C5.93 21.5 2 17.21 2 12C2 6.79 5.93 2.5 11 2ZM13.03 2V10.99H22C21.53 6.25 17.76 2.47 13.03 2ZM13.03 13.01V22C17.77 21.53 21.53 17.75 22 13.01H13.03Z"/></svg>',
    bar: '<svg viewBox="0 0 24 24"><path d="M16 11V3H8V9H2V21H22V11H16ZM10 5H14V19H10V5ZM4 11H8V19H4V11ZM20 19H16V13H20V19Z"/></svg>',
    sort: '<svg viewBox="0 0 20 20"><path d="M2.083 14.167H3.75V14.584H2.916V15.417H3.75V15.834H2.083V16.667H4.583V13.334H2.083V14.167ZM2.916 6.667H3.75V3.334H2.083V4.167H2.916V6.667ZM2.083 9.167H3.583L2.083 10.917V11.667H4.583V10.834H3.083L4.583 9.084V8.334H2.083V9.167ZM6.25 4.167V5.834H17.916V4.167H6.25ZM6.25 15.834H17.916V14.167H6.25V15.834ZM6.25 10.834H17.916V9.167H6.25V10.834Z"/></svg>',
  };
  const px = ([x, y, w, h]) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  const button = (key, value, label, box, c = '') => `<button type="button" class="${c}" data-key="${key}" data-value="${value}" style="${px(box)}">${label}</button>`;
  const inside = (box, page) => px([box[0] - page[0], box[1] - page[1], box[2], box[3]]);
  const page = (c, box, name, inner) => `<div class="urm-page ${c}" style="${px(box)};background-position:${-box[0]}px ${-box[1]}px"><div class="urm-label">${name}</div>${inner}</div>`;
  const status = page('urm-status', STATUS, 'Status', `
    <div class="urm-num urm-badge" style="${inside([535, 146, 256, 36], STATUS)};font-size:19.500px;font-weight:400"></div>
    <div class="urm-num urm-done" style="${inside([585, 294, 92, 40], STATUS)};font-size:26px"></div><div class="urm-num urm-going" style="${inside([734, 294, 92, 40], STATUS)};font-size:26px"></div>
    <div class="urm-mark"></div>
    ${ROWS.map((r, i) => `<button type="button" class="is-row" data-key="question" data-value="${i}" aria-label="Question ${i + 1}" style="${inside(r, STATUS)}"></button>`).join('')}`);
  const results = page('urm-results', RESULTS, 'Results', `
    <div class="urm-q1" style="position:absolute;${inside(Q1, RESULTS)}">
    ${button('chart', 'pie', ICON.pie + 'Pie', [26, 88, 88, 50], 'is-tab')}${button('chart', 'bar', ICON.bar + 'Bar', [134, 88, 88, 50], 'is-tab')}
    ${button('sort', 'option', ICON.sort + 'Sort by Option', [538, 92, 218, 43])}${button('sort', 'value', 'Sort by %', [763, 92, 124, 43])}
    ${button('unit', 'percent', '%', [971, 92, 47, 43], 'is-unit')}${button('unit', 'count', 'N', [1029, 92, 46, 43], 'is-unit')}
    <svg class="urm-chart" aria-hidden="true">${DATA.map(d => `<path fill="${d.color}"/>`).join('')}</svg>
    ${DATA.map(d => `<div class="urm-row" aria-hidden="true"><i style="background:${d.color}"></i>${d.name} (${d.option})</div>`).join('')}
    ${DATA.map(d => `<div class="urm-chip" aria-hidden="true"><span>${d.value}%</span><span>${d.value * TOTAL / 100}</span></div>`).join('')}
    </div>
    ${Q2.map(([w, , c], i) => `<div class="urm-bar" style="${inside([1067.5, 977.500 + i * 55.65, w, 21], RESULTS)};background:${c}"></div><div class="urm-tail" style="left:${1067.5 - RESULTS[0]}px;top:${980 + i * 55.65 - RESULTS[1]}px"></div>`).join('')}
    <div class="urm-pie3" style="${inside([950, 1498, 320, 126], RESULTS)}"></div>
    <div class="urm-frame"></div>`);
  const root = document.createElement('div');
  root.className = 'urm';
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', 'Results dashboard: choose a question, or change the first chart between pie and bar, sorting, and percent or count');
  root.innerHTML = `<div class="urm-base"></div><div class="urm-hole" style="${px([385, 124, 1627, 1500])};background:#f5f5f5"></div><div class="urm-dim"></div>${results}${status}
    <div class="urm-ring"></div><div class="urm-cursor" aria-hidden="true"><svg viewBox="0 0 26 30"><path d="M2 2v22l6-5 4 9 5-2-4-9h8z" fill="#14161a" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg></div>`;
  const stage = new URL(preview.dataset.stage || 'assets/uni-survey/results-stage.webp', document.baseURI);
  root.style.setProperty('--urm-image', `url("${stage.href}")`);
  root.style.setProperty('--urm-pie', `url("${new URL('results-pie.webp', stage).href}")`);
  preview.append(root);

  const $ = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
  const q1El = $('.urm-q1'), statusEl = $('.urm-status'), resultsEl = $('.urm-results'), dim = $('.urm-dim'), hole = $('.urm-hole');
  const badge = $('.urm-badge'), done = $('.urm-done'), going = $('.urm-going'), mark = $('.urm-mark'), frame = $('.urm-frame');
  const bars2 = all('.urm-bar'), tails2 = all('.urm-tail'), pie3 = $('.urm-pie3');
  const paths = all('.urm-chart path'), rows = all('.urm-row'), chips = all('.urm-chip'), buttons = all('button'), cursor = $('.urm-cursor'), ring = $('.urm-ring');
  const still = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 767px)');

  // Everything on screen is drawn from these numbers; tween() moves them.
  const live = { apart: 0, n: TOTAL, pick: 0, cx: 1200, cy: 1000 };
  DATA.forEach((_, i) => { live['k' + i] = 0; live['row' + i] = 0; });
  const state = { chart: 'pie', sort: 'option', unit: 'percent', question: '0' };
  const tweens = new Map();
  let raf = 0;
  const ease = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  const mix = (a, b, k) => a + (b - a) * k, clamp = x => Math.max(0, Math.min(1, x));
  function tween(key, to, ms = 700, delay = 0) {
    if (still.matches) { tweens.delete(key); live[key] = to; return draw(); }
    tweens.set(key, { from: live[key], to, start: performance.now() + delay, ms });
    if (!raf) raf = requestAnimationFrame(step);
  }
  function step(now) {
    tweens.forEach((w, key) => {
      const k = clamp((now - w.start) / w.ms);
      if (now >= w.start) live[key] = mix(w.from, w.to, key[0] === 'k' ? k : ease(k));
      if (k === 1) tweens.delete(key);
    });
    draw();
    raf = tweens.size ? requestAnimationFrame(step) : 0;
  }

  const EDGE = Array.from({ length: 25 }, (_, i) => i / 12 - 1);
  function draw() {
    // Apart, Status and Results are two pages; together they are the dashboard
    const apart = live.apart, set = phone.matches ? [.74, 640, 1560] : [.84, 500, 1500];
    [[statusEl, STATUS, set[1]], [resultsEl, RESULTS, set[2]]].forEach(([el, [x, y, w, h], cx]) => {
      el.style.transform = apart ? `translate(${(cx - x - w / 2) * apart}px, ${(900 - y - h / 2) * apart}px) scale(${mix(1, set[0], apart)})` : 'none';
      el.style.setProperty('--apart', apart);
    });
    dim.style.opacity = apart; dim.style.visibility = hole.style.visibility = apart ? 'visible' : 'hidden';

    // The chosen question and the outline around its result move together
    const box = (list, page) => { const i = Math.min(1, Math.floor(live.pick)), f = live.pick - i; return list[i].map((v, c) => mix(v, list[i + 1][c], f) - (c < 2 ? page[c] : 0)); };
    mark.style.cssText = px(box(ROWS, STATUS)); frame.style.cssText = px(box(FRAMES, RESULTS));

    const n = Math.round(live.n);
    done.textContent = n; going.textContent = GOAL - n; badge.textContent = `Goal ${GOAL} / ${n} Completed`;

    const share = live.n / TOTAL;
    bars2.forEach((el, i) => { el.style.transform = `scaleX(${share})`; tails2[i].textContent = Math.round(Q2[i][1] * share); tails2[i].style.transform = `translateX(${Q2[i][0] * share + 15}px)`; });
    pie3.style.webkitMaskImage = pie3.style.maskImage = share < 1 ? `conic-gradient(from 0deg at 159px 158px, #000 ${share * 360}deg, transparent 0)` : 'none';

    // A slice and a bar are the same shape: a near edge, a far edge, a length and a direction
    let sum = 0;
    DATA.forEach((d, i) => {
      const from = sum, to = Math.min(sum + d.value, live.n); sum += d.value;
      const shown = Math.max(0, to - from), k = live['k' + i];
      const half = shown / 100 * Math.PI, middle = (from + shown / 2) / 100 * 2 * Math.PI - Math.PI / 2;
      const turn = middle > Math.PI / 2 ? middle - 2 * Math.PI : middle; // the short way round to horizontal
      // First half: the slice turns to horizontal and shrinks to a small block at its row. Second half: it grows into a bar.
      const gather = ease(clamp(k / .52)), grow = ease(clamp((k - .48) / .52));
      const dir = turn * (1 - gather), place = live['row' + i], y = BARS.y + place * BARS.step;
      const ox = mix(PIE.x, BARS.x, gather), oy = mix(PIE.y, y, gather);
      const cos = Math.cos(dir), sin = Math.sin(dir), full = d.value * BARS.unit, length = mix(BARS.h, full, grow);
      const point = (x, v) => `${(ox + x * cos - v * sin).toFixed(2)} ${(oy + x * sin + v * cos).toFixed(2)}`;
      const far = EDGE.map(s => point(mix(PIE.r * Math.cos(half * s), length, gather), mix(PIE.r * Math.sin(half * s), s * BARS.h / 2, gather)));
      paths[i].setAttribute('d', shown ? `M${point(0, -BARS.h / 2 * gather)}L${far.join('L')}L${point(0, BARS.h / 2 * gather)}Z` : '');
      paths[i].style.strokeWidth = 2 * (1 - gather);

      // Words step aside while their shape is on the move, or while rows change places
      const trip = tweens.get('row' + i), gone = trip && trip.from !== trip.to ? clamp((place - trip.from) / (trip.to - trip.from)) : 0;
      const settled = Math.max(clamp(1 - k * 6), clamp((k - .62) * 3.2)), calm = 1 - .9 * Math.sin(gone * Math.PI);
      const reach = k < .5 ? 106 : length + 34, chip = chips[i];
      chip.style.transform = `translate(${ox + cos * reach}px, ${oy + sin * reach}px)`;
      chip.style.background = k < .5 ? '#fff' : 'none';
      chip.style.opacity = settled * calm * clamp((live.n - from - d.value) * .3 + 1);
      const row = rows[i], side = k < .5;
      row.style.transform = side ? `translate(425px, ${267 + d.legend * 31.6}px)` : `translate(11px, ${y - 12}px)`;
      row.firstChild.style.opacity = side ? 1 : 0;
      row.style.opacity = settled * calm;
    });
    cursor.style.transform = `translate(${live.cx}px, ${live.cy}px)`;
    ring.style.translate = `${live.cx}px ${live.cy}px`;
  }

  function order() {
    const list = [...DATA.keys()];
    return list.sort((a, b) => state.sort === 'option' ? DATA[a].option - DATA[b].option : DATA[b].value - DATA[a].value || DATA[a].option - DATA[b].option);
  }
  function set(key, value, quick) {
    const changed = state[key] !== value;
    state[key] = value;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(state[b.dataset.key] === b.dataset.value)));
    q1El.classList.toggle('is-count', state.unit === 'count');
    if (key === 'question') return tween('pick', +value, 650);
    const bars = state.chart === 'bar', list = order();
    list.forEach((i, place) => {
      if (key === 'sort' || !bars || quick) tween('row' + i, place, bars && !quick ? 650 : 1, bars && !quick ? place * 35 : 0);
      if (key === 'chart' && changed || quick) tween('k' + i, bars ? 1 : 0, quick ? 1 : 1150, quick ? 0 : place * 65);
    });
  }

  // The automatic run
  let beats = [], running = false;
  const later = (ms, fn) => beats.push(setTimeout(fn, ms));
  const halt = () => { beats.forEach(clearTimeout); beats = []; running = false; cursor.classList.remove('is-on', 'is-down'); };
  const press = (time, question) => {
    const [x, y, w, h] = ROWS[question];
    later(time - 700, () => { tween('cx', x + w * .62, 650); tween('cy', y + h * .55, 650); });
    later(time, () => { cursor.classList.add('is-down'); ring.classList.remove('is-hit'); void ring.offsetWidth; ring.classList.add('is-hit'); });
    later(time + 110, () => set('question', String(question)));
    later(time + 170, () => cursor.classList.remove('is-down'));
  };
  function reset() { set('unit', 'percent'); set('sort', 'option', true); set('chart', 'pie', true); set('question', '0'); }
  function play() {
    halt();
    if (still.matches) { reset(); live.n = TOTAL; live.apart = 0; return draw(); }
    running = true; reset();
    tween('apart', 1, 1000, 250); tween('n', 0, 700, 250); tween('cx', 1200, 1); tween('cy', 1000, 1);
    later(2500, () => tween('apart', 0, 1200));
    later(3500, () => tween('n', TOTAL, 2100));
    later(5700, () => cursor.classList.add('is-on'));
    press(6600, 1); press(8300, 0);
    later(9000, () => { cursor.classList.remove('is-on'); running = false; });
  }
  preview.uniResults = { play };

  // A visitor takes over by pressing a button.
  buttons.forEach(b => b.addEventListener('click', () => {
    if (running) { halt(); tween('n', TOTAL, 300); tween('apart', 0, 500); }
    set(b.dataset.key, b.dataset.value);
  }));
  new ResizeObserver(() => { 
    // On a phone, the sidebar is left out so that the dashboard reads larger
    root.style.transform = phone.matches ? `scale(${preview.clientWidth / 1690}) translate(-354px, -58px)` : `scale(${preview.clientWidth / W})`;
    draw();
  }).observe(preview);
  reset();
  let ready = true;
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) { ready = true; if (running) { halt(); tween('n', TOTAL, 1); tween('apart', 0, 1); } }
    else if (ready && e.intersectionRatio > .5) { ready = false; play(); }
  }, { threshold: [0, .55] }).observe(preview);
})();
