// Webex case study: the research hub in the summary — dots per participant, numbers that count up, tiles that assemble.
(() => {
  const hub = document.querySelector('.wx-hub');
  if (!hub) return;
  hub.querySelectorAll('.wx-dots-grid[data-n]').forEach(box => {
    const n = Number(box.dataset.n), hi = Number(box.dataset.hi || 0);
    box.innerHTML = Array.from({ length: n }, (_, i) => `<i style="--k:${i}"${i < hi ? ' class="is-hi"' : ''}></i>`).join('');
  });
  hub.querySelectorAll('.wx-hub-node').forEach((node, i) => node.style.setProperty('--d', `${0.75 + i * 0.12}s`));
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  hub.classList.add('is-armed');
  const counters = [...hub.querySelectorAll('[data-count]')];
  counters.forEach(el => { el.textContent = '0'; });
  const io = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    io.disconnect();
    hub.classList.add('is-in');
    counters.forEach((el, i) => {
      const to = Number(el.dataset.count), start = performance.now() + 650 + i * 120, dur = 900;
      const tick = now => {
        const t = Math.min(1, Math.max(0, (now - start) / dur));
        el.textContent = String(Math.round(to * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.25 });
  io.observe(hub);
})();
// Webex case study: switch the prototype screens with the tab and step buttons.
(() => {
  document.querySelectorAll('.wx-tabs, .wx-flow').forEach(box => {
    const buttons = [...box.querySelectorAll('[data-i]')];
    const images = [...box.querySelectorAll('.wx-tab-view img')];
    const attr = box.classList.contains('wx-flow') ? 'aria-pressed' : 'aria-selected';
    buttons.forEach(button => button.addEventListener('click', () => {
      const i = Number(button.dataset.i);
      buttons.forEach(b => b.setAttribute(attr, String(b === button)));
      images.forEach((img, k) => { img.hidden = k !== i; });
    }));
  });
})();

// The shared reveal script only knows the ARTiPIO and Uni Survey blocks; reveal this page's own blocks the same way.
(() => {
  const els = [...document.querySelectorAll('.cs-main .cs-scroll-reveal')];
  const show = el => el.classList.add('cs-reveal-played');
  if (!('IntersectionObserver' in window) || !document.documentElement.classList.contains('cs-reveal-ready')) { els.forEach(show); return; }
  const io = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target; io.unobserve(el);
    if (el.classList.contains('cs-reveal-played')) return;
    el.classList.add('cs-reveal-played', 'cs-reveal-playing');
  }), { threshold: 0.12 });
  els.forEach(el => io.observe(el));
})();

