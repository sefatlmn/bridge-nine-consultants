type NavigationClick = {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
};

/** Let the browser handle new tabs/windows and other modified link clicks. */
export function isPlainNavigation(event: NavigationClick): boolean {
  return event.button === 0 && !event.defaultPrevented &&
    !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export function focusMainHeading() {
  const heading = document.querySelector<HTMLElement>('main h1');
  if (!heading) return;
  heading.tabIndex = -1;
  heading.classList.add('programmatic-focus-target');
  heading.focus({ preventScroll: true });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: getScrollBehavior(reducedMotion) });
}

export function getScrollBehavior(reducedMotion: boolean): ScrollBehavior {
  return reducedMotion ? 'instant' : 'smooth';
}

/** Call after a tip visibility change has committed, using the current refs. */
export function focusTipControl(
  visible: boolean,
  closeControl: Pick<HTMLElement, 'focus'> | null,
  reopenControl: Pick<HTMLElement, 'focus'> | null,
) {
  (visible ? closeControl : reopenControl)?.focus({ preventScroll: true });
}
