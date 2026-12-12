# Arcade

The front page for the games: a static site that lists everything in `games.json`. Each game stays its own site; this site has no account code.

It looks like the games: Product Sans, the same pill buttons, a sky, city skyline and glowing ground line taken from the games' Skyline world that follow the light or dark theme, and a card per game painted in that game's own palette: Dash shows its view picker (Classic and Third person), Flit shows its pillars and bird.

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
- `platform.registry.json`, the list of games, so the check fails if a game is added to the platform but not to `games.json`

`platform.json` says which release (`"ref": "latest"` by default). `npm start` and `npm test` fetch on first run. The fetched files are in the generated block of `.gitignore`. Use `npm run platform -- --from ../arcade-platform` to try a local platform checkout.

## Adding a game

Either run `node tools/new-game.mjs ... --launcher ../arcade` from the platform repo (it adds the entry for you), or by hand:

1. Put an icon at `icons/<id>.svg` (or a PNG).
2. Add an entry to `games.json`:

```json
{ "id": "orbit", "name": "Orbit", "tagline": "Short line", "description": "One sentence.",
  "url": "https://www.gabriellongshaw.co.uk/projects/Orbit/",
  "accent": "#7c5cff", "strong": "#5b3fd6", "light": "#f6f3ff", "dark": "#100d1f",
  "icon": "icons/orbit.svg", "tags": ["puzzle"], "scene": "runner" }
```

`accent` is the game's main colour, `strong` a darker shade that passes contrast on white (used for buttons and the tagline), `light` the page tint and `dark` the dark-theme background (all match the game's `variables.css`). `about` is optional: an https link to a page about the game (here, its page on gabriellongshaw.co.uk). It adds an About button beside Play.

`account` is `true` for games that have accounts, profiles and settings pages. The Profile and Settings pages only list those games.

`scene` is optional: `runner` or `flapper` reuse a drawn scene, `drop` draws a Connect Four style board and `flip` an Othello style one, and anything else gets a generic scene in the game's colours. New scenes go in `assets/scenes.js`.

Two more optional fields make the preview look like the game:

- `world`: the colours from the game's default world and `variables.css` (`skyTop`, `skyBottom`, `far`, `mid`, `ground`, `line`, `hero`, `heroDark`, `hazard`, `hazardDark`, `hazardLight`, `visor`, `scarf`, and for the board scenes `board`, `edge`, `cell`, `cellAlt`, `piece1`, `piece2`), plus a `night` object that overrides any of them for the dark theme. Leave it out and the preview is tinted from `accent`.
- `modes`: up to two `{ "name", "desc", "view": "side" | "behind" }` entries. When present the card shows the game's mode picker (the first mode highlighted, then the second, as if choosing) instead of a single scene.

3. `npm test`, commit, deploy. A search box appears once there are more than six games.

## Deploying

Any static host, with `npm run build` as the build command and the folder itself as the output. To put it at the site root of `www.gabriellongshaw.co.uk`, publish it there and keep the games under `/projects/<Name>/`. Keeping the launcher and the games on the same site is what lets a player's sign-in carry across them. Add a deploy hook for it to the platform's `DEPLOY_HOOKS` secret so a platform release redeploys it too.