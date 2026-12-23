import { el } from '../core/html.js';
import { loadGames } from '../core/games.js';
import { setShown, countTo } from '../core/motion.js';
import { gameCard, skeletonCards } from '../components/card.js';
import { mountChrome } from '../components/chrome.js';

const list = document.getElementById('games');
const filter = document.getElementById('filter');
const empty = document.getElementById('empty');
const count = document.getElementById('count');

mountChrome({ root: '' });
list.replaceChildren(...skeletonCards(4));

function show() {
  const query = filter.value.trim().toLowerCase();
  let shown = 0;
  for (const item of list.children) {
    const match = !query || item.dataset.search.includes(query);
    setShown(item, match);
    shown += match;
  }
  empty.hidden = shown > 0;
  if (scrollY > 0 && list.getBoundingClientRect().top < 0) scrollTo(0, 0);
}

try {
  const data = await loadGames();
  document.getElementById('title').textContent = data.title || 'Arcade';
  document.getElementById('tagline').textContent = data.tagline || '';
  countTo(count, data.games.length, { suffix: data.games.length === 1 ? ' game' : ' games' });
  list.replaceChildren(...data.games.map(gameCard));
  if (data.games.length > 6) {
    filter.hidden = false;
    filter.addEventListener('input', show);
  }
} catch {
  list.replaceChildren(el('li', { className: 'note', textContent: 'The game list could not be loaded. Try again in a moment.' }));
}