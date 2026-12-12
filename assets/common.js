export const COLOR = /^#[0-9a-f]{6}$/i;

export const ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

export const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  kids.flat().forEach(k => node.append(k));
  return node;
};

const WORLD_KEYS = ['skyTop', 'skyBottom', 'far', 'mid', 'ground', 'line', 'hero', 'heroDark', 'hazard', 'hazardDark', 'hazardLight', 'visor', 'scarf', 'board', 'edge', 'cell', 'cellAlt', 'piece1', 'piece2'];
const kebab = key => key.replace(/[A-Z]/g, m => `-${m.toLowerCase()}`);

function worldVars(world) {
  const vars = {};
  if (!world || typeof world !== 'object') return vars;
  const night = world.night && typeof world.night === 'object' ? world.night : {};
  for (const key of WORLD_KEYS) {
    const day = COLOR.test(world[key]) ? world[key] : null;
    const dark = COLOR.test(night[key]) ? night[key] : day;
    if (day) vars[`--d-${kebab(key)}`] = day;
    if (dark) vars[`--n-${kebab(key)}`] = dark;
  }
  return vars;
}

export function theme(game) {
  const accent = COLOR.test(game.accent) ? game.accent : '#10b981';
  const pick = (value, fallback) => (COLOR.test(value) ? value : fallback);
  return {
    '--accent': accent,
    '--strong': pick(game.strong, accent),
    '--light': pick(game.light, `color-mix(in srgb, ${accent} 8%, white)`),
    '--dark': pick(game.dark, '#12161a'),
    ...worldVars(game.world)
  };
}

export function applyTheme(node, game) {
  for (const [name, value] of Object.entries(theme(game))) node.style.setProperty(name, value);
}

export async function loadGames() {
  const res = await fetch(new URL('../games.json', import.meta.url), { cache: 'no-cache' });
  if (!res.ok) throw new Error('games.json');
  return res.json();
}