# Arcade launcher

The front page for the games: a static site that lists everything in `games.json`. Each game stays its own site; the launcher has no account code.

It looks like the games: Product Sans, the same pill buttons, a sky that follows the light or dark theme, a road along the bottom, and a card per game painted in that game's colours with a small animated scene.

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

Either run `node tools/new-game.mjs ... --launcher ../arcade-launcher` from the platform repo (it adds the entry for you), or by hand:

1. Put an icon at `icons/<id>.svg` (or a PNG).
2. Add an entry to `games.json`:

```json
{ "id": "orbit", "name": "Orbit", "tagline": "Short line", "description": "One sentence.",
  "url": "https://www.gabriellongshaw.co.uk/projects/Orbit/",
  "accent": "#7c5cff", "strong": "#5b3fd6", "light": "#f6f3ff", "dark": "#100d1f",
  "icon": "icons/orbit.svg", "tags": ["puzzle"], "scene": "runner" }
```

`accent` is the game's main colour, `strong` a darker shade that passes contrast on white (used for buttons and the tagline), `light` the page tint and `dark` the dark-theme background (all match the game's `variables.css`). `scene` is optional: `runner` or `flapper` reuse a drawn scene, anything else gets a generic one in the game's colours. New scenes go in `assets/scenes.js`.

3. `npm test`, commit, deploy. A search box appears once there are more than six games.

## Deploying

Any static host, with `npm run build` as the build command and the folder itself as the output. To put it at the site root of `www.gabriellongshaw.co.uk`, publish it there and keep the games under `/projects/<Name>/`. Keeping the launcher and the games on the same site is what lets a player's sign-in carry across them. Add a deploy hook for it to the platform's `DEPLOY_HOOKS` secret so a platform release redeploys it too.