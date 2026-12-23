import { el } from '../core/html.js';

const bar = shape => el('span', { className: `sk ${shape}` });

export const rowSkeleton = () => el('div', { className: 'blocked-row', ariaHidden: 'true' }, bar('sk-dot'), bar('sk-line'));

export function editorSkeleton() {
  const profile = el('div', { className: 'friend-card', ariaHidden: 'true' }, bar('sk-avatar'), bar('sk-pill'), bar('sk-input'), bar('sk-input'));
  const privacy = el(
    'div',
    { className: 'friend-card setting-card', ariaHidden: 'true' },
    Array.from({ length: 5 }, () => el('div', { className: 'setting-row' }, el('span', { className: 'setting-text' }, bar('sk-line'), bar('sk-line short')), bar('sk-toggle')))
  );
  return [profile, privacy];
}
