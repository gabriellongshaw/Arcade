const pillar = (x, top, bottom) =>
  `<g class="pillar" style="--x:${x}px"><rect class="pipe" x="236" y="-20" width="34" height="${top + 20}" rx="6"/><rect class="cap" x="230" y="${top - 14}" width="46" height="16" rx="7"/><rect class="pipe" x="236" y="${bottom}" width="34" height="90" rx="6"/><rect class="cap" x="230" y="${bottom - 6}" width="46" height="16" rx="7"/></g>`;
const PILLARS = [pillar(0, 66, 156), pillar(190, 56, 150), pillar(380, 66, 156), pillar(570, 56, 150)].join('');

const SCENES = {
  runner: `
    <circle class="sun" cx="322" cy="56" r="24"/>
    <g class="cloud slow"><ellipse cx="96" cy="46" rx="28" ry="9"/><ellipse cx="116" cy="40" rx="18" ry="9"/></g>
    <g class="cloud"><ellipse cx="236" cy="78" rx="22" ry="7"/><ellipse cx="250" cy="73" rx="14" ry="7"/></g>
    <path class="far" d="M0 150h20v-30h26v20h16v-44h30v30h22v-18h28v38h24v-26h30v34h26v-40h34v30h24v-22h30v36h20v34H0z"/>
    <path class="near" d="M0 172h34v-26h28v26h20v-48h36v48h22v-20h32v20h30v-34h26v34h40v-18h28v18h40v22H0z"/>
    <rect class="ground" y="172" width="400" height="48"/>
    <line class="road" x1="0" y1="198" x2="400" y2="198"/>
    <g class="coins"><circle cx="168" cy="132" r="7"/><circle cx="192" cy="118" r="7"/><circle cx="216" cy="112" r="7"/></g>
    <rect class="hazard" x="296" y="148" width="28" height="24" rx="7"/>
    <ellipse class="shadow" cx="92" cy="174" rx="24" ry="4"/>
    <g class="hero runner">
      <path class="scarf" d="M72 140c-12 2-20 8-26 18c10-2 20-2 28 2z"/>
      <rect class="body" x="70" y="122" width="42" height="46" rx="15"/>
      <rect class="visor" x="90" y="134" width="24" height="13" rx="6.5"/>
    </g>`,
  flapper: `
    <circle class="sun" cx="326" cy="50" r="22"/>
    <g class="cloud slow"><ellipse cx="80" cy="52" rx="26" ry="8"/><ellipse cx="100" cy="46" rx="16" ry="8"/></g>
    <g class="cloud"><ellipse cx="220" cy="34" rx="22" ry="7"/><ellipse cx="234" cy="29" rx="14" ry="7"/></g>
    <g class="pillars">${PILLARS}</g>
    <ellipse class="shadow" cx="110" cy="196" rx="22" ry="4"/>
    <g class="hero bird">
      <ellipse class="body" cx="110" cy="108" rx="30" ry="24"/>
      <ellipse class="wing" cx="98" cy="114" rx="16" ry="10"/>
      <circle class="eye" cx="124" cy="100" r="9"/><circle class="pupil" cx="127" cy="101" r="4.5"/>
      <path class="beak" d="M136 108h20a5 5 0 0 1 4 8l-5 8a5 5 0 0 1-4 2h-15z"/>
    </g>`,
  generic: `
    <circle class="sun" cx="318" cy="60" r="30"/>
    <g class="cloud slow"><ellipse cx="90" cy="52" rx="28" ry="9"/><ellipse cx="110" cy="46" rx="18" ry="9"/></g>
    <path class="far" d="M0 170c40-50 90-60 140-30s90 30 130-10 90-30 130 20v70H0z"/>
    <path class="near" d="M0 190c50-30 100-34 150-14s100 18 150-6 80-8 100 8v42H0z"/>
    <rect class="ground" y="196" width="400" height="24"/>
    <g class="hero runner"><rect class="body" x="170" y="130" width="52" height="52" rx="18"/><rect class="visor" x="196" y="144" width="28" height="15" rx="7.5"/></g>`
};

export function scene(name) {
  const key = SCENES[name] ? name : 'generic';
  return `<svg class="scene scene-${key}" viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${SCENES[key]}</svg>`;
}