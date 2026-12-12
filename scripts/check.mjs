import { existsSync, readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync('games.json', 'utf8'));
const problems = [];
const seen = new Set();
const hex = /^#[0-9a-f]{6}$/i;
for (const g of data.games) {
  if (!/^[a-z][a-z0-9]*$/.test(g.id || '')) problems.push(`bad id "${g.id}"`);
  if (seen.has(g.id)) problems.push(`duplicate id "${g.id}"`);
  seen.add(g.id);
  for (const key of ['name', 'tagline', 'url', 'icon', 'accent']) if (!g[key]) problems.push(`${g.id}: missing ${key}`);
  if (g.url && !/^https:\/\//.test(g.url)) problems.push(`${g.id}: url must be https`);
  for (const key of ['accent', 'strong', 'light', 'dark']) if (g[key] && !hex.test(g[key])) problems.push(`${g.id}: ${key} must be #rrggbb`);
  if (g.account !== undefined && typeof g.account !== 'boolean') problems.push(`${g.id}: account must be true or false`);
  if (g.about && !/^https:\/\//.test(g.about)) problems.push(`${g.id}: about must be an https:// link`);
  if (g.preview) {
    for (const mode of ['light', 'dark']) {
      const file = g.preview[mode];
      if (file && !existsSync(file)) problems.push(`${g.id}: preview ${file} not found`);
    }
    if (!g.preview.light) problems.push(`${g.id}: preview needs a light image`);
  }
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