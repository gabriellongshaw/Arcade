export const COLOR = /^#[0-9a-f]{6}$/i;

export function theme(game) {
  const accent = COLOR.test(game.accent) ? game.accent : '#10b981';
  const pick = (value, fallback) => (COLOR.test(value) ? value : fallback);
  return {
    '--accent': accent,
    '--strong': pick(game.strong, accent),
    '--light': pick(game.light, `color-mix(in srgb, ${accent} 8%, white)`),
    '--dark': pick(game.dark, '#12161a')
  };
}

export function applyTheme(node, game) {
  for (const [name, value] of Object.entries(theme(game))) node.style.setProperty(name, value);
}

export async function loadGames() {
  const res = await fetch(new URL('../../../games.json', import.meta.url), { cache: 'no-cache' });
  if (!res.ok) throw new Error('games.json');
  return res.json();
}