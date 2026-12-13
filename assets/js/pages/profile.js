import { el } from '../core/html.js';
import { loadGames } from '../core/games.js';
import { HUBS, hubRow, skeletonHub } from '../components/hub-row.js';
import { mountChrome } from '../components/chrome.js';

const list = document.getElementById('games');
const note = document.getElementById('note');

mountChrome({ root: '../' });
list.replaceChildren(...skeletonHub(2));

try {
  const data = await loadGames();
  const games = data.games.filter(game => game.account);
  note.textContent = games.length ? HUBS.profile.note : 'No game has an account yet.';
  list.replaceChildren(...games.map((game, index) => hubRow(game, index, HUBS.profile)));
} catch {
  list.replaceChildren(el('li', { className: 'note', textContent: 'The game list could not be loaded. Try again in a moment.' }));
}