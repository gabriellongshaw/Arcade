const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const n = v => +v.toFixed(1);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function skyline(seed, width, base, hMin, hMax, wMin, wMax, gap) {
  const next = rng(seed);
  let x = 0;
  let d = '';
  while (x < width) {
    const w = Math.min(wMin + next() * (wMax - wMin), width - x);
    const h = hMin + next() * (hMax - hMin);
    d += `M${n(x)} ${n(base)}V${n(base - h)}h${n(w)}V${n(base)}z`;
    x += w + next() * gap;
  }
  return d;
}

const drift = (cls, d, width, dur) =>
  `<g class="s-drift ${cls}" style="--span:${-n(width)}px;--dur:${dur}s"><path d="${d}"/><path d="${d}" transform="translate(${n(width)} 0)"/></g>`;

const puff = (x, y, k, cls = '') =>
  `<g class="s-puff ${cls}"><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(26 * k)}" ry="${n(8 * k)}"/><ellipse cx="${n(x + 18 * k)}" cy="${n(y - 6 * k)}" rx="${n(16 * k)}" ry="${n(8 * k)}"/></g>`;

function floor(W, H, G, u) {
  const y = G + (H - G) * 0.55;
  return `<rect class="s-floor" y="${n(G)}" width="${W}" height="${n(H - G)}"/><rect class="s-edge" y="${n(G)}" width="${W}" height="${n(Math.max(1.5, 2.5 * u))}"/><line class="s-streak" x1="0" x2="${W}" y1="${n(y)}" y2="${n(y)}" stroke-width="${n(Math.max(1, 1.6 * u))}" stroke-dasharray="${n(14 * u)} ${n(12 * u)}" style="--period:${-n(26 * u)}px"/>`;
}

const RUNNER = '<path class="s-scarf" d="M3 13c-9 1-15 5-19 11 7-1 14-1 20 2z"/><rect class="s-hero" width="34" height="40" rx="12"/><path class="s-shade" d="M0 28H34A12 12 0 0 1 22 40H12A12 12 0 0 1 0 28Z"/><rect class="s-visor" x="14" y="9" width="19" height="12" rx="6"/><circle class="s-eye" cx="26.5" cy="13.8" r="2.2"/>';

function side(W, H, G, u, cls = '') {
  const rx = W * 0.17;
  const crate = 34 * u;
  const start = W + 30 * u;
  const dist = start + crate + 24 * u;
  const top = G - crate;
  const coinR = Math.max(2.6, 5.6 * u);
  const coin = (x, y) => `<circle class="s-coin" cx="${n(x)}" cy="${n(y)}" r="${n(coinR)}" stroke-width="${n(Math.max(1, 1.8 * u))}"/>`;
  return `<svg class="s-svg ${cls}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    <circle class="s-sun" cx="${n(W * 0.84)}" cy="${n(G * 0.3)}" r="${n(14 * u)}"/>
    ${puff(W * 0.2, G * 0.24, u * 0.9, 'slow')}${puff(W * 0.55, G * 0.36, u * 0.7)}
    ${drift('s-far', skyline(7, W, G, 52 * u, 112 * u, 22 * u, 48 * u, 6 * u), W, 70)}
    ${drift('s-mid', skyline(19, W, G, 22 * u, 56 * u, 18 * u, 38 * u, 4 * u), W, 28)}
    ${floor(W, H, G, u)}
    <g class="s-scroll" style="--span:${-n(dist)}px">
      <rect class="s-haz" x="${n(start)}" y="${n(top)}" width="${n(crate)}" height="${n(crate)}" rx="${n(6 * u)}"/>
      <rect class="s-haz-l" x="${n(start + 5 * u)}" y="${n(top + 5 * u)}" width="${n(crate - 10 * u)}" height="${n(5 * u)}" rx="${n(2.5 * u)}"/>
      <rect class="s-haz-line" x="${n(start + 8 * u)}" y="${n(top + 16 * u)}" width="${n(crate - 16 * u)}" height="${n(crate - 26 * u)}" rx="${n(3 * u)}" stroke-width="${n(3 * u)}"/>
      ${coin(start - 8 * u, G - 56 * u)}${coin(start + crate / 2, G - 68 * u)}${coin(start + crate + 8 * u, G - 56 * u)}
    </g>
    <ellipse class="s-shadow" cx="${n(rx + 17 * u)}" cy="${n(G + 1.5 * u)}" rx="${n(18 * u)}" ry="${n(Math.max(1.2, 3 * u))}"/>
    <g class="s-hop" style="--hop:${-n(44 * u)}px"><g transform="translate(${n(rx)} ${n(G - 40 * u)}) scale(${n(u)})"><g class="s-run">${RUNNER}</g></g></g>
  </svg>`;
}

