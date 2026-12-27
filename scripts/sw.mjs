import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PAGES = ['index.html', 'profile/index.html', 'settings/index.html', 'guides/index.html'];
const EXTRA = ['games.json', 'manifest.json', 'version.json', 'platform.lock.json'];

const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry => (entry.name.startsWith('.') ? [] : entry.isDirectory() ? walk(join(dir, entry.name)) : [`${dir}/${entry.name}`]));

const files = [...PAGES, ...EXTRA, ...walk('assets')].sort();
const hash = createHash('sha1');
files.forEach(file => hash.update(file).update(readFileSync(file)));
const version = hash.digest('hex').slice(0, 12);

writeFileSync('sw.js', `const PREFIX = 'arcade-';
const CACHE = PREFIX + '${version}';
const PRECACHE = ${JSON.stringify(files)};
const SCOPE = self.registration.scope;

const keyFor = url => {
  const u = new URL(url);
  u.search = '';
  u.hash = '';
  if (u.pathname.endsWith('/')) u.pathname += 'index.html';
  return u.href;
};

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => Promise.all(PRECACHE.map(async path => {
    const url = new URL(path, SCOPE).href;
    const res = await fetch(url, { cache: 'reload' });
    if (!res.ok) throw new Error(path);
    await cache.put(url, res);
  }))));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(SCOPE) || request.url.includes('/api/')) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const key = keyFor(request.url);
    if (request.mode === 'navigate') {
      try {
        return await fetch(request);
      } catch {
        return (await cache.match(key)) || (await cache.match(new URL('index.html', SCOPE).href)) || Response.error();
      }
    }
    return (await cache.match(key)) || fetch(request);
  }));
});`);
console.log(`sw.js ${version}: ${files.length} files`);