import { el } from '../core/html.js';

const SEMVER = /^\d+\.\d+\.\d+$/;
const RELEASES = 'https://github.com/gabriellongshaw/Arcade/releases';

async function read(path, pick) {
  try {
    const res = await fetch(new URL(path, import.meta.url), { cache: 'no-cache' });
    if (!res.ok) return null;
    const version = pick(await res.json());
    return SEMVER.test(version) ? version : null;
  } catch {
    return null;
  }
}

export async function mountVersion(parent) {
  if (!parent) return;
  const [arcade, platform] = await Promise.all([
    read('../../../version.json', data => data.version),
    read('../../../platform.lock.json', data => data.platform.version)
  ]);
  if (!arcade) return;
  const link = el('a', { href: RELEASES, textContent: `Arcade v${arcade}`, target: '_blank', rel: 'noopener' });
  parent.append(el('p', { className: 'version-tag' }, link, platform ? ` \u00b7 Platform v${platform}` : ''));
}
