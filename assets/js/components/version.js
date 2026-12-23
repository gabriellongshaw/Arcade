import { el } from '../core/html.js';

const SEMVER = /^\d+\.\d+\.\d+$/;
const release = (repo, version) => `https://github.com/gabriellongshaw/${repo}/releases/tag/v${version}`;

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
  const link = (repo, name, version) => el('a', { href: release(repo, version), textContent: `${name} v${version}`, target: '_blank', rel: 'noopener' });
  const line = el('p', { className: 'version-tag' }, link('Arcade', 'Arcade', arcade));
  if (platform) line.append(' \u00b7 ', link('arcade-platform', 'Platform', platform));
  parent.append(line);
}