function behind() {
  const crate = (x, y, s, delay) =>
    `<g class="s-approach" style="--delay:${delay}s"><rect class="s-haz" x="${x - s / 2}" y="${y - s}" width="${s}" height="${s}" rx="0.8"/><rect class="s-haz-l" x="${x - s / 2 + 0.5}" y="${y - s + 0.5}" width="${s - 1}" height="0.8" rx="0.4"/></g>`;
  const coin = (x, y, delay) => `<g class="s-approach" style="--delay:${delay}s"><circle class="s-coin" cx="${x}" cy="${y}" r="1.3" stroke-width="0.4"/></g>`;
  return `<svg class="s-svg" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <circle class="s-sun" cx="134" cy="14" r="7"/>
    ${puff(30, 14, 0.5, 'slow')}${puff(92, 20, 0.4)}
    ${drift('s-far', skyline(7, 160, 31, 6, 17, 9, 18, 2), 160, 90)}
    <rect class="s-mid-fill" y="30" width="160" height="60"/>
    <path class="s-floor" d="M80 30L-10 90H170z"/>
    <path class="s-lane" d="M80 30L-10 90M80 30L170 90"/>
    <path class="s-lane s-dash" d="M80 30L50 90M80 30L110 90" stroke-dasharray="6 5"/>
    ${crate(72, 38, 4, 0)}${crate(88, 38, 4, -1.7)}${coin(80, 36, -0.5)}${coin(80, 36, -1.35)}${coin(80, 36, -2.2)}
    <ellipse class="s-shadow" cx="80" cy="85" rx="10" ry="2"/>
    <g class="s-run-back"><g transform="translate(80 84)">
      <rect class="s-hero" x="-9" y="-25" width="18" height="25" rx="7"/>
      <path class="s-shade" d="M-9 -7H9V-7A7 7 0 0 1 2 0H-2A7 7 0 0 1 -9 -7Z"/>
      <rect class="s-scarf" x="-9" y="-16" width="18" height="4"/>
      <rect class="s-shine" x="-6" y="-22" width="4" height="9" rx="2"/>
    </g></g>
  </svg>`;
}

const PIPE = 34;
const CAP = 42;
const CAPH = 14;
function pillar(x, top, bottom, ground) {
  const body = (y, h) =>
    `<rect class="s-haz" x="${-PIPE / 2}" y="${y}" width="${PIPE}" height="${h}" rx="3"/><rect class="s-haz-l" x="${-PIPE / 2 + 4}" y="${y}" width="4" height="${h}"/><rect class="s-haz-d" x="${PIPE / 2 - 8}" y="${y}" width="6" height="${h}"/>`;
  const cap = y =>
    `<rect class="s-haz" x="${-CAP / 2}" y="${y}" width="${CAP}" height="${CAPH}" rx="5"/><rect class="s-haz-l" x="${-CAP / 2 + 4}" y="${y + 2}" width="5" height="${CAPH - 4}" rx="1.5"/><rect class="s-haz-d" x="${CAP / 2 - 8}" y="${y + 2}" width="6" height="${CAPH - 4}" rx="1.5"/>`;
  return `<g transform="translate(${x} 0)">${body(-20, top - CAPH + 20)}${cap(top - CAPH)}${body(bottom + CAPH, ground + 4 - bottom - CAPH)}${cap(bottom)}</g>`;
}

const BIRD = '<path class="s-hero-dark" d="M-15 -5L-27 -10L-26 2L-15 5Z"/><rect class="s-hero" x="-18" y="-15" width="36" height="30" rx="13"/><path class="s-shade" d="M-17.7 5H17.7A13 13 0 0 1 5 15H-5A13 13 0 0 1 -17.7 5Z"/><g transform="translate(-4 3)"><g class="s-wing"><ellipse class="s-hero-dark" cx="-6" cy="0" rx="11" ry="6.5"/></g></g><circle class="s-eye" cx="8" cy="-5" r="6.5"/><circle class="s-visor" cx="10" cy="-4.5" r="3.3"/><circle class="s-eye" cx="11.2" cy="-5.8" r="1.1"/><path class="s-scarf" d="M16 1Q29 2 28 7Q27 10 16 10Z"/>';