// Jump bar: sits under the site header and marks the part being read.
(() => {
  const bar = document.querySelector('.wx-jump');
  if (!bar) return;
  const head = document.querySelector('.site-header');
  // follow the site header: right under it while it shows, at the very top once it slides away
  const setTop = () => document.documentElement.style.setProperty('--wx-head', `${head ? Math.max(0, Math.round(head.getBoundingClientRect().bottom)) * (getComputedStyle(head).opacity === '0' || getComputedStyle(head).visibility === 'hidden' ? 0 : 1) : 0}px`);
  setTop(); addEventListener('resize', setTop); addEventListener('scroll', setTop, { passive: true });
  const links = [...bar.querySelectorAll('a')];
  const parts = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const mark = () => {
    const y = innerHeight * 0.35;
    let on = -1;
    parts.forEach((p, i) => { if (p.getBoundingClientRect().top <= y) on = i; });
    links.forEach((a, i) => a.classList.toggle('is-on', i === on));
    const a = links[on];
    if (a) { const r = a.getBoundingClientRect(), b = bar.getBoundingClientRect(); if (r.left < b.left || r.right > b.right) bar.scrollLeft += r.left - b.left - 16; }
  };
  // the side rail only shows while the reader is inside the story, from Research to Learnings
  const first = parts[0], last = parts[parts.length - 1];
  const show = () => {
    const on = first && last && first.getBoundingClientRect().top < innerHeight * 0.6 && last.getBoundingClientRect().bottom > innerHeight * 0.4;
    bar.classList.toggle('is-shown', !!on);
  };
  addEventListener('scroll', () => { mark(); show(); }, { passive: true }); mark(); show();
  // a jump lands with the part's own heading at the top of the screen, not in the middle
  links.forEach((a) => a.addEventListener('click', (e) => {
    const part = document.querySelector(a.getAttribute('href'));
    if (!part) return;
    e.preventDefault();
    const top = (part.querySelector('h2') || part).getBoundingClientRect().top - (part.querySelector('.label') && part.querySelector('.label').getBoundingClientRect().top < (part.querySelector('h2') || part).getBoundingClientRect().top ? (part.querySelector('h2') || part).getBoundingClientRect().top - part.querySelector('.label').getBoundingClientRect().top : 0);
    const goingUp = top < 0;
    const gap = (goingUp && head ? head.getBoundingClientRect().height : 0) + 32;
    scrollTo({ top: scrollY + top - gap, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', a.getAttribute('href'));
  }));
})();

// feature sections: the keyword list beside each live demo follows what the demo is showing
(() => {
  const boxes = [...document.querySelectorAll('.wx-flow-c')].map((box) => ({ frame: box.querySelector('iframe'), steps: box.querySelectorAll('.wx-step') }));
  addEventListener('message', (e) => {
    if (typeof e.data !== 'string' || !e.data.startsWith('wx-step:')) return;
    const box = boxes.find((b) => b.frame && b.frame.contentWindow === e.source);
    if (!box) return;
    const n = +e.data.slice(8);
    box.steps.forEach((b) => { const on = +b.dataset.step === n; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  });
})();

// recorded prototype clips: play only while on screen
(() => {
  const vids = document.querySelectorAll('video.wx-play');
  if (!vids.length || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())), { threshold: 0.3 });
  vids.forEach((v) => io.observe(v));
})();

// live prototype embeds: fit to width, play the demo only while on screen
(() => {
  const boxes = document.querySelectorAll('.wx-proto');
  if (!boxes.length) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fit = (b) => b.style.setProperty('--s', b.clientWidth / 1416);
  const ro = new ResizeObserver((es) => es.forEach((e) => fit(e.target)));
  const seen = new WeakMap();
  const send = (b) => b.querySelector('iframe').contentWindow?.postMessage(!still && seen.get(b) ? 'wx-play' : 'wx-pause', '*');
  const io = new IntersectionObserver((es) => es.forEach((e) => { seen.set(e.target, e.isIntersecting); send(e.target); }), { threshold: 0.3 });
  boxes.forEach((b) => { fit(b); ro.observe(b); io.observe(b); });
  addEventListener('message', (e) => boxes.forEach((b) => { if (b.querySelector('iframe').contentWindow === e.source && e.data === 'wx-ready') send(b); }));
})();

// hero: the three people take turns; each speaker steps forward and their words come out in other languages
(() => {
  const hero = document.querySelector('.wx-hero');
  const stage = hero && hero.querySelector('.wx-hstage');
  if (!stage) return;
  const tiles = [...stage.querySelectorAll('.wx-vtile')];
  const box = hero.querySelector('.wx-bubbles');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const REST = [4.5, 2.9, 0.5];
  tiles.forEach((t, i) => { const v = t.querySelector('video'); v.addEventListener('loadedmetadata', () => { v.currentTime = REST[i]; }, { once: true }); });
  // who speaks, which side their words leave from, and the languages listeners hear
  const turns = [
    { tile: 0, side: 'left', words: ['Hello', 'Bonjour', 'Hola'] },
    { tile: 1, side: 'right', words: ['今日の議題を確認しましょうか？', '我们来看看今天会议的主题吧？', 'Sollen wir die heutige Agenda durchgehen?'] },
    { tile: 2, side: 'right', words: ['금요일까지 테스트를 마쳐요.', 'Vamos terminar os testes até sexta-feira.', 'Finiamo i test entro venerdì.'] },
  ];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const anchor = (tile, side) => {
    const h = hero.getBoundingClientRect(), t = tile.getBoundingClientRect(), m = hero.querySelector('.wx-mac').getBoundingClientRect();
    const narrow = m.left - h.left < 140;
    box.className = 'wx-bubbles ' + (narrow ? 'to-right' : 'to-' + side);

    const x = narrow ? t.left + t.width * .1 : side === 'left' ? m.left - 18 : m.right + 18;
    box.style.left = x - h.left + 'px';
    box.style.maxWidth = Math.max(140, narrow ? h.right - x - 12 : (side === 'left' ? m.left - h.left : h.right - m.right) - 40) + 'px';
    box.style.top = Math.min(narrow ? t.bottom + t.height * .5 : t.top + t.height * .7, h.bottom - 24) - h.top + 'px';
    return narrow ? 1 : 2;
  };
  function speakAs(i) {
    tiles.forEach((t, j) => {
      const v = t.querySelector('video'), on = j === i;
      t.classList.toggle('is-speaking', on);
      if (on) v.play().catch(() => {}); else { v.pause(); try { v.currentTime = REST[j]; } catch (e) {} }
    });
  }
  let on = false, looping = false, armed = true;
  // one round of all three speakers, then rest on the last line; replays on hover or when scrolled back into view
  async function loop() {
    if (looping) return; looping = true; armed = false;
    for (let k = 0; k < turns.length && on; k++) {
      const turn = turns[k];
      [...box.children].forEach((b) => { b.classList.add('is-gone'); setTimeout(() => b.remove(), 420); });
      await wait(450); speakAs(turn.tile); await wait(500);
      for (const word of turn.words) {
        if (!on) break;
        const keep = anchor(tiles[turn.tile], turn.side);
        const live = [...box.children].filter((x) => !x.classList.contains('is-gone'));
        live.slice(0, Math.max(0, live.length - keep + 1)).forEach((x) => x.remove());
        const b = document.createElement('span'); b.className = 'wx-bub' + (/[가-힣]/.test(word) ? ' is-ko' : ''); box.append(b);
        setTimeout(() => b.classList.add('is-shown'), 30);
        const w = [...word];
        const step = w.length > 20 ? 34 : w.length > 6 ? 60 : 100;
        for (let n = 1; n <= w.length && on; n++) { b.textContent = w.slice(0, n).join(''); await wait(step); }
        await wait(w.length > 20 ? 1300 : 900);
      }
      if (k < turns.length - 1) await wait(600);
    }
    // rest: videos still, only the last line stays
    tiles.forEach((t, j) => { const v = t.querySelector('video'); v.pause(); try { v.currentTime = REST[j]; } catch (e) {} });
    hero.classList.add('is-rest');
    const live = [...box.children]; live.slice(0, -1).forEach((x) => x.remove());
    looping = false;
  }
  const replay = () => { if (looping || !on) return; hero.classList.remove('is-rest'); loop(); };
  setTimeout(() => hero.classList.add('is-in'), 60);
  if (still) return;
  hero.addEventListener('mouseenter', replay);
  new IntersectionObserver(([e]) => {
    on = e.isIntersecting;
    if (on) { if (armed) setTimeout(replay, 1100); }
    else { armed = true; tiles.forEach((t) => t.querySelector('video').pause()); }
  }, { threshold: 0.2 }).observe(hero);
})();

// research charts: bars grow and numbers count up the first time each chart is seen
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const figs = document.querySelectorAll('.wx-gapchart, .wx-bars, .wx-stat');
  const count = (el, delay) => {
    const m = el.textContent.trim().match(/^([\d.]+)(.*)$/); if (!m) return;
    const end = parseFloat(m[1]), dec = (m[1].split('.')[1] || '').length, unit = m[2];
    el.textContent = (0).toFixed(dec) + unit;
    setTimeout(() => {
      const t0 = performance.now(), dur = 1100;
      const tick = (now) => {
        const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
        el.textContent = (end * e).toFixed(dec) + unit;
        if (t < 1) requestAnimationFrame(tick); else el.textContent = m[1] + unit;
      };
      requestAnimationFrame(tick);
    }, delay);
  };
  figs.forEach((f) => {
    f.classList.add('wx-anim');
    f.querySelectorAll('.wx-gap-track i, .wx-bar i').forEach((bar, i) => bar.style.setProperty('--dl', i * 0.18 + 's'));
    const nums = [...f.querySelectorAll('.wx-gap-row b, .wx-bar b, :scope > b')];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect(); f.classList.add('is-play');
      nums.forEach((n, i) => count(n, i * 180));
    }, { threshold: 0.35 });
    io.observe(f);
  });
})();

