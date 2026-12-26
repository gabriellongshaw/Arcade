import { el } from '../core/html.js';

const SECTIONS = [
  ['Play', [
    { id: 'home', label: 'Games', hint: 'Every game in the Arcade', path: '' },
    { id: 'guides', label: 'How to play', hint: 'Rules, controls and tips', path: 'guides/' }
  ]],
  ['You', [
    { id: 'profile', label: 'Profile', hint: 'Name, photo and privacy', path: 'profile/' },
    { id: 'settings', label: 'Settings', hint: 'Blur effects and game settings', path: 'settings/' }
  ]],
  ['About', [
    { label: 'What\u2019s new', hint: 'Arcade releases', href: 'https://github.com/gabriellongshaw/Arcade/releases' },
    { label: 'Source code', hint: 'The Arcade on GitHub', href: 'https://github.com/gabriellongshaw/Arcade' },
    { label: 'Gabriel Longshaw', hint: 'Made these games. Visit the website', href: 'https://www.gabriellongshaw.co.uk', name: true }
  ]]
];

function row(item, current, root) {
  const external = Boolean(item.href);
  const link = el('a', { className: 'menu-row', href: item.href || `${root}${item.path}` || './' });
  if (external) Object.assign(link, { target: '_blank', rel: 'noopener' });
  if (item.id === current) link.setAttribute('aria-current', 'page');
  const arrow = el('span', { className: 'menu-arrow', textContent: external ? '\u2197' : '\u203a', ariaHidden: 'true' });
  link.append(
    el('span', { className: 'menu-name' }, el('span', { className: item.name ? 'menu-credit' : '', textContent: item.label }), el('small', { textContent: item.hint })),
    arrow
  );
  return link;
}

export function mountMenu(button, { root = '' } = {}) {
  if (!button) return;
  const current = document.body.dataset.page || 'home';
  const closeButton = el('button', { className: 'icon-button', type: 'button', ariaLabel: 'Close menu' });
  closeButton.innerHTML =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const body = el(
    'nav',
    { className: 'menu-body', ariaLabel: 'Menu' },
    SECTIONS.map(([heading, items]) => el('section', { className: 'menu-section' }, el('h3', { textContent: heading }), items.map(item => row(item, current, root))))
  );
  const dialog = el('dialog', { className: 'menu' }, el('div', { className: 'menu-head' }, el('h2', { id: 'menu-title', textContent: 'Menu' }), closeButton), body);
  dialog.setAttribute('aria-labelledby', 'menu-title');
  document.body.append(dialog);

  let timer = 0;
  const finish = () => {
    clearTimeout(timer);
    dialog.classList.remove('closing');
    if (dialog.open) dialog.close();
  };
  const close = () => {
    if (!dialog.open || dialog.classList.contains('closing')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
    dialog.classList.add('closing');
    timer = setTimeout(finish, 180);
  };

  button.addEventListener('click', () => {
    if (dialog.open) return;
    dialog.showModal();
    body.scrollTop = 0;
    closeButton.focus();
  });
  closeButton.addEventListener('click', close);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('a[href]')) close();
  });
  window.addEventListener('pageshow', finish);
}