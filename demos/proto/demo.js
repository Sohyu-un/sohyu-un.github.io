// Portfolio demo driver: runs only with ?demo=..., steps through the real prototype with a visible cursor.
(() => {
  const mode = new URLSearchParams(location.search).get('demo');
  if (!mode) return;
  document.documentElement.classList.add('is-demo');
  const css = document.createElement('style');
  css.textContent = `.is-demo body{cursor:none}.is-demo *{pointer-events:none!important}
  .demo-cursor{position:fixed;inset:auto;left:0;top:0;margin:0;padding:0;border:0;background:none;overflow:visible;z-index:2147483647;pointer-events:none;filter:drop-shadow(0 1px 2px rgba(0,0,0,.55));
  transition:scale .12s ease;transform:translate(697px,558px)}
  .demo-cursor.is-down{scale:.85}
  .demo-tap{position:absolute;left:3px;top:2px;width:28px;height:28px;margin:-14px 0 0 -14px;border-radius:50%;border:2px solid rgba(255,255,255,.9);pointer-events:none;animation:demo-tap .45s ease-out forwards}
  @keyframes demo-tap{from{opacity:.9;transform:scale(.3)}to{opacity:0;transform:scale(1.3)}}
  .demo-hover{background:var(--color-background-secondary)}
  .demo-hover>.transcription-original{display:flex!important;animation:demo-pop .25s ease both}
  @keyframes demo-pop{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
  .demo-pending .demo-words{display:none}
  .demo-pending .caption-line__ellipsis{margin-left:0;animation:demo-in .3s ease both}
  .demo-arrived .caption-line__ellipsis{display:none}
  .demo-arrived .demo-words{animation:demo-in .45s ease both}
  @keyframes demo-in{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
  .demo-spin{animation:demo-spin .7s linear}
  @keyframes demo-spin{to{transform:rotate(360deg)}}
  .demo-refresh p{animation:demo-refresh 1.1s ease both}
  @keyframes demo-refresh{0%{opacity:1}30%{opacity:.15;filter:blur(2px)}100%{opacity:1;filter:none}}`;
  document.head.append(css);
  const cur = document.createElement('div');
  cur.className = 'demo-cursor';
  cur.innerHTML = '<svg width="22" height="28" viewBox="0 0 22 28"><path d="M2 2l17 15-8 1.2 4.6 8.2-3 1.6-4.6-8.3L2 25z" fill="#fff" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  document.body.append(cur);
  // the settings panel opens in the browser's top layer; keep the cursor in it too, above the panel
  const topLayer = 'showPopover' in cur;
  if (topLayer) { cur.popover = 'manual'; cur.showPopover(); }
  const raise = () => { if (topLayer) { try { cur.hidePopover(); cur.showPopover(); } catch (e) {} } };

  const $ = (s) => document.querySelector(s);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let playing = false, running = false;
  const center = (el, fx = 0.5, fy = 0.5) => { const r = el.getBoundingClientRect(); return [r.left + r.width * fx, r.top + r.height * fy]; };
  let px = 700, py = 560;
  const place = (x, y) => { cur.style.transform = `translate(${x - 3}px,${y - 2}px)`; };
  function glide(x, y) {
    const sx = px, sy = py, d = Math.hypot(x - sx, y - sy);
    const dur = Math.min(750, Math.max(380, 300 + d * 0.5));
    const bend = 0;
    // timer-driven on purpose: some embedded previews pause requestAnimationFrame
    return new Promise((done) => {
      const t0 = Date.now();
      const tick = setInterval(() => {
        const t = Math.min(1, (Date.now() - t0) / dur);
        const e = 1 - Math.pow(1 - t, 3);
        px = sx + (x - sx) * e; py = sy + (y - sy) * e + Math.sin(Math.PI * e) * bend; place(px, py);
        if (t >= 1) { clearInterval(tick); px = x; py = y; place(x, y); done(); }
      }, 16);
    });
  }
  async function moveTo(el, fx, fy) { const [x, y] = center(el, fx, fy); await glide(x, y); await wait(300); }
  async function press() {
    const tap = document.createElement('span'); tap.className = 'demo-tap';
    cur.append(tap); setTimeout(() => tap.remove(), 500);
    await wait(60);
  }
  async function click(sel) { const el = $(sel); await moveTo(el); await press(); el.click(); raise(); setTimeout(raise, 60); }
  async function size(v) {
    const r = $('#caption-text-size');
    await moveTo(r, 0.04 + 0.92 * v / 4, 0.5); await press();
    r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true }));
  }
  async function position(v) {
    const input = $(`input[name="caption-position"][value="${v}"]`);
    await moveTo(input); await press();
    input.checked = true; input.dispatchEvent(new Event('change', { bubbles: true }));
  }
  async function hover(sel, ms) {
    const el = $(sel); await moveTo(el, 0.45, 0.6); el.classList.add('demo-hover'); await wait(ms); el.classList.remove('demo-hover');
  }
  // newest caption line: the ellipsis holds its place while speech is being translated, then the words arrive
  const line = document.querySelector('.caption-line--long');
  const lineText = line && line.querySelector('.caption-line__text');
  if (lineText) {
    const dots = lineText.querySelector('.caption-line__ellipsis');
    const words = document.createElement('span'); words.className = 'demo-words'; words.textContent = "I'll review the feedback.";
    lineText.textContent = ''; lineText.append(words, dots);
    if (mode !== 'b') line.classList.add('demo-arrived'); // caption settings demo: finished line, no ellipsis
  }
  async function newLine() {
    if (!line) return;
    line.classList.remove('demo-arrived'); line.classList.add('demo-pending');
    await wait(1400);
    line.classList.remove('demo-pending'); line.classList.add('demo-arrived');
  }
  const tell = (n) => { if (parent !== window) parent.postMessage('wx-step:' + n, '*'); };
  function resetSpeech() {
    const sp = $('#speech-panel');
    delete sp.dataset.requestState;
    sp.querySelector('.speech-panel__status').textContent = 'Speech translation is off';
    sp.querySelector('.speech-panel__description').textContent = 'Ask the host to enable speech translation for this meeting.';
    const req = sp.querySelector('.speech-panel__request'); req.hidden = false; req.disabled = false; req.textContent = 'Request translation';
    sp.querySelector('.speech-panel__ready').hidden = true; sp.querySelector('.speech-panel__off').hidden = false;
    sp.querySelector('.speech-panel__voice').hidden = true; sp.querySelector('.speech-panel__start').textContent = 'Start Translation';
    hideCaptions();
  }
  // the speech demo runs without live captions
  function hideCaptions() { const c = $('.caption-overlay'); if (c && !c.hidden) { c.hidden = true; dispatchEvent(new Event('resize')); } }
  if (mode === 'c') {
    window.__wxPending = 4200; window.__wxBadgeDelay = 1200; window.__wxTurnEvery = 3600; window.__wxTurnStart = 2;
    // live video in each tile: whoever is speaking plays, the others rest on a calm frame
    const REST = [4.5, 2.9, 0.5];
    const tiles = [...document.querySelectorAll('.participant-tile')];
    const vids = tiles.map((tile, i) => {
      const img = tile.querySelector('.participant-tile__image');
      const v = document.createElement('video');
      v.className = img.className; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
      v.poster = img.src; v.src = `./src/assets/meeting/face-${i + 1}.mp4`;
      v.addEventListener('loadedmetadata', () => { v.currentTime = REST[i]; }, { once: true });
      img.replaceWith(v); return v;
    });
    const sync = () => {
      const live = $('#speech-panel').dataset.requestState === 'active';
      tiles.forEach((t, i) => {
        const v = vids[i];
        if (live && t.classList.contains('participant-tile--speaking')) { if (v.paused) v.play().catch(() => {}); }
        else if (!v.paused || Math.abs(v.currentTime - REST[i]) > .05) { v.pause(); try { v.currentTime = REST[i]; } catch (e) {} }
      });
    };
    tiles.forEach((t) => new MutationObserver(sync).observe(t, { attributes: true, attributeFilter: ['class'] }));
    new MutationObserver(sync).observe($('#speech-panel'), { attributes: true, attributeFilter: ['data-request-state'] });
  }
  const scripts = {
    c: async () => {
      resetSpeech(); tell(1); await wait(1000); // Request is lit from the very start
      await click('#speech-toggle'); await wait(1100);
      await click('.speech-panel__request'); await wait(1000);
      tell(2); await wait(3200); tell(3); await wait(1200);
      tell(4);
      await click('#speech-listen-language'); await wait(1300);
      await click('#speech-language-options [data-value="es"]'); await wait(900);
      await click('.speech-panel__start'); tell(5);
      await wait(500); await glide(760, 760); // step aside so the speakers are in view
      await wait(700 + 3600 * 4);
      await click('.speech-panel__start'); hideCaptions(); await wait(900);
      { const en = $('#speech-language-options [data-value="en"]'); if (en) en.click(); }
      await click('#speech-close'); await wait(1400);
    },
    b: async () => {
      await newLine(); await wait(900);
      tell(1); await click('#caption-options-toggle'); await wait(1300);
      await click('#transcription-toggle'); await wait(1400);
      const ov = $('.transcription-overview');
      const icon = ov.querySelector('.transcription-overview__heading img');
      tell(2); await moveTo(icon); await press();
      icon.classList.add('demo-spin'); ov.classList.add('demo-refresh'); await wait(1300);
      icon.classList.remove('demo-spin'); ov.classList.remove('demo-refresh');
      tell(3); await hover('#transcription-testing-deadline', 2200);
      await hover('.transcription-entry:nth-child(3)', 2200);
      await click('#transcription-close'); await wait(1600);
    },
    a: async () => {
      // already back to defaults by the end of each run; this only guards the very first run
      const r = $('#caption-text-size'); r.value = 2; r.dispatchEvent(new Event('input', { bubbles: true }));
      if ($('[data-caption-theme="dark"]').getAttribute('aria-pressed') !== 'true') $('[data-caption-theme="dark"]').click();
      await wait(1200);
      await click('#caption-settings-toggle'); await wait(1100);
      tell(1); await position('top'); await wait(1600);
      await position('bottom'); await wait(1600);
      await position('float'); await wait(1500);
      tell(2); await size(3); await wait(1300);
      tell(3); await click('[data-caption-theme="light"]'); await wait(1600);
      await click('[data-caption-theme="dark"]'); await wait(1200);
      await size(2); await wait(1100);
      await click('#caption-settings-toggle'); await wait(1600);
    },
  };
  async function run() {
    if (running || !scripts[mode]) return;
    running = true;
    while (playing) { await scripts[mode](); await wait(600); }
    running = false;
  }
  addEventListener('message', (e) => {
    if (e.data === 'wx-play') { playing = true; run(); }
    if (e.data === 'wx-pause') playing = false;
  });
  if (parent === window) { playing = true; addEventListener('load', run); }
  else addEventListener('load', () => parent.postMessage('wx-ready', '*'));
})();
