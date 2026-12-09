# Arcade launcher

The front page for the games: a static site that lists everything in `games.json`. No build step and no account code; each game stays its own site.

```
npm start      # http://localhost:5170/
npm test       # checks games.json
```

## Adding a game

Either run `node tools/new-game.mjs ... --launcher ../arcade-launcher` from the platform repo (it adds the entry for you), or by hand:

1. Put an icon at `icons/<id>.svg` (or a PNG).
2. Add an entry to `games.json`:

```json
{ "id": "orbit", "name": "Orbit", "tagline": "Short line", "description": "One sentence.",
  "url": "https://www.gabriellongshaw.co.uk/projects/Orbit/", "accent": "#7c5cff", "dark": "#100d1f",
  "icon": "icons/orbit.svg", "tags": ["puzzle"] }
```

3. `npm test`, commit, deploy. The page picks it up; a search box appears once there are more than six.

## Deploying

Any static host. To put it at the site root of `www.gabriellongshaw.co.uk`, publish this folder there and keep the games under `/projects/<Name>/`. Keeping the launcher and the games on the same site is what lets a player's sign-in carry across them.