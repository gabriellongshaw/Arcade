import { scene } from './scenes.js';

const list = document.getElementById('games');
const filter = document.getElementById('filter');
const empty = document.getElementById('empty');
const count = document.getElementById('count');

const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  kids.flat().forEach(k => node.append(k));
  return node;
};

const ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const COLOR = /^#[0-9a-f]{6}$/i;

function theme(game) {
  const accent = COLOR.test(game.accent) ? game.accent : '#10b981';
  const pick = (value, fallback) => (COLOR.test(value) ? value : fallback);
  return {
    '--accent': accent,
    '--strong': pick(game.strong, accent),
    '--light': pick(game.light, `color-mix(in srgb, ${accent} 8%, white)`),
    '--dark': pick(game.dark, '#12161a')
  };
}

function card(game, index) {
  const link = el('a', { className: 'card', href: game.url });
  for (const [name, value] of Object.entries(theme(game))) link.style.setProperty(name, value);

  const stage = el('div', { className: 'stage' });
  stage.innerHTML = scene(game.scene);
  stage.append(el('span', { className: 'badge' }, el('img', { src: game.icon, alt: '', width: 56, height: 56, loading: 'lazy' })));

  const play = el('span', { className: 'button play' }, `Play ${game.name}`);
  play.insertAdjacentHTML('beforeend', ARROW);

  link.append(
    stage,
    el(
      'div',
      { className: 'info' },
      el('h2', { textContent: game.name }),
      el('p', { className: 'tag', textContent: game.tagline || '' }),
      el('p', { className: 'desc', textContent: game.description || '' }),
      el('div', { className: 'foot' }, el('div', { className: 'chips' }, (game.tags || []).map(t => el('span', { textContent: t }))), play)
    )
  );
  const item = el('li', { className: 'game' }, link);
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
  const data = await (await fetch('games.json', { cache: 'no-cache' })).json();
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