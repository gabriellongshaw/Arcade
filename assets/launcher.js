const list = document.getElementById('games');
const filter = document.getElementById('filter');
const empty = document.getElementById('empty');

const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  kids.flat().forEach(k => node.append(k));
  return node;
};

function card(game) {
  const link = el('a', { href: game.url });
  link.style.setProperty('--accent', game.accent || '#888');
  if (game.dark) link.style.setProperty('--tile', game.dark);
  link.append(
    el('div', { className: 'icon' }, el('img', { src: game.icon, alt: '', width: 64, height: 64, loading: 'lazy' })),
    el('div', {}, el('h2', { textContent: game.name }), el('p', { className: 'tag', textContent: game.tagline || '' })),
    el('p', { className: 'desc', textContent: game.description || '' }),
    el('div', { className: 'chips' }, (game.tags || []).map(t => el('span', { textContent: t }))),
    el('span', { className: 'play', textContent: `Play ${game.name} →` })
  );
  const item = el('li', { className: 'game' }, link);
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
  list.replaceChildren(...data.games.map(card));
  if (data.games.length > 6) {
    filter.hidden = false;
    filter.addEventListener('input', show);
  }
} catch {
  list.replaceChildren(el('li', { className: 'note', textContent: 'The game list could not be loaded. Try again in a moment.' }));
}