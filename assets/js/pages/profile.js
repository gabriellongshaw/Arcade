import { el } from '../core/html.js';
import { loadGames } from '../core/games.js';
import { HUBS, hubRow, skeletonHub } from '../components/hub-row.js';
import { mountChrome } from '../components/chrome.js';
import { mountAccountEditor } from '../components/account-editor.js';

const list = document.getElementById('games');
const note = document.getElementById('note');
const intro = document.getElementById('intro');

mountChrome({ root: '../' });
mountAccountEditor(document.getElementById('editor'), note);
list.replaceChildren(...skeletonHub(2));

try {
  const data = await loadGames();
  const games = data.games.filter(game => game.account);
  intro.textContent = games.length ? HUBS.profile.note : 'No game has an account yet.';

  const from = games.find(game => game.id === new URLSearchParams(window.location.search).get('from'));
  if (from) {
    const back = document.querySelector('.bar > .leave-button');
    back.href = `${from.url}profile/`;
    back.setAttribute('aria-label', `Back to ${from.name}`);
    back.querySelector('.leave-label').textContent = from.name;
  }
  list.replaceChildren(...games.map((game, index) => hubRow(game, index, HUBS.profile)));
} catch {
  list.replaceChildren(el('li', { className: 'note', textContent: 'The game list could not be loaded. Try again in a moment.' }));
}