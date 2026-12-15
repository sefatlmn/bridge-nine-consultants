import { useLayoutEffect, type RefObject } from 'react';
import { parseCssDuration } from './duration';

/** Content never depends on animation to be visible. The header and portaled
 * dialogs are outside this scope; only the route's main content is animated. */
export function usePageMotion(
  containerRef: RefObject<HTMLDivElement | null>,
  transitionKey: string,
) {
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const animations = new Set<Animation>();
    let observer: IntersectionObserver | undefined;
    const rootStyle = getComputedStyle(container);
    const duration = (property: string, fallback: number) =>
      parseCssDuration(rootStyle.getPropertyValue(property), fallback);
    const easing = rootStyle.getPropertyValue('--motion-ease').trim() || 'ease-out';

    function fade(element: HTMLElement, milliseconds: number) {
      if (preference.matches || typeof element.animate !== 'function') return;
      const animation = element.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: milliseconds, easing },
      );
      animations.add(animation);
      const release = () => animations.delete(animation);
      animation.onfinish = release;
      animation.oncancel = release;
    }

    const main = container.querySelector<HTMLElement>('main');
    if (main) fade(main, duration('--motion-page-duration', 320));

    if (!preference.matches && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const element = entry.target as HTMLElement;
          observer?.unobserve(element);
          element.dataset.motionRevealed = 'true';
          // Keep a full-width section's background steady; reveal its content.
          const content = element.querySelector<HTMLElement>(':scope > .section-inner') ?? element;
          fade(content, duration('--motion-reveal-duration', 420));
        });
      }, { threshold: 0, rootMargin: '0px 0px -24px 0px' });

      container.querySelectorAll<HTMLElement>('[data-scroll-reveal]').forEach(element => {
        if (element.dataset.motionRevealed === 'true') return;
        const bounds = element.getBoundingClientRect();
        // Initial viewport is handled by the page fade, never a second reveal.
        if (bounds.top < window.innerHeight && bounds.bottom > 0) {
          element.dataset.motionRevealed = 'true';
        } else if (bounds.top >= window.innerHeight) {
          observer?.observe(element);
        }
      });
    }

    const stop = () => {
      observer?.disconnect();
      animations.forEach(animation => animation.cancel());
      animations.clear();
    };
    const onPreferenceChange = () => {
      if (preference.matches) stop();
    };
    preference.addEventListener('change', onPreferenceChange);
    return () => {
      stop();
      preference.removeEventListener('change', onPreferenceChange);
    };
  }, [containerRef, transitionKey]);
}
