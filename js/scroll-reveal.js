// Loaded in the head: establish reveal readiness before any page content can paint.
(() => {
  if (!('IntersectionObserver' in window) || typeof window.IntersectionObserver !== 'function' || !window.matchMedia) return;
  const root = document.documentElement;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!motion.matches) root.classList.add('cs-reveal-ready');

  const initialize = () => {
    try {
      const main = document.querySelector('.cs-main');
      if (!main) {
        root.classList.remove('cs-reveal-ready');
        return;
      }
      const targets = new Map();
      const played = new Set();
      const counted = new Set();
      const counters = new Map();
      const chartAnimations = new Set();
      let counterFrame = 0;

      const register = (selector, delay = 0, stagger = 0) => {
        main.querySelectorAll(selector).forEach((element, index) => {
          targets.set(element, delay + index * stagger);
        });
      };
      register('.cs-hero-copy.cs-scroll-reveal, .cs-section-header, .cs-deposit-header, .cs-redesign-header, .cs-consent-header, .uni-review-header');
      register('.cs-overview-intro, .cs-deposit-preview, .cs-redesign-preview, .cs-consent-preview, .uni-overview .cs-metadata, .uni-prototype-grid', 100);
      register('.cs-milestone', 100, 100);
      register('.cs-voc-intro');
      register('.cs-voc-process > .cs-voc-process-card', 100, 100);
      register('.cs-voc-chart', 100);
      register('.cs-voc-issue-group', 250, 100);
      register('.cs-voc-card, .uni-findings-grid > .cs-voc-process-card', 300, 100);
      register('.cs-voc-insight');
      register('.cs-deposit-problem', 200, 100);
      register('.uni-sampling-transition');
      register('.cs-deposit-quote', 200, 100);
      register('.cs-redesign-card:not(.uni-sampling-redesign .cs-redesign-card)', 200, 100);
      register('.uni-sampling-redesign .cs-redesign-card', 200, 100);
      register('.cs-consent-problem-layout > article', 200, 100);
      register('.cs-consent-quote', 200, 100);
      register('.cs-consent-solutions > article', 200, 100);
      register('.uni-research-header.cs-scroll-reveal');
      register('.uni-research-panel.cs-scroll-reveal', 100, 100);
      register('.uni-survey .detail-block.cs-scroll-reveal, .uni-survey .media-detail__visual.cs-scroll-reveal, .uni-survey .media-detail__content.cs-scroll-reveal', 100);

      // Keep the exact strings from the document as the authoritative final values.
      const metrics = new Map([...main.querySelectorAll(
        '.cs-voc-chart-total, .cs-voc-issue-heading strong, .cs-voc-issue-list dd'
      )].map(element => [element, element.textContent]));

      const finishCounters = () => {
        cancelAnimationFrame(counterFrame);
        counterFrame = 0;
        counters.clear();
        metrics.forEach((text, element) => { element.textContent = text; });
      };
      const tickCounters = time => {
        counters.forEach((counter, element) => {
          const progress = Math.max(0, Math.min(1, (time - counter.start) / 1000));
          // Ease out without changing the original final formatting or data.
          const text = progress === 1 ? counter.text : String(Math.floor(
            counter.value * (1 - Math.pow(1 - progress, 3))
          ));
          if (element.textContent !== text) element.textContent = text;
          if (progress === 1) counters.delete(element);
        });
        counterFrame = counters.size ? requestAnimationFrame(tickCounters) : 0;
      };
      const countMetrics = (target, delay) => {
        metrics.forEach((text, element) => {
          if (!target.contains(element) || counted.has(element)) return;
          counted.add(element);
          const value = Number(text.trim().replace(/\+$/, ''));
          if (!Number.isFinite(value)) return;
          counters.set(element, { text, value, start: performance.now() + delay });
        });
        if (counters.size && !counterFrame) counterFrame = requestAnimationFrame(tickCounters);
      };
      const drawChart = target => {
        const sweep = target.matches('.cs-voc-chart') && target.querySelector('.cs-voc-chart-sweep');
        const curve = target.matches('.uni-research-panel') && target.querySelector('.uni-journey-curve');
        const graphic = sweep || curve;
        if (!graphic?.animate) return;
        const keyframes = sweep
          ? [{ strokeDasharray: '0 96' }, { strokeDasharray: '96 0' }]
          : [{ clipPath: 'inset(-4px 100% -4px -4px)' }, { clipPath: 'inset(-4px)' }];
        const animation = graphic.animate(keyframes, {
          duration: 1000,
          delay: sweep ? 100 : targets.get(target),
          easing: 'ease-out',
          fill: 'backwards'
        });
        chartAnimations.add(animation);
        animation.onfinish = () => {
          animation.cancel();
          chartAnimations.delete(animation);
        };
      };

      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.18) return;
          const target = entry.target;
          observer.unobserve(target);
          if (played.has(target)) return;
          played.add(target);
          if (motion.matches) {
            target.classList.add('cs-reveal-played');
            return;
          }
          try {
            target.style.animationDelay = `${targets.get(target)}ms`;
            target.classList.add('cs-reveal-played', 'cs-reveal-playing');
            drawChart(target);
            countMetrics(target, target.matches('.cs-voc-chart') ? 200 : targets.get(target));
          } catch {
            // Failed animation enhancement must never hide content or change metrics.
            observer.disconnect();
            root.classList.remove('cs-reveal-ready');
            targets.forEach((delay, element) => {
              played.add(element);
              element.classList.add('cs-reveal-played');
              element.classList.remove('cs-reveal-playing');
              element.style.removeProperty('animation-delay');
            });
            finishCounters();
            chartAnimations.forEach(animation => animation.cancel());
            chartAnimations.clear();
          }
        });
      }, { threshold: 0.18 });

      main.addEventListener('animationend', event => {
        if (event.animationName !== 'cs-scroll-in') return;
        const target = event.target.closest('.cs-reveal-playing');
        target?.classList.remove('cs-reveal-playing');
        target?.style.removeProperty('animation-delay');
      });
      const configure = () => {
        observer.disconnect();
        if (motion.matches) {
          root.classList.remove('cs-reveal-ready');
          targets.forEach((delay, element) => {
            played.add(element);
            element.classList.add('cs-reveal-played');
            element.classList.remove('cs-reveal-playing');
            element.style.removeProperty('animation-delay');
          });
          finishCounters();
          chartAnimations.forEach(animation => animation.cancel());
          chartAnimations.clear();
        } else {
          targets.forEach((delay, element) => {
            if (!played.has(element)) observer.observe(element);
          });
        }
      };
      configure();
      motion.addEventListener('change', configure);
    } catch {
      // If setup fails, remove the early opt-in so no content remains hidden.
      root.classList.remove('cs-reveal-ready');
    }
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})();
