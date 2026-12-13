# Arcade

The front page for the games: a static site that lists everything in `games.json`. Each game stays its own site; this site has no account code.

It looks like the games: Product Sans, the same pill buttons, a sky, city skyline and glowing ground line taken from the games' Skyline world that follow the light or dark theme, and a card per game showing a real screenshot of that game.

`/profile/` and `/settings/` are pages for the whole arcade. Accounts, stats, sound, graphics and controls live in each game, so these pages list every game in `games.json` and link to that game's own profile, friends and settings pages.

```
npm start      # http://localhost:5170/
npm test       # checks games.json and the files fetched from the platform
npm run build  # what a deploy runs: fetch the platform, then check
```

## What comes from the platform

Like the games, the launcher does not commit shared files. `npm run build` (run it as the deploy's build command) fetches them from the platform repo:

- `404.html`, the same page every game serves, so a missing page lands on the site's not-found page
- the font and the shared button styles
- the sign-in code (`assets/js/site/`) and the Firebase settings (`assets/js/core/cloud.js`)
- the release scripts (`scripts/platform/release.mjs` and `release-lib.mjs`)
- `platform.registry.json`, the list of games, so the check fails if a game is added to the platform but not to `games.json`

`platform.json` says which release (`"ref": "latest"` by default). `npm start` and `npm test` fetch on first run. The fetched files are in the generated block of `.gitignore`. Use `npm run platform -- --from ../arcade-platform` to try a local platform checkout.

## Signing in

The top bar has a Sign in button, like the games. It uses the same Firebase project and Google sign-in as every game, so signing in here signs you in to Dash and Flit too, and the other way round. That only works because the launcher and the games are served from the same origin (`www.gabriellongshaw.co.uk`); on `*.vercel.app` the sign-in is separate and Firebase must list that domain as authorised before the button works. The launcher only reads who you are (name and photo) from your Google account. Usernames, friends and stats stay in each game.

The code is in the platform (`assets/js/site/account.js` and `auth.js`), so a fix there reaches the launcher on its next deploy. `assets/account.js` mounts it, and the pages' Content-Security-Policy allows Firebase sign-in (`npm test` checks this).

## Blur

The top bar blurs what scrolls under it, like the games, and Settings has the same Auto / On / Off blur control. `assets/graphics.js` starts the platform's graphics code (`js/core/graphics.js`), which tests the device and turns blur down or off when it struggles. The choice is saved on this device under `arcade:graphics`, which is why the pages carry `data-game="arcade"`.

## Releases

Versions work the same way as in the games and the platform. Every push to `main` runs the **Release** workflow, which reads the conventional commits since the last tag, picks the next version (`feat` is a minor release, `fix` a patch, `!` or `[major]` a major one), then creates the tag and a GitHub release with notes. Commits that are only `chore`, `docs`, `style`, `refactor`, `test` or `ci`, or marked `[skip release]`, do not release. There is no `version.json`: the tag is the version.

`release.json` holds the name and repository. To release by hand: Actions, Release, Run workflow, mode `release`, optionally choosing the size of the bump.

### Creating the past tags and releases

Run the **Release** workflow by hand:

1. Mode `history-dry-run` lists the tags it would create. It groups commits by day of work (`group` = `day`) or one tag per commit (`commit`), starting at `v0.1.0` and staying below `1.0.0`.
2. Mode `history` creates those tags on the matching commits and then creates a release for each one, newest marked as the latest.
3. Mode `backfill` creates releases for tags that have none. Mode `refresh` rewrites the notes of existing releases.

History only tags commits before the first existing tag, so it is safe to run again after adding later tags.

## Adding a game

Either run `node tools/new-game.mjs ... --launcher ../arcade` from the platform repo (it adds the entry for you), or by hand:

1. Put an icon at `icons/<id>.svg` (or a PNG).
2. Add an entry to `games.json`:

```json
{ "id": "orbit", "name": "Orbit", "tagline": "Short line", "description": "One sentence.",
  "url": "https://www.gabriellongshaw.co.uk/projects/Orbit/",
  "accent": "#7c5cff", "strong": "#5b3fd6", "light": "#f6f3ff", "dark": "#100d1f",
  "icon": "icons/orbit.svg", "tags": ["puzzle"],
  "preview": { "light": "previews/orbit-light.webp", "dark": "previews/orbit-dark.webp" } }
```

`accent` is the game's main colour, `strong` a darker shade that passes contrast on white (used for buttons and the tagline), `light` the page tint and `dark` the dark-theme background (all match the game's `variables.css`). `about` is optional: an https link to a page about the game (here, its page on gabriellongshaw.co.uk). It adds an About button beside Play.

`account` is `true` for games that have accounts, profiles and settings pages. The Profile and Settings pages only list those games.

`preview` is the screenshot shown on the card: a `light` and a `dark` image, 800 by 380 pixels (WebP, PNG or JPEG), swapped with the theme. Take them from the running game in each theme, for example Dash's view picker or a frame of Flit mid-run, and put them in `previews/`. Leave `preview` out and the card shows the game's icon on a tint of its colour. `npm test` checks the files exist.

3. `npm test`, commit, deploy. A search box appears once there are more than six games.

## Deploying

Any static host, with `npm run build` as the build command and the folder itself as the output. `vercel.json` sets both for Vercel, so a deploy fetches the platform files; without a build step the buttons, font and 404 page are missing from the live site. If the platform repo is private, add a `PLATFORM_TOKEN` environment variable with read access to it. On `www.gabriellongshaw.co.uk` the portfolio proxies `/Arcade/` to this Vercel project (the `/Arcade` rewrites in its `vercel.json`) and the games stay under `/projects/<Name>/`. Keeping the launcher and the games on the same site is what lets a player's sign-in carry across them. Always link to `/Arcade/` with the trailing slash, because the page loads its files with relative paths. Add a deploy hook for it to the platform's `DEPLOY_HOOKS` secret so a platform release redeploys it too.