// activation flow: leader lines from a step down to the prompt it shows, drawn when the flow is seen
(() => {
  const flow = document.querySelector('.wx-hf');
  if (!flow) return;
  const svg = flow.querySelector('.wx-hf-lines');
  const NS = 'http://www.w3.org/2000/svg';
  function draw() {
    svg.textContent = '';
    if (getComputedStyle(svg).display === 'none') return;
    const box = flow.getBoundingClientRect();
    flow.querySelectorAll('.wx-hf-nodes li[data-to]').forEach((node) => {
      const shot = flow.querySelector(`.wx-hf-shots figure[data-from="${node.dataset.to}"]`);
      if (!shot) return;
      const a = node.getBoundingClientRect(), r = shot.querySelector('img').getBoundingClientRect();
      // measure where the prompt will rest, not where it is mid-animation
      const shift = new DOMMatrixReadOnly(getComputedStyle(shot).transform).m42 || 0;
      const b = { left: r.left, width: r.width, height: r.height, top: r.top - shift, bottom: r.bottom - shift };
      const up = b.bottom <= a.top; // the prompt sits above this step
      const narrow = matchMedia('(max-width: 900px)').matches; // phone: prompt right under its step
      const x1 = (narrow ? a.left + 12 : a.left + a.width / 2) - box.left, y1 = (up ? a.top : a.bottom) - box.top;
      const x2 = (narrow ? a.left + 12 : b.left + b.width / 2) - box.left, y2 = (up ? b.bottom : narrow ? b.top + b.height / 2 : b.top) - box.top;
      const ym = y1 + (y2 - y1) / 2;
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', narrow ? `M${x1},${y1} V${y2} H${b.left + 22 - box.left}` : `M${x1},${y1} V${ym} H${x2} V${y2}`);
      svg.append(path);
      const len = narrow ? Math.abs(y2 - y1) + 30 : Math.abs(ym - y1) + Math.abs(x2 - x1) + Math.abs(y2 - ym);
      path.style.setProperty('--len', Math.ceil(len));
      (narrow ? [[x1, y1], [b.left + 22 - box.left, y2]] : [[x1, y1], [x2, y2]]).forEach(([cx, cy]) => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', 3); svg.append(c); });
    });
  }
  draw();
  addEventListener('resize', draw);
  if ('ResizeObserver' in window) new ResizeObserver(() => draw()).observe(flow);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  flow.querySelectorAll('img').forEach((im) => im.addEventListener('load', draw));
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { flow.classList.add('is-in'); return; }
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { draw(); flow.classList.add('is-in'); io.disconnect(); } }, { rootMargin: '0px 0px -25% 0px' });
  io.observe(flow);
})();
