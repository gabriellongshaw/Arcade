import { el } from '../core/html.js';
import { applyTheme } from '../core/games.js';
import { ARROW } from './icons.js';

export const HUBS = {
  profile: {
    note: 'Pick a game to see your stats and friends there.',
    links: [['Profile', 'profile/'], ['Friends', 'friends/']]
  },
  guides: {
    note: 'Rules, controls and tips for every game.',
    links: [['How to play', 'guide/']]
  },
  settings: {
    note: 'Sound, graphics and controls are kept per game. Pick a game to change them.',
    links: [['Settings', 'settings/']]
  }
};

export function hubRow(game, index, kind, root = '../') {
  const article = el('article', { className: 'card hub-card' });
  applyTheme(article, game);
  const links = kind.links.map(([label, path], position) => {
    const link = el('a', { className: position === 0 ? 'button play' : 'secondary-button', href: `${game.url}${path}` }, label);
    if (position === 0) link.insertAdjacentHTML('beforeend', ARROW);
    return link;
  });
  article.append(
    el('img', { className: 'icon', src: `${root}${game.icon}`, alt: '', width: 48, height: 48 }),
    el('div', { className: 'hub-text' }, el('h2', { textContent: game.name }), el('p', { className: 'tag', textContent: game.tagline || '' })),
    el('div', { className: 'actions' }, links)
  );
  const item = el('li', { className: 'game' }, article);
  item.style.setProperty('--i', index);
  return item;
}

export function skeletonHub(count) {
  return Array.from({ length: count }, (_, index) => {
    const card = el('article', { className: 'card hub-card skeleton', ariaHidden: 'true' }, el('span', { className: 'hub-sk' }));
    const item = el('li', { className: 'game' }, card);
    item.style.setProperty('--i', index);
    return item;
  });
}