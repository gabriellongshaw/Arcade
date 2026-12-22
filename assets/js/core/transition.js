const LEAVE_MS = 200;
let leaving = false;

export function initPageFadeIn() {
  document.documentElement.classList.add('ready');
  requestAnimationFrame(() => {
    document.body.style.opacity = '1';
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    leaving = false;
    document.body.classList.remove('leaving');
    document.body.style.opacity = '1';
    document.getAnimations().forEach(animation => {
      if (animation.animationName) {
        animation.cancel();
        animation.play();
      }
    });
  });
}

export function navigateTo(url) {
  if (leaving) return;
  leaving = true;
  document.body.classList.add('leaving');
  document.body.style.opacity = '0';
  setTimeout(() => {
    window.location.href = url;
  }, LEAVE_MS);
}

export function navigateBack(fallback) {
  if (window.history.length <= 1) {
    navigateTo(fallback);
    return;
  }
  if (leaving) return;
  leaving = true;
  document.body.classList.add('leaving');
  document.body.style.opacity = '0';
  setTimeout(() => window.history.back(), LEAVE_MS);
}

export function fadeLinks() {
  document.addEventListener('click', event => {
    const link = event.target.closest && event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if ((link.target && link.target !== '_self') || link.hasAttribute('download')) return;
    const url = new URL(link.href, window.location.href);
    if (!/^https?:$/.test(url.protocol)) return;
    if (url.origin === window.location.origin && url.pathname === window.location.pathname && url.search === window.location.search) return;
    event.preventDefault();
    navigateTo(url.href);
  });
}
let blocks = () => false;
let allowed = false;

export const isAllowedToLeave = () => allowed;

export function guard(shouldBlock) {
  blocks = shouldBlock;
  window.addEventListener('beforeunload', event => {
    if (!blocks()) return;
    event.preventDefault();
    event.returnValue = '';
  });
  document.addEventListener(
    'click',
    event => {
      const link = event.target.closest && event.target.closest('a[href]');
      if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || link.target === '_blank' || !blocks()) return;
      if (window.confirm('Leave without saving your changes?')) allowed = true;
      else event.preventDefault();
    },
    true
  );
}
