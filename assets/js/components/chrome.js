import { initGraphics } from '../core/graphics.js';
import { fadeLinks, initPageFadeIn, navigateTo } from '../core/transition.js';
import { mountAccount } from '../site/account.js';
import { startAccount } from '../core/account-store.js';
import { mountVersion } from './version.js';
import { mountMenu } from './menu.js';
import { watchForUpdates } from './update-watch.js';

const PRESSABLE = '.button, .leave-button';

function pressFeedback() {
  const set = (event, on) => {
    const node = event.target.closest && event.target.closest(PRESSABLE);
    if (node) node.classList.toggle('hover', on);
  };
  document.addEventListener('touchstart', event => set(event, true), { passive: true });
  document.addEventListener('touchend', event => set(event, false), { passive: true });
  document.addEventListener('touchcancel', event => set(event, false), { passive: true });
}

export function mountChrome({ root = '' } = {}) {
  initGraphics();
  initPageFadeIn();
  fadeLinks();
  pressFeedback();
  startAccount();
  watchForUpdates();
  mountVersion(document.querySelector('.ground'));
  mountMenu(document.getElementById('menu-button'), { root });
  mountAccount(document.getElementById('account'), { profileUrl: `${root}profile/`, navigate: navigateTo });
}