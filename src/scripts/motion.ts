import { initTrainRail } from './train';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initMotion() {
  initTrainRail();

  if (reduceMotion) {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
    return;
  }

  document.querySelectorAll('[data-hero-reveal]').forEach((el, index) => {
    const node = el as HTMLElement;
    node.style.transitionDelay = `${80 + index * 90}ms`;
    requestAnimationFrame(() => node.classList.add('is-in'));
  });

  const days = document.querySelectorAll('[data-day-reveal]');
  if (!('IntersectionObserver' in window) || days.length === 0) {
    days.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        const index = Number(el.dataset.dayReveal ?? 0);
        el.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
        el.classList.add('is-in');
        observer.unobserve(el);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.15 },
  );

  days.forEach((el) => observer.observe(el));
}

initMotion();
