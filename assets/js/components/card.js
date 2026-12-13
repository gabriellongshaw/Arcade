import { el } from '../core/html.js';
import { applyTheme } from '../core/games.js';
import { ARROW } from './icons.js';

const reveal = img => {
  const show = () => img.classList.add('loaded');
  if (img.complete) show();
  else {
    img.addEventListener('load', show, { once: true });
    img.addEventListener('error', show, { once: true });
  }
  return img;
};

export function gameCard(game, index) {
  const article = el('article', { className: 'card' });
  applyTheme(article, game);

  const stage = el('a', { className: 'stage', href: game.url, tabIndex: -1 });
  stage.setAttribute('aria-hidden', 'true');
  const preview = game.preview;
  if (preview && preview.light) {
    const picture = el('picture');
    if (preview.dark) picture.append(el('source', { media: '(prefers-color-scheme: dark)', srcset: preview.dark }));
    picture.append(reveal(el('img', { src: preview.light, alt: '', width: 800, height: 380, loading: index ? 'lazy' : 'eager' })));
    stage.append(picture);
  } else {
    stage.classList.add('empty');
    stage.append(reveal(el('img', { src: game.icon, alt: '', width: 84, height: 84 })));
  }

  const icon = el('img', { className: 'icon', src: game.icon, alt: '', width: 48, height: 48, loading: 'lazy' });
  const play = el('a', { className: 'button play', href: game.url }, `Play ${game.name}`);
  play.insertAdjacentHTML('beforeend', ARROW);
  const actions = el('div', { className: 'actions' });
  if (game.about) actions.append(el('a', { className: 'secondary-button about', href: game.about, textContent: 'About' }));
  actions.append(play);

  article.append(
    stage,
    el(
      'div',
      { className: 'info' },
      el('div', { className: 'head' }, icon, el('div', {}, el('h2', { textContent: game.name }), el('p', { className: 'tag', textContent: game.tagline || '' }))),
      el('p', { className: 'desc', textContent: game.description || '' }),
      el('div', { className: 'foot' }, el('div', { className: 'chips' }, (game.tags || []).map(tag => el('span', { textContent: tag }))), actions)
    )
  );
  const item = el('li', { className: 'game' }, article);
  item.style.setProperty('--i', index);
  item.dataset.search = `${game.name} ${game.tagline || ''} ${(game.tags || []).join(' ')}`.toLowerCase();
  return item;
}

export function skeletonCards(count) {
  return Array.from({ length: count }, (_, index) => {
    const card = el('article', { className: 'card skeleton', ariaHidden: 'true' }, el('div', { className: 'stage' }), el('div', { className: 'info' }, el('span'), el('span'), el('span')));
    const item = el('li', { className: 'game' }, card);
    item.style.setProperty('--i', index);
    return item;
  });
}