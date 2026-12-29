// Load each phone demo (purchase, consent) when its mockup first enters view.
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.cs-purchase-demo iframe[data-src]').forEach(iframe => {
    // Pause / play: the demo loops on its own, so give people a way to hold it still.
    let loaded = false;
    iframe.addEventListener('load', () => { loaded = true; });
    const toggle = iframe.closest('.cs-purchase-demo')?.querySelector('.cs-demo-toggle');
    if (toggle) {
      const label = toggle.querySelector('.cs-demo-toggle-label');
      const name = iframe.closest('figure')?.getAttribute('aria-label')?.replace(/^ARTiPIO /, '') || 'demo';
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const setPaused = paused => {
        toggle.setAttribute('aria-pressed', String(paused));
        toggle.setAttribute('aria-label', `${paused ? 'Play' : 'Pause'} the ${name} demo`);
        label.textContent = paused ? 'Play' : 'Pause';
        iframe.contentWindow?.postMessage({ type: 'artipio-demo', paused }, '*');
      };
      toggle.addEventListener('click', () => setPaused(toggle.getAttribute('aria-pressed') !== 'true'));
      iframe.addEventListener('load', () => { toggle.hidden = false; setPaused(reduce || toggle.getAttribute('aria-pressed') === 'true'); });

      // Step list (purchase demo): jump to a step and hold it there; Play continues from it.
      const steps = [...(iframe.closest('.cs-purchase-demo').querySelectorAll('.cs-demo-steps button'))];
      if (steps.length) {
        const mark = n => steps.forEach(b => +b.dataset.step === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
        steps.forEach(b => b.addEventListener('click', () => {
          if (!iframe.getAttribute('src')) iframe.src = iframe.dataset.src;
          const go = () => { iframe.contentWindow?.postMessage({ type: 'artipio-demo', goto: +b.dataset.step }, '*'); setPausedUI(true); };
          loaded ? go() : iframe.addEventListener('load', go, { once: true });
        }));
        const setPausedUI = paused => {
          toggle.setAttribute('aria-pressed', String(paused));
          toggle.setAttribute('aria-label', `${paused ? 'Play' : 'Pause'} the ${name} demo`);
          label.textContent = paused ? 'Play' : 'Pause';
        };
        addEventListener('message', ({ source, data }) => {
          if (source === iframe.contentWindow && data?.type === 'artipio-demo-step') mark(data.step);
        });
      }
    }

    const load = () => { iframe.src = iframe.dataset.src; };
    if (!('IntersectionObserver' in window)) {
      load();
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .2) return;
      observer.disconnect();
      load();
    }, { threshold: .2 });
    observer.observe(iframe);
  });
}, { once: true });

// Pause the original account journey until the SVG enters the viewport.
document.addEventListener('DOMContentLoaded', () => {
  const journey = document.querySelector('.account-journey');
  if (!journey?.pauseAnimations || !('IntersectionObserver' in window)) return;

  journey.pauseAnimations();
  journey.setCurrentTime(0);
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) journey.unpauseAnimations();
    else journey.pauseAnimations();
  }).observe(journey);
}, { once: true });

// Swap out SMIL entirely for readers who request reduced motion.
(() => {
  const initializeJourney = () => {
    const animated = document.querySelector('.account-journey');
    if (!animated || !window.matchMedia) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finalState = animated.cloneNode(true);
    finalState.querySelectorAll('animate').forEach(animation => animation.remove());
    const dots = finalState.querySelectorAll('circle');
    dots[3].setAttribute('cx', '241');
    dots[3].setAttribute('fill', '#6385F5');
    dots[4].remove();
    finalState.querySelector('g').setAttribute('opacity', '1');
    let current = animated;
    const update = () => {
      const next = motion.matches ? finalState : animated;
      if (current === next) return;
      current.replaceWith(next);
      current = next;
    };
    update();
    motion.addEventListener('change', update);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializeJourney, { once: true });
  else initializeJourney();
})();

(() => {
  const initializePurchaseGallery = () => {
    const gallery = document.querySelector('.cs-purchase-gallery');
    if (!gallery) return;

    const stage = gallery.querySelector('.cs-purchase-gallery-stage');
    const screens = Array.from(stage.querySelectorAll('.cs-purchase-gallery-screen'));
    const cursor = stage.querySelector('.cs-purchase-gallery-cursor');
    const title = gallery.querySelector('.cs-purchase-gallery-active');
    const mobile = window.matchMedia('(max-width: 700px)');
    let position = screens.findIndex(screen => screen.getAttribute('aria-current') === 'true');
    let cursorDirection = 1;
    let touchStart = null;

    const updateCursorAvailability = () => {
      cursor.classList.toggle('is-disabled', !screens[position + cursorDirection]);
    };

    const render = (animate = false) => {
      const spacing = Math.min(mobile.matches ? 175 : 236, stage.clientWidth * .28);
      stage.classList.toggle('is-animating', animate);

      screens.forEach((screen, index) => {
        const offset = index - position;
        const distance = Math.abs(offset);
        const scale = 1 - Math.min(distance, 3) * .145;
        const opacity = distance > 3.35 ? 0 : Math.max(.5, 1 - distance * .30);
        const brightness = distance < 1 ? 1 : Math.max(.35, .55 - (distance - 1) * .20);
        screen.style.transform = `translate(-50%, -50%) translateX(${offset * spacing}px) scale(${scale})`;
        screen.style.opacity = opacity;
        screen.style.filter = `brightness(${brightness})`;
        screen.style.zIndex = 20 - distance * 3;
        screen.setAttribute('aria-current', index === position ? 'true' : 'false');
      });
      const activeTitle = screens[position].dataset.title;
      if (title.textContent !== activeTitle) title.textContent = activeTitle;
      updateCursorAvailability();
    };

    const move = direction => {
      const next = position + direction;
      if (!screens[next]) return;
      position = next;
      render(true);
    };

    const directionAt = (clientX, bounds) => clientX < bounds.left + bounds.width / 2 ? -1 : 1;
    const updateCursor = event => {
      if (event.pointerType === 'touch') return;
      const bounds = stage.getBoundingClientRect();
      cursorDirection = directionAt(event.clientX, bounds);
      cursor.style.left = `${event.clientX - bounds.left}px`;
      cursor.style.top = `${event.clientY - bounds.top}px`;
      cursor.classList.toggle('is-left', cursorDirection < 0);
      updateCursorAvailability();
      cursor.classList.add('is-visible');
      stage.classList.add('is-pointer-visible');
    };

    stage.addEventListener('pointerenter', updateCursor);
    stage.addEventListener('pointermove', updateCursor);
    stage.addEventListener('pointerleave', () => {
      cursor.classList.remove('is-visible');
      stage.classList.remove('is-pointer-visible');
    });
    stage.addEventListener('click', event => {
      if (!event.detail) return;
      move(directionAt(event.clientX, stage.getBoundingClientRect()));
    });
    stage.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    });
    stage.addEventListener('touchstart', event => {
      touchStart = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    stage.addEventListener('touchcancel', () => { touchStart = null; });
    stage.addEventListener('touchend', event => {
      if (!touchStart) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - touchStart.clientX;
      const dy = end.clientY - touchStart.clientY;
      touchStart = null;
      if (Math.abs(dx) <= 35 || Math.abs(dx) <= Math.abs(dy)) return;
      event.preventDefault();
      move(dx > 0 ? -1 : 1);
    }, { passive: false });
    window.addEventListener('resize', () => render());

    render();
    stage.classList.add('is-ready');
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializePurchaseGallery, { once: true });
  } else {
    initializePurchaseGallery();
  }
})();
