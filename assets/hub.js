import { ARROW, el, applyTheme, loadGames } from './common.js';

const KINDS = {
  profile: {
    note: 'Games with accounts share one sign-in. Pick a game to open your profile and friends there.',
    links: [['Profile', 'profile/'], ['Friends', 'friends/']]
  },
  settings: {
    note: 'Sound, graphics and controls are kept per game. Pick a game to change them.',
    links: [['Settings', 'settings/']]
  }
};

const kind = KINDS[document.body.dataset.page];
const list = document.getElementById('games');

function row(game, index) {
  const article = el('article', { className: 'card hub-card' });
  applyTheme(article, game);
  const links = kind.links.map(([label, path], i) => {
    const link = el('a', { className: i === 0 ? 'button play' : 'secondary-button', href: `${game.url}${path}` }, label);
    if (i === 0) link.insertAdjacentHTML('beforeend', ARROW);
    return link;
  });
  article.append(
    el('img', { className: 'icon', src: `../${game.icon}`, alt: '', width: 48, height: 48 }),
    el('div', { className: 'hub-text' }, el('h2', { textContent: game.name }), el('p', { className: 'tag', textContent: game.tagline || '' })),
    el('div', { className: 'actions' }, links)
  );
  const item = el('li', { className: 'game' }, article);
  item.style.setProperty('--i', index);
  return item;
}

try {
  const data = await loadGames();
  document.getElementById('note').textContent = kind.note;
  const games = data.games.filter(game => game.account);
  if (!games.length) document.getElementById('note').textContent = 'No game has an account yet.';
  list.replaceChildren(...games.map(row));
} catch {
  list.replaceChildren(el('li', { className: 'note', textContent: 'The game list could not be loaded. Try again in a moment.' }));
}