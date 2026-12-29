// Uni Survey / Home redesign: shows which part of the screen each design note is about.
(() => {
  const section = document.querySelector('.uni-home-redesign');
  const preview = section?.querySelector('.cs-redesign-preview');
  const image = preview?.querySelector('img');
  if (!image) return;
  const W = 1920, H = 1505; // the design's own size; boxes are [x, y, w, h] in it
  const SIDEBAR = [0, 0, 269, 1505], TEMPLATES = [270, 93, 1558, 428], MINE = [270, 535, 1558, 316], OPEN = [270, 865, 1558, 506];
  const STEPS = { 1: [SIDEBAR, SIDEBAR, SIDEBAR], 2: [TEMPLATES, TEMPLATES, TEMPLATES], 3: [TEMPLATES, MINE, OPEN] };
  const TIMES = [3300, 3000, 4200];

  const pc = (v, of) => `${v / of * 100}%`;
  const clip = ([x, y, w, h]) => `inset(${pc(y, H)} ${pc(W - x - w, W)} ${pc(H - y - h, H)} ${pc(x, W)} round 7px)`;
  const layer = document.createElement('div');
  layer.className = 'uhr';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = '<div class="uhr-dim"></div>' + '<div class="uhr-lit"></div>'.repeat(3) + '<i class="uhr-nav"></i>'
    + [0, 1, 2, 3].map(i => { const x = 289 + i * 384; return `<div class="uhr-card" style="--i:${i};left:${pc(x, W)};background-size:${W / 364 * 100}% ${H / 229 * 100}%;background-position:${x / (W - 364) * 100}% ${272 / (H - 229) * 100}%"></div>`; }).join('')
    + STEPS[3].map(([, y, , h], i) => `<i class="uhr-box" style="--i:${i};top:${pc(y, H)};height:${pc(h, H)}"></i>`).join('');
  preview.append(layer);
  const setImage = () => layer.style.setProperty('--uhr-image', `url("${image.currentSrc || image.src}")`);
  setImage(); image.addEventListener('load', setImage);

  const lit = [...layer.querySelectorAll('.uhr-lit')], cards = [...section.querySelectorAll('.cs-redesign-card')];
  const place = step => lit.forEach((el, i) => { el.style.clipPath = clip(STEPS[step][i]); });
  place(1);
  function show(step) {
    if (step) { section.dataset.step = step; place(step); } else delete section.dataset.step;
    cards.forEach((card, i) => card.classList.toggle('is-active', i + 1 === step));
    section.dispatchEvent(new CustomEvent('uni-home-step', { detail: step }));
  }

  const still = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 767px)');
  let timer = 0;
  const stop = () => { clearTimeout(timer); timer = 0; };
  function play(step = 1) {
    stop();
    show(step > 3 ? 0 : step);
    if (step <= 3) timer = setTimeout(play, TIMES[step - 1], step + 1);
  }
  section.uniHome = { play: () => play(1), show(step) { stop(); show(step); } };

  // Reading a note shows its step; leaving it brings the whole screen back.
  cards.forEach((card, i) => {
    card.tabIndex = 0;
    const on = () => { if (phone.matches) return; stop(); show(i + 1); };
    const off = () => { if (!phone.matches && !timer) show(0); };
    card.addEventListener('pointerenter', on); card.addEventListener('focus', on); card.addEventListener('click', on);
    card.addEventListener('pointerleave', off); card.addEventListener('blur', off);
  });

  if (!('IntersectionObserver' in window)) return;
  let ready = true;
  new IntersectionObserver(([e]) => {
    if (phone.matches) return;
    if (!e.isIntersecting) { ready = true; stop(); show(0); }
    else if (ready && e.intersectionRatio > .55) { ready = false; if (!still.matches) play(1); }
  }, { threshold: [0, .6] }).observe(preview);

  // Phone: the note passing just below the pinned screen sets the step.
  let queued = false;
  const follow = () => {
    queued = false;
    if (!phone.matches) return;
    const head = document.querySelector('.site-header')?.getBoundingClientRect();
    section.style.setProperty('--uhr-top', `${Math.max(0, head ? head.bottom : 0) + 14}px`);
    const line = preview.getBoundingClientRect().bottom + 150;
    let step = 0;
    cards.forEach((card, i) => { const r = card.getBoundingClientRect(); if (r.top < line && r.bottom > line - 130) step = i + 1; });
    if (String(step || '') !== (section.dataset.step || '')) show(step);
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(follow); } }, { passive: true });
  phone.addEventListener('change', () => { stop(); show(0); follow(); });
  follow();
})();
