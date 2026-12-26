import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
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
  if (g.guide !== undefined && typeof g.guide !== 'boolean') problems.push(`${g.id}: guide must be true or false`);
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

for (const file of [
  '404.html',
  'assets/fonts/ProductSans-Regular.ttf',
  'assets/css/fonts.css',
  'assets/css/animations.css',
  'assets/css/components/buttons.css',
  'assets/css/components/account.css',
  'assets/css/components/settings.css',
  'assets/js/core/cloud.js',
  'assets/js/core/graphics.js',
  'assets/js/core/motion.js',
  'assets/js/components/blur-setting.js',
  'assets/js/site/auth.js',
  'assets/js/site/account.js',
  'platform.lock.json',
  'version.json',
  'assets/css/components/friends.css',
  'assets/css/components/player.css',
  'assets/js/core/privacy.js',
  'assets/js/components/ui.js',
  'assets/js/components/nav-menu.js',
  'assets/css/components/nav-menu.css',
  'assets/js/components/update-toast.js'
]) {
  if (!existsSync(file)) problems.push(`${file} is missing. Run npm run platform to fetch it.`);
}
if (existsSync('platform.registry.json')) {
  const registry = JSON.parse(readFileSync('platform.registry.json', 'utf8'));
  for (const game of registry.games) {
    if (!seen.has(game.id)) problems.push(`${game.id} is in the platform registry but not in games.json`);
    if (!game.apiUrl) continue;
    for (const page of ['index.html', 'profile/index.html', 'settings/index.html', 'guides/index.html']) {
      if (!readFileSync(page, 'utf8').includes(` ${new URL(game.apiUrl).origin}`)) problems.push(`${page}: the Content-Security-Policy does not allow the ${game.id} API`);
    }
  }
}
const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'));
for (const icon of manifest.icons) if (!existsSync(icon.src)) problems.push(`manifest.json: ${icon.src} not found`);

for (const page of ['index.html', 'profile/index.html', 'settings/index.html', 'guides/index.html']) {
  const html = readFileSync(page, 'utf8');
  if (!html.includes('id="account"')) problems.push(`${page}: missing the account container`);
  if (!html.includes('class="bar-blur"')) problems.push(`${page}: missing the bar blur layers`);
  if (!html.includes('https://www.gstatic.com')) problems.push(`${page}: the Content-Security-Policy does not allow Firebase sign-in`);
  if (/aria-label="Profile"/.test(html)) problems.push(`${page}: Profile belongs in the account menu, not the top bar`);
  if (!/<script type="module" src="[^"]*assets\/js\/pages\/[a-z]+\.js">/.test(html)) problems.push(`${page}: missing its page script in assets/js/pages/`);
  for (const [, ref] of html.matchAll(/(?:href|src)="([^"#?]+)"/g)) {
    if (/^(https?:|data:|mailto:)/.test(ref) || ref.endsWith('/')) continue;
    if (!existsSync(join(dirname(page), ref))) problems.push(`${page}: ${ref} not found`);
  }
}

function walk(file, from, seen) {
  if (seen.has(file)) return;
  seen.add(file);
  if (!existsSync(file)) {
    problems.push(`${from} imports ${file}, which is missing`);
    return;
  }
  for (const [, ref] of readFileSync(file, 'utf8').matchAll(/(?:from|import)\s+['"](\.[^'"]+)['"]/g)) walk(join(dirname(file), ref), file, seen);
}
const visited = new Set();
for (const script of ['home', 'profile', 'settings', 'guides']) walk(`assets/js/pages/${script}.js`, "index", visited);

console.log(problems.length ? problems.join('\n') : `games.json ok (${data.games.length} games)`);
process.exit(problems.length ? 1 : 0);