function flapper() {
  const W = 400;
  const H = 190;
  const G = 162;
  const gaps = [[40, 120], [52, 132]];
  const pillars = [0, 1, 2, 3].map(i => pillar(236 + 190 * i, ...gaps[i % 2], G)).join('');
  return `<svg class="s-svg s-full" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    <circle class="s-sun" cx="334" cy="44" r="18"/>
    ${puff(80, 46, 1, 'slow')}${puff(230, 30, 0.8)}
    ${drift('s-far', skyline(7, W, G, 44, 104, 22, 46, 8), W, 80)}
    ${drift('s-mid', skyline(33, W, G, 18, 52, 18, 36, 6), W, 34)}
    <g class="s-pillars">${pillars}</g>
    ${floor(W, H, G, 1.2)}
    <g transform="translate(110 92)"><g class="s-bob"><g transform="scale(.85)">${BIRD}</g></g></g>
  </svg>`;
}

const DROP_GRID = [
  [1, 2, 1, 2, 0, 1, 2],
  [2, 1, 1, 1, 0, 2, 0],
  [1, 2, 2, 0, 0, 1, 0],
  [0, 0, 1, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0]
];

function drop() {
  const cell = 23;
  const cols = 7;
  const rows = 6;
  const pad = 11;
  const bw = cols * cell + pad * 2;
  const bh = rows * cell + pad * 2;
  const x0 = (400 - bw) / 2;
  const y0 = (190 - bh) / 2;
  const cx = c => n(x0 + pad + cell * (c + 0.5));
  const cy = r => n(y0 + pad + cell * (rows - 1 - r + 0.5));
  let holes = '';
  let discs = '';
  DROP_GRID.forEach((row, r) => row.forEach((v, c) => {
    holes += `<circle class="s-cell" cx="${cx(c)}" cy="${cy(r)}" r="9.5"/>`;
    if (v) discs += `<circle class="s-piece${v}" cx="${cx(c)}" cy="${cy(r)}" r="9.5"/>`;
  }));
  const land = { c: 4, r: 1 };
  return `<svg class="s-svg s-full" viewBox="0 0 400 190" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
    <rect class="s-board" x="${n(x0)}" y="${n(y0)}" width="${bw}" height="${bh}" rx="18"/>
    ${holes}${discs}
    <circle class="s-piece1 s-drop" style="--fall:${-n(cell * (rows + 1))}px" cx="${cx(land.c)}" cy="${cy(land.r)}" r="9.5"/>
  </svg>`;
}

const FLIP_GRID = [
  '........',
  '........',
  '...K....',
  '..WKK...',
  '...KW...',
  '..K.W...',
  '........',
  '........'
];

function flip() {
  const cell = 19;
  const size = cell * 8;
  const x0 = (400 - size) / 2;
  const y0 = (190 - size) / 2;
  const mid = (i) => n(i * cell + cell / 2);
  let cells = '';
  let discs = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      cells += `<rect class="${(r + c) % 2 ? 's-cell-alt' : 's-cell'}" x="${c * cell}" y="${r * cell}" width="${cell}" height="${cell}"/>`;
      const v = FLIP_GRID[r][c];
      if (v === '.') continue;
      const spin = r === 3 && c === 3;
      const disc = (cls, extra = '') => `<circle class="${cls} ${extra}" cx="${mid(c)}" cy="${mid(r)}" r="7.2"/>`;
      if (spin) {
        discs += disc('s-piece1', 's-flip-a') + disc('s-piece2', 's-flip-b');
      } else discs += disc(v === 'K' ? 's-piece1' : 's-piece2');
    }
  }
  const hints = [[1, 3], [2, 5], [5, 3], [3, 6]].map(([r, c]) => `<circle class="s-hint" cx="${mid(c)}" cy="${mid(r)}" r="4.4"/>`).join('');
  return `<svg class="s-svg s-full" viewBox="0 0 400 190" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
    <rect class="s-edge-fill" x="${n(x0 - 6)}" y="${n(y0 - 6)}" width="${size + 12}" height="${size + 12}" rx="18"/>
    <g transform="translate(${n(x0)} ${n(y0)})"><clipPath id="s-clip"><rect width="${size}" height="${size}" rx="12"/></clipPath><g clip-path="url(#s-clip)">${cells}</g>${hints}${discs}</g>
  </svg>`;
}

function modes(list) {
  const tile = m => `<div class="s-mode"><div class="s-art">${m.view === 'behind' ? behind() : side(160, 90, 70, 160 / 290)}</div><span class="s-mode-name">${esc(m.name)}</span><span class="s-mode-desc">${esc(m.desc || '')}</span></div>`;
  return `<div class="s-modes">${list.slice(0, 2).map(tile).join('')}</div>`;
}

export function scene(name, game = {}) {
  if (Array.isArray(game.modes) && game.modes.length) return modes(game.modes);
  if (name === 'flapper') return flapper();
  if (name === 'drop') return drop();
  if (name === 'flip') return flip();
  return side(400, 190, 162, 400 / 290, 's-full');
}

export const isBoard = name => name === 'drop' || name === 'flip';