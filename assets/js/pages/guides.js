import { el } from '../core/html.js';
import { loadGames } from '../core/games.js';
import { HUBS, hubRow, skeletonHub } from '../components/hub-row.js';
import { mountChrome } from '../components/chrome.js';

const list = document.getElementById('games');
const note = document.getElementById('note');

mountChrome({ root: '../' });
list.replaceChildren(...skeletonHub(4));

try {
  const data = await loadGames();
  const games = data.games.filter(game => game.guide);
  note.textContent = games.length ? HUBS.guides.note : 'No guides yet.';
  list.replaceChildren(...games.map((game, index) => hubRow(game, index, HUBS.guides)));
} catch {
  list.replaceChildren(el('li', { className: 'note', textContent: 'The game list could not be loaded. Try again in a moment.' }));
}