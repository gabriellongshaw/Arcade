import { existsSync, readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync('games.json', 'utf8'));
const problems = [];
const seen = new Set();
const hex = /^#[0-9a-f]{6}$/i;
const SCENES = ['runner', 'flapper', 'drop', 'flip'];
for (const g of data.games) {
  if (!/^[a-z][a-z0-9]*$/.test(g.id || '')) problems.push(`bad id "${g.id}"`);
  if (seen.has(g.id)) problems.push(`duplicate id "${g.id}"`);
  seen.add(g.id);
  for (const key of ['name', 'tagline', 'url', 'icon', 'accent']) if (!g[key]) problems.push(`${g.id}: missing ${key}`);
  if (g.url && !/^https:\/\//.test(g.url)) problems.push(`${g.id}: url must be https`);
  for (const key of ['accent', 'strong', 'light', 'dark']) if (g[key] && !hex.test(g[key])) problems.push(`${g.id}: ${key} must be #rrggbb`);
  if (g.account !== undefined && typeof g.account !== 'boolean') problems.push(`${g.id}: account must be true or false`);
  if (g.about && !/^https:\/\//.test(g.about)) problems.push(`${g.id}: about must be an https:// link`);
  if (g.world) {
    const keys = ['skyTop', 'skyBottom', 'far', 'mid', 'ground', 'line', 'hero', 'heroDark', 'hazard', 'hazardDark', 'hazardLight', 'visor', 'scarf', 'board', 'edge', 'cell', 'cellAlt', 'piece1', 'piece2'];
    for (const [side, set] of [['world', g.world], ['world.night', g.world.night || {}]]) {
      for (const key of keys) if (set[key] && !hex.test(set[key])) problems.push(`${g.id}: ${side}.${key} must be #rrggbb`);
    }
  }
  if (g.modes) {
    if (!Array.isArray(g.modes) || g.modes.length > 2) problems.push(`${g.id}: modes must be a list of at most 2`);
    else for (const m of g.modes) {
      if (!m.name) problems.push(`${g.id}: every mode needs a name`);
      if (m.view && !['side', 'behind'].includes(m.view)) problems.push(`${g.id}: mode view \"${m.view}\" must be side or behind`);
    }
  }
  if (g.scene && !SCENES.includes(g.scene)) problems.push(`${g.id}: scene "${g.scene}" is not one of ${SCENES.join(', ')} (leave it out for the generic scene)`);
  if (g.icon && !existsSync(g.icon)) problems.push(`${g.id}: icon ${g.icon} not found`);
}

for (const file of ['404.html', 'assets/css/fonts.css', 'assets/css/components/buttons.css', 'assets/fonts/ProductSans-Regular.ttf']) {
  if (!existsSync(file)) problems.push(`${file} is missing. Run npm run platform to fetch it.`);
}
if (existsSync('platform.registry.json')) {
  const registry = JSON.parse(readFileSync('platform.registry.json', 'utf8'));
  for (const game of registry.games) if (!seen.has(game.id)) problems.push(`${game.id} is in the platform registry but not in games.json`);
}
console.log(problems.length ? problems.join('\n') : `games.json ok (${data.games.length} games)`);
process.exit(problems.length ? 1 : 0);