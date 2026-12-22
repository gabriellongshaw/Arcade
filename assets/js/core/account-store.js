import { idToken, setDress, watch } from '../site/auth.js';
import { fromServer, photoOf } from './account-model.js';

const KEY = 'arcade:identity';
const REGISTRY = new URL('../../../platform.registry.json', import.meta.url);

const listeners = new Set();
let state = { status: 'loading', uid: null, googlePhoto: null, account: null };
let games = null;
let started = false;
let pending = null;

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

function remember(value) {
  try {
    if (value) localStorage.setItem(KEY, JSON.stringify(value));
    else localStorage.removeItem(KEY);
  } catch {}
}

let identity = read();

const dress = user => {
  if (!identity || identity.uid !== user.uid) return user;
  return { ...user, name: identity.name || user.name, photo: photoOf(identity, user.photo) };
};

function wear(uid, account) {
  identity = { uid, name: account.displayName || account.username, photoMode: account.photoMode, photoData: account.photoData };
  remember(identity);
  setDress(dress);
}

function emit(patch) {
  state = { ...state, ...patch };
  listeners.forEach(fn => fn(state));
}

export async function listGames() {
  if (!games) {
    const res = await fetch(REGISTRY, { cache: 'no-cache' });
    if (!res.ok) throw new Error('registry');
    games = (await res.json()).games.filter(game => game.apiUrl);
  }
  return games;
}

export async function callGame(game, action, body = {}) {
  const token = await idToken();
  if (!token) throw Object.assign(new Error('signin'), { code: 'signin' });
  const res = await fetch(game.apiUrl, {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ action, ...body })
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(out.error || 'server'), { code: out.error || 'server' });
  return out;
}

export async function call(action, body) {
  const [home] = await listGames();
  return callGame(home, action, body);
}

export function accept(uid, remote) {
  if (uid !== state.uid) return null;
  const account = fromServer(remote);
  wear(uid, account);
  emit({ status: 'ready', account });
  return account;
}

export function refresh() {
  const { uid } = state;
  if (!uid) return Promise.resolve();
  if (pending && pending.uid === uid) return pending.promise;
  const promise = call('syncProfile')
    .then(out => {
      accept(uid, out.profile);
    })
    .catch(() => {
      if (state.uid === uid && !state.account) emit({ status: 'error' });
    })
    .finally(() => {
      pending = null;
    });
  pending = { uid, promise };
  return promise;
}

export function subscribe(fn) {
  listeners.add(fn);
  fn(state);
  return () => listeners.delete(fn);
}

export function startAccount() {
  if (started) return;
  started = true;
  setDress(dress);
  watch(({ status, user, google }) => {
    if (status === 'in') {
      if (user.uid === state.uid) return;
      emit({ status: 'loading', uid: user.uid, googlePhoto: google, account: null });
      refresh();
    } else if (status !== 'loading') {
      if (status === 'out') {
        identity = null;
        remember(null);
      }
      emit({ status, uid: null, googlePhoto: null, account: null });
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) refresh();
  });
}
