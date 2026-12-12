import { ARROW, el, applyTheme, loadGames } from './common.js';

const list = document.getElementById('games');
const filter = document.getElementById('filter');
const empty = document.getElementById('empty');
const count = document.getElementById('count');

function card(game, index) {
  const article = el('article', { className: 'card' });
  applyTheme(article, game);

  const stage = el('a', { className: 'stage', href: game.url, tabIndex: -1 });
  stage.setAttribute('aria-hidden', 'true');
  const preview = game.preview;
  if (preview && preview.light) {
    const picture = el('picture');
    if (preview.dark) picture.append(el('source', { media: '(prefers-color-scheme: dark)', srcset: preview.dark }));
    picture.append(el('img', { src: preview.light, alt: '', width: 800, height: 380, loading: index ? 'lazy' : 'eager' }));
    stage.append(picture);
  } else {
    stage.classList.add('empty');
    stage.append(el('img', { src: game.icon, alt: '', width: 84, height: 84 }));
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
      el('div', { className: 'foot' }, el('div', { className: 'chips' }, (game.tags || []).map(t => el('span', { textContent: t }))), actions)
    )
  );
  const item = el('li', { className: 'game' }, article);
  item.style.setProperty('--i', index);
  item.dataset.search = `${game.name} ${game.tagline || ''} ${(game.tags || []).join(' ')}`.toLowerCase();
  return item;
}

function show() {
  const q = filter.value.trim().toLowerCase();
  let shown = 0;
  for (const item of list.children) {
    const match = !q || item.dataset.search.includes(q);
    item.hidden = !match;
    shown += match;
  }
  empty.hidden = shown > 0;
}

try {
  const data = await loadGames();
  document.getElementById('title').textContent = data.title || 'Arcade';
  document.getElementById('tagline').textContent = data.tagline || '';
  count.textContent = `${data.games.length} ${data.games.length === 1 ? 'game' : 'games'}`;
  list.replaceChildren(...data.games.map(card));
  if (data.games.length > 6) {
    filter.hidden = false;
    filter.addEventListener('input', show);
  }
} catch {
  list.replaceChildren(el('li', { className: 'note', textContent: 'The game list could not be loaded. Try again in a moment.' }));
}