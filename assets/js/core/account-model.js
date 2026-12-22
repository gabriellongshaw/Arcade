import { cleanPrivacy, FIELDS } from './privacy.js';

const MODES = ['google', 'custom', 'none'];
const PRIVACY_KEYS = [...FIELDS, 'requests'];

const text = value => (typeof value === 'string' ? value : '');

export function fromServer(remote) {
  const data = remote && typeof remote === 'object' ? remote : {};
  return {
    username: text(data.username).toLowerCase(),
    displayName: text(data.displayName),
    photoMode: MODES.includes(data.photoMode) ? data.photoMode : 'google',
    photoData: text(data.photoData).startsWith('data:image/jpeg;base64,') ? data.photoData : null,
    privacy: cleanPrivacy(data.privacy),
    searchable: data.searchable !== false,
    publicBoard: data.publicBoard !== false
  };
}

export const copyOf = account => ({ ...account, privacy: { ...account.privacy } });

export function photoOf({ photoMode, photoData }, googlePhoto) {
  if (photoMode === 'custom') return photoData || null;
  return photoMode === 'google' ? googlePhoto || null : null;
}

export const tidyName = value => text(value).replace(/\s+/g, ' ').trim();

export function changes(saved, draft) {
  const out = [];
  const add = (action, body) => out.push({ action, body });
  if (draft.username !== saved.username) add('setUsername', { username: draft.username });
  if (tidyName(draft.displayName) !== saved.displayName) add('setDisplayName', { displayName: tidyName(draft.displayName) });
  if (draft.photoMode !== saved.photoMode || (draft.photoMode === 'custom' && draft.photoData !== saved.photoData)) {
    add('setPhoto', draft.photoMode === 'custom' ? { mode: 'custom', data: draft.photoData } : { mode: draft.photoMode });
  }
  const privacy = Object.fromEntries(PRIVACY_KEYS.filter(key => draft.privacy[key] !== saved.privacy[key]).map(key => [key, draft.privacy[key]]));
  if (Object.keys(privacy).length) add('setPrivacy', privacy);
  if (draft.searchable !== saved.searchable) add('setSearchable', { on: draft.searchable });
  if (draft.publicBoard !== saved.publicBoard) add('setPublicBoard', { on: draft.publicBoard });
  return out;
}

export function rebase(saved, next, draft) {
  const out = copyOf(next);
  for (const key of ['username', 'displayName', 'photoMode', 'photoData', 'searchable', 'publicBoard']) {
    if (draft[key] !== saved[key]) out[key] = draft[key];
  }
  for (const key of PRIVACY_KEYS) if (draft.privacy[key] !== saved.privacy[key]) out.privacy[key] = draft.privacy[key];
  return out;
}
