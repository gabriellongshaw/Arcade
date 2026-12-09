import { existsSync, readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync('games.json', 'utf8'));
const problems = [];
const seen = new Set();
for (const g of data.games) {
  if (!/^[a-z][a-z0-9]*$/.test(g.id || '')) problems.push(`bad id "${g.id}"`);
  if (seen.has(g.id)) problems.push(`duplicate id "${g.id}"`);
  seen.add(g.id);
  for (const key of ['name', 'tagline', 'url', 'icon', 'accent']) if (!g[key]) problems.push(`${g.id}: missing ${key}`);
  if (g.url && !/^https:\/\//.test(g.url)) problems.push(`${g.id}: url must be https`);
  if (g.accent && !/^#[0-9a-f]{6}$/i.test(g.accent)) problems.push(`${g.id}: accent must be #rrggbb`);
  if (g.icon && !existsSync(g.icon)) problems.push(`${g.id}: icon ${g.icon} not found`);
}
console.log(problems.length ? problems.join('\n') : `games.json ok (${data.games.length} games)`);
process.exit(problems.length ? 1 : 0);