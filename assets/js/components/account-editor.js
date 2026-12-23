import { el } from '../core/html.js';
import { changes, copyOf, photoOf, rebase } from '../core/account-model.js';
import { accept, call, callGame, listGames, refresh, subscribe } from '../core/account-store.js';
import { levelsFor } from '../core/privacy.js';
import { isAllowedToLeave, guard } from '../core/transition.js';
import { button, messageFor, resizePhoto } from './ui.js';
import { exitRow } from '../core/motion.js';
import { editorSkeleton, rowSkeleton } from './editor-skeleton.js';

const LABELS = {
  public: 'Public',
  everyone: 'Everyone',
  signedin: 'Signed-in players',
  friends: 'Friends only',
  nobody: 'Only me'
};

const PRIVACY_ROWS = [
  { key: 'profile', title: 'Profile', desc: 'Who can open your profile, including guests' },
  { key: 'photo', title: 'Profile photo', desc: 'Public also shows it on the leaderboards' },
  { key: 'stats', title: 'Stats', desc: 'Scores, items and friend count' },
  { key: 'look', title: 'Appearance', desc: 'Your character and cosmetics' },
  { key: 'requests', title: 'Friend requests', desc: 'Who can send you a request', levels: ['everyone', 'nobody'], labels: { nobody: 'Nobody' } }
];

const line = (tag, className, textContent) => el(tag, { className, textContent });

export function mountAccountEditor(host, note) {
  let saved = null;
  let draft = null;
  let uid = null;
  let googlePhoto = null;
  let saving = false;
  let message = '';
  let blocked = null;
  let blockedFailed = false;
  let view = null;

  const dirty = () => !!saved && changes(saved, draft).length > 0;

  guard(() => dirty() && !isAllowedToLeave());

  function update() {
    if (!view) return;
    const { avatar, google, remove, save, discard, status, switches } = view;
    const src = photoOf(draft, googlePhoto);
    const letter = (draft.displayName || draft.username || '?').charAt(0).toUpperCase();
    const key = src || `letter:${letter}`;
    const next = src ? el('img', { className: 'friend-avatar xl', src, alt: '', referrerPolicy: 'no-referrer' }) : line('span', 'friend-avatar xl letter', letter);
    if (avatar.dataset.key !== key) {
      if (avatar.dataset.key && src) next.classList.add('pop');
      avatar.dataset.key = key;
      avatar.replaceChildren(next);
    }
    google.hidden = !googlePhoto || draft.photoMode === 'google';
    remove.hidden = draft.photoMode === 'none';
    switches.forEach(({ key, row }) => row.setAttribute('aria-checked', String(draft[key])));
    const changed = dirty();
    save.disabled = saving || !changed;
    discard.disabled = saving || !changed;
    save.textContent = saving ? 'Saving' : 'Save changes';
    view.bar.classList.toggle('dirty', changed);
    status.textContent = message || (changed ? 'You have unsaved changes.' : 'All changes saved.');
  }

  function edit(change) {
    change(draft);
    message = '';
    update();
  }

  function switchRow(key, title, desc) {
    const row = el('button', { type: 'button', className: 'setting-row' });
    row.setAttribute('role', 'switch');
    const track = line('span', 'setting-switch', '');
    track.setAttribute('aria-hidden', 'true');
    row.append(el('span', { className: 'setting-text' }, line('span', 'setting-title', title), line('span', 'setting-desc', desc)), track);
    row.addEventListener('click', () => {
      row.blur();
      edit(next => {
        next[key] = !next[key];
      });
    });
    return { key, row };
  }

  function selectRow({ key, title, desc, levels, labels = {} }) {
    const select = el('select', { className: 'setting-select', ariaLabel: title });
    for (const value of levels || levelsFor(key)) select.append(el('option', { value, textContent: labels[value] || LABELS[value] }));
    select.value = draft.privacy[key];
    select.addEventListener('change', () =>
      edit(next => {
        next.privacy[key] = select.value;
      })
    );
    return el('label', { className: 'setting-row' }, el('span', { className: 'setting-text' }, line('span', 'setting-title', title), line('span', 'setting-desc', desc)), select);
  }

  function field(label, value, max, placeholder, onInput) {
    const input = el('input', { className: 'friend-input', type: 'text', value, maxLength: max, placeholder, autocomplete: 'off', autocapitalize: 'none', spellcheck: false });
    input.addEventListener('input', () => onInput(input));
    return el('label', { className: 'friend-field' }, line('span', 'friend-label', label), input);
  }

  function showBlocked(animate) {
    if (!view) return;
    const next = blockedCard();
    if (animate) next.classList.add('reveal');
    view.blocked.replaceWith(next);
    view.blocked = next;
  }

  function blockedCard() {
    const card = el('div', { className: 'friend-card setting-card' }, line('p', 'setting-heading', 'Blocked players'));
    if (blockedFailed) card.append(line('p', 'blocked-empty', 'The list could not be loaded.'));
    else if (!blocked) card.append(rowSkeleton());
    else if (!blocked.length) card.append(line('p', 'blocked-empty', "You haven't blocked anyone."));
    for (const person of blocked || []) {
      const names = el('div', { className: 'friend-names' }, line('span', 'friend-handle', person.displayName || `@${person.username}`));
      const row = el('div', { className: 'blocked-row' }, line('span', 'friend-avatar letter', person.username.charAt(0).toUpperCase()), names);
      const unblock = button('Unblock', 'secondary-button small', async () => {
        const owner = uid;
        unblock.disabled = true;
        try {
          await call('unblock', { uid: person.uid });
          await exitRow(row);
          if (owner !== uid || !blocked) return;
          blocked = blocked.filter(other => other.uid !== person.uid);
          showBlocked(!blocked.length);
        } catch (e) {
          unblock.disabled = false;
          message = messageFor(e);
          update();
        }
      });
      row.append(unblock);
      card.append(row);
    }
    return card;
  }

  function build() {
    const picker = el('input', { type: 'file', accept: 'image/*', className: 'hidden' });
    picker.addEventListener('change', async () => {
      const file = picker.files && picker.files[0];
      picker.value = '';
      if (!file) return;
      try {
        const data = await resizePhoto(file);
        edit(next => {
          next.photoMode = 'custom';
          next.photoData = data;
        });
      } catch {
        message = 'Could not read that image.';
        update();
      }
    });
    const avatar = el('div', { className: 'editor-avatar' });
    const google = button('Use Google photo', 'tertiary-button', () =>
      edit(next => {
        next.photoMode = 'google';
      })
    );
    const remove = button('Remove photo', 'tertiary-button', () =>
      edit(next => {
        next.photoMode = 'none';
      })
    );
    const photo = el('div', { className: 'editor-photo' }, avatar, el('div', { className: 'friend-photo-actions' }, button('Upload photo', 'secondary-button small', () => picker.click()), google, remove), picker);

    const profileCard = el(
      'div',
      { className: 'friend-card' },
      photo,
      field('Display name', draft.displayName, 24, 'Display name (optional)', input =>
        edit(next => {
          next.displayName = input.value;
        })
      ),
      field('Username', draft.username, 16, 'Username', input => {
        input.value = input.value.toLowerCase().replace(/[^a-z0-9_]/g, '');
        edit(next => {
          next.username = input.value;
        });
      }),
      line('p', 'friend-hint', 'Usernames are lowercase letters, numbers and underscores. You can change yours once a day.')
    );

    const switches = [
      switchRow('searchable', 'Show me in search', 'Let players find you by name or username'),
      switchRow('publicBoard', 'Show me on leaderboards', 'Applies to every game')
    ];
    const privacy = el('div', { className: 'friend-card setting-card' }, line('p', 'setting-heading', 'Privacy'), PRIVACY_ROWS.map(selectRow), switches.map(item => item.row));

    const save = button('Save changes', 'button small', submit);
    const discard = button('Discard', 'secondary-button small', () => {
      draft = copyOf(saved);
      message = '';
      host.classList.remove('enter');
      build();
    });
    const status = line('p', 'editor-status', '');
    status.setAttribute('role', 'status');
    const bar = el('div', { className: 'editor-bar' }, status, el('div', { className: 'editor-buttons' }, discard, save));

    const list = blockedCard();
    view = { bar, avatar, google, remove, save, discard, status, switches, blocked: list };
    host.replaceChildren(profileCard, privacy, list, bar);
    update();
  }

  async function elsewhere(done) {
    const [, ...others] = await listGames();
    const board = done.find(step => step.action === 'setPublicBoard');
    const shownOnBoards = done.some(step => ['setUsername', 'setPhoto', 'setPrivacy'].includes(step.action));
    if (!board && !shownOnBoards) return [];
    const results = await Promise.all(
      others.map(async game => {
        try {
          await callGame(game, board ? board.action : 'republish', board ? board.body : {});
          return null;
        } catch (e) {
          return board && e.code !== 'no-profile' ? game.name : null;
        }
      })
    );
    return results.filter(Boolean);
  }

  async function submit() {
    if (saving || !dirty()) return;
    const owner = uid;
    const steps = changes(saved, draft);
    const done = [];
    let latest = null;
    let failure = '';
    saving = true;
    message = '';
    host.classList.remove('enter');
    host.inert = true;
    update();
    for (const step of steps) {
      try {
        latest = (await call(step.action, step.body)).profile;
        done.push(step);
      } catch (e) {
        failure = messageFor(e);
        break;
      }
    }
    let missed = [];
    try {
      if (done.length) missed = await elsewhere(done);
    } catch {}
    const wanted = draft;
    const before = saved;
    if (owner === uid && latest) {
      accept(owner, latest);
      if (failure) draft = rebase(before, saved, wanted);
      else draft = copyOf(saved);
    }
    saving = false;
    host.inert = false;
    if (owner !== uid) return;
    message = failure || (missed.length ? `Saved, but the leaderboard in ${missed.join(', ')} did not update. Switch it and save again.` : 'Saved.');
    build();
    if (!failure) view.status.classList.add('done');
  }

  async function loadBlocked(owner) {
    try {
      const out = await call('social');
      if (owner !== uid) return;
      blocked = out.blocked || [];
    } catch {
      if (owner !== uid) return;
      blockedFailed = true;
    }
    showBlocked(true);
  }

  subscribe(state => {
    googlePhoto = state.googlePhoto;
    if (state.status !== 'ready') {
      uid = state.uid;
      saved = draft = view = null;
      blocked = null;
      blockedFailed = false;
      message = '';
      host.classList.remove('enter');
      if (state.status === 'out') {
        note.textContent = 'Sign in to edit your profile and privacy. They are used in every game.';
        host.replaceChildren();
      } else if (state.status === 'loading') {
        note.textContent = 'Loading your profile';
        host.replaceChildren(...editorSkeleton());
      } else {
        host.replaceChildren(
          line('p', 'note', 'Your profile could not be loaded.'),
          button('Try again', 'secondary-button small', () => (state.uid ? refresh() : window.location.reload()))
        );
      }
      return;
    }
    note.textContent = 'Your profile and privacy, used in every game.';
    const fresh = !saved || uid !== state.uid;
    uid = state.uid;
    const unchanged = !fresh && JSON.stringify(saved) === JSON.stringify(state.account);
    draft = fresh ? copyOf(state.account) : rebase(saved, state.account, draft);
    saved = state.account;
    if (saving || unchanged) {
      update();
      return;
    }
    host.classList.toggle('enter', fresh);
    build();
    if (fresh) loadBlocked(uid);
  });
}
