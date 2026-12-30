// Theme: "Frostflake Heron" — a Kamisato Ayaka–inspired night festival.
// Lacquer-navy plates with gold trim, ice blue and crimson cords; a round shoji window
// with the moon, a folding fan, fireworks, falling sakura and seigaiha waves.
// Projects are hanafuda-style flower cards; contacts are sealed letters under the sakura.
// All artwork here is original: no game art, logos or crests are reproduced.
const { esc, wrap, rng } = require('../lib');
const { prologuePanel, prologueAlt } = require('../prologue');
const { letterPanel } = require('../letter');

const SANS = "'Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif";
const SERIF = "Georgia,'Times New Roman',serif";
const HAND = "'Segoe Script','Snell Roundhand','Brush Script MT','Lucida Handwriting',cursive";
const JP = "'Yu Mincho','Hiragino Mincho ProN','Noto Serif JP','MS Mincho',serif";
const C = {
  night: '#0d1230', navy: '#161d47', navy2: '#222c66', lacquer: '#141a3e',
  ice: '#a9d4ff', ice2: '#d8ecff', frost: '#f2f8ff',
  gold: '#d6b25e', gold2: '#f0d999',
  crimson: '#c8364f', pink: '#f29bbb', sakura: '#f9c9d9',
  ink: '#eef3ff', muted: '#9aa6cf', washi: '#fbf6ec',
};

// the lighter indigo-navy of the chapter headings, shared by cards, records and footer
const NAVY_HI = '#2a3a86', NAVY_LO = '#1e2b68';

// per-project hanafuda card: col = plaque/bar colour, light = text colour on navy
const FLAVOR = {
  columbina: { epithet: 'The Damselette - Kuutar', col: '#5a50c8', light: '#b8b2ff', scene: 'moons', fall: 'white' },
  furina: { epithet: 'Regina of All Waters, Kindreds, Peoples and Laws', col: '#2a7fc4', light: '#8fd0ff', scene: 'verdict', fall: 'water' },
  robin: { epithet: 'The Halovian Singer of Penacony', col: '#7a4fc0', light: '#cdb0ff', scene: 'halo', fall: 'sparkle' },
  ayaka: { epithet: 'Shirasagi Himegimi', col: '#9fd3f5', onCol: '#13306b', ink: '#2a6fb0', light: '#9fd3f5', scene: 'rain' },
  sandrone: { epithet: 'Marionette Guillotin', col: '#a3262f', light: '#ff9aa6', scene: 'teatime', fall: 'holo' },
  pulonia: { epithet: 'Prospective Undulation Localized Observing and Investigating Automaton', col: '#6e1f2a', light: '#e0a0aa', scene: 'marionette', fall: 'hardware' },
  aino: { epithet: 'Clink-Clank Krumkake', col: '#b5397f', light: '#ffb3cf', scene: 'workshop', fall: 'macaron' },
  nicole: { epithet: 'The Silent "Mage," the Voiceless "Angel."', col: '#b8562e', light: '#ffc796', scene: 'hexstair', fall: 'ember' },
  yuriku: { epithet: 'Flower Castle at Dusk', col: '#7d4a8e', light: '#ffd2a8', scene: 'dusk', fall: 'jasmineGold' },
  'project-yuriku': { epithet: 'The Jewel of the Flower Castle', col: '#1f6f68', light: '#a8f0df', scene: 'jewelcastle', fall: 'jasmine' },
  asta: { epithet: 'Lead Researcher of the Herta Space Station', col: '#c0507a', light: '#ffc2d8', scene: 'observatory', fall: 'twinkle' },
  'as-i-have-written': { epithet: 'The Chronicle of Amphoreus', col: '#a8742a', light: '#ffe0a0', scene: 'chronicle', fall: 'goldDust' },
  anastasya: { epithet: 'The Goddess of Love', col: '#3d6494', light: '#d6ecff', scene: 'icepalace', fall: 'snow' },
};
const WIP = p => p.status === 'wip';

// a project's status, in flowers: in full bloom when finished, budding while still being built.
// sash/edge/text colour the card's corner sash; ink colours the label on the omikuji stick.
const status = p => WIP(p)
  ? { kanji: '蕾', label: 'BUDDING', sash: '#3b4a8f', edge: '#f0d999', text: '#fff', ink: '#3b4a8f' }
  : { kanji: '満開', label: 'IN FULL BLOOM', sash: '#d6b25e', edge: '#fff3cf', text: '#2a1d08', ink: '#8a5d10' };
const FALLBACK = Object.values(FLAVOR);
const flavorOf = (p, i) => FLAVOR[p.key] || FALLBACK[i % FALLBACK.length];
const KANJI = ['壱', '弐', '参', '肆', '伍', '陸', '漆', '捌', '玖', '拾', '拾壱', '拾弐', '拾参', '拾肆'];
const CHAPTER = ['第一章', '第二章', '第三章', '第四章', '第五章'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

// the handle's kanji, set beside the handle
const kanjiTag = (content, size) => content.userKanji
  ? `<tspan font-family="${JP}" font-style="normal" font-size="${size}" fill-opacity=".85">  ${esc(content.userKanji)}</tspan>` : '';

// ---------------------------------------------------------------- motifs
const PETAL = 'M0 -5L2 -10C6 -9 9 -4 7 2C5 7 2 10 0 10C-2 10 -5 7 -7 2C-9 -4 -6 -9 -2 -10Z';

// things drifting down (sakura petals unless told otherwise); negative delays so they are
// already mid-air on load. opts: shape(col) draws one item around 0,0; spin turns it as it
// falls; drift is the sideways travel; slow/fast is the range of seconds per fall.
function petals(rnd, n, w, h, cols = [C.sakura, C.pink, '#ffe1ea'], opts = {}) {
  const { shape = col => `<path d="${PETAL}" fill="${col}" opacity=".9"/>`, spin = true, drift = -140, slow = 18, fast = 9, rise = false } = opts;
  const name = rise ? 'rise' : spin ? 'fall' : 'drip';
  // rise: drifts up from below instead of falling (embers, bubbles)
  const [y0, y1] = rise ? [h + 24, -24] : [-24, h + 24];
  const css = `.${name}{animation:${name} linear infinite}@keyframes ${name}{from{transform:translate(0,${y0}px)${spin ? ' rotate(0)' : ''}}to{transform:translate(${drift}px,${y1}px)${spin ? ' rotate(560deg)' : ''}}}`;
  const els = Array.from({ length: n }, () => {
    const x = (rnd() * (w - drift)).toFixed(0), dur = (fast + rnd() * (slow - fast)).toFixed(1), del = (-rnd() * slow).toFixed(1);
    const s = (.55 + rnd() * .6).toFixed(2), col = cols[Math.floor(rnd() * cols.length)];
    return `<g transform="translate(${x} 0)"><g class="${name}" style="animation-duration:${dur}s;animation-delay:${del}s"><g transform="scale(${s})">${shape(col)}</g></g></g>`;
  }).join('');
  return { css, els };
}

// what falls over each hanafuda card
const HARDWARE = [
  col => `<path d="M8 0L4 6.9H-4L-8 0L-4 -6.9H4Z" fill="${col}" stroke="#6f7892" stroke-width="1"/><circle r="3.2" fill="#6f7892" opacity=".6"/>`,
  col => `<circle r="7.5" fill="${col}" stroke="#6f7892" stroke-width="1"/><path d="M-4 0H4M0 -4V4" stroke="#6f7892" stroke-width="1.8" stroke-linecap="round"/>`,
  col => `<path d="${Array.from({ length: 24 }, (_, k) => { const a = k / 24 * Math.PI * 2, r = (k % 3 === 0) ? 6 : 8; return `${k ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join('')}Z" fill="${col}" stroke="#6f7892" stroke-width="1"/><circle r="2.6" fill="#6f7892" opacity=".6"/>`,
];
let hwPick = 0, emberPick = 0;

// a see-through, glowing light-blue gear: a toothed ring with a four-pointed star at its heart
function holoGear(x, y, r, rot = 0, glow = true) {
  const teeth = Array.from({ length: 48 }, (_, k) => {
    const a = k / 48 * Math.PI * 2, rr = (k % 4 === 1 || k % 4 === 2) ? r : r * .86;
    return `${k ? 'L' : 'M'}${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`;
  }).join('');
  const star = `M0 ${-r * 1.3}L${r * .2} ${-r * .2}L${r * 1.3} 0L${r * .2} ${r * .2}L0 ${r * 1.3}L${-r * .2} ${r * .2}L${-r * 1.3} 0L${-r * .2} ${-r * .2}Z`;
  return `<g transform="translate(${x} ${y}) rotate(${rot})">
    ${glow ? `<circle r="${r * 1.7}" fill="#5fd0ff" opacity=".14"/>` : ''}
    <path d="${teeth}Z" fill="#5fd0ff" fill-opacity=".18" stroke="#8fe8ff" stroke-width="${Math.max(1, r * .08).toFixed(1)}"/>
    <circle r="${r * .62}" fill="none" stroke="#8fe8ff" stroke-opacity=".8" stroke-width="${Math.max(.8, r * .05).toFixed(1)}"/>
    <path d="${star}" transform="rotate(45)" fill="#bff3ff" fill-opacity=".35" stroke="#d6f8ff" stroke-width="${Math.max(.8, r * .05).toFixed(1)}"/>
    <circle r="${r * .14}" fill="#e6fbff"/>
  </g>`;
}
// a jasmine blossom: five slender pointed petals around a small yellow heart
function jasmine(x, y, s, rot = 0, col = '#fffdf6', heart = '#f3d36b') {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    ${[0, 72, 144, 216, 288].map(a => `<path d="M0 0C-3.4 -4 -3.4 -10 0 -13C3.4 -10 3.4 -4 0 0Z" transform="rotate(${a})" fill="${col}"/>`).join('')}
    <circle r="1.8" fill="${heart}"/></g>`;
}

// a six-armed snowflake, each arm with a pair of little branches
function snowflake(col, r = 8, w = 1.6) {
  const arm = `M0 0V${-r}M0 ${-r * .55}L${-r * .3} ${-r * .8}M0 ${-r * .55}L${r * .3} ${-r * .8}`;
  return `<g stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none">${[0, 60, 120, 180, 240, 300].map(a => `<path d="${arm}" transform="rotate(${a})"/>`).join('')}</g>`;
}

const FALLS = {
  sakura: { n: 4 },
  jasmine: { n: 5, cols: ['#ffffff', '#f2fff9'], opts: { shape: col => jasmine(0, 0, .8, 0, col), drift: -70 } },
  jasmineGold: { n: 5, cols: ['#fff6dc', '#ffe2a8'], opts: { shape: col => jasmine(0, 0, .8, 0, col, '#f0a85a'), drift: -70 } },
  twinkle: { n: 6, cols: ['#ffffff', '#ffd6e6'], opts: { shape: col => `<path d="M0 -7L1.6 -1.6L7 0L1.6 1.6L0 7L-1.6 1.6L-7 0L-1.6 -1.6Z" fill="${col}"/>`, spin: false, drift: -20, slow: 14, fast: 8 } },
  goldDust: { n: 7, cols: ['#ffe9a8', '#f6d27a', '#fff6dc'], opts: { shape: col => `<circle r="3.5" fill="${col}" opacity=".3"/><path d="M0 -5L1.2 -1.2L5 0L1.2 1.2L0 5L-1.2 1.2L-5 0L-1.2 -1.2Z" fill="${col}"/>`, spin: false, drift: -30, slow: 15, fast: 8 } },
  snow: { n: 7, cols: ['#ffffff', '#dff0ff'], opts: { shape: col => snowflake(col), drift: -40, slow: 16, fast: 9 } },
  white: { n: 5, cols: ['#ffffff', '#eef3ff', '#dfe8ff'] },
  sparkle: { n: 6, cols: ['url(#spk)'], opts: { shape: col => `<path d="M0 -9L2.2 -2.2L9 0L2.2 2.2L0 9L-2.2 2.2L-9 0L-2.2 -2.2Z" fill="${col}"/>`, drift: -40 } },
  hardware: { n: 5, cols: ['#d4dae6', '#e2c98a', '#b8c0d0'], opts: { shape: col => HARDWARE[hwPick++ % HARDWARE.length](col), drift: -60 } },
  water: { n: 7, cols: ['#cfeeff', '#a9dcff'], opts: { shape: col => `<path d="M0 -8C4 -2 6 1 6 4A6 6 0 1 1 -6 4C-6 1 -4 -2 0 -8Z" fill="${col}" opacity=".85"/>`, spin: false, drift: 0, slow: 6, fast: 3 } },
  holo: { n: 5, cols: ['#5fd0ff'], opts: { shape: () => holoGear(0, 0, 7, 0, false), drift: -50 } },
  ember: { n: 8, cols: ['#ff8a3d', '#ffb347', '#ffd27a'], opts: { shape: col => (emberPick++ % 2
    // a small curling tongue of flame with a bright heart
    ? `<path d="M0 -11C1 -7 5 -5 4.5 0C4.5 4 2 6 0 6C-3 6 -5 3.5 -5 .5C-5 -2.5 -2.5 -3.5 -1.5 -7C-1 -4.5 0 -4 1 -4C1.5 -6 .5 -8.5 0 -11Z" fill="${col}"/><path d="M0 -2C1.5 0 2 1.5 1.8 3C1.6 4.4 .8 5 0 5C-1 5 -1.8 4.2 -1.8 3C-1.8 1.5 -.8 .5 0 -2Z" fill="#fff4d6"/>`
    // a glowing spark
    : `<circle r="5" fill="${col}" opacity=".3"/><path d="M0 -5L1 -1L5 0L1 1L0 5L-1 1L-5 0L-1 -1Z" fill="#fff4d6"/>`), spin: false, drift: 30, slow: 12, fast: 6, rise: true } },
  macaron: { n: 5, cols: ['#9ad0ff', '#f6a6c1'], opts: { shape: col => `<ellipse cy="-3.5" rx="8" ry="3.8" fill="${col}"/><rect x="-7.4" y="-1.6" width="14.8" height="3.2" fill="#fff4e0"/><ellipse cy="3.5" rx="8" ry="3.8" fill="${col}"/>`, drift: -80 } },
};

// a white dove in flight, facing right (dir = -1 faces left)
function dove(x, y, s, dir = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s * dir} ${s})">
    <path d="M-2 0Q-8 -18 -24 -24Q-12 -8 4 -1Z" fill="#e8eeff"/>
    <path d="M-14 4L-26 -1L-24 6L-27 11L-14 8Z" fill="#fff"/>
    <path d="M-14 4Q-4 -2 8 0Q14 1 16 -3L21 -1L16 2Q12 9 0 9Q-8 9 -14 4Z" fill="#fff"/>
    <path d="M2 0Q6 -16 20 -22Q10 -6 9 1Z" fill="#fff"/>
    <circle cx="14" cy="-1" r="1.1" fill="#1a2560"/>
  </g>`;
}

// a white dove perched, wings folded, facing left
function dovePerched(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M10 2L22 8L20 1Z" fill="#fff"/>
    <ellipse cx="2" cy="0" rx="13" ry="8" fill="#fff"/>
    <path d="M-2 -4Q8 -8 16 2Q6 4 -2 -4Z" fill="#e3e8ff"/>
    <circle cx="-10" cy="-8" r="6" fill="#fff"/>
    <path d="M-16 -8L-21 -7L-16 -5Z" fill="#f2c84b"/>
    <circle cx="-11" cy="-9" r="1.1" fill="#2e2470"/>
    <path d="M-2 8V12M4 8V12" stroke="#f29bbb" stroke-width="1.6"/>
  </g>`;
}

// original family-crest style emblem: a double kikkō (tortoiseshell) hexagon around a
// five-petal camellia. Inspired by Inazuma's crests, not a copy of any of them.
function kamon(cx, cy, r, col, op = 1) {
  const hex = rr => Array.from({ length: 6 }, (_, k) => {
    const a = (-90 + 60 * k) * Math.PI / 180;
    return `${(rr * Math.cos(a)).toFixed(1)} ${(rr * Math.sin(a)).toFixed(1)}`;
  }).join('L');
  const thin = Math.max(1, r * .05);
  return `<g transform="translate(${cx} ${cy})" opacity="${op}">
    <path d="M${hex(r)}Z" fill="none" stroke="${col}" stroke-width="${(r * .13).toFixed(1)}" stroke-linejoin="round"/>
    <path d="M${hex(r * .74)}Z" fill="${col}" fill-opacity=".12" stroke="${col}" stroke-width="${thin.toFixed(1)}"/>
    <g fill="${col}">${[0, 72, 144, 216, 288].map(a => `<circle cy="${(-r * .3).toFixed(1)}" r="${(r * .2).toFixed(1)}" transform="rotate(${a})"/>`).join('')}</g>
    <g stroke="${C.night}" stroke-opacity=".55" stroke-width="${Math.max(.8, r * .035).toFixed(1)}">${[36, 108, 180, 252, 324].map(a => `<path d="M0 0V${(-r * .5).toFixed(1)}" transform="rotate(${a})"/>`).join('')}</g>
    <circle r="${(r * .17).toFixed(1)}" fill="${C.night}" stroke="${col}" stroke-width="${thin.toFixed(1)}"/>
    <circle r="${(r * .07).toFixed(1)}" fill="${col}"/>
  </g>`;
}

// open folding fan between angles a0..a1 (degrees, -90 = up)
function fan(cx, cy, r, a0, a1, ribs = 12) {
  const P = (a, rr) => [cx + rr * Math.cos(a * Math.PI / 180), cy + rr * Math.sin(a * Math.PI / 180)].map(v => v.toFixed(1)).join(' ');
  const step = (a1 - a0) / ribs, inner = r * .42;
  let panels = '', sticks = '';
  // the paper is one smooth sweep of gold (thin wedges tinted by angle), the folds drawn over it
  const SL = 72, sl = (a1 - a0) / SL, g0 = [0xf6, 0xe3, 0xa1], g1 = [0xc9, 0x9a, 0x3a];
  for (let k = 0; k < SL; k++) {
    const a = a0 + k * sl, b = a + sl * 1.05, t = Math.sin(k / (SL - 1) * Math.PI); // light at the edges, deeper in the middle
    const c = '#' + g0.map((v, i) => Math.round(v + (g1[i] - v) * t).toString(16).padStart(2, '0')).join('');
    panels += `<path d="M${P(a, inner)}L${P(a, r)}L${P(b, r)}L${P(b, inner)}Z" fill="${c}"/>`;
  }
  for (let k = 1; k < ribs; k++) panels += `<path d="M${P(a0 + k * step, inner)}L${P(a0 + k * step, r)}" stroke="#7a5a1e" stroke-opacity=".35" stroke-width=".8"/>`;
  for (let k = 0; k <= ribs; k++) sticks += `<path d="M${cx} ${cy}L${P(a0 + k * step, inner)}"/>`;
  const arc = (rr) => `M${P(a0, rr)}A${rr} ${rr} 0 0 1 ${P(a1, rr)}`;
  return `<g>${panels}
    <path d="${arc(r * .72)}" fill="none" stroke="${C.navy}" stroke-width="2.5" stroke-opacity=".55"/>
    <path d="${arc(r * .8)}" fill="none" stroke="${C.navy}" stroke-width="1" stroke-opacity=".4"/>
    <path d="${arc(r)}" fill="none" stroke="#7a5a1e" stroke-width="2"/>
    <g stroke="#1a1626" stroke-width="3" stroke-linecap="round">${sticks}</g>
    <circle cx="${cx}" cy="${cy}" r="5" fill="${C.gold2}" stroke="#1a1626" stroke-width="2"/></g>`;
}

// seigaiha (blue-sea-wave) pattern: overlapping rows of concentric arcs
function seigaiha(id, stroke, bg, r = 16, sw = 1.3) {
  const wave = (x, y) => [1, .74, .48, .22].map(f => `<circle cx="${x}" cy="${y}" r="${(r * f).toFixed(1)}" fill="${bg}" stroke="${stroke}" stroke-width="${sw}"/>`).join('');
  return `<pattern id="${id}" width="${2 * r}" height="${r}" patternUnits="userSpaceOnUse">
    ${wave(r, -r / 2)}${wave(0, 0)}${wave(2 * r, 0)}${wave(r, r / 2)}${wave(0, r)}${wave(2 * r, r)}</pattern>`;
}

// a kiku (chrysanthemum) firework that blooms and fades on a loop: a soft glow at the heart,
// a white inner ring, and coloured trails that droop under gravity and end in a glint
function burst(x, y, r, col, delay) {
  const N = 22, f = v => v.toFixed(1);
  const trails = Array.from({ length: N }, (_, i) => {
    const a = (i + .5) / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const x0 = x + c * r * .22, y0 = y + s * r * .22;
    const x1 = x + c * r, y1 = y + s * r + r * .16;            // ends a little lower: gravity
    const qx = x + c * r * .65, qy = y + s * r * .65 - r * .04; // bows slightly before falling
    const glint = `<path transform="translate(${f(x1)} ${f(y1)})" d="M0 -2.6L.7 -.7L2.6 0L.7 .7L0 2.6L-.7 .7L-2.6 0L-.7 -.7Z" fill="#fff"/>`;
    // broken into sparks rather than drawn as one solid line
    return `<path d="M${f(x0)} ${f(y0)}Q${f(qx)} ${f(qy)} ${f(x1)} ${f(y1)}" stroke-width="1.6" stroke-opacity=".9" stroke-dasharray="${f(r * .07 + 1.5)} ${f(r * .05 + 1.5)}"/>
      <path d="M${f(x0)} ${f(y0)}Q${f(qx)} ${f(qy)} ${f(x1)} ${f(y1)}" stroke="#fff" stroke-width=".6" stroke-opacity=".5" stroke-dasharray="${f(r * .35)} ${f(r * 2)}"/>${glint}`;
  }).join('');
  const inner = Array.from({ length: 12 }, (_, i) => {
    const a = i / 12 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    return `<circle cx="${f(x + c * r * .38)}" cy="${f(y + s * r * .38)}" r="1.4" fill="#fff"/>`;
  }).join('');
  return `<g class="fw" style="transform-origin:${x}px ${y}px;animation-delay:${delay}s" stroke="${col}" fill="none" stroke-linecap="round">
    <circle cx="${x}" cy="${y}" r="${f(r * .55)}" fill="${col}" fill-opacity=".18" stroke="none"/>
    <circle cx="${x}" cy="${y}" r="${f(r * .12)}" fill="#fff" fill-opacity=".8" stroke="none"/>
    ${trails}<g stroke="none">${inner}</g></g>`;
}
const FW_CSS = '.fw{opacity:0;animation:fw 3.6s ease-out infinite}@keyframes fw{0%{transform:scale(.15);opacity:0}8%{opacity:1}65%{opacity:.75}100%{transform:scale(1);opacity:0}}';

// crimson cord with a double-loop knot and a tassel, swaying from (x, y)
function tassel(x, y, len, col = C.crimson, sway = true) {
  const k = y + len;
  return `<g ${sway ? `class="sway" style="transform-origin:${x}px ${y}px"` : ''}>
    <path d="M${x} ${y}V${k}" stroke="${col}" stroke-width="2"/>
    <ellipse cx="${x - 9}" cy="${k + 2}" rx="9" ry="6" fill="none" stroke="${col}" stroke-width="2.4"/>
    <ellipse cx="${x + 9}" cy="${k + 2}" rx="9" ry="6" fill="none" stroke="${col}" stroke-width="2.4"/>
    <path d="M${x} ${k + 2}V${k + 20}" stroke="${col}" stroke-width="2"/>
    <circle cx="${x}" cy="${k + 22}" r="4.5" fill="${C.gold}"/>
    <path d="M${x - 6} ${k + 26}L${x - 9} ${k + 62}H${x + 9}L${x + 6} ${k + 26}Z" fill="${col}"/>
    <g stroke="#8e1f35" stroke-width="1">${[-5, -2, 1, 4].map(o => `<path d="M${x + o} ${k + 30}V${k + 60}"/>`).join('')}</g>
  </g>`;
}
const SWAY_CSS = '.sway{animation:sway 4.5s ease-in-out infinite alternate}@keyframes sway{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}';

// ---------------------------------------------------------------- scenery
// snowy hills as two faint layers: a pale far ridge and a brighter near one
function hills(W, base, op = 1, between = '', k = 1) {
  const far = [[0, -50], [.08, -78], [.15, -60], [.23, -96], [.31, -64], [.4, -86], [.47, -58], [.56, -92], [.64, -66], [.73, -100], [.82, -70], [.9, -88], [1, -62]];
  const near = [[0, -26], [.1, -50], [.2, -30], [.28, -54], [.38, -26], [.48, -46], [.58, -22], [.68, -48], [.78, -28], [.88, -50], [1, -30]];
  const path = pts => `M0 ${base}` + pts.map(([t, dy]) => `L${(t * W).toFixed(0)} ${base + dy}`).join('') + `V${base}Z`;
  return `<g opacity="${op}"><path d="${path(far)}" fill="#c8dcff" fill-opacity="${(.1 * k).toFixed(2)}"/>${between}<path d="${path(near)}" fill="#e6f0ff" fill-opacity="${(.15 * k).toFixed(2)}"/></g>`;
}

// a small torii standing on a ridge
const toriiSil = (x, y, s, col = '#eef5ff', op = .4) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${col}" opacity="${op}">
  <path d="M-16 -22Q0 -26 16 -22L15 -19Q0 -22 -15 -19Z"/><rect x="-13" y="-15" width="26" height="2.4"/>
  <rect x="-11" y="-19" width="3" height="19"/><rect x="8" y="-19" width="3" height="19"/></g>`;

// a heron in flight, as a pale silhouette
const heron = (x, y, s, dir = 1, op = .5) => `<g transform="translate(${x} ${y}) scale(${s * dir} ${s})" fill="#eef5ff" opacity="${op}">
  <path d="M-18 2Q-4 -2 10 0L22 -3L10 2Q-4 4 -18 2Z"/>
  <path d="M-4 0Q-10 -18 -28 -22Q-12 -10 2 -1Z"/><path d="M0 0Q8 -16 26 -20Q10 -8 4 0Z"/>
  <path d="M-18 2L-32 6" stroke="#eef5ff" stroke-width="1.2"/></g>`;

// ---------------------------------------------------------------- header
function header(content) {
  const rnd = rng(7);
  const W = 1200, H = 440;
  const pt = petals(rnd, 18, W, H);
  const nameLines = content.name.length > 18
    ? [content.name.split(' ').slice(0, -1).join(' '), content.name.split(' ').slice(-1)[0]]
    : [content.name];
  const wx = 940, wy = 205, R = 150;
  const lattice = [];
  for (let x = wx - R + 25; x < wx + R; x += 50) lattice.push(`M${x} ${wy - R}V${wy + R}`);
  for (let y = wy - R + 40; y < wy + R; y += 74) lattice.push(`M${wx - R} ${y}H${wx + R}`);
  const birds = [[905, 120, 1], [935, 104, .8], [962, 128, .7]].map(([x, y, s]) =>
    `<path d="M${x - 10 * s} ${y}q${5 * s} ${-6 * s} ${10 * s} 0q${5 * s} ${-6 * s} ${10 * s} 0" fill="none" stroke="${C.night}" stroke-width="2"/>`).join('');
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Frostflake Heron — ${esc(content.name)}, ${esc(content.user)}, ${esc(content.role)}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0e2a"/><stop offset=".6" stop-color="#18205a"/><stop offset="1" stop-color="#27357a"/></linearGradient>
    <linearGradient id="winSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#25348a"/><stop offset="1" stop-color="#5d7cc9"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="${C.ice2}" stop-opacity=".55"/><stop offset="1" stop-color="${C.ice2}" stop-opacity="0"/></radialGradient>
    <clipPath id="frame"><rect width="${W}" height="${H}" rx="16"/></clipPath>
    <filter id="mist" x="-30%" y="-400%" width="160%" height="900%"><feGaussianBlur stdDeviation="11"/></filter>
    <clipPath id="win"><circle cx="${wx}" cy="${wy}" r="${R}"/></clipPath>
    ${seigaiha('sg', '#6f93d6', '#141c4c', 18)}
  </defs>
  <style>${FW_CSS}${SWAY_CSS}${pt.css}.tw{animation:tw 4s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.2}50%{opacity:1}}</style>
  <g clip-path="url(#frame)">
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  ${Array.from({ length: 55 }, () => `<circle class="tw" cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * 360).toFixed(0)}" r="${(rnd() * 1.2 + .3).toFixed(1)}" fill="${C.ice2}" style="animation-delay:${(rnd() * 4).toFixed(1)}s"/>`).join('')}
  ${burst(190, 92, 68, C.pink, 0)}${burst(500, 58, 46, C.ice, 1.2)}${burst(1110, 70, 52, C.gold2, 2.1)}${burst(700, 150, 34, C.sakura, .7)}

  <!-- distant snowy hills, drifting clouds, a torii on the ridge and herons in flight -->
  ${hills(W, 398, 1, toriiSil(598, 360, 2.7, '#eef5ff', .28) + `<g filter="url(#mist)" fill="#eef5ff"><ellipse cx="600" cy="384" rx="640" ry="9" opacity=".22"/><ellipse cx="300" cy="388" rx="300" ry="6" opacity=".14"/><ellipse cx="900" cy="378" rx="300" ry="7" opacity=".16"/><ellipse cx="598" cy="360" rx="280" ry="14" opacity=".14"/><ellipse cx="598" cy="358" rx="200" ry="15" opacity=".2"/><ellipse cx="598" cy="356" rx="140" ry="16" opacity=".26"/><ellipse cx="598" cy="354" rx="95" ry="17" opacity=".34"/><ellipse cx="598" cy="350" rx="62" ry="14" opacity=".34"/></g>`)}
  <!-- low mist drifting along the foot of the hills -->
  <g filter="url(#mist)" fill="#e6f0ff">
    <ellipse cx="590" cy="372" rx="150" ry="9" opacity=".2"/><ellipse cx="420" cy="386" rx="190" ry="8" opacity=".14"/>
    <ellipse cx="720" cy="384" rx="130" ry="7" opacity=".14"/><ellipse cx="180" cy="380" rx="160" ry="7" opacity=".1"/>
  </g>
  ${cloud(250, 58, .9, .16)}${cloud(640, 230, 1.1, .14)}
  ${heron(612, 92, .8, 1, .45)}${heron(648, 112, .55, 1, .35)}
  <!-- round shoji window with the moon -->
  <g clip-path="url(#win)">
    <rect x="${wx - R}" y="${wy - R}" width="${2 * R}" height="${2 * R}" fill="url(#winSky)"/>
    <circle cx="990" cy="150" r="100" fill="url(#glow)"/>
    <circle cx="990" cy="150" r="58" fill="${C.frost}"/>
    <circle cx="972" cy="138" r="9" fill="#dfe9fb"/><circle cx="1004" cy="168" r="6" fill="#dfe9fb"/>
    ${birds}
    <path d="M${wx - R} 330Q860 300 930 322T${wx + R} 312V${wy + R}H${wx - R}Z" fill="#dfeaff" opacity=".9"/>
    <path d="${lattice.join('')}" stroke="${C.night}" stroke-width="5"/>
  </g>
  <circle cx="${wx}" cy="${wy}" r="${R}" fill="none" stroke="${C.gold}" stroke-width="4"/>
  <circle cx="${wx}" cy="${wy}" r="${R + 9}" fill="none" stroke="${C.gold}" stroke-opacity=".45"/>
  ${kamon(wx, wy - R - 2, 15, C.gold2)}

  ${fan(792, 404, 128, -165, -25)}
  ${tassel(706, 0, 64)}

  <!-- title -->
  ${['白', '鷺', 'の', '舞'].map((ch, i) => `<text x="62" y="${116 + i * 36}" text-anchor="middle" font-family="${JP}" font-size="24" fill="${C.ice}" fill-opacity=".6">${ch}</text>`).join('')}
  <path d="M86 92V250" stroke="${C.gold}" stroke-opacity=".6"/>
  ${kamon(126, 106, 15, C.gold)}
  <text x="150" y="112" font-family="${SERIF}" font-size="16" font-style="italic" letter-spacing="2" fill="${C.ice}">「 Frostflake Heron of the Backend 」</text>
  ${nameLines.map((l, i) => `<text x="112" y="${(nameLines.length > 1 ? 180 : 200) + i * 56}" font-family="${SERIF}" font-size="50" font-weight="700" fill="${C.frost}">${esc(l)}</text>`).join('\n  ')}
  <text x="114" y="282" font-family="${SERIF}" font-size="22" font-style="italic" fill="${C.ice}">${esc(content.user)}${kanjiTag(content, 20)}</text>
  <path d="M114 302H300" stroke="${C.gold}" stroke-opacity=".7"/><path d="M308 302l6 -6 6 6 -6 6z" fill="${C.crimson}"/>
  <text x="114" y="334" font-family="${SANS}" font-size="15" font-weight="600" letter-spacing="4" fill="${C.gold2}">${esc(content.role.toUpperCase())}</text>
  <text x="114" y="370" font-family="${SERIF}" font-size="15" font-style="italic" fill="${C.muted}">“Grace in every line, discipline in every layer.”</text>

  <rect y="398" width="${W}" height="${H - 398}" fill="url(#sg)"/>
  <path d="M0 398H${W}" stroke="${C.gold}" stroke-width="2"/>
  ${pt.els}
  </g>
</svg>`;
}

// ---------------------------------------------------------------- headings, divider, footer
const HEADINGS = [
  'Prologue: A Heron Takes the Stage',
  'Kamisato Arts: Techniques Mastered',
  'Hanafuda of the Commission',
  'The Festival Ledger',
  'Letters Beneath the Sakura',
];
const heading = (i) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 96" width="800" height="96" role="img" aria-label="Chapter ${ROMAN[i]}: ${esc(HEADINGS[i])}">
  <defs>
    <linearGradient id="lq" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${NAVY_HI}"/><stop offset="1" stop-color="${NAVY_LO}"/></linearGradient>
    ${seigaiha('sg', '#5470c0', '#1e2b68', 12, 1)}
    <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".7"/></linearGradient>
    <mask id="m"><rect x="480" y="10" width="310" height="76" fill="url(#fade)"/></mask>
    <!-- the left side mirrors the waves on the right: small camellias and snowflakes, fading inward -->
    <radialGradient id="flkGlow"><stop offset="0" stop-color="#dff2ff" stop-opacity=".55"/><stop offset="1" stop-color="#dff2ff" stop-opacity="0"/></radialGradient>
    <pattern id="flk" width="96" height="76" patternUnits="userSpaceOnUse">
      <!-- miniatures of the glowing ice camellia on Ayaka's card, scattered at odd sizes and angles -->
      ${[[12, 14, .2, -12], [52, 8, .14, 20], [78, 30, .22, 8], [30, 44, .16, -28], [64, 62, .19, 35], [8, 66, .12, 15]].map(([fx, fy, fs, rot]) => `<circle cx="${fx}" cy="${fy - 3}" r="${(fs * 45).toFixed(1)}" fill="url(#flkGlow)"/>
      <g transform="translate(${fx} ${fy}) rotate(${rot}) scale(${fs})">
        ${[-70, -35, 0, 35, 70].map(a => `<ellipse cy="-20" rx="22" ry="28" transform="rotate(${a})" fill="#e8f4ff" fill-opacity=".45" stroke="#fff" stroke-opacity=".75" stroke-width="3"/>`).join('')}
        ${[-50, -15, 20, 55].map(a => `<ellipse cy="-14" rx="15" ry="20" transform="rotate(${a})" fill="#f6fbff" fill-opacity=".6" stroke="#fff" stroke-opacity=".75" stroke-width="3"/>`).join('')}
        <circle cy="-14" r="7" fill="#dff2ff"/></g>`).join('')}
      ${[[36, 18, 3.6, 0], [88, 8, 2.6, 20], [20, 32, 2.4, 10], [90, 52, 3.2, 35], [46, 68, 2.8, 5], [70, 44, 2, 25]].map(([sx, sy, sr, rot]) => `<g transform="translate(${sx} ${sy}) rotate(${rot})" stroke="#9fc4ff" stroke-opacity=".8" stroke-width=".9" stroke-linecap="round">${[0, 60, 120].map(a => `<path transform="rotate(${a})" d="M0 -${sr}V${sr}M-${(sr * .33).toFixed(2)} -${(sr * .72).toFixed(2)}L0 -${(sr * .45).toFixed(2)}L${(sr * .33).toFixed(2)} -${(sr * .72).toFixed(2)}"/>`).join('')}</g>`).join('')}
    </pattern>
    <linearGradient id="fadeL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="mL"><rect x="10" y="10" width="310" height="76" fill="url(#fadeL)"/></mask>
  </defs>
  <style>${SWAY_CSS}</style>
  <rect x="1" y="1" width="798" height="94" rx="10" fill="url(#lq)" stroke="${C.gold}" stroke-width="1.5"/>
  <rect x="480" y="10" width="310" height="76" fill="url(#sg)" mask="url(#m)"/>
  <rect x="10" y="10" width="310" height="76" fill="url(#flk)" mask="url(#mL)"/>
  <rect x="9" y="9" width="782" height="78" rx="6" fill="none" stroke="${C.gold}" stroke-opacity=".4"/>
  ${tassel(54, 9, 8)}
  ${kamon(752, 48, 24, C.ice)}
  <text x="400" y="38" text-anchor="middle" font-size="12" letter-spacing="3" fill="${C.gold2}"><tspan font-family="${JP}">${CHAPTER[i]}</tspan><tspan font-family="${SANS}"> · CHAPTER ${ROMAN[i]}</tspan></text>
  <text x="400" y="72" text-anchor="middle" font-family="${SERIF}" font-size="27" font-weight="700" fill="${C.frost}">${esc(HEADINGS[i])}</text>
</svg>`;

const divider = () => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 34" width="800" height="34" role="img" aria-label="divider">
  <path d="M90 17H360M440 17H710" stroke="${C.gold}" stroke-width="1.2"/>
  <path d="M120 21H350M450 21H680" stroke="${C.gold}" stroke-opacity=".35"/>
  ${kamon(400, 17, 14, C.gold)}
  <path d="${PETAL}" transform="translate(372 15) rotate(-30) scale(.7)" fill="${C.pink}"/>
  <path d="${PETAL}" transform="translate(428 19) rotate(40) scale(.6)" fill="${C.sakura}"/>
  <circle cx="90" cy="17" r="3" fill="${C.crimson}"/><circle cx="710" cy="17" r="3" fill="${C.crimson}"/>
</svg>`;

function footer() {
  const rnd = rng(23);
  const pt = petals(rnd, 10, 1200, 150);
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 150" width="1200" height="150" role="img" aria-label="Until the next festival">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${NAVY_LO}"/><stop offset="1" stop-color="${NAVY_HI}"/></linearGradient>
    <clipPath id="frame"><rect width="1200" height="150" rx="14"/></clipPath>
    <filter id="mist" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="5"/></filter>
    ${seigaiha('sg', '#7a96dc', NAVY_LO, 14)}
  </defs>
  <style>${FW_CSS}${pt.css}</style>
  <g clip-path="url(#frame)">
    <rect width="1200" height="150" fill="url(#sky)"/>
    ${burst(150, 56, 40, C.pink, 0)}${burst(1050, 50, 44, C.ice, 1.6)}${burst(880, 40, 26, C.gold2, .8)}
    ${cloud(320, 34, .8, .14)}${cloud(820, 92, .9, .12)}${cloud(80, 104, .8, .1)}
    <g transform="translate(0 61) scale(1 .5)">${hills(1200, 122)}</g>
    <g filter="url(#mist)" fill="#eef5ff"><ellipse cx="600" cy="120" rx="620" ry="6" opacity=".2"/><ellipse cx="260" cy="116" rx="220" ry="5" opacity=".14"/><ellipse cx="960" cy="116" rx="220" ry="5" opacity=".14"/></g>
    ${heron(420, 38, .55, -1, .4)}${heron(452, 52, .4, -1, .32)}
    ${kamon(600, 30, 16, C.gold)}
    <text x="600" y="78" text-anchor="middle" font-family="${SERIF}" font-size="21" font-style="italic" fill="${C.frost}">Until the next festival — may the snow fall gently on your code.</text>
    <text x="600" y="104" text-anchor="middle" font-size="12" letter-spacing="4" fill="${C.ice}" fill-opacity=".8"><tspan font-family="${JP}">また会いましょう</tspan><tspan font-family="${SANS}"> · TO BE CONTINUED</tspan></text>
    <rect y="122" width="1200" height="28" fill="url(#sg)"/>
    <path d="M0 122H1200" stroke="${C.gold}" stroke-width="1.5"/>
    ${pt.els}
  </g>
</svg>`;
}

// a Japanese castle keep (天守) standing on (cx, base): a curved ishigaki stone base, three
// white storeys under flared tiled roofs with upturned eaves, chidori gables on the lower
// roofs, and golden shachihoko at the ends of the top ridge. About 100 wide and 114 tall at s = 1.
// c: wall (fill), roof, edge (roof trim), stone, stoneLine, win (window light), winLine (lattice)
function tenshu(cx, base, s, c) {
  const f = v => +v.toFixed(1);
  const roof = (y, ew, rh) => `<path d="M${f(-ew / 2)} ${y - 4}Q${f(-ew / 2 + 5)} ${y + 1} ${f(-ew / 2 + 13)} ${y}H${f(ew / 2 - 13)}Q${f(ew / 2 - 5)} ${y + 1} ${f(ew / 2)} ${y - 4}Q${f(ew * .4)} ${f(y - rh * .45)} ${f(ew * .33)} ${y - rh}H${f(-ew * .33)}Q${f(-ew * .4)} ${f(y - rh * .45)} ${f(-ew / 2)} ${y - 4}Z" fill="${c.roof}" stroke="${c.edge}" stroke-width=".9"/>
    <path d="M${f(-ew / 2 + 10)} ${y}H${f(ew / 2 - 10)}" stroke="${c.edge}" stroke-width="1.4"/>`;
  // a triangular chidori gable set on a roof's slope, white inside a tiled frame
  const gable = (y, w, h) => `<path d="M${-w} ${y}L0 ${y - h}L${w} ${y}Z" fill="${c.roof}" stroke="${c.edge}" stroke-width=".9"/><path d="M${f(-w * .6)} ${y - 1.5}L0 ${f(y - h * .6)}L${f(w * .6)} ${y - 1.5}Z" fill="${c.wall}"/>`;
  const wins = (y, n, gap) => Array.from({ length: n }, (_, k) => {
    const x = f((k - (n - 1) / 2) * gap);
    return `<rect x="${f(x - 2.4)}" y="${y}" width="4.8" height="6" fill="${c.win}"/><path d="M${x} ${y}V${y + 6}" stroke="${c.winLine}" stroke-width=".6"/>`;
  }).join('');
  const shachi = side => `<path transform="translate(${side * 16} -106) scale(${side} 1)" d="M0 0C-1.5 -4 .5 -8 4 -8C2 -6 2 -3.5 3 -1Z" fill="#f0c64a"/>`;
  const joints = [[-6, -12, 7], [-12, -17, 5], [-17, -22, 9]].map(([y0, y1, off]) =>
    Array.from({ length: 6 }, (_, k) => `M${-36 + off + k * 13} ${y0}V${y1}`).join('')).join('');
  return `<g transform="translate(${cx} ${base}) scale(${s})">
    <path d="M-50 0Q-41 -8 -38 -22H38Q41 -8 50 0Z" fill="${c.stone}"/>
    <path d="M-47 -6H47M-42 -12H42M-39 -17H39${joints}" stroke="${c.stoneLine}" stroke-width=".6" fill="none"/>
    <rect x="-34" y="-48" width="68" height="26" fill="${c.wall}"/>
    <rect x="-34" y="-30" width="68" height="8" fill="${c.roof}" opacity=".85"/>
    ${wins(-42, 5, 12)}
    ${roof(-46, 94, 10)}
    <rect x="-25" y="-76" width="50" height="22" fill="${c.wall}"/>
    ${wins(-70, 3, 13)}
    ${gable(-52, 13, 12)}
    ${roof(-74, 72, 9)}
    <rect x="-18" y="-98" width="36" height="20" fill="${c.wall}"/>
    ${wins(-92, 3, 10)}
    ${gable(-79, 9, 9)}
    ${roof(-96, 56, 10)}
    <path d="M-17 -106H17" stroke="${c.edge}" stroke-width="2"/>
    ${gable(-104, 10, 9)}
    ${shachi(-1)}${shachi(1)}
  </g>`;
}

// ---------------------------------------------------------------- hanafuda cards
const SCENES = {
  moons: () => {
    // four moons waxing from crescent to full; each is larger and overlaps the one behind it,
    // so the column comes toward the viewer. Two doves fly past.
    const moon = (cx, cy, r, phase, k) => {
      const lit = '#eef3ff';
      const cut = {
        crescent: `<circle cx="${cx - r * .45}" cy="${cy - r * .1}" r="${r * .95}" fill="#000"/>`,
        half: `<rect x="${cx - r}" y="${cy - r}" width="${r}" height="${2 * r}" fill="#000"/>`,
        gibbous: `<circle cx="${cx - r * 1.55}" cy="${cy}" r="${r * 1.1}" fill="#000"/>`,
        full: '',
      }[phase];
      return `<mask id="mn${k}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/>${cut}</mask>
        <circle cx="${cx}" cy="${cy}" r="${r * 1.6}" fill="url(#mglow)"/>
        <circle cx="${cx}" cy="${cy + r * .12}" r="${r * 1.04}" fill="#060b2a" opacity=".55"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#1c2a6e" stroke="#9fb8ff" stroke-opacity=".55"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="${lit}" mask="url(#mn${k})"/>`;
    };
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1240"/><stop offset=".6" stop-color="#26408f"/><stop offset="1" stop-color="#6b8fd8"/></linearGradient>
      <radialGradient id="mglow"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".45"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></radialGradient></defs>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      <circle cx="120" cy="176" r="92" fill="none" stroke="#9fb8ff" stroke-opacity=".3"/>
      <circle cx="120" cy="176" r="72" fill="none" stroke="#9fb8ff" stroke-opacity=".25" stroke-dasharray="2 6"/>
      ${[[28, 176], [212, 176], [120, 84], [55, 111], [185, 241]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#cfe0ff"/>`).join('')}
      ${moon(140, 96, 17, 'crescent', 1)}${moon(114, 124, 22, 'half', 2)}${moon(104, 166, 29, 'gibbous', 3)}${moon(114, 222, 38, 'full', 4)}
      <path d="M22 270Q70 252 120 266T218 258V314H22Z" fill="#e6eeff" opacity=".22"/>
      <path d="M22 290Q80 276 130 290T218 284V314H22Z" fill="#e6eeff" opacity=".2"/>
      ${dove(56, 128, 1.1, 1)}${dove(188, 236, .95, -1)}`;
  },
  verdict: () => {
    // pastries in bubbles drifting over waves, while a glowing stake descends onto the stage
    const bubble = (x, y, inner) => `<g transform="translate(${x} ${y})"><circle r="19" fill="#fff" fill-opacity=".16" stroke="#fff" stroke-opacity=".6"/>${inner}<path d="M-11 -9A14 14 0 0 1 -2 -15" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
    const cake = `<path d="M-11 6L11 6L11 -2L-11 -6Z" fill="#fff4e0"/><path d="M-11 -6L11 -2L11 0L-11 -3Z" fill="#f28aa8"/><path d="M-11 1L11 3" stroke="#f6c37a" stroke-width="1.6"/><circle cx="6" cy="-6" r="2.6" fill="#e2405a"/>`;
    const pudding = `<path d="M-10 7H10L7 -5H-7Z" fill="#f0b45a"/><path d="M-7 -5H7Q6 -9 0 -9Q-6 -9 -7 -5Z" fill="#8a4a1a"/><ellipse cy="8" rx="13" ry="2.4" fill="#fff"/>`;
    const macaron = `<ellipse cy="-4" rx="11" ry="5" fill="#9ad0ff"/><rect x="-10" y="-2" width="20" height="3" fill="#fff4e0"/><ellipse cy="4" rx="11" ry="5" fill="#9ad0ff"/>`;
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2463"/><stop offset="1" stop-color="#2f6fc4"/></linearGradient>
      <linearGradient id="blade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8f7ff"/><stop offset=".5" stop-color="#8fd0ff"/><stop offset="1" stop-color="#2f8fff"/></linearGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9b46a"/><stop offset="1" stop-color="#7a5a2c"/></linearGradient>
      <radialGradient id="spot"><stop offset="0" stop-color="#fff7d6" stop-opacity=".8"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></radialGradient></defs>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      <g stroke="#8fc4ff" stroke-opacity=".3" fill="none"><circle cx="176" cy="120" r="66"/><circle cx="176" cy="120" r="10"/>
        ${[0, 45, 90, 135].map(a => `<path d="M${176 + Math.cos(a * Math.PI / 180) * 66} ${120 + Math.sin(a * Math.PI / 180) * 66}L${176 - Math.cos(a * Math.PI / 180) * 66} ${120 - Math.sin(a * Math.PI / 180) * 66}"/>`).join('')}</g>
      <path d="M22 130C40 96 86 94 92 120C96 140 76 150 64 140C56 132 62 120 72 124C60 104 34 116 30 150Q26 180 22 190Z" fill="#7fb8f0" opacity=".55"/>
      <path d="M22 214Q50 196 76 210T130 206T218 200V262H22Z" fill="#5a9be6" opacity=".5"/>
      ${bubble(56, 88, cake)}${bubble(196, 74, pudding)}${bubble(192, 186, macaron)}${bubble(48, 196, pudding)}
      <path d="M120 42L150 268L90 268Z" fill="#fff7d6" opacity=".08"/>
      <path d="M22 262H218V314H22Z" fill="url(#floor)"/>
      <path d="M22 262H218" stroke="#f3dc8e" stroke-width="2"/><path d="M22 270H218" stroke="#f3dc8e" stroke-opacity=".4"/>
      <ellipse cx="120" cy="276" rx="56" ry="10" fill="url(#spot)"/>
      <!-- the stake: bud pommel, scrolled guard with a blue jewel, twin prongs and an anchor-like base -->
      <g>
        <path d="M120 48V246" stroke="#8fd0ff" stroke-width="30" stroke-opacity=".14" stroke-linecap="round"/>
        <path d="M120 44C126 50 126 57 120 61C114 57 114 50 120 44Z" fill="#eef8ff" stroke="#7fbfff"/>
        <path d="M116 48Q112 46 112 42M124 48Q128 46 128 42" stroke="#eef8ff" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <rect x="116" y="61" width="8" height="3" rx="1" fill="#3f7fd8"/>
        <rect x="117" y="64" width="6" height="16" rx="3" fill="#bfe8ff"/>
        <rect x="116" y="70" width="8" height="2.6" rx="1" fill="#3f7fd8"/>
        ${[1, -1].map(s => `<path transform="translate(${s === 1 ? 0 : 240} 0) scale(${s} 1)" d="M111 88C102 80 91 81 88 89C86 96 92 99 96 95C93 92 96 87 101 89C105 91 106 95 111 97Z" fill="#eef8ff" stroke="#7fbfff" stroke-width="1"/>
        <path transform="translate(${s === 1 ? 0 : 240} 0) scale(${s} 1)" d="M112 98C106 98 101 102 102 107C103 111 108 110 108 107C106 106 106 102 112 103Z" fill="#eef8ff" stroke="#7fbfff" stroke-width="1"/>`).join('')}
        <path d="M109 82Q120 76 131 82L127 100Q120 107 113 100Z" fill="#3f7fd8" stroke="#dff2ff"/>
        <path d="M120 84C124 90 124 95 120 98C116 95 116 90 120 84Z" fill="#dff2ff"/>
        ${[1, -1].map(s => `<path transform="translate(${s === 1 ? 0 : 240} 0) scale(${s} 1)" d="M101 100Q106 97 111 102L114 226H107L104 108Q103 104 101 100Z" fill="url(#blade)" stroke="#dff2ff" stroke-width="1.1"/>
        <path transform="translate(${s === 1 ? 0 : 240} 0) scale(${s} 1)" d="M107 226Q108 234 114 236Q112 230 114 226Z" fill="#bfe8ff"/>`).join('')}
        <path d="M80 208Q86 214 92 220Q104 233 120 235Q136 233 148 220Q154 214 160 208Q163 222 152 236Q138 252 120 252Q102 252 88 236Q77 222 80 208Z" fill="url(#blade)" stroke="#dff2ff" stroke-width="1.2"/>
        <path d="M120 216C126 226 128 233 120 241C112 233 114 226 120 216Z" fill="#dff2ff" stroke="#3f7fd8"/>
        <circle cx="108" cy="238" r="3" fill="#dff2ff"/><circle cx="132" cy="238" r="3" fill="#dff2ff"/>
      </g>
      <!-- Furina's top hat, dropped on the stage -->
      <ellipse cx="168" cy="300" rx="24" ry="4" fill="#3a2a12" opacity=".45"/>
      <g transform="translate(168 288) rotate(-14)">
        <ellipse cy="10" rx="24" ry="6" fill="#16224f"/>
        <path d="M-13 9L-11 -15Q0 -19 11 -15L13 9Z" fill="#1f2d66"/>
        <ellipse cy="-15" rx="11" ry="3" fill="#2d3f86"/>
        <path d="M-12.4 1H12.4L12.9 8H-12.9Z" fill="#8fd0ff"/>
        <path d="M5 4L13 -3L14 6ZM5 4L15 8L9 12Z" fill="#fff"/><circle cx="5" cy="4" r="2" fill="#dff2ff"/>
        <path d="M-9 -12Q-8 -2 -9 8" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>
      </g>`;
  },
  halo: () => {
    // a winged microphone stand under a golden halo, a dove perched on top, notes in the air
    const staff = [0, 1, 2, 3, 4].map(k => `<path d="M22 ${118 + k * 7}C80 ${100 + k * 7} 150 ${146 + k * 7} 218 ${120 + k * 7}" stroke="#fff" stroke-opacity=".2" fill="none"/>`).join('');
    const note = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#f6e3a1"><ellipse cx="-4" cy="8" rx="5" ry="3.6" transform="rotate(-20 -4 8)"/><path d="M0 7V-12q6 2 8 8" stroke="#f6e3a1" stroke-width="2" fill="none"/></g>`;
    const wingPair = side => `<g transform="translate(${120 + side * 15} 118) scale(${side} 1)" fill="#f7f4ff" stroke="#b9a6ec" stroke-width="1">
        <path d="M0 0C10 -14 24 -18 34 -16C26 -10 18 -6 0 6Z"/><path d="M0 6C10 -2 22 -4 30 -2C22 4 14 8 0 12Z"/></g>`;
    const spark = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -8L2 -2L8 0L2 2L0 8L-2 2L-8 0L-2 -2Z" fill="#fff"/>`;
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2470"/><stop offset=".55" stop-color="#7a62cf"/><stop offset="1" stop-color="#ddd2fb"/></linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e3a1"/><stop offset="1" stop-color="#c9a24a"/></linearGradient>
      <radialGradient id="hglow"><stop offset="0" stop-color="#fff4c2" stop-opacity=".55"/><stop offset="1" stop-color="#fff4c2" stop-opacity="0"/></radialGradient></defs>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      ${staff}
      ${spark(44, 70, .8)}${spark(198, 96, .7)}${spark(40, 250, .6)}${spark(204, 236, .8)}${spark(170, 60, .5)}
      <ellipse cx="120" cy="72" rx="60" ry="22" fill="url(#hglow)"/>
      <ellipse cx="120" cy="72" rx="42" ry="9" fill="none" stroke="url(#gold)" stroke-width="3"/>
      <ellipse cx="124" cy="66" rx="36" ry="7" fill="none" stroke="url(#gold)" stroke-width="1.6" opacity=".8"/>
      <path d="M120 140V286" stroke="#efeafc" stroke-width="5"/><path d="M120 140V286" stroke="#7a4fc0" stroke-width="1.4" stroke-dasharray="6 10"/>
      ${[170, 220, 262].map(y => `<rect x="114" y="${y}" width="12" height="4" rx="1.5" fill="url(#gold)"/>`).join('')}
      <path d="M120 286L96 306M120 286L144 306M120 286V306" stroke="url(#gold)" stroke-width="3" stroke-linecap="round"/>
      ${wingPair(-1)}${wingPair(1)}
      <rect x="107" y="98" width="26" height="40" rx="13" fill="#f7f4ff" stroke="url(#gold)" stroke-width="2"/>
      <g stroke="#9c86e0" stroke-width="1.2">${[106, 112, 118, 124].map(y => `<path d="M110 ${y}H130"/>`).join('')}</g>
      <rect x="105" y="128" width="30" height="6" rx="3" fill="url(#gold)"/>
      <path d="M120 98L124 90L120 84L116 90Z" fill="#7a4fc0"/>
      ${dovePerched(150, 96, .9)}
      ${note(58, 130, 1)}${note(184, 150, .85)}${note(66, 206, .8)}${note(178, 248, .9)}`;
  },
  rain: () => {
    // a glowing ice camellia afloat in the rain, ripples spreading around it
    const rnd = rng(55);
    const drops = Array.from({ length: 26 }, () => {
      const x = 24 + rnd() * 192, y = 42 + rnd() * 200, l = 10 + rnd() * 12;
      return `<path class="rain" style="animation-delay:${(-rnd() * 1.6).toFixed(2)}s" d="M${x.toFixed(1)} ${y.toFixed(1)}v${l.toFixed(1)}" stroke="#cfe6ff" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round"/>`;
    }).join('');
    const petal = (a, rx, ry, cy, fill, op) => `<ellipse cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${a})" fill="${fill}" fill-opacity="${op}" stroke="#ffffff" stroke-opacity=".7"/>`;
    const bloom = flip => `<g transform="translate(120 ${flip ? 240 : 222}) scale(1 ${flip ? -.45 : 1})" opacity="${flip ? .3 : 1}">
        ${[-70, -35, 0, 35, 70].map(a => petal(a, 22, 28, -20, '#e8f4ff', .55)).join('')}
        ${[-50, -15, 20, 55].map(a => petal(a, 15, 20, -14, '#f6fbff', .7)).join('')}
        <circle cy="-14" r="7" fill="#dff2ff"/>
      </g>`;
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f2c74"/><stop offset="1" stop-color="#2d63bd"/></linearGradient>
      <radialGradient id="fglow"><stop offset="0" stop-color="#dff2ff" stop-opacity=".7"/><stop offset="1" stop-color="#dff2ff" stop-opacity="0"/></radialGradient></defs>
      <style>.rain{animation:rain 1.6s linear infinite}@keyframes rain{from{transform:translateY(-60px)}to{transform:translateY(280px)}}</style>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      <g fill="none" stroke="#9fc4ff" stroke-opacity=".18"><circle cx="70" cy="110" r="30"/><circle cx="70" cy="110" r="20"/><circle cx="70" cy="110" r="10"/>
        <path d="M100 90C140 70 180 96 210 80M110 130C150 116 186 140 216 128"/></g>
      <rect x="22" y="232" width="196" height="82" fill="#1c4a9a" opacity=".55"/>
      ${[[70, 12, .5], [50, 8, .6], [92, 16, .3]].map(([rx, ry, o]) => `<ellipse cx="120" cy="240" rx="${rx}" ry="${ry}" fill="none" stroke="#cfe6ff" stroke-opacity="${o}"/>`).join('')}
      <path d="M22 170C34 150 60 146 70 164C76 176 64 186 54 180C46 174 50 164 58 166C48 156 32 166 30 190C28 214 40 238 70 250C40 252 22 236 22 236Z" fill="#3f7fd6" opacity=".85"/>
      <path d="M30 190C28 214 40 238 70 250" fill="none" stroke="#cfe6ff" stroke-width="2" opacity=".7"/>
      <circle cx="120" cy="210" r="62" fill="url(#fglow)"/>
      ${bloom(true)}${bloom(false)}
      <path d="${PETAL}" transform="translate(186 196) rotate(40) scale(.9)" fill="#dff2ff" opacity=".8"/>
      ${drops}`;
  },
  workshop: () => {
    // a pastel workshop: a pile of screws, bolts and nuts, and a round wind-up bot
    const rnd = rng(77);
    const part = (x, y, s, r, k) => {
      const fill = '#fde6f0', line = '#e39abb';
      const shapes = [
        // screw head with a cross slot
        `<circle r="9" fill="${fill}" stroke="${line}" stroke-width="1.6"/><path d="M-5 0H5M0 -5V5" stroke="${line}" stroke-width="2.2" stroke-linecap="round"/>`,
        // hex nut
        `<path d="M9 0L4.5 7.8H-4.5L-9 0L-4.5 -7.8H4.5Z" fill="${fill}" stroke="${line}" stroke-width="1.6"/><circle r="3.6" fill="#f7b3cf" stroke="${line}"/>`,
        // bolt: head and threaded shank
        `<rect x="-8" y="-12" width="16" height="7" rx="2" fill="${fill}" stroke="${line}" stroke-width="1.6"/><rect x="-3.5" y="-5" width="7" height="18" fill="${fill}" stroke="${line}" stroke-width="1.6"/><path d="M-3.5 -1L3.5 1M-3.5 4L3.5 6M-3.5 9L3.5 11" stroke="${line}"/>`,
      ];
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(0)}) scale(${s.toFixed(2)})">${shapes[k % 3]}</g>`;
    };
    const pile = Array.from({ length: 30 }, (_, k) => part(22 + rnd() * 196, 246 + rnd() * 70, .9 + rnd() * .7, rnd() * 360, k)).join('');
    const floating = [[48, 80, 1.3, 20, 0], [196, 72, 1.1, -30, 1], [38, 176, 1, 50, 2], [204, 168, 1.2, 10, 0], [160, 58, .8, 0, 1]]
      .map(([x, y, s, r, k]) => part(x, y, s, r, k)).join('');
    const spark = (x, y, s, col) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10L2.5 -2.5L10 0L2.5 2.5L0 10L-2.5 2.5L-10 0L-2.5 -2.5Z" fill="${col}"/>`;
    const burstPts = Array.from({ length: 24 }, (_, k) => {
      const a = k / 24 * Math.PI * 2, r = k % 2 ? 46 : 96;
      return `${(120 + Math.cos(a) * r).toFixed(1)} ${(166 + Math.sin(a) * r).toFixed(1)}`;
    }).join('L');
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9e8"/><stop offset="1" stop-color="#f4a3c4"/></linearGradient></defs>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      <path d="M22 110Q80 70 140 104T218 92V150Q160 170 100 140T22 160Z" fill="#e3f59a" opacity=".45"/>
      <path d="M${burstPts}Z" fill="#fff6c9" opacity=".9"/>
      ${floating}
      <g transform="translate(120 166)">
        <path d="M0 -42V-54" stroke="#b8862a" stroke-width="3"/>
        <ellipse cx="-9" cy="-60" rx="9" ry="6" fill="none" stroke="#d9a83a" stroke-width="3.4"/>
        <ellipse cx="9" cy="-60" rx="9" ry="6" fill="none" stroke="#d9a83a" stroke-width="3.4"/>
        <circle r="42" fill="#f6d34a"/>
        <path d="M-42 6A42 42 0 0 0 42 6Z" fill="#e8b92e"/>
        <rect x="-42" y="2" width="84" height="9" fill="#d9a12a"/>
        ${[-30, -15, 0, 15, 30].map(x => `<circle cx="${x}" cy="6.5" r="2" fill="#fff1b8"/>`).join('')}
        <circle cx="-15" cy="-14" r="9" fill="#5a3a2a"/><circle cx="15" cy="-14" r="9" fill="#5a3a2a"/>
        <circle cx="-12" cy="-17" r="3" fill="#fff"/><circle cx="18" cy="-17" r="3" fill="#fff"/>
        <ellipse cx="-27" cy="-2" rx="6" ry="3.5" fill="#f49ab8" opacity=".8"/><ellipse cx="27" cy="-2" rx="6" ry="3.5" fill="#f49ab8" opacity=".8"/>
        <path d="M-26 -36A42 42 0 0 1 10 -41" stroke="#fff8d6" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>
      </g>
      ${spark(56, 120, 1, '#fff')}${spark(186, 118, .8, '#fff6c9')}${spark(70, 226, .6, '#fff')}${spark(176, 226, .7, '#fff')}${spark(150, 82, .5, '#fff6c9')}
      ${pile}`;
  },
  teatime: () => {
    // a porcelain teacup in a holographic workshop: glowing interface rings and see-through
    // light-blue gears with a four-pointed star at their hearts
    const rings = [[60, .4, ''], [84, .3, '40 14'], [108, .22, '2 7']].map(([r, o, dash]) =>
      `<circle cx="120" cy="188" r="${r}" fill="none" stroke="#5fd0ff" stroke-opacity="${o}" stroke-width="1.4" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`).join('');
    const nodes = [[60, 188], [180, 188], [120, 104], [146, 268], [66, 132]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="4.5" fill="none" stroke="#7fe6ff" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="1.6" fill="#bff3ff"/>`).join('');
    const dust = Array.from({ length: 16 }, (_, k) => `<circle cx="${(30 + (k * 53) % 180).toFixed(0)}" cy="${(56 + (k * 37) % 240).toFixed(0)}" r="${(k % 3) * .5 + .7}" fill="#bff3ff" opacity="${.4 + (k % 4) * .15}"/>`).join('');
    return `<defs><radialGradient id="bg" cx=".5" cy=".55" r=".75"><stop offset="0" stop-color="#123a78"/><stop offset="1" stop-color="#060f2c"/></radialGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e3a1"/><stop offset="1" stop-color="#c9a24a"/></linearGradient>
      <radialGradient id="cyanGlow"><stop offset="0" stop-color="#5fd0ff" stop-opacity=".55"/><stop offset="1" stop-color="#5fd0ff" stop-opacity="0"/></radialGradient></defs>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      ${rings}${nodes}${dust}
      <path d="M22 286H70L80 276H130M22 296H96L104 288H150" fill="none" stroke="#5fd0ff" stroke-opacity=".45" stroke-width="1.2"/>
      <path d="M218 96H186L176 106H150" fill="none" stroke="#5fd0ff" stroke-opacity=".4" stroke-width="1.2"/>
      ${holoGear(52, 82, 17, 10)}${holoGear(194, 66, 21, -8)}${holoGear(198, 236, 14, 20)}${holoGear(44, 244, 19, 0)}${holoGear(86, 290, 9, 30)}
      <circle cx="120" cy="212" r="70" fill="url(#cyanGlow)"/>
      <path d="M26 128C64 112 88 168 126 160S190 116 214 142" fill="none" stroke="#c8283a" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="120" cy="246" rx="48" ry="10" fill="#fdfdff" stroke="url(#gold)" stroke-width="2.4"/>
      <path d="M154 196C176 194 176 222 152 220" fill="none" stroke="url(#gold)" stroke-width="5"/>
      <path d="M82 184H158Q156 232 120 240Q84 232 82 184Z" fill="#fdfdff" stroke="url(#gold)" stroke-width="2.4"/>
      <ellipse cx="120" cy="184" rx="38" ry="7" fill="#b4672a" stroke="url(#gold)" stroke-width="2.4"/>
      ${[100, 120, 140].map(x => `<path d="M${x} 204l6 6 -6 6 -6 -6z" fill="url(#gold)"/>`).join('')}
      <path d="M86 196Q120 206 154 196" fill="none" stroke="url(#gold)" stroke-width="1.6"/>
      `;
  },
  hexstair: () => {
    // a witch's floating staircase climbing into a dusk sky: a rose window of the Hexenzirkel
    // behind it, ribbons of golden flame curling around the steps, two fire seelies, two chibi
    // figurines and a teacup on the steps, and a white beret with a gold crown band and a blue butterfly
    // left on the topmost step
    const f = v => v.toFixed(1);
    const star4 = (x, y, s, col = '#fff', op = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -8L1.8 -1.8L8 0L1.8 1.8L0 8L-1.8 1.8L-8 0L-1.8 -1.8Z" fill="${col}" opacity="${op}"/>`;
    // the rose window: two rings, eight lozenge medallions and a lotus flame crowning it
    const RX = 120, RY = 150, RR = 66;
    const medallions = Array.from({ length: 8 }, (_, k) => {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8, x = RX + Math.cos(a) * RR * .86, y = RY + Math.sin(a) * RR * .86;
      return `<circle cx="${f(x)}" cy="${f(y)}" r="8" fill="#ffe7c2" fill-opacity=".08"/>${star4(f(x), f(y), .7, '#ffe7c2', .55)}`;
    }).join('');
    const rose = `<g fill="none" stroke="#ffe0b0" stroke-opacity=".35">
        <circle cx="${RX}" cy="${RY}" r="${RR}" stroke-width="2"/><circle cx="${RX}" cy="${RY}" r="${RR * .72}"/>
        <circle cx="${RX}" cy="${RY}" r="${RR * 1.12}" stroke-dasharray="2 5"/></g>${medallions}
      <g transform="translate(${RX} ${RY - RR - 2})" fill="#ffe0b0" fill-opacity=".4">
        <path d="M0 -20C6 -12 8 -6 0 2C-8 -6 -6 -12 0 -20Z"/><path d="M-4 0C-14 -2 -20 -10 -20 -16C-12 -12 -6 -8 -4 0Z"/><path d="M4 0C14 -2 20 -10 20 -16C12 -12 6 -8 4 0Z"/>
        <path d="M0 -12C3 -8 3 -4 0 -1C-3 -4 -3 -8 0 -12Z" fill="#ff9a4a" fill-opacity=".8"/></g>`;
    // floating stone steps, climbing from the lower left to the upper right
    const steps = Array.from({ length: 6 }, (_, k) => {
      const cx = 54 + k * 23, y = 290 - k * 34, w = 22, d = 6, t = 7;
      return `<g opacity="${f(.7 + k * .06)}">
        <ellipse cx="${cx + 3}" cy="${y + t + 9}" rx="${w * .8}" ry="2.2" fill="#ffd59a" opacity=".22"/>
        <path d="M${cx - w} ${y}L${cx - w + d} ${y - d}H${cx + w + d}L${cx + w} ${y}Z" fill="#f4ecff"/>
        <rect x="${cx - w}" y="${y}" width="${2 * w}" height="${t}" fill="#a99bd6"/>
        <path d="M${cx + w} ${y}L${cx + w + d} ${y - d}V${y - d + t}L${cx + w} ${y + t}Z" fill="#7e6fbd"/>
        <path d="M${cx - w} ${y}H${cx + w}" stroke="#ffd59a" stroke-opacity=".7"/></g>`;
    }).join('');
    // a fire seelie: a glowing pearl of light wrapped in curling tongues of flame, trailing long
    // ribbons of fire behind it as it glides; dir -1 flies left
    const seelie = (x, y, s, dir, delay) => `<g transform="translate(${x} ${y}) scale(${s * dir} ${s})"><g class="bob" style="animation-delay:${delay}s">
        <circle r="24" fill="url(#emberGlow)"/>
        <path d="M-2 -3C-22 -14 -40 6 -70 -8C-46 10 -22 2 -2 4Z" fill="url(#flame)"/>
        <path d="M-2 2C-18 10 -34 22 -62 18C-38 30 -16 16 0 6Z" fill="url(#flame)" opacity=".85"/>
        <path d="M-4 -5C-16 -24 -34 -26 -52 -36C-30 -20 -20 -14 -4 0Z" fill="url(#flame)" opacity=".7"/>
        <path d="M-6 1C-30 2 -48 -2 -78 4" stroke="#ffd9a0" stroke-width="1" stroke-opacity=".7" fill="none"/>
        <path d="M2 -6C-4 -18 4 -26 14 -24C6 -20 8 -12 10 -6Z" fill="#ff9a45"/>
        <path d="M-3 -6C-12 -14 -8 -24 0 -26C-4 -18 0 -12 3 -7Z" fill="#ff7a3a" opacity=".9"/>
        <path d="M8 -2C16 -6 20 2 16 8C14 2 10 2 8 2Z" fill="#ffb35a"/>
        <path d="M-2 6C2 14 10 14 12 8C6 10 2 8 0 4Z" fill="#ff8a3d" opacity=".9"/>
        <circle r="7.5" fill="url(#pearl)"/><circle cx="-1.5" cy="-1.5" r="2.6" fill="#fff"/></g></g>`;
    // two little chibi figurines on carved drum pedestals, pale as porcelain, set out on the steps
    // like game pieces, with a teacup between them (original figures, not any real character)
    const LV = '#ece7fb', LS = '#8f85c8', LD = '#c9c0ee';
    const pedestal = `<path d="M-10 -9V0A10 3 0 0 0 10 0V-9Z" fill="${LD}" stroke="${LS}" stroke-width=".8"/>
        <path d="M-10 -6L-7.5 -3L-5 -6L-2.5 -3L0 -6L2.5 -3L5 -6L7.5 -3L10 -6" fill="none" stroke="${LS}" stroke-width=".7"/>
        <path d="M-10 -1.5A10 3 0 0 0 10 -1.5" fill="none" stroke="${LS}" stroke-width=".6"/>
        <ellipse cy="-9" rx="10" ry="3" fill="${LV}" stroke="${LS}" stroke-width=".8"/>`;
    // body and face shared by both figures; hat: 'witch' (a pointed brim hat) or 'bow' (a ribbon bow)
    const chibi = hat => `<g>
        <path d="M-5 0L-3 -9H3L5 0Z" fill="${LV}" stroke="${LS}" stroke-width=".8"/>
        <path d="M-3 -8L-6 -4M3 -8L6 -4" stroke="${LS}" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M-3 -8L-6 -4M3 -8L6 -4" stroke="${LV}" stroke-width=".8" stroke-linecap="round"/>
        <circle cy="-15" r="7" fill="${LV}" stroke="${LS}" stroke-width=".8"/>
        <path d="M-7 -15Q-7 -22 0 -22Q7 -22 7 -15Q4 -18 1 -16Q-2 -19 -4 -16Q-6 -17 -7 -15Z" fill="${LD}" stroke="${LS}" stroke-width=".7"/>
        <circle cx="-2.4" cy="-13.5" r=".9" fill="#4a3f86"/><circle cx="2.4" cy="-13.5" r=".9" fill="#4a3f86"/>
        <path d="M-1 -11Q0 -10.4 1 -11" stroke="#4a3f86" stroke-width=".6" fill="none"/>
        ${hat === 'witch'
          ? `<ellipse cy="-21" rx="10" ry="2.4" fill="${LD}" stroke="${LS}" stroke-width=".8"/><path d="M-5 -21.5L3 -33L5 -29L5 -21.5Z" fill="${LD}" stroke="${LS}" stroke-width=".8"/><path d="M-5 -23.5H5" stroke="url(#goldBand)" stroke-width="1.4"/>`
          : `<path d="M4 -20L10 -24L10 -17ZM4 -20L-1 -25L-1 -17Z" fill="#e88a6a" stroke="${LS}" stroke-width=".6" transform="translate(2 0)"/><circle cx="6" cy="-20" r="1.4" fill="#e88a6a"/>`}</g>`;
    const figurine = (x, y, hat, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">
        <ellipse cy="0" rx="13" ry="3.5" fill="#fff0c8" opacity=".35"/>${pedestal}<g transform="translate(0 -9)">${chibi(hat)}</g></g>`;
    const teacup = (x, y) => `<g transform="translate(${x} ${y})">
        <ellipse cy="0" rx="13" ry="3" fill="#fbf8ff" stroke="url(#goldBand)" stroke-width="1.2"/>
        <path d="M7 -8C13 -9 13 -2 6 -3" fill="none" stroke="url(#goldBand)" stroke-width="1.8"/>
        <path d="M-9 -11H9Q8 -2 0 -1Q-8 -2 -9 -11Z" fill="#fbf8ff" stroke="url(#goldBand)" stroke-width="1.2"/>
        <ellipse cy="-11" rx="9" ry="2" fill="#c8743a" stroke="url(#goldBand)" stroke-width="1"/>
        <path d="M0 -8C1.6 -6.5 1.6 -5 0 -3.6C-1.6 -5 -1.6 -6.5 0 -8Z" fill="#ff7a3a"/>
        <g class="steam" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.2" stroke-linecap="round"><path d="M-3 -15C-6 -19 0 -21 -3 -26"/><path d="M3 -15C0 -19 6 -21 3 -26"/></g></g>`;
    // the beret: a white dome, a gold crown band and a blue butterfly at the front
    const beret = `<g transform="translate(170 96) rotate(-8) scale(1.3)">
        <ellipse cy="10" rx="24" ry="4" fill="#2a1d55" opacity=".3"/>
        <path d="M-21 4Q-24 -16 0 -19Q24 -16 21 4Z" fill="#fbf8ff" stroke="#c9bfe8"/>
        <path d="M-12 -12Q0 -16 12 -12" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>
        <path d="M-21 0H21L20 7H-20Z" fill="url(#goldBand)"/>
        <path d="M-18 0L-14 -6L-10 0L-6 -7L-2 0L2 -8L6 0L10 -7L14 0L18 -6" fill="url(#goldBand)" stroke="#a9772a" stroke-width=".6"/>
        <circle cx="2" cy="-4" r="1.6" fill="#ff7a4a"/>
        <g transform="translate(-9 -6) rotate(-12)">
          <path d="M0 0C-4 -10 -14 -12 -14 -4C-14 1 -6 2 0 0Z" fill="#6f8fe8" stroke="#eaf0ff" stroke-width=".8"/>
          <path d="M0 0C4 -10 14 -12 14 -4C14 1 6 2 0 0Z" fill="#6f8fe8" stroke="#eaf0ff" stroke-width=".8"/>
          <path d="M0 0C-3 4 -9 8 -10 4C-10 1 -4 0 0 0ZM0 0C3 4 9 8 10 4C10 1 4 0 0 0Z" fill="#8aa6f2" stroke="#eaf0ff" stroke-width=".6"/>
          <path d="M-2 -1C-5 -6 -9 -6 -9 -3M2 -1C5 -6 9 -6 9 -3" stroke="#f3a08a" stroke-width="1.6" fill="none"/>
          <path d="M0 -3L1.6 0L0 3L-1.6 0Z" fill="#ff8a5a"/></g></g>`;
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1a52"/><stop offset=".45" stop-color="#5b4ba0"/><stop offset=".8" stop-color="#d98f86"/><stop offset="1" stop-color="#f6c48e"/></linearGradient>
      <linearGradient id="flame" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff6a2a" stop-opacity=".2"/><stop offset=".55" stop-color="#ff8a3d"/><stop offset="1" stop-color="#ffd27a"/></linearGradient>
      <linearGradient id="ribbon" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ff7a3a" stop-opacity="0"/><stop offset=".35" stop-color="#ffa64d"/><stop offset="1" stop-color="#fff0b8"/></linearGradient>
      <linearGradient id="goldBand" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#d1993a"/></linearGradient>
      <radialGradient id="emberGlow"><stop offset="0" stop-color="#ffb860" stop-opacity=".55"/><stop offset="1" stop-color="#ffb860" stop-opacity="0"/></radialGradient>
      <radialGradient id="pearl"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#fff1b8"/><stop offset="1" stop-color="#ffb347"/></radialGradient>
      <radialGradient id="sunGlow"><stop offset="0" stop-color="#fff0c8" stop-opacity=".55"/><stop offset="1" stop-color="#fff0c8" stop-opacity="0"/></radialGradient></defs>
      <style>.flow{animation:flow 6s linear infinite}@keyframes flow{to{stroke-dashoffset:-108}}.bob{animation:bob 3s ease-in-out infinite alternate}@keyframes bob{to{transform:translate(3px,-5px)}}.steam{animation:steam 2.4s ease-in-out infinite alternate}@keyframes steam{from{opacity:.3}to{opacity:1}}</style>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      <ellipse cx="120" cy="300" rx="130" ry="60" fill="url(#sunGlow)"/>
      ${[[40, 70, .5], [200, 62, .6], [72, 96, .35], [206, 160, .4], [36, 182, .45], [150, 74, .3]].map(([x, y, sc]) => star4(x, y, sc, '#fff', .85)).join('')}
      ${rose}
      <path d="M22 300Q70 286 118 296T218 290V314H22Z" fill="#fff1d6" opacity=".35"/>
      <path d="M30 312C84 262 26 214 92 186S214 150 186 60" fill="none" stroke="#ffb35a" stroke-width="10" stroke-opacity=".16" stroke-linecap="round"/>
      ${steps}
      ${figurine(78, 254, 'witch')}${teacup(124, 185)}${figurine(148, 152, 'bow')}
      <path class="flow" d="M30 312C84 262 26 214 92 186S214 150 186 60" fill="none" stroke="url(#ribbon)" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="80 28"/>
      <path class="flow" style="animation-duration:9s" d="M214 300C168 270 210 222 150 206S42 178 60 70" fill="none" stroke="url(#ribbon)" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="54 54" opacity=".8"/>
      ${beret}
      ${seelie(66, 134, .9, 1, 0)}${seelie(188, 238, .8, -1, -1.5)}
      ${star4(160, 92, .9)}${star4(98, 244, .6, '#fff4d6')}`;
  },
  jewelcastle: () => {
    // Project: Yuriku. a Japanese castle (shiro) with pale jade walls and green copper roofs
    // under a night sky, jasmine climbing its stone base, a glowing jewel (玖) floating over the
    // top ridge, and a white heron flying past the moon
    const rnd = rng(91);
    const stars = Array.from({ length: 16 }, () => `<circle cx="${(26 + rnd() * 188).toFixed(0)}" cy="${(48 + rnd() * 110).toFixed(0)}" r="${(.5 + rnd() * .9).toFixed(1)}" fill="#e6fff6" opacity="${(.4 + rnd() * .5).toFixed(2)}"/>`).join('');
    // the jasmine vines climbing the stone base, dotted with blossoms, a few on the eaves
    const vines = `<g fill="none" stroke="#3f8f6a" stroke-width="1.6" stroke-linecap="round">
        <path d="M62 292C66 280 60 272 70 262S78 250 76 240"/><path d="M178 292C174 280 180 272 170 262S162 250 164 240"/>
        <path d="M100 292C104 282 98 276 104 268"/><path d="M140 292C136 282 142 276 136 268"/></g>`;
    const blooms = [[66, 280, .7], [70, 262, .6], [76, 244, .55], [174, 280, .7], [170, 262, .6], [164, 244, .55],
      [102, 282, .55], [104, 268, .5], [138, 282, .55], [136, 268, .5], [62, 232, .5], [178, 232, .5], [92, 207, .42], [148, 207, .42]]
      .map(([x, y, s], k) => jasmine(x, y, s, k * 23)).join('');
    // the heron in flight, neck folded back as herons fly, legs trailing
    const heronFly = (x, y, s, dir) => `<g transform="translate(${x} ${y}) scale(${s * dir} ${s})">
        <path d="M-2 -2C-10 -22 -30 -30 -46 -28C-34 -20 -22 -10 -8 2Z" fill="#cfe8df"/>
        <path d="M-12 2L-42 8M-12 3L-42 12" stroke="#cfe8df" stroke-width="1.4" stroke-linecap="round"/>
        <ellipse rx="15" ry="6" fill="#fff"/>
        <path d="M10 -2C16 -6 17 -12 22 -12C26 -12 28 -10 30 -8L29 -5C26 -4 22 -3 17 0Z" fill="#fff"/>
        <path d="M29 -9L42 -6.5L29 -5.5Z" fill="#f2c84b"/><circle cx="25" cy="-9" r="1" fill="#0b2e38"/>
        <path d="M0 -1C4 -20 18 -32 34 -36C24 -22 16 -10 8 2Z" fill="#fff"/></g>`;
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061a28"/><stop offset=".6" stop-color="#0f4250"/><stop offset="1" stop-color="#2a7a76"/></linearGradient>
      <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcf2ea"/><stop offset="1" stop-color="#8fc4b6"/></linearGradient>
      <linearGradient id="gem" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8fffa"/><stop offset=".5" stop-color="#5fe0c8"/><stop offset="1" stop-color="#1f8f86"/></linearGradient>
      <radialGradient id="gemGlow"><stop offset="0" stop-color="#9ff8e6" stop-opacity=".8"/><stop offset="1" stop-color="#9ff8e6" stop-opacity="0"/></radialGradient>
      <radialGradient id="moonGlow"><stop offset="0" stop-color="#f4fff6" stop-opacity=".45"/><stop offset="1" stop-color="#f4fff6" stop-opacity="0"/></radialGradient>
      <mask id="pyMoon"><circle cx="52" cy="72" r="15" fill="#fff"/><circle cx="59" cy="67" r="13" fill="#000"/></mask></defs>
      <style>.gem{animation:gem 3s ease-in-out infinite alternate}@keyframes gem{from{opacity:.55}to{opacity:1}}</style>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      ${stars}
      <circle cx="52" cy="72" r="30" fill="url(#moonGlow)"/><circle cx="52" cy="72" r="15" fill="#f4fff2" mask="url(#pyMoon)"/>
      <path d="M22 250Q70 232 120 244T218 236V314H22Z" fill="#0d3a44" opacity=".7"/>
      ${tenshu(120, 292, 1.3, { wall: 'url(#stone)', roof: '#2c6f6a', edge: '#bff0e2', stone: '#56736f', stoneLine: '#2f4744', win: '#ffd98a', winLine: '#b8862a' })}
      ${vines}${blooms}
      <circle class="gem" cx="120" cy="122" r="22" fill="url(#gemGlow)"/>
      <g transform="translate(120 122)"><path d="M0 -12L10.4 -6V6L0 12L-10.4 6V-6Z" fill="url(#gem)" stroke="#e8fffa" stroke-width="1"/>
        <path d="M0 -6L5.2 -3V3L0 6L-5.2 3V-3Z" fill="#e8fffa" fill-opacity=".25" stroke="#e8fffa" stroke-opacity=".8" stroke-width=".8"/>
        <path d="M0 -12V-6M10.4 -6L5.2 -3M10.4 6L5.2 3M0 12V6M-10.4 6L-5.2 3M-10.4 -6L-5.2 -3" stroke="#e8fffa" stroke-opacity=".7" stroke-width=".8"/></g>
      ${heronFly(64, 116, .85, 1)}
      <path d="M22 290Q60 278 100 290T170 286T218 284V314H22Z" fill="#082a30"/>
      ${[[34, 296, .8], [58, 288, .7], [190, 292, .8], [210, 300, .7], [160, 300, .6], [88, 302, .6]].map(([x, y, s], k) => jasmine(x, y, s, k * 41)).join('')}`;
  },
  dusk: () => {
    // Yuriku's website, 花城の夕暮れ: a white Japanese castle (shiro) under a dusk sky, its
    // windows aglow, a crescent moon rising and a jasmine vine curling in from the corner
    const vine = `<path d="M22 300C40 272 30 240 46 214S40 166 62 150S100 124 96 96" fill="none" stroke="#5b7a4a" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M46 214C56 208 62 210 66 202M40 168C30 160 28 150 32 142M84 128C94 128 100 120 102 112" fill="none" stroke="#5b7a4a" stroke-width="1.2" stroke-linecap="round"/>`;
    const blooms = [[44, 262, .75], [40, 230, .65], [50, 200, .7], [66, 202, .55], [36, 168, .6], [32, 142, .5], [62, 150, .65], [84, 128, .55], [96, 98, .6], [102, 112, .5]]
      .map(([x, y, s], k) => jasmine(x, y, s, k * 29)).join('');
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1f5c"/><stop offset=".38" stop-color="#6b4a9a"/><stop offset=".72" stop-color="#d98a8a"/><stop offset="1" stop-color="#ffd09a"/></linearGradient>
      <linearGradient id="wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffaf2"/><stop offset="1" stop-color="#e2d4c6"/></linearGradient>
      <radialGradient id="sunGlow"><stop offset="0" stop-color="#fff0c8" stop-opacity=".7"/><stop offset="1" stop-color="#fff0c8" stop-opacity="0"/></radialGradient>
      <radialGradient id="winGlow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".7"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
      <mask id="duskMoon"><circle cx="182" cy="84" r="16" fill="#fff"/><circle cx="189" cy="79" r="14" fill="#000"/></mask></defs>
      <style>.glow{animation:glow 4s ease-in-out infinite alternate}@keyframes glow{from{opacity:.6}to{opacity:1}}</style>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      ${[[40, 60, .9], [80, 74, .7], [150, 58, .8], [206, 120, .6], [120, 66, .5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')}
      <circle cx="182" cy="84" r="16" fill="#fff6e0" mask="url(#duskMoon)"/>
      <ellipse cx="120" cy="300" rx="140" ry="70" fill="url(#sunGlow)"/>
      <path d="M22 248Q64 226 104 242T170 236T218 230V314H22Z" fill="#8a5a9c" opacity=".5"/>
      <circle class="glow" cx="132" cy="214" r="58" fill="url(#winGlow)"/>
      ${tenshu(132, 286, 1.25, { wall: 'url(#wall)', roof: '#3d3558', edge: '#f3d38a', stone: '#8a8096', stoneLine: '#5a5068', win: '#ffcf7a', winLine: '#c98a3a' })}
      <path d="M22 280Q70 266 120 280T218 274V314H22Z" fill="#3a2560"/>
      ${vine}${blooms}`;
  },
  observatory: () => {
    // Asta. a big white telescope on an equatorial mount aimed at a violet night sky full of constellations,
    // a soft pink nebula, twinkling stars, a shooting star and an observatory dome on the hill
    const rnd = rng(47);
    const dust = Array.from({ length: 26 }, () => `<circle cx="${(24 + rnd() * 192).toFixed(0)}" cy="${(46 + rnd() * 200).toFixed(0)}" r="${(.4 + rnd() * .8).toFixed(1)}" fill="#fff" opacity="${(.3 + rnd() * .5).toFixed(2)}"/>`).join('');
    // a constellation: its stars joined by thin lines; the first star of each twinkles
    const constellation = (pts, links) => `<path d="${links.map(([a, b]) => `M${pts[a][0]} ${pts[a][1]}L${pts[b][0]} ${pts[b][1]}`).join('')}" stroke="#ffd6e6" stroke-opacity=".5" stroke-width="1"/>
      ${pts.map(([x, y, r = 2], k) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="url(#starGlow)"/><circle ${k ? '' : 'class="tw" '}cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')}`;
    // a big white refractor laid across the picture: dark eyepiece and focuser at the back,
    // a tapered white tube with dark bands, a finder scope on top and a wide dew shield in front
    const DK = '#3a3f52';
    const tube = `<g transform="translate(112 212) rotate(-35)">
        <rect x="-104" y="-5" width="12" height="10" rx="1.5" fill="${DK}"/>
        <rect x="-92" y="-11" width="16" height="22" rx="2" fill="${DK}"/><circle cx="-84" cy="14" r="4" fill="#5a6078"/>
        <path d="M-76 -13L86 -15V15L-76 13Z" fill="url(#steel)" stroke="#8a93a6" stroke-width=".8"/>
        ${[-44, 40].map(x => `<rect x="${x}" y="-14.5" width="6" height="29" fill="${DK}"/>`).join('')}
        <rect x="-12" y="-14" width="3" height="28" fill="#c0507a"/>
        ${[-6, 20].map(x => `<rect x="${x}" y="-16" width="5" height="32" rx="1" fill="#5a6078"/>`).join('')}
        <rect x="-26" y="-20" width="4" height="6" fill="${DK}"/><rect x="4" y="-20" width="4" height="6" fill="${DK}"/>
        <rect x="-32" y="-28" width="46" height="9" rx="2" fill="url(#steel)" stroke="#8a93a6" stroke-width=".6"/>
        <rect x="86" y="-19" width="26" height="38" rx="3" fill="url(#steel)" stroke="#8a93a6" stroke-width=".8"/>
        <rect x="86" y="-19" width="4" height="38" fill="${DK}"/>
        <rect x="110" y="-17" width="3" height="34" fill="#1a1440"/>
        <path d="M-74 -8H84M90 -13H108" stroke="#fff" stroke-opacity=".85" stroke-width="2"/></g>`;
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0a2e"/><stop offset=".6" stop-color="#2a1650"/><stop offset="1" stop-color="#5a2a6e"/></linearGradient>
      <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#dde2ec"/><stop offset="1" stop-color="#9aa3b8"/></linearGradient>
      <radialGradient id="neb"><stop offset="0" stop-color="#ff8fc0" stop-opacity=".45"/><stop offset="1" stop-color="#7a4fc0" stop-opacity="0"/></radialGradient>
      <radialGradient id="starGlow"><stop offset="0" stop-color="#ffd6e6" stop-opacity=".6"/><stop offset="1" stop-color="#ffd6e6" stop-opacity="0"/></radialGradient>
      <linearGradient id="shoot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>
      <style>.tw{animation:tw 2.2s ease-in-out infinite alternate}@keyframes tw{from{opacity:.35}to{opacity:1}}</style>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      <ellipse cx="150" cy="120" rx="80" ry="46" transform="rotate(-20 150 120)" fill="url(#neb)"/>
      <ellipse cx="60" cy="190" rx="50" ry="30" fill="url(#neb)" opacity=".6"/>
      ${dust}
      ${constellation([[40, 70, 2.2], [58, 80], [74, 74], [90, 86, 1.8], [94, 106], [114, 110, 2], [110, 90]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]])}
      ${constellation([[148, 64, 2.4], [164, 80], [150, 98], [174, 112, 1.8], [194, 120, 2]], [[0, 1], [1, 2], [1, 3], [3, 4]])}
      ${constellation([[36, 150, 1.8], [56, 140, 2], [66, 164], [48, 178, 1.6]], [[0, 1], [1, 2], [2, 3], [3, 0]])}
      <path d="M120 136L166 120" stroke="url(#shoot)" stroke-width="1.6" stroke-linecap="round"/><circle cx="166" cy="120" r="1.8" fill="#fff"/>
      <path d="M22 288Q70 272 120 286T218 280V314H22Z" fill="#1a0e36"/>
      <g transform="translate(186 288)"><path d="M-22 0A22 22 0 0 1 22 0Z" fill="#2c1a4e" stroke="#c0507a" stroke-opacity=".7"/>
        <path d="M-3 -21.5L3 -21.5L4 0H-4Z" fill="#0a0a2e"/><rect x="-24" y="0" width="48" height="12" fill="#22143e"/></g>
      <g stroke="#4a5068" stroke-width="5" stroke-linecap="round"><path d="M112 232L78 304M112 232L112 306M112 232L146 304"/></g>
      <path d="M92 272H132" stroke="#6a7088" stroke-width="2"/>
      <rect x="102" y="216" width="20" height="20" rx="3" fill="${DK}"/>
      <path d="M112 212L140 254" stroke="#9aa3b8" stroke-width="3"/>
      <rect x="-9" y="-6" width="18" height="12" rx="2" transform="translate(140 254) rotate(55)" fill="${DK}" stroke="#6a7088"/>
      ${tube}
      <circle cx="112" cy="212" r="6" fill="${DK}" stroke="#9aa3b8"/><circle cx="112" cy="212" r="2.2" fill="#c0507a"/>`;
  },
  chronicle: () => {
    // As I've Written. a cosmic night between two golden Greek columns: an open book of light
    // with a golden quill writing on it, and below it the website's ∞ knot of ribbons
    const rnd = rng(29);
    const dust = Array.from({ length: 24 }, () => `<circle cx="${(24 + rnd() * 192).toFixed(0)}" cy="${(46 + rnd() * 160).toFixed(0)}" r="${(.4 + rnd() * .8).toFixed(1)}" fill="#fff4d6" opacity="${(.3 + rnd() * .5).toFixed(2)}"/>`).join('');
    // a fluted Doric column standing on (x, base)
    const column = x => `<g>
        <rect x="${x - 13}" y="112" width="26" height="6" rx="1" fill="url(#gold)"/><rect x="${x - 10}" y="118" width="20" height="4" fill="#b8892e"/>
        <rect x="${x - 9}" y="122" width="18" height="164" fill="url(#goldV)"/>
        <path d="M${x - 4.5} 124V284M${x} 124V284M${x + 4.5} 124V284" stroke="#8a6420" stroke-opacity=".55" stroke-width="1"/>
        <rect x="${x - 12}" y="286" width="24" height="5" fill="#b8892e"/><rect x="${x - 14}" y="291" width="28" height="5" rx="1" fill="url(#gold)"/></g>`;
    // the lines of writing on each page
    const lines = side => Array.from({ length: 6 }, (_, k) => {
      const y = 158 + k * 7, x0 = side < 0 ? 72 : 126, x1 = side < 0 ? 114 : 168 - (k === 5 ? 18 : 0);
      return `M${x0} ${y + (side < 0 ? (k * .3) : -(k * .3))}H${x1}`;
    }).join('');
    // the ∞ knot of the website: a few ribbon strands tracing nearly the same lemniscate, so
    // they read as one tied ribbon that only now and then crosses itself
    const lemniscate = (a, ys, tilt, w, col, op) => {
      const pts = Array.from({ length: 73 }, (_, k) => {
        const t = k / 72 * Math.PI * 2, d = 1 + Math.sin(t) ** 2;
        return `${k ? 'L' : 'M'}${(120 + a * Math.cos(t) / d).toFixed(1)} ${(252 + ys * a * Math.sin(t) * Math.cos(t) / d).toFixed(1)}`;
      }).join('');
      return `<path d="${pts}Z" transform="rotate(${tilt} 120 252)" fill="none" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="round"/>`;
    };
    const ribbons = [
      lemniscate(54, 1.3, 0, 7, '#d6ac52', .55),
      lemniscate(56, 1.2, 2, 4, '#f3dcae', .5),
      lemniscate(52, 1.4, -2, 4, '#8fa6ff', .55),
      lemniscate(53, 1.34, -1, 3.5, '#f4a7c8', .55),
      lemniscate(54, 1.3, 0, 1.4, '#fff4d6', .9),
    ].join('');
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0820"/><stop offset=".6" stop-color="#2a1a4a"/><stop offset="1" stop-color="#4a2c5a"/></linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbeab0"/><stop offset=".5" stop-color="#d6ac52"/><stop offset="1" stop-color="#8a6420"/></linearGradient>
      <linearGradient id="goldV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6420"/><stop offset=".4" stop-color="#f6e3a1"/><stop offset="1" stop-color="#9a7228"/></linearGradient>
      <linearGradient id="page" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4d6" stop-opacity=".55"/><stop offset="1" stop-color="#ffd27a" stop-opacity=".2"/></linearGradient>
      <radialGradient id="bookGlow"><stop offset="0" stop-color="#ffe0a0" stop-opacity=".6"/><stop offset="1" stop-color="#ffe0a0" stop-opacity="0"/></radialGradient></defs>
      <style>.quill{animation:quill 2.6s ease-in-out infinite alternate}@keyframes quill{to{transform:translate(-14px,4px)}}.lift{animation:lift 3s ease-in-out infinite alternate}@keyframes lift{to{transform:translateY(-6px)}}.rock{animation:rock 6s ease-in-out infinite alternate}@keyframes rock{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}</style>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      ${dust}
      <circle cx="120" cy="92" r="34" fill="url(#bookGlow)" opacity=".7"/>
      <circle cx="120" cy="92" r="26" fill="none" stroke="#ffe0a0" stroke-opacity=".35" stroke-dasharray="2 5"/><circle cx="120" cy="92" r="40" fill="none" stroke="#ffe0a0" stroke-opacity=".15"/>
      <path transform="translate(120 92)" d="M0 -14L3 -3L14 0L3 3L0 14L-3 3L-14 0L-3 -3Z" fill="#fff4d6"/>
      <path transform="translate(120 92) rotate(45) scale(.55)" d="M0 -14L3 -3L14 0L3 3L0 14L-3 3L-14 0L-3 -3Z" fill="#ffe0a0"/>
      <path d="M22 290H218V314H22Z" fill="#1a1230"/><path d="M22 290H218" stroke="#d6ac52" stroke-opacity=".6"/>
      <path d="M22 300H218" stroke="#d6ac52" stroke-opacity=".2"/>
      ${column(40)}${column(200)}
      <ellipse cx="120" cy="180" rx="74" ry="44" fill="url(#bookGlow)"/>
      <g class="lift">
        <path d="M120 152Q96 142 66 148V204Q96 198 120 208Z" fill="url(#page)" stroke="#ffe0a0" stroke-width="1.2"/>
        <path d="M120 152Q144 142 174 148V204Q144 198 120 208Z" fill="url(#page)" stroke="#ffe0a0" stroke-width="1.2"/>
        <path d="M120 152V208" stroke="#fff4d6" stroke-width="1.4"/>
        <path d="${lines(-1)}${lines(1)}" stroke="#fff4d6" stroke-opacity=".65" stroke-width="1"/>
        <g class="quill"><g transform="translate(152 186) rotate(-38)">
          <path d="M0 0C6 -10 10 -34 6 -66C-2 -46 -6 -24 0 0Z" fill="#fff8e6" stroke="#d6ac52" stroke-width=".8"/>
          <path d="M1 -4C3 -24 4 -44 6 -64" stroke="#d6ac52" stroke-width="1.1" fill="none"/>
          ${[-14, -24, -34, -44, -54].map(y => `<path d="M${(1 + (-y) * .07).toFixed(1)} ${y}l5 -6M${(1 + (-y) * .07).toFixed(1)} ${y}l-4 -4" stroke="#d6ac52" stroke-opacity=".6" stroke-width=".7"/>`).join('')}
          <path d="M-1 0L0 8L1.5 0Z" fill="#f0c64a"/></g></g>
      </g>
      <ellipse cx="120" cy="252" rx="70" ry="26" fill="url(#bookGlow)" opacity=".6"/>
      <g class="rock" style="transform-origin:120px 252px">${ribbons}</g>`;
  },
  icepalace: () => {
    // Anastasya. an ice palace on the far horizon under an aurora, an ice crown in front with
    // two ice arrows crossed behind it, and snow on the ground
    const rnd = rng(63);
    const stars = Array.from({ length: 14 }, () => `<circle cx="${(26 + rnd() * 188).toFixed(0)}" cy="${(48 + rnd() * 100).toFixed(0)}" r="${(.5 + rnd() * .8).toFixed(1)}" fill="#e6f2ff" opacity="${(.4 + rnd() * .5).toFixed(2)}"/>`).join('');
    // an onion-domed spire of the palace
    const spire = (x, w, top, base) => `<rect x="${x - w / 2}" y="${top + 14}" width="${w}" height="${base - top - 14}"/>
      <path d="M${x - w / 2 - 2} ${top + 15}C${x - w / 2 - 4} ${top + 6} ${x - 2} ${top + 4} ${x} ${top - 4}C${x + 2} ${top + 4} ${x + w / 2 + 4} ${top + 6} ${x + w / 2 + 2} ${top + 15}Z"/>
      <path d="M${x} ${top - 4}V${top - 12}" stroke-width="1.2"/>`;
    // an ice arrow from (x0, y0) pointing at (x1, y1): a crystal head and crystal fletching
    const arrow = (x0, y0, x1, y1) => {
      const a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
      return `<g transform="translate(${x1} ${y1}) rotate(${a.toFixed(1)})">
        <path d="M${-Math.hypot(x1 - x0, y1 - y0).toFixed(1)} 0H-10" stroke="#d6ecff" stroke-width="2.6"/>
        <path d="M6 0L-12 -6L-8 0L-12 6Z" fill="url(#ice)" stroke="#fff" stroke-width=".8"/>
        <g transform="translate(${-Math.hypot(x1 - x0, y1 - y0).toFixed(1)} 0)" fill="url(#ice)" stroke="#fff" stroke-width=".6">
          <path d="M0 0L14 -2L6 -9Z"/><path d="M0 0L14 2L6 9Z"/><path d="M8 0L20 -2L13 -8Z"/><path d="M8 0L20 2L13 8Z"/></g></g>`;
    };
    // the crown: a band with seven crystal spikes and a blue jewel at its heart
    const spikes = [[-30, 22], [-20, 32], [-10, 42], [0, 54], [10, 42], [20, 32], [30, 22]]
      .map(([x, h]) => `<path d="M${x - 6} 0L${x} ${-h}L${x + 6} 0Z" fill="url(#ice)" stroke="#fff" stroke-width="1"/><path d="M${x} ${-h}V0" stroke="#fff" stroke-opacity=".6" stroke-width=".7"/>`).join('');
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060c26"/><stop offset=".55" stop-color="#142f66"/><stop offset="1" stop-color="#4f7fbf"/></linearGradient>
      <linearGradient id="ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#a9d8ff"/><stop offset="1" stop-color="#4a8fd8"/></linearGradient>
      <linearGradient id="aurora" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7fffd4" stop-opacity="0"/><stop offset=".5" stop-color="#7fffd4" stop-opacity=".35"/><stop offset="1" stop-color="#9fb8ff" stop-opacity="0"/></linearGradient>
      <radialGradient id="crownGlow"><stop offset="0" stop-color="#dff2ff" stop-opacity=".65"/><stop offset="1" stop-color="#dff2ff" stop-opacity="0"/></radialGradient></defs>
      <style>.aur{animation:aur 7s ease-in-out infinite alternate}@keyframes aur{from{opacity:.5;transform:translateX(-6px)}to{opacity:1;transform:translateX(6px)}}</style>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      ${stars}
      <path class="aur" d="M10 112C60 84 100 132 150 100S220 88 240 104V124C200 110 170 132 130 126S50 104 10 132Z" fill="url(#aurora)"/>
      ${[[44, 70], [196, 64], [60, 150], [202, 140]].map(([x, y]) => `<g transform="translate(${x} ${y})">${snowflake('#dff0ff', 5, 1)}</g>`).join('')}
      <g fill="#cfe6ff" fill-opacity=".35" stroke="#e6f4ff" stroke-opacity=".55">
        ${spire(46, 10, 196, 262)}${spire(70, 14, 170, 262)}${spire(96, 12, 186, 262)}${spire(144, 12, 186, 262)}${spire(170, 14, 170, 262)}${spire(194, 10, 196, 262)}
        <rect x="40" y="226" width="160" height="36"/></g>
      <circle cx="120" cy="196" r="70" fill="url(#crownGlow)"/>
      ${arrow(58, 276, 176, 118)}${arrow(182, 276, 64, 118)}
      <g transform="translate(120 222)">${spikes}
        <rect x="-38" y="0" width="76" height="12" rx="3" fill="url(#ice)" stroke="#fff" stroke-width="1"/>
        ${[-26, -13, 13, 26].map(x => `<circle cx="${x}" cy="6" r="2" fill="#eaf6ff"/>`).join('')}
        <path d="M0 -1L6 6L0 13L-6 6Z" fill="#3f7fe8" stroke="#eaf6ff" stroke-width="1"/></g>
      <path d="M22 262Q70 248 120 262T218 256V314H22Z" fill="#e8f3ff"/>
      <path d="M22 282Q80 270 130 284T218 278V314H22Z" fill="#cfe4fb"/>`;
  },
  marionette: () => {
    // a clockwork top hat on a little stage, held by marionette strings
    const gear = (x, y, r, teeth, fill, stroke) => {
      const pts = Array.from({ length: teeth * 4 }, (_, k) => {
        const a = (k / (teeth * 4)) * Math.PI * 2, rr = (k % 4 === 1 || k % 4 === 2) ? r : r * .82;
        return `${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}`;
      }).join('L');
      return `<path d="M${pts}Z" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="${(r * .32).toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="1.4"/>`;
    };
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d8db0"/><stop offset="1" stop-color="#36405a"/></linearGradient>
      <radialGradient id="eye"><stop offset="0" stop-color="#9ffff0"/><stop offset=".5" stop-color="#3fe0c5"/><stop offset="1" stop-color="#3fe0c5" stop-opacity="0"/></radialGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1d98c"/><stop offset="1" stop-color="#b8892e"/></linearGradient></defs>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      <path d="M22 236L50 196L70 214L96 180L124 222L150 200L176 228L200 190L218 206V314H22Z" fill="#2c3448" opacity=".6"/>
      <g opacity=".75">${gear(66, 132, 40, 10, '#2f3750', '#8b97b8')}${gear(178, 246, 30, 8, '#2f3750', '#8b97b8')}</g>
      ${gear(170, 112, 18, 8, 'url(#gold)', '#8a6420')}
      <rect x="66" y="58" width="108" height="9" rx="3" fill="#6b4a2e"/><rect x="115" y="50" width="10" height="26" rx="3" fill="#7d5838"/>
      <g stroke="#efe6d2" stroke-width="1.1" opacity=".85"><path d="M70 66L92 168M170 66L148 168M120 76V150"/><path d="M92 214L84 300M148 214L156 300"/></g>
      <path d="M90 140L150 140L146 202L94 202Z" fill="#1d1d26"/>
      <ellipse cx="120" cy="140" rx="30" ry="6" fill="#2a2a36"/>
      <path d="M94 186H146L146.6 202H93.4Z" fill="#a3262f"/>
      <path d="M94 186H146M93.4 202H146.6" stroke="url(#gold)" stroke-width="2"/>
      <path d="M100 160l4 -8 4 8zM132 160l4 -8 4 8z" fill="url(#gold)"/>
      <ellipse cx="120" cy="206" rx="52" ry="10" fill="#15151c"/>
      <path d="M68 206Q120 222 172 206" fill="none" stroke="url(#gold)" stroke-width="1.6"/>
      <circle cx="120" cy="194" r="20" fill="url(#eye)" opacity=".7"/>
      ${gear(120, 194, 11, 8, 'url(#gold)', '#8a6420')}
      <circle cx="120" cy="194" r="4.5" fill="#3fe0c5"/>
      <path d="M22 262Q50 250 72 266T120 262T168 266T218 258V314H22Z" fill="#7a1c28"/>
      <path d="M22 262Q50 250 72 266T120 262T168 266T218 258" fill="none" stroke="url(#gold)" stroke-width="2"/>
      <path d="M48 262V314M96 266V314M144 264V314M192 262V314" stroke="#5e141e" stroke-width="3"/>`;
  },
};

// the status as a diagonal sash across the card's lower-right corner, laid over the nameplate
function statusRibbon(p) {
  const st = status(p);
  return `<g clip-path="url(#cardClip)"><g transform="translate(240 400) rotate(-45)">
    <rect x="-90" y="-61" width="180" height="17" fill="${st.sash}"/><path d="M-90 -59H90M-90 -46H90" stroke="${st.edge}" stroke-opacity=".75"/>
    <text y="-49.5" text-anchor="middle" font-family="${SANS}" font-size="7" font-weight="700" letter-spacing=".7" fill="${st.text}"><tspan font-family="${JP}" font-size="7.5">${st.kanji}</tspan> · ${st.label}</text>
  </g></g>`;
}

// ---------------------------------------------------------------- card frame silhouettes
// Each card has its own large, faint silhouette in the frame layer (with the corner clouds and
// the waves at the foot). The picture covers its middle, so only its edges show around it:
// wingtips at the sides, a head above, legs or strings in the gap before the nameplate.

// a feathered wing fanning out from (cx, cy); side -1 = left, 1 = right
function featherWing(cx, cy, side, span) {
  return Array.from({ length: 8 }, (_, k) => {
    const ang = -70 + k * 11, len = span * (.5 + k * .065), rad = ang * Math.PI / 180;
    const mx = cx + side * Math.cos(rad) * len / 2, my = cy + Math.sin(rad) * len / 2;
    return `<ellipse cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" rx="${(len / 2).toFixed(1)}" ry="${(7 + k * .6).toFixed(1)}" transform="rotate(${(side * ang).toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)})"/>`;
  }).join('');
}

const FRAME_ART = {
  // a dove with its wings spread wide
  // a great crescent moon behind the picture, stars, and two small doves in the margins
  moons: () => `<mask id="frameMoon"><rect x="-20" y="-20" width="280" height="440" fill="#fff"/><circle cx="160" cy="150" r="150" fill="#000"/></mask>
    <circle cx="120" cy="190" r="170" mask="url(#frameMoon)"/>
    ${[[30, 30, 3], [214, 70, 2.4], [16, 210, 2.6], [226, 280, 3], [200, 24, 2]].map(([x, y, r]) => `<path transform="translate(${x} ${y})" d="M0 -${r * 2}L${r * .5} -${r * .5}L${r * 2} 0L${r * .5} ${r * .5}L0 ${r * 2}L-${r * .5} ${r * .5}L-${r * 2} 0L-${r * .5} -${r * .5}Z" fill-opacity=".9"/>`).join('')}
    <g transform="translate(222 140) scale(.8)"><path d="M-2 0Q-8 -14 -20 -18Q-10 -6 4 -1Z"/><path d="M-12 3Q-2 -2 8 0Q12 1 14 -2L18 0L14 2Q10 7 0 7Q-6 7 -12 3Z"/></g>
    <g transform="translate(18 300) scale(-.7 .7)"><path d="M-2 0Q-8 -14 -20 -18Q-10 -6 4 -1Z"/><path d="M-12 3Q-2 -2 8 0Q12 1 14 -2L18 0L14 2Q10 7 0 7Q-6 7 -12 3Z"/></g>`,
  // a great holographic gear ringing the picture
  teatime: () => {
    const teeth = Array.from({ length: 64 }, (_, k) => {
      const t = k / 64 * Math.PI * 2, r = (k % 4 === 1 || k % 4 === 2) ? 152 : 138;
      return `${k ? 'L' : 'M'}${(120 + Math.cos(t) * r).toFixed(1)} ${(186 + Math.sin(t) * r).toFixed(1)}`;
    }).join('');
    return `<path d="${teeth}Z" fill="none" stroke-width="6"/><circle cx="120" cy="186" r="124" fill="none" stroke-width="2"/>
      <path d="M120 20L134 172L286 186L134 200L120 352L106 200L-46 186L106 172Z" fill-opacity=".5"/>`;
  },
  // angel wings with a halo above
  halo: () => `${featherWing(110, 170, -1, 160)}${featherWing(130, 170, 1, 160)}
    <ellipse cx="120" cy="30" rx="58" ry="9" fill="none" stroke-width="3"/><ellipse cx="124" cy="26" rx="50" ry="7" fill="none" stroke-width="1.4"/>`,
  // a flying heron: wide wings, long neck up to the right, legs trailing down
  rain: () => `${featherWing(104, 176, -1, 170)}${featherWing(130, 170, 1, 150)}
    <ellipse cx="118" cy="182" rx="26" ry="16" transform="rotate(-25 118 182)"/>
    <path d="M136 170C156 136 168 92 196 54C206 40 218 32 226 34L224 42C216 40 208 46 202 56C178 96 164 142 146 178Z"/>
    <circle cx="224" cy="36" r="7"/><path d="M228 32L252 24L230 40Z"/>
    <path d="M108 194C86 240 50 286 14 330M116 196C96 244 62 292 26 336" fill="none" stroke-width="3.2"/>`,
  // curling waves rising on both sides, droplets above
  // pastries and tea peeking out around the picture
  verdict: () => {
    const cake = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-12 8H12V-2L-12 -8Z"/><path d="M-12 -8L12 -2" stroke-width="2.4"/><circle cx="6" cy="-7" r="3"/></g>`;
    const macaron = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse cy="-4" rx="12" ry="5"/><rect x="-11" y="-2" width="22" height="3" fill-opacity=".5"/><ellipse cy="4" rx="12" ry="5"/></g>`;
    const pudding = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-10 8H10L7 -5H-7Z"/><path d="M-7 -5H7Q6 -10 0 -10Q-6 -10 -7 -5Z" fill-opacity=".7"/><ellipse cy="9" rx="14" ry="2.6"/></g>`;
    const cup = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-10 -6H10Q9 8 0 10Q-9 8 -10 -6Z"/><path d="M9 -3C15 -3 15 5 8 5" fill="none" stroke-width="2.4"/><ellipse cy="12" rx="14" ry="2.4"/></g>`;
    return `${cake(24, 34, 1.1, -14)}${macaron(216, 30, 1, 12)}${pudding(14, 140, 1, 8)}${cup(226, 120, 1, -6)}
      ${macaron(12, 250, .9, -20)}${cake(228, 230, 1, 18)}${cup(16, 330, .9, 6)}${pudding(224, 330, .9, -8)}`;
  },
  // the Hexenzirkel's rose window ringing the picture, its lozenge medallions showing in the margins
  hexstair: () => {
    const med = Array.from({ length: 10 }, (_, k) => {
      const a = k / 10 * Math.PI * 2 + Math.PI / 10, x = 120 + Math.cos(a) * 140, y = 186 + Math.sin(a) * 140;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" fill-opacity=".35"/><path transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="M0 -8L2 -2L8 0L2 2L0 8L-2 2L-8 0L-2 -2Z" fill-opacity=".9" stroke="none"/>`;
    }).join('');
    return `<circle cx="120" cy="186" r="152" fill="none" stroke-width="5"/><circle cx="120" cy="186" r="128" fill="none" stroke-width="1.6"/>
      ${med}`;
  },
  // a marionette control bar above, its strings falling down both sides
  // machinery: big gears at the corners, riveted pipes down the sides, a piston below
  marionette: () => {
    const gear = (x, y, r, n) => {
      const pts = Array.from({ length: n * 4 }, (_, k) => {
        const t = k / (n * 4) * Math.PI * 2, rr = (k % 4 === 1 || k % 4 === 2) ? r : r * .82;
        return `${k ? 'L' : 'M'}${(x + Math.cos(t) * rr).toFixed(1)} ${(y + Math.sin(t) * rr).toFixed(1)}`;
      }).join('');
      return `<path d="${pts}Z"/><circle cx="${x}" cy="${y}" r="${(r * .32).toFixed(1)}" fill="#141a3e" fill-opacity=".6"/>`;
    };
    const rivets = x => Array.from({ length: 9 }, (_, k) => `<circle cx="${x}" cy="${80 + k * 28}" r="2.2"/>`).join('');
    return `${gear(20, 26, 30, 10)}${gear(222, 34, 24, 9)}${gear(14, 336, 26, 9)}
      <rect x="11" y="60" width="9" height="270" rx="3" fill-opacity=".5"/><rect x="220" y="70" width="9" height="260" rx="3" fill-opacity=".5"/>
      ${rivets(15.5)}${rivets(224.5)}
      <rect x="206" y="318" width="22" height="10" rx="2"/><rect x="212" y="328" width="10" height="26"/><rect x="204" y="352" width="26" height="6" rx="2"/>`;
  },
  // a great six-sided jewel behind the picture: an outer hexagon, an inner table and the
  // facet lines between them, its points showing in the margins
  jewelcastle: () => {
    const pt = (r, k) => { const a = (-90 + 60 * k) * Math.PI / 180; return [120 + r * Math.cos(a), 186 + r * Math.sin(a)].map(v => v.toFixed(1)); };
    const hex = r => 'M' + [0, 1, 2, 3, 4, 5].map(k => pt(r, k).join(' ')).join('L') + 'Z';
    const facets = [0, 1, 2, 3, 4, 5].map(k => `M${pt(176, k).join(' ')}L${pt(112, k).join(' ')}M${pt(112, k).join(' ')}L${pt(152.4, k + .5).join(' ')}`).join('');
    return `<path d="${hex(176)}" fill-opacity=".18" stroke-width="6"/><path d="${hex(112)}" fill="none" stroke-width="2"/>
      <path d="${facets}" fill="none" stroke-width="1.6"/>`;
  },
  // a kara-hafu (the cusped, wave-like gable of a castle gate) ringing the picture, jasmine in the corners
  dusk: () => `<path d="M-2 400V118Q56 112 90 64Q108 36 120 30Q132 36 150 64Q184 112 242 118V400" fill="none" stroke-width="6"/>
    <path d="M12 400V130Q64 124 96 78Q112 52 120 46Q128 52 144 78Q176 124 228 130V400" fill="none" stroke-width="1.6"/>
    ${[[20, 330, 1.6], [220, 330, 1.6], [24, 92, 1.2], [216, 92, 1.2]].map(([x, y, s], k) => `<g transform="translate(${x} ${y}) rotate(${k * 30}) scale(${s})">${[0, 72, 144, 216, 288].map(a => `<path d="M0 0C-3.4 -4 -3.4 -10 0 -13C3.4 -10 3.4 -4 0 0Z" transform="rotate(${a})"/>`).join('')}</g>`).join('')}`,
  // a great astrolabe ringing the picture: a graduated rim, its degree ticks and four
  // starry points showing in the margins
  observatory: () => {
    const ticks = Array.from({ length: 72 }, (_, k) => {
      const a = k * 5 * Math.PI / 180, r1 = 140, r2 = k % 18 === 0 ? 162 : k % 2 ? 147 : 153;
      return `M${(120 + Math.cos(a) * r1).toFixed(1)} ${(186 + Math.sin(a) * r1).toFixed(1)}L${(120 + Math.cos(a) * r2).toFixed(1)} ${(186 + Math.sin(a) * r2).toFixed(1)}`;
    }).join('');
    return `<circle cx="120" cy="186" r="164" fill="none" stroke-width="5"/><circle cx="120" cy="186" r="138" fill="none" stroke-width="1.6"/>
      <path d="${ticks}" fill="none" stroke-width="1.4"/>
      ${[[120, 14], [120, 358], [-36, 186], [276, 186]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 -14L3 -3L14 0L3 3L0 14L-3 3L-14 0L-3 -3Z" fill-opacity=".9"/>`).join('')}
      ${[[22, 40, 3], [214, 300, 2.6], [18, 300, 2.4], [222, 52, 2.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill-opacity=".9"/>`).join('')}`;
  },
  // a golden laurel wreath ringing the picture: two leafy branches rising from the foot to meet
  // at the top
  chronicle: () => {
    // pointed laurel leaves in pairs along each branch, angled up the stem toward the top
    const LEAF = 'M0 0C5 -6 15 -6 22 0C15 6 5 6 0 0Z';
    const leaves = side => Array.from({ length: 12 }, (_, k) => {
      const deg = 90 + side * (16 + k * 12.5), a = deg * Math.PI / 180;
      const x = (120 + Math.cos(a) * 154).toFixed(1), y = (186 + Math.sin(a) * 154).toFixed(1);
      const along = deg + side * 90; // the way the branch grows, toward the top
      return [-38, 38].map(o => `<path d="${LEAF}" transform="translate(${x} ${y}) rotate(${(along + o).toFixed(1)})" fill-opacity=".55"/>`).join('');
    }).join('');
    return `<path d="M108 342A154 154 0 0 1 55 46M132 342A154 154 0 0 0 185 46" fill="none" stroke-width="3"/>${leaves(1)}${leaves(-1)}
      <circle cx="120" cy="342" r="6" fill-opacity=".9"/>`;
  },
  // a great snowflake behind the picture, its branching arms reaching into the margins
  icepalace: () => {
    const arm = 'M0 0V-170M0 -60L-30 -90M0 -60L30 -90M0 -110L-24 -134M0 -110L24 -134M0 -150L-14 -164M0 -150L14 -164';
    return `<g transform="translate(120 186)" fill="none" stroke-width="6" stroke-linecap="round">${[0, 60, 120, 180, 240, 300].map(a => `<path d="${arm}" transform="rotate(${a})"/>`).join('')}</g>
      <path d="M120 156L146 171V201L120 216L94 201V171Z" transform="rotate(30 120 186)" fill="none" stroke-width="2"/>`;
  },
  // a wind-up key above, bolts on either side
  workshop: () => `<ellipse cx="96" cy="22" rx="22" ry="14" fill="none" stroke-width="7"/><ellipse cx="144" cy="22" rx="22" ry="14" fill="none" stroke-width="7"/>
    <rect x="114" y="18" width="12" height="44"/>
    ${[[16, 110, 20], [224, 150, -15], [14, 250, -10], [226, 290, 25]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-16 -16H16L20 -8L16 0H-16L-20 -8Z"/><rect x="-7" y="0" width="14" height="44"/></g>`).join('')}`,
};

const frameArt = f => FRAME_ART[f.scene]
  ? `<g clip-path="url(#cardClip)" fill="${f.light}" stroke="${f.light}" fill-opacity=".3" stroke-opacity=".4">${FRAME_ART[f.scene]()}</g>`
  : '';

// the epithet above a card's picture: one line when it fits, otherwise two smaller lines
function epithetLabel(epithet) {
  const text = epithet.toUpperCase();
  const MAX = 208; // room between the card's inner borders
  // rough width of bold-ish uppercase text; a line that would overflow is squeezed to fit
  const width = (s, size, ls) => [...s].reduce((w, c) => w + (c === ' ' ? size * .3 : size * .68) + ls, 0);
  const line = (s, y, size, ls) => {
    const fit = width(s, size, ls) > MAX ? ` textLength="${MAX}" lengthAdjust="spacingAndGlyphs"` : '';
    return `<text x="120" y="${y}" text-anchor="middle" font-family="${SANS}" font-size="${size}" font-weight="600" letter-spacing="${ls}" fill="${C.gold2}"${fit}>${esc(s)}</text>`;
  };
  // one line if it fits, or nearly does (then it is squeezed a little rather than broken)
  if (width(text, 12, 1.6) <= MAX * 1.15) return line(text, 35, 12, 1.6);
  // two lines: break at a comma near the middle when there is one, so each phrase stays whole
  const cut = [...text.matchAll(/,["”]? /g)].find(m => m.index > text.length / 3 && m.index < text.length * 2 / 3);
  const two = cut
    ? [text.slice(0, cut.index + cut[0].length - 1), text.slice(cut.index + cut[0].length)]
    : wrap(text, Math.ceil(text.length / 2) + 4);
  if (two.length <= 2 && Math.max(...two.map(s => width(s, 10.5, 1))) <= MAX * 1.15) {
    return two.map((s, k) => line(s, 25 + k * 14, 10.5, 1)).join('');
  }
  // very long epithets take three smaller lines
  const three = wrap(text, Math.ceil(text.length / 3) + 4).slice(0, 3);
  return three.map((s, k) => line(s, 20 + k * 11, 8.6, .6)).join('');
}

// the name on the plaque; a long name (Project: Yuriku) is set smaller so it stays inside
// repo private ga punya url, jadi gambarnya ga dibungkus link (biar ga 404)
const linked = (p, html) => p.url ? '<a href="' + p.url + '">' + html + '</a>' : html;

function plaqueName(p, f) {
  const name = p.name.toUpperCase(), long = name.length > 11;
  return `<text x="120" y="346" text-anchor="middle" font-family="${SERIF}" font-size="${long ? 12 : 15}" font-weight="700" letter-spacing="${long ? 1.4 : 3}" fill="${f.onCol || '#fff'}"${long ? ' textLength="146" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(name)}</text>`;
}

// a private repo gets a red 秘 (secret) seal stamped on the picture's upper-right corner,
// with a little gold padlock and PRIVATE under it
function privateSeal(p) {
  if (!p.private) return '';
  return `<g transform="translate(194 76) rotate(8)">
    <rect x="-15" y="-15" width="30" height="30" rx="4" fill="${C.crimson}" fill-opacity=".94" stroke="#fbe3df" stroke-opacity=".5"/>
    <rect x="-12" y="-12" width="24" height="24" rx="2" fill="none" stroke="#fbe3df" stroke-opacity=".85"/>
    <text y="6" text-anchor="middle" font-family="${JP}" font-size="17" font-weight="700" fill="#fff3ef">秘</text>
    <g transform="translate(13 13)"><circle r="7" fill="${C.gold}" stroke="#fff3cf"/>
      <path d="M-2.2 -1V-2.6A2.2 2.2 0 0 1 2.2 -2.6V-1" fill="none" stroke="#3a2a10" stroke-width="1.2"/><rect x="-3.2" y="-1" width="6.4" height="4.6" rx="1" fill="#3a2a10"/></g>
    <text y="27" text-anchor="middle" font-family="${SANS}" font-size="6.5" font-weight="700" letter-spacing="1" fill="#fff3ef" stroke="#4a0f1c" stroke-width="2" paint-order="stroke">PRIVATE</text>
  </g>`;
}

function card(p, f, i) {
  const rnd = rng(100 + i * 7);
  const fall = FALLS[f.fall || 'sakura'];
  const pt = petals(rnd, fall.n, 196, 272, fall.cols, fall.opts);
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 400" width="240" height="400" role="img" aria-label="${esc(p.name)} — ${esc(f.epithet)}${WIP(p) ? ' (in progress)' : ''}">
  <defs><clipPath id="sc"><rect x="22" y="48" width="196" height="266" rx="6"/></clipPath>
    <linearGradient id="cardBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${NAVY_HI}"/><stop offset="1" stop-color="${NAVY_LO}"/></linearGradient>
    <clipPath id="cardClip"><rect x="1" y="1" width="238" height="398" rx="10"/></clipPath>
    ${seigaiha('cardSg', '#4a64b4', NAVY_LO, 8, .8)}
    <clipPath id="cardFoot"><rect x="10" y="360" width="220" height="30" rx="5"/></clipPath>
    <linearGradient id="spk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd8ff"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs>
  <style>${pt.css}${SWAY_CSS}</style>
  <rect x="1" y="1" width="238" height="398" rx="10" fill="url(#cardBg)" stroke="${C.gold}" stroke-width="2"/>
  ${frameArt(f)}
  <g clip-path="url(#cardClip)">${cloud(26, 22, .34, .2)}${cloud(214, 26, .3, .18)}</g>
  <rect x="10" y="360" width="220" height="30" fill="url(#cardSg)" opacity=".35" clip-path="url(#cardFoot)"/>
  <rect x="9" y="9" width="222" height="382" rx="6" fill="none" stroke="${C.gold}" stroke-opacity=".45"/>
  ${epithetLabel(f.epithet)}
  <g clip-path="url(#sc)">${SCENES[f.scene]()}<g transform="translate(22 42)">${pt.els}</g></g>
  <rect x="22" y="48" width="196" height="266" rx="6" fill="none" stroke="${C.gold}" stroke-width="1.4"/>
  <rect x="38" y="324" width="164" height="34" rx="3" fill="${f.col}"/>
  <rect x="42" y="328" width="156" height="26" rx="2" fill="none" stroke="${C.gold2}" stroke-opacity=".7"/>
  ${plaqueName(p, f)}
  <text x="26" y="346" text-anchor="middle" font-family="${JP}" font-size="${(KANJI[i] || '').length > 1 ? 9.5 : 13}" fill="${C.gold}">${KANJI[i] || ''}</text>
  ${privateSeal(p)}
  <g class="sway" style="transform-origin:120px 358px">
    <path d="M120 358V366" stroke="${C.gold}" stroke-width="2"/><circle cx="120" cy="369" r="3.5" fill="${C.gold2}"/>
    <path d="M116 372L113 392H127L124 372Z" fill="${C.gold}"/>
  </g>
  ${statusRibbon(p)}
</svg>`;
}

// a project as an omikuji (fortune slip) stick lying on its side: a plain wooden shaft with
// a lacquered head painted with plum blossoms and its number, and a 大吉 seal at the tip
function row(p, f, i) {
  const rnd = rng(300 + i * 13);
  const stack = p.stack.join(' · ');
  const d = wrap(p.desc, 80);
  // the epithet always sits on its own line under the name, so every stick reads alike
  const ownLine = true;
  const off = 18;
  // template yang jadi pondasi project ini (p.base), ditulis satu baris di atas stack
  const base = Object.entries(p.base || {}).map(([role, key]) => ({ name: key[0].toUpperCase() + key.slice(1), role: role.toUpperCase(), col: FLAVOR[key] ? FLAVOR[key].ink || FLAVOR[key].col : '#43260f' }));
  const baseH = base.length ? 18 : 0;
  const h = 92 + d.length * 18 + off + baseH;
  const x0 = 20, x1 = 786, bev = 8, yt = 8, yf = yt + bev, yb = h - 12, head = 150, hx = x0 + head;
  const tx = hx + 24, my = (yf + yb) / 2;
  const grain = Array.from({ length: 6 }, () => {
    const y = yf + 6 + rnd() * (yb - yf - 12), dy = (rnd() - .5) * 6, xs = hx + rnd() * 80;
    return `<path d="M${xs.toFixed(0)} ${y.toFixed(1)}C${(xs + 180).toFixed(0)} ${(y + dy).toFixed(1)} ${(xs + 360).toFixed(0)} ${(y - dy).toFixed(1)} ${x1 - bev} ${(y + dy / 2).toFixed(1)}"/>`;
  }).join('');
  const plum = (x, y, s, op) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(rnd() * 72).toFixed(0)}) scale(${s.toFixed(2)})" opacity="${op}">
      ${[0, 72, 144, 216, 288].map(a => `<circle cy="-5.5" r="4.2" transform="rotate(${a})" fill="#f6e2bd"/>`).join('')}<circle r="2.2" fill="#c9864a"/></g>`;
  const blossoms = Array.from({ length: 9 }, () => plum(x0 + rnd() * head, yf + rnd() * (yb - yf), .7 + rnd() * .7, (.45 + rnd() * .4).toFixed(2))).join('');
  const twigs = `<path d="M${x0} ${yb - 10}C${x0 + 40} ${yb - 30} ${x0 + 80} ${yf + 30} ${hx - 10} ${yf + 6}M${x0 + 60} ${yb - 24}C${x0 + 80} ${yb - 14} ${x0 + 100} ${yb - 12} ${x0 + 120} ${yb - 2}" fill="none" stroke="#f6e2bd" stroke-opacity=".45" stroke-width="1.6"/>`;
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 ${h}" width="800" height="${h}" role="img" aria-label="${esc(p.fullName || p.name)}${p.status === 'wip' ? ' (in progress)' : ''}${p.private ? ' (private)' : ''}: ${esc(p.desc)}${stack ? ` (${esc(stack)})` : ''}">
  <defs>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6c690"/><stop offset=".6" stop-color="#d4af72"/><stop offset="1" stop-color="#bf9558"/></linearGradient>
    <linearGradient id="lacq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b65a4e"/><stop offset="1" stop-color="#8a3a32"/></linearGradient>
    <clipPath id="headClip"><rect x="${x0}" y="${yf}" width="${head}" height="${yb - yf}"/></clipPath>
    <filter id="sh" x="-2%" y="-10%" width="104%" height="140%"><feDropShadow dx="2" dy="5" stdDeviation="4" flood-color="#000" flood-opacity=".45"/></filter>
  </defs>
  <g filter="url(#sh)">
    <path d="M${x0} ${yf}L${x0 + bev} ${yt}H${x1}L${x1 - bev} ${yf}V${yb}L${x1} ${yb - bev}V${yt}" fill="#b88d50"/>
    <rect x="${x0}" y="${yf}" width="${x1 - bev - x0}" height="${yb - yf}" fill="url(#wood)"/>
  </g>
  <path d="M${x0} ${yf}L${x0 + bev} ${yt}H${x1}L${x1 - bev} ${yf}Z" fill="#f0dcb0"/>
  <path d="M${x1 - bev} ${yf}L${x1} ${yt}V${yb - bev}L${x1 - bev} ${yb}Z" fill="#a98048"/>
  <g stroke="#9b733a" stroke-opacity=".28" stroke-width="1" fill="none">${grain}</g>

  <!-- lacquered head -->
  <rect x="${x0}" y="${yf}" width="${head}" height="${yb - yf}" fill="url(#lacq)"/>
  <path d="M${x0} ${yf}L${x0 + bev} ${yt}H${hx + bev}L${hx} ${yf}Z" fill="#cf7466"/>
  <g clip-path="url(#headClip)">${twigs}${blossoms}</g>
  <path d="M${hx} ${yf}V${yb}" stroke="#6e2c25" stroke-width="2"/>
  <path d="M${x0} ${yf}V${yb}" stroke="#6e2c25" stroke-opacity=".6"/>
  <text x="${x0 + head / 2}" y="${my + 8}" text-anchor="middle" font-family="${JP}" font-size="22" font-weight="700" letter-spacing="2" fill="#fff3dc" stroke="#6e2c25" stroke-width="3" paint-order="stroke">第${KANJI[i] || i + 1}番</text>
  ${versionTag(p, x0 + head / 2, my + 26)}

  <!-- writing on the wood -->
  <text x="${tx}" y="${yf + 26}" font-family="${SERIF}" font-size="19" font-weight="700" fill="#43260f">${esc(p.fullName || p.name)} ${ownLine ? '' : `<tspan font-family="${SANS}" font-weight="400" font-size="13" fill="#7a5530">· ${esc(f.epithet)}</tspan>`}<tspan font-family="${SANS}" font-weight="700" font-size="11" letter-spacing="1.2" fill="${status(p).ink}">  · <tspan font-family="${JP}" font-size="12">${status(p).kanji}</tspan> ${status(p).label}</tspan>${p.private ? `<tspan font-family="${SANS}" font-weight="700" font-size="11" letter-spacing="1.2" fill="${C.crimson}">  · <tspan font-family="${JP}" font-size="12">秘</tspan> PRIVATE</tspan>` : ''}</text>
  ${ownLine ? `<text x="${tx}" y="${yf + 45}" font-family="${SANS}" font-size="12.5" font-style="italic" fill="#7a5530">${esc(f.epithet)}</text>` : ''}
  ${d.map((l, k) => `<text x="${tx}" y="${yf + 48 + off + k * 18}" font-family="${SANS}" font-size="13" fill="#3f2a17">${esc(l)}</text>`).join('')}
  ${base.length ? `<text x="${tx}" y="${yf + 48 + off + d.length * 18 + 4}" font-family="${SANS}" font-size="12" fill="#7a5530"><tspan font-weight="700" font-size="10.5" letter-spacing="1.2">STANDS ON</tspan>  ${base.map(b => `<tspan font-weight="700" fill="${b.col}">${esc(b.name)}</tspan> (${b.role})`).join(' · ')}</text>` : ''}
  <text x="${tx}" y="${yf + 48 + off + d.length * 18 + 4 + baseH}" font-family="${SANS}" font-size="11.5" font-weight="700" fill="${f.ink || f.col}">${esc(stack)}</text>

  <!-- seal: 大吉 (great blessing) when finished, 末吉 (blessing yet to come) while in progress -->
  <g transform="translate(724 ${my}) rotate(-6)">
    <rect x="-23" y="-27" width="46" height="54" rx="5" fill="${WIP(p) ? '#3b4a8f' : C.crimson}" fill-opacity=".92"/>
    <rect x="-19" y="-23" width="38" height="46" rx="3" fill="none" stroke="#fbe3df" stroke-opacity=".8" stroke-width="1.4"/>
    <text y="-3" text-anchor="middle" font-family="${JP}" font-size="18" font-weight="700" fill="#fff3ef">${WIP(p) ? '末' : '大'}</text>
    <text y="18" text-anchor="middle" font-family="${JP}" font-size="18" font-weight="700" fill="#fff3ef">吉</text>
  </g>
</svg>`;
}

// ---------------------------------------------------------------- letters (contacts)
const SEAL_ICON = {
  linkedin: `<text x="0" y="6" text-anchor="middle" font-family="${SANS}" font-size="17" font-weight="800" fill="#fff">in</text>`,
  email: `<rect x="-9" y="-6" width="18" height="12" rx="1.5" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M-8 -5L0 1 8 -5" fill="none" stroke="#fff" stroke-width="1.8"/>`,
  portfolio: `<circle r="8.5" fill="none" stroke="#fff" stroke-width="1.6"/><ellipse rx="3.8" ry="8.5" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M-8.5 0h17" stroke="#fff" stroke-width="1.4"/>`,
};
const LETTER_LABEL = { linkedin: 'LinkedIn', email: 'Write a Letter', portfolio: 'Portfolio' };
// a folded omikuji slip tied onto a red cord, as fortunes are left at a shrine; the three
// tiles sit side by side, so the cord runs edge to edge at the same height in each
function letter(kind, seed) {
  const rnd = rng(seed);
  const pt = petals(rnd, 5, 240, 190);
  const tilt = [-5, 3, -2][seed % 3];
  const cordY = 46;
  const twist = Array.from({ length: 16 }, (_, k) => `<path d="M${k * 16 - 4} ${cordY - 3}l8 6" stroke="#f0d999" stroke-opacity=".7" stroke-width="1.4"/>`).join('');
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 190" width="240" height="190" role="img" aria-label="${esc(LETTER_LABEL[kind])}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1340"/><stop offset="1" stop-color="#1f2c6a"/></linearGradient>
    <linearGradient id="slip" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3ecdc"/><stop offset=".5" stop-color="#fffdf7"/><stop offset="1" stop-color="#efe6d2"/></linearGradient>
    <clipPath id="frame"><rect width="240" height="190" rx="10"/></clipPath>
    <filter id="sh" x="-20%" y="-10%" width="140%" height="130%"><feDropShadow dx="1" dy="4" stdDeviation="3" flood-color="#000" flood-opacity=".45"/></filter>
    ${seigaiha('sg', '#3d559c', '#141c4c', 12, 1)}
  </defs>
  <style>${pt.css}${SWAY_CSS}</style>
  <g clip-path="url(#frame)">
    <rect width="240" height="190" fill="url(#bg)"/>
    ${Array.from({ length: 14 }, () => `<circle cx="${(rnd() * 240).toFixed(0)}" cy="${(rnd() * 150).toFixed(0)}" r="${(rnd() + .3).toFixed(1)}" fill="${C.ice2}" opacity="${(.3 + rnd() * .6).toFixed(2)}"/>`).join('')}
    <rect y="164" width="240" height="26" fill="url(#sg)" opacity=".8"/>
    <path d="M0 164H240" stroke="${C.gold}" stroke-opacity=".6"/>
    <path d="M-4 ${cordY}H244" stroke="${C.crimson}" stroke-width="6" stroke-linecap="round"/>
    ${twist}
    <g class="sway" style="transform-origin:120px ${cordY}px">
      <g transform="rotate(${tilt} 120 ${cordY})" filter="url(#sh)">
        <path d="M104 ${cordY - 12}Q120 ${cordY - 20} 136 ${cordY - 12}L132 ${cordY + 10}Q120 ${cordY + 4} 108 ${cordY + 10}Z" fill="url(#slip)"/>
        <path d="M108 ${cordY + 8}H132L134 140L128 146L120 141L112 146L106 140Z" fill="url(#slip)"/>
      </g>
      <g transform="rotate(${tilt} 120 ${cordY})">
        <path d="M110 ${cordY + 14}H130V136H110Z" fill="none" stroke="${INK}" stroke-opacity=".7"/>
        <circle cx="120" cy="${cordY + 34}" r="13" fill="${INK}"/>
        <circle cx="120" cy="${cordY + 34}" r="10.5" fill="none" stroke="#dbe6ff" stroke-opacity=".6"/>
        <g transform="translate(120 ${cordY + 34}) scale(.8)">${SEAL_ICON[kind]}</g>
        <text x="120" y="${cordY + 66}" text-anchor="middle" font-family="${JP}" font-size="12" font-weight="700" fill="${INK}">大</text>
        <text x="120" y="${cordY + 80}" text-anchor="middle" font-family="${JP}" font-size="12" font-weight="700" fill="${INK}">吉</text>
        <path d="M110 ${cordY - 2}H130" stroke="#d8ccb2"/>
      </g>
    </g>
    ${pt.els}
    <text x="120" y="182" text-anchor="middle" font-family="${HAND}" font-size="17" fill="${C.frost}">${esc(LETTER_LABEL[kind])}</text>
  </g>
  <rect x="1" y="1" width="238" height="188" rx="10" fill="none" stroke="${C.gold}" stroke-width="2"/>
</svg>`;
}

// ---------------------------------------------------------------- tech stack panel
// One image instead of loose badges, so the stack sits on a namecard-like night scene:
// a crescent moon, curling clouds and waves, and a gold-to-indigo fan with a camellia.
const STACK_COL = ['#a9d4ff', '#f29bbb', '#f0d999', '#c3a6ff'];

function cloud(x, y, s, op) {
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}">
    <path d="M-60 10Q-62 -8 -44 -10Q-40 -30 -18 -26Q-8 -44 14 -36Q34 -42 40 -22Q62 -22 60 0Q66 14 50 14H-50Q-62 14 -60 10Z" fill="#8fbdf2"/>
    <path d="M-30 4a9 9 0 1 1 9 -9M14 -6a7 7 0 1 0 -7 -7M38 4a6 6 0 1 1 6 -6" fill="none" stroke="#d7eaff" stroke-width="2.2" stroke-linecap="round"/>
  </g>`;
}

// the glowing ice camellia from Ayaka's card, large and faint, set behind the badges in the
// lower-left corner so it answers the fan's camellia on the right
function iceCamellia(x, y, s, op) {
  const petal = (a, rx, ry, cy, fill, fo) => `<ellipse cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${a})" fill="${fill}" fill-opacity="${fo}" stroke="#fff" stroke-opacity=".8" stroke-width="1.6"/>`;
  return `<g opacity="${op}">
    <circle cx="${x}" cy="${y - 14 * s}" r="${46 * s}" fill="url(#camGlow)"/>
    <g transform="translate(${x} ${y}) scale(${s})">
      ${[-70, -35, 0, 35, 70].map(a => petal(a, 22, 28, -20, '#e8f4ff', .55)).join('')}
      ${[-50, -15, 20, 55].map(a => petal(a, 15, 20, -14, '#f6fbff', .7)).join('')}
      <circle cy="-14" r="7" fill="#dff2ff"/>
    </g>
    ${[60, 90, 120].map(rr => `<ellipse cx="${x}" cy="${y + 6 * s}" rx="${rr * s * .7}" ry="${rr * s * .12}" fill="none" stroke="#cfe6ff" stroke-opacity=".5"/>`).join('')}
  </g>`;
}

// the namecard fan: gold at the outer edge, deepening to indigo, with a white camellia
function nameFan(cx, cy, r, a0, a1, ribs = 14) {
  const P = (a, rr) => [cx + rr * Math.cos(a * Math.PI / 180), cy + rr * Math.sin(a * Math.PI / 180)].map(v => v.toFixed(1)).join(' ');
  const step = (a1 - a0) / ribs, inner = r * .36;
  let panels = '', sticks = '';
  // SVG has no angular gradient, so the paper is cut into thin wedges, each tinted by its
  // angle: gold at the outer leaf easing through a soft neutral into indigo
  const SWEEP = [[0, '#f3dc8e'], [.22, '#ebcd7c'], [.38, '#d4b05a'], [.5, '#a99a6a'], [.6, '#6f7590'], [.72, '#3d4f98'], [.86, '#25357a'], [1, '#16205a']];
  const mix = t => {
    const i = Math.max(1, SWEEP.findIndex(([o]) => o >= t));
    const [o0, c0] = SWEEP[i - 1], [o1, c1] = SWEEP[i];
    const u = (t - o0) / (o1 - o0 || 1), ch = (c, k) => parseInt(c.slice(1 + k * 2, 3 + k * 2), 16);
    return '#' + [0, 1, 2].map(k => Math.round(ch(c0, k) + (ch(c1, k) - ch(c0, k)) * u).toString(16).padStart(2, '0')).join('');
  };
  const SLICES = 90, sl = (a1 - a0) / SLICES;
  for (let k = 0; k < SLICES; k++) {
    const a = a0 + k * sl, b = a + sl * 1.04; // a hair of overlap hides seams
    panels += `<path d="M${P(a, inner)}L${P(a, r)}L${P(b, r)}L${P(b, inner)}Z" fill="${mix(k / (SLICES - 1))}"/>`;
  }
  // the folds between leaves
  for (let k = 1; k < ribs; k++) panels += `<path d="M${P(a0 + k * step, inner)}L${P(a0 + k * step, r)}" stroke="#0b1030" stroke-opacity=".35" stroke-width=".8"/>`;
  for (let k = 0; k <= ribs; k++) sticks += `<path d="M${cx} ${cy}L${P(a0 + k * step, inner + 6)}"/>`;
  const arc = rr => `M${P(a0, rr)}A${rr} ${rr} 0 0 1 ${P(a1, rr)}`;
  const fa = a0 + (a1 - a0) * .78, [fx, fy] = P(fa, r * .7).split(' ').map(Number);
  const flower = `<g transform="translate(${fx} ${fy}) rotate(${fa + 90})">
    ${[0, 72, 144, 216, 288].map(t => `<ellipse cy="-11" rx="9" ry="12" transform="rotate(${t})" fill="#f7fbff"/>`).join('')}
    <circle r="5" fill="${C.gold2}"/><path d="M-22 10q8 -2 14 -8M20 12q-6 -4 -10 -10" stroke="#cfe3ff" stroke-width="1.6" fill="none"/></g>`;
  return `<g>${panels}
    <path d="${arc(r * .9)}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
    <path d="${arc(r)}" fill="none" stroke="#e8cf86" stroke-width="2.4"/>
    ${flower}
    <g stroke="#10121f" stroke-width="4" stroke-linecap="round">${sticks}</g>
    <circle cx="${cx}" cy="${cy}" r="7" fill="${C.gold}" stroke="#10121f" stroke-width="2"/></g>`;
}

function stackPanel(content, icons) {
  const W = 800, padX = 34, areaW = 500, chipH = 32, gapX = 8, gapY = 9;
  // rough width of 12px bold uppercase text with 1.5px tracking
  const textW = s => [...s.toUpperCase()].reduce((w, c) => w + (c === ' ' || c === '.' ? 5 : /[MW]/.test(c) ? 11.5 : /[I(]/.test(c) ? 5.5 : 8.6), 0);
  // lay the chips out; `limit(top)` is how far right a row starting at `top` may reach
  const layout = limit => {
  let y = 30;
  const body = [];
  content.stack.forEach((g, gi) => {
    const col = STACK_COL[gi % STACK_COL.length];
    // heading: the kanji numeral stamped in a round seal, the title, then a gilded rule
    const title = g.title.toUpperCase();
    const titleEnd = padX + 30 + textW(title) * .86;
    // the rule stops short of the moon and clouds in the upper right
    const ruleEnd = Math.max(titleEnd + 30, Math.min(limit(y) - 6, 450));
    body.push(`<g>
    <circle cx="${padX + 11}" cy="${y + 8}" r="11.5" fill="${C.crimson}" stroke="${C.gold}" stroke-width="1.2"/>
    <circle cx="${padX + 11}" cy="${y + 8}" r="9" fill="none" stroke="#fde3e6" stroke-opacity=".5"/>
    <text x="${padX + 11}" y="${y + 13}" text-anchor="middle" font-family="${JP}" font-size="13" font-weight="700" fill="#fff3f0">${KANJI[gi]}</text>
    <text x="${padX + 30}" y="${y + 13}" font-family="${SANS}" font-size="12.5" font-weight="700" letter-spacing="2.6" fill="${C.gold2}">${esc(title)}</text>
    <path d="M${titleEnd + 12} ${y + 8}H${ruleEnd}" stroke="${C.gold}" stroke-opacity=".55"/>
    <path d="M${ruleEnd + 5} ${y + 8}l-4 -4 -4 4 4 4z" fill="${C.gold}" opacity=".8"/>
  </g>`);
    y += 28;
    let x = padX;
    for (const it of g.items) {
      const icon = it.logo && icons[it.logo];
      const w = 12 + (icon ? 28 : 4) + textW(it.label) * 1.04 + 16;
      if (x + w > limit(y)) { x = padX; y += chipH + gapY; }
      // a lacquered plate: sheen on top, the category's motif woven faintly through it,
      // a coloured strip on the left, the logo in a gilded medallion, a double gold border
      const cx = x + 12 + 11, cy = y + chipH / 2, tx = x + 12 + (icon ? 28 : 4);
      body.push(`<g>
    <rect x="${x}" y="${y}" width="${w.toFixed(0)}" height="${chipH}" rx="5" fill="url(#chipBg)"/>
    <rect x="${x}" y="${y}" width="${w.toFixed(0)}" height="${chipH}" rx="5" fill="url(#motif${gi % 4})" opacity=".22"/>
    <rect x="${x + 1}" y="${y + 1}" width="${(w - 2).toFixed(0)}" height="${chipH / 2 - 2}" rx="4" fill="#fff" opacity=".07"/>
    <path d="M${x + 5} ${y}H${x + 7}V${y + chipH}H${x + 5}Q${x} ${y + chipH} ${x} ${y + chipH - 5}V${y + 5}Q${x} ${y} ${x + 5} ${y}Z" fill="${col}"/>
    <rect x="${x}" y="${y}" width="${w.toFixed(0)}" height="${chipH}" rx="5" fill="none" stroke="${C.gold}" stroke-opacity=".85" stroke-width="1.1"/>
    <rect x="${x + 9.5}" y="${y + 3}" width="${(w - 12.5).toFixed(0)}" height="${chipH - 6}" rx="3" fill="none" stroke="${C.gold}" stroke-opacity=".28"/>
    ${icon ? `<circle cx="${cx}" cy="${cy}" r="10" fill="#0a1035" stroke="${C.gold}" stroke-width="1.1"/>
    <path d="${icon}" transform="translate(${cx - 6.5} ${cy - 6.5}) scale(${(13 / 24).toFixed(4)})" fill="${col}"/>` : ''}
    <text x="${tx}" y="${y + 20.5}" font-family="${SANS}" font-size="12" font-weight="700" letter-spacing="1.5" fill="${C.frost}">${esc(it.label.toUpperCase())}</text>
  </g>`);
      x += w + gapX;
    }
    y += chipH + 24;
  });
  return { body, H: Math.max(260, y + 4) };
  };
  // the fan sits in the bottom-right corner: rows keep clear of its arc
  const fanR = H => Math.min(H - 24, 190);
  const clearOfFan = H => top => {
    const cx = W - 22, cy = H - 12, r = fanR(H) + 14, bottom = top + chipH;
    const dy = cy - bottom;
    return Math.min(W - 40, dy >= r ? W - 40 : cx - Math.sqrt(r * r - dy * dy));
  };
  const first = layout(() => padX + areaW);
  const { body, H } = layout(clearOfFan(first.H));
  const rnd = rng(41);
  const pt = petals(rnd, 10, W, H);
  const fr = fanR(H);
  const all = content.stack.flatMap(g => g.items.map(i => i.label)).join(', ');
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Tech stack: ${esc(all)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#0d1745"/><stop offset=".55" stop-color="#1f3d8c"/><stop offset="1" stop-color="#4f86d4"/></linearGradient>
    <linearGradient id="paper" gradientUnits="userSpaceOnUse" x1="${W - 22 - fr}" y1="0" x2="${W - 22}" y2="0">
      <stop offset="0" stop-color="#f3dc8e"/><stop offset=".22" stop-color="#ebcd7c"/><stop offset=".38" stop-color="#d4b05a"/><stop offset=".5" stop-color="#a99a6a"/><stop offset=".6" stop-color="#6f7590"/><stop offset=".72" stop-color="#3d4f98"/><stop offset=".86" stop-color="#25357a"/><stop offset="1" stop-color="#16205a"/>
    </linearGradient>
    <radialGradient id="moonGlow"><stop offset="0" stop-color="#cfe3ff" stop-opacity=".45"/><stop offset="1" stop-color="#cfe3ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="camGlow"><stop offset="0" stop-color="#dff2ff" stop-opacity=".8"/><stop offset="1" stop-color="#dff2ff" stop-opacity="0"/></radialGradient>
    <mask id="cres"><circle cx="${W - 300}" cy="44" r="16" fill="#fff"/><circle cx="${W - 293}" cy="38" r="14" fill="#000"/></mask>
    <clipPath id="frame"><rect width="${W}" height="${H}" rx="14"/></clipPath>
    <linearGradient id="chipBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2d72"/><stop offset="1" stop-color="#0b1338"/></linearGradient>
    ${seigaiha('motif0', '#8fc4ff', '#1d2d72', 6, .8)}
    <pattern id="motif1" width="18" height="18" patternUnits="userSpaceOnUse">
      ${[[5, 5], [14, 13]].map(([px, py]) => `<g transform="translate(${px} ${py})">${[0, 72, 144, 216, 288].map(a => `<circle cy="-1.8" r="1.6" transform="rotate(${a})" fill="#f6a6c1"/>`).join('')}</g>`).join('')}
    </pattern>
    <pattern id="motif3" width="42" height="30" patternUnits="userSpaceOnUse">
      ${[[6, 7, 4.2, 0], [21, 14, 3, 15], [35, 5, 2.6, 30], [13, 24, 3.4, 10], [33, 23, 4, 25]].map(([fx, fy, fr, rot]) => `<g transform="translate(${fx} ${fy}) rotate(${rot})" stroke="#d9c8ff" stroke-width=".8" stroke-linecap="round">${[0, 60, 120].map(a => `<path transform="rotate(${a})" d="M0 -${fr}V${fr}M-${(fr * .35).toFixed(2)} -${(fr * .7).toFixed(2)}L0 -${(fr * .45).toFixed(2)}L${(fr * .35).toFixed(2)} -${(fr * .7).toFixed(2)}M-${(fr * .35).toFixed(2)} ${(fr * .7).toFixed(2)}L0 ${(fr * .45).toFixed(2)}L${(fr * .35).toFixed(2)} ${(fr * .7).toFixed(2)}"/>`).join('')}</g>`).join('')}
    </pattern>
    <pattern id="motif2" width="16" height="16" patternUnits="userSpaceOnUse">
      <path d="M8 0L8 16M0 8H16M0 0L16 16M16 0L0 16M8 0L0 8L8 16L16 8Z" fill="none" stroke="${C.gold2}" stroke-width=".7"/>
    </pattern>
  </defs>
  <style>${pt.css}.tw{animation:tw 4s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.2}50%{opacity:1}}</style>
  <g clip-path="url(#frame)">
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    ${Array.from({ length: 34 }, () => `<circle class="tw" cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * H * .6).toFixed(0)}" r="${(rnd() + .3).toFixed(1)}" fill="#e6f1ff" style="animation-delay:${(rnd() * 4).toFixed(1)}s"/>`).join('')}
    <circle cx="${W - 300}" cy="44" r="46" fill="url(#moonGlow)"/>
    <circle cx="${W - 300}" cy="44" r="16" fill="#eef5ff" mask="url(#cres)"/>
    ${cloud(W - 150, 54, 1.1, .22)}${cloud(560, H - 70, 1.3, .2)}${cloud(120, H - 26, 1.6, .18)}
    ${iceCamellia(44, H - 40, 2.4, .55)}
    ${[[160, H - 150, 5], [210, H - 60, 4], [40, H - 190, 3.6], [250, H - 120, 3]].map(([sx, sy, sr]) => `<g transform="translate(${sx} ${sy})" stroke="#dff2ff" stroke-opacity=".45" stroke-width=".9" stroke-linecap="round">${[0, 60, 120].map(a => `<path transform="rotate(${a})" d="M0 -${sr}V${sr}"/>`).join('')}</g>`).join('')}
    <path d="M0 ${H - 40}Q120 ${H - 74} 240 ${H - 46}T480 ${H - 50}T${W} ${H - 60}V${H}H0Z" fill="#9cc6f5" opacity=".18"/>
    <path d="M0 ${H - 18}Q160 ${H - 44} 320 ${H - 22}T640 ${H - 26}T${W} ${H - 30}V${H}H0Z" fill="#c5e0ff" opacity=".16"/>
    ${nameFan(W - 22, H - 12, fr, -180, -90)}
    ${body.join('\n  ')}
    ${pt.els}
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="13" fill="none" stroke="${C.gold}" stroke-width="1.5"/>
  <rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="9" fill="none" stroke="${C.gold}" stroke-opacity=".35"/>
</svg>`;
}

// ---------------------------------------------------------------- prologue (an unfolded omikuji fortune slip)
// thin shrine paper opened out of its folds: soft uneven edges, fold creases, a red printed
// border and header, the bio in ink, and the facts with emblems printed in red
// indigo (ai-zome) for everything printed on the slip; the 花城 seal alone stays red
const INK = '#2b4f9e';
const SEAL_RED = '#b8283e';

function omikujiBack(W, H) {
  const rnd = rng(91);
  const x0 = 84, x1 = 716, y0 = 16, y1 = H - 14;
  // an edge that wavers a little, so the sheet reads as paper rather than a box
  const edge = (ax, ay, bx, by, n, amp) => Array.from({ length: n }, (_, k) => {
    const t = (k + 1) / n, j = (rnd() - .5) * amp;
    const x = ax + (bx - ax) * t + (ay === by ? 0 : j), y = ay + (by - ay) * t + (ay === by ? j : 0);
    return `L${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join('');
  const sheet = `M${x0} ${y0}${edge(x0, y0, x1, y0, 40, 3)}${edge(x1, y0, x1, y1, 30, 2.4)}${edge(x1, y1, x0, y1, 60, 5)}${edge(x0, y1, x0, y0, 30, 2.4)}Z`;
  const crease = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${w > h ? 'creaseH' : 'creaseV'})"/>`;
  const hx = W / 2, hy = 50;
  return `<defs>
    <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset=".6" stop-color="#f9f4e8"/><stop offset="1" stop-color="#efe6d2"/></linearGradient>
    <linearGradient id="creaseV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".48" stop-color="#7a6a4a" stop-opacity=".16"/><stop offset=".52" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <linearGradient id="creaseH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".48" stop-color="#7a6a4a" stop-opacity=".14"/><stop offset=".52" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <filter id="sh" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="2" dy="6" stdDeviation="7" flood-color="#000" flood-opacity=".4"/></filter>
  </defs>
  <path d="${sheet}" fill="url(#paper)" filter="url(#sh)"/>
  ${crease(286, y0 + 4, 16, y1 - y0 - 8)}${crease(498, y0 + 4, 16, y1 - y0 - 8)}${crease(x0 + 4, (H * .56).toFixed(0), x1 - x0 - 8, 14)}
  <g stroke="#e2d6bd" stroke-opacity=".5" fill="none">
    <path d="M120 ${H * .3}C240 ${H * .3 - 6} 400 ${H * .3 + 5} 560 ${H * .3 - 3}"/><path d="M160 ${H * .8}C320 ${H * .8 + 5} 480 ${H * .8 - 6} 680 ${H * .8 + 2}"/></g>
  <rect x="104" y="34" width="${x1 - x0 - 40}" height="${H - 66}" fill="none" stroke="${INK}" stroke-opacity=".75" stroke-width="1.6"/>
  <rect x="109" y="39" width="${x1 - x0 - 50}" height="${H - 76}" fill="none" stroke="${INK}" stroke-opacity=".4"/>
  ${[[104, 34], [x1 - 20, 34], [104, H - 32], [x1 - 20, H - 32]].map(([x, y]) => `<path d="M${x} ${y}l6 -6 6 6 -6 6z" transform="translate(-6 0)" fill="${INK}" opacity=".75"/>`).join('')}
  <text x="150" y="${hy + 10}" font-family="${JP}" font-size="13" fill="${INK}" letter-spacing="2">第壱番</text>
  <text x="${hx}" y="${hy + 14}" text-anchor="middle" font-family="${JP}" font-size="26" font-weight="700" letter-spacing="10" fill="${INK}">御神籤</text>
  <path d="M130 ${hy + 30}H${x1 - 46}M130 ${hy + 34}H${x1 - 46}" stroke="${INK}" stroke-opacity=".6"/>`;
}

// a red rule with a kamon at its centre
const omikujiDivider = (x, y) => `<path d="M${x - 210} ${y}H${x - 24}M${x + 24} ${y}H${x + 210}" stroke="${INK}" stroke-opacity=".55" stroke-width="1.2"/>
  ${kamon(x, y, 13, INK)}`;

// the 花城 seal stamped in the top corner, level with the 御神籤 title
const omikujiSeal = W => `<g transform="translate(${W - 150} 60) rotate(-6)" opacity=".92">
    <rect x="-18" y="-24" width="36" height="48" rx="3" fill="${SEAL_RED}"/>
    <rect x="-14" y="-20" width="28" height="40" rx="2" fill="none" stroke="#fde3e6" stroke-opacity=".75"/>
    <text y="-3" text-anchor="middle" font-family="${JP}" font-size="15" font-weight="700" fill="#fff3f0">花</text>
    <text y="15" text-anchor="middle" font-family="${JP}" font-size="15" font-weight="700" fill="#fff3f0">城</text></g>`;

const prologue = content => prologuePanel(content, {
  serif: SERIF, sans: SANS, ink: '#2b2418', muted: '#5f6f9e', accent: INK,
  emblem: { fg: INK, bg: '#fbf6ec', ring: INK },
  top: 120, bottom: 56, tilt: -.8,
  back: omikujiBack, divider: omikujiDivider, seal: omikujiSeal,
});

// ---------------------------------------------------------------- closing letter (washi note under the sakura)
const closingLetter = content => letterPanel(content, {
  greeting: 'Dear traveler,',
  ps: 'Pick an envelope, I\'ll write back.',
  ink: '#2b2a4a', faint: '#9cc4e8',
  paper: (W, H) => `<defs><filter id="sh" x="-5%" y="-5%" width="110%" height="120%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#000" flood-opacity=".45"/></filter>
    <linearGradient id="washi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdfaf2"/><stop offset="1" stop-color="#f3ead6"/></linearGradient></defs>
    <g filter="url(#sh)"><path d="M112 14L300 10L500 16L690 12L694 ${H * .5}L688 ${H - 12}L480 ${H - 8}L280 ${H - 14}L108 ${H - 10}L112 ${H * .5}Z" fill="url(#washi)"/></g>
    <path d="M128 30V${H - 28}" stroke="#e4a9b8" stroke-opacity=".6"/>`,
  deco: () => {
    const bloom = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-6" rx="5" ry="7" transform="rotate(${a})" fill="#f4a0bd"/>`).join('')}<circle r="2.8" fill="#fff4c2"/></g>`;
    return `<path d="M694 20C660 30 640 46 612 52M660 32C654 46 656 58 664 66" stroke="#5a3b33" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${bloom(640, 46, 1)}${bloom(664, 30, .85)}${bloom(668, 66, .8)}${bloom(616, 54, .7)}
      <path d="${PETAL}" transform="translate(590 84) rotate(30) scale(.8)" fill="#f9c9d9"/>
      <path d="${PETAL}" transform="translate(674 108) rotate(-20) scale(.7)" fill="#f29bbb"/>`;
  },
  seal: (x, y) => `<g transform="translate(${x + 10} ${y}) rotate(-6)"><rect x="-14" y="-21" width="28" height="42" rx="3" fill="#b8283e"/>
    <rect x="-11" y="-18" width="22" height="36" rx="2" fill="none" stroke="#fde3e6" stroke-opacity=".75"/>
    <text y="-3" text-anchor="middle" font-family="${JP}" font-size="13" font-weight="700" fill="#fff3f0">花</text>
    <text y="13" text-anchor="middle" font-family="${JP}" font-size="13" font-weight="700" fill="#fff3f0">城</text></g>`,
});

// ---------------------------------------------------------------- LinkedIn banner
// A still (unanimated) 1584×396 cover image. LinkedIn puts the profile photo over the
// bottom-left, so the text starts right of it.
function linkedinBanner(content, site) {
  const rnd = rng(19);
  const W = 1584, H = 396;
  const nameLines = content.name.length > 18
    ? [content.name.split(' ').slice(0, -1).join(' '), content.name.split(' ').slice(-1)[0]]
    : [content.name];
  const wx = 1330, wy = 186, R = 140;
  const lattice = [];
  for (let x = wx - R + 20; x < wx + R; x += 48) lattice.push(`M${x} ${wy - R}V${wy + R}`);
  for (let y = wy - R + 38; y < wy + R; y += 70) lattice.push(`M${wx - R} ${y}H${wx + R}`);
  const birds = [[1300, 104, 1], [1328, 90, .8], [1354, 112, .7]].map(([x, y, s]) =>
    `<path d="M${x - 10 * s} ${y}q${5 * s} ${-6 * s} ${10 * s} 0q${5 * s} ${-6 * s} ${10 * s} 0" fill="none" stroke="${C.night}" stroke-width="2"/>`).join('');
  // still fireworks and petals, frozen mid-bloom / mid-fall
  const still = (x, y, r, col, op) => burst(x, y, r, col, 0).replace(/class="fw" style="[^"]*"/, `opacity="${op}"`);
  // keep petals off the text block and the window, so nothing covers a letter
  const clear = (x, y) => !(x > 400 && x < 1010 && y > 56 && y < 345) && Math.hypot(x - wx, y - wy) > R + 14;
  const spots = [];
  while (spots.length < 24) { const x = rnd() * W, y = rnd() * 345; if (clear(x, y)) spots.push([x, y]); }
  const petalsStill = spots.map(([px, py]) => {
    const x = px.toFixed(0), y = py.toFixed(0), r = (rnd() * 360).toFixed(0), s = (.55 + rnd() * .6).toFixed(2);
    const col = [C.sakura, C.pink, '#ffe1ea'][Math.floor(rnd() * 3)];
    return `<path d="${PETAL}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="${col}" opacity=".9"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0e2a"/><stop offset=".6" stop-color="#18205a"/><stop offset="1" stop-color="#27357a"/></linearGradient>
    <linearGradient id="winSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#25348a"/><stop offset="1" stop-color="#5d7cc9"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="${C.ice2}" stop-opacity=".55"/><stop offset="1" stop-color="${C.ice2}" stop-opacity="0"/></radialGradient>
    <clipPath id="win"><circle cx="${wx}" cy="${wy}" r="${R}"/></clipPath>
    ${seigaiha('sg', '#6f93d6', '#141c4c', 18)}
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  ${Array.from({ length: 80 }, () => `<circle cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * 340).toFixed(0)}" r="${(rnd() * 1.2 + .3).toFixed(1)}" fill="${C.ice2}" opacity="${(.3 + rnd() * .7).toFixed(2)}"/>`).join('')}
  ${kamon(210, 176, 100, C.ice, .18)}
  ${still(1012, 262, 40, C.pink, .9)}${still(930, 50, 34, C.ice, .8)}${still(1520, 64, 44, C.gold2, .85)}${still(120, 60, 34, C.gold2, .6)}
  <!-- the header's landscape: snowy hills, a torii in a misty valley, clouds and herons -->
  <defs><filter id="mist" x="-30%" y="-400%" width="160%" height="900%"><feGaussianBlur stdDeviation="11"/></filter></defs>
  ${cloud(330, 70, .9, .14)}${cloud(620, 34, .9, .12)}${cloud(1450, 230, .9, .12)}
  ${heron(700, 36, .8, 1, .45)}${heron(736, 54, .55, 1, .35)}
  ${hills(W, 356, 1, toriiSil(905, 330, 2.4, '#eef5ff', .28) + `<g filter="url(#mist)" fill="#eef5ff"><ellipse cx="905" cy="332" rx="250" ry="13" opacity=".14"/><ellipse cx="905" cy="330" rx="170" ry="14" opacity=".2"/><ellipse cx="905" cy="328" rx="110" ry="15" opacity=".28"/><ellipse cx="905" cy="326" rx="70" ry="14" opacity=".34"/></g>`)}
  <g filter="url(#mist)" fill="#eef5ff"><ellipse cx="792" cy="346" rx="840" ry="8" opacity=".2"/><ellipse cx="400" cy="350" rx="380" ry="6" opacity=".14"/><ellipse cx="1200" cy="344" rx="380" ry="6" opacity=".14"/></g>

  <g clip-path="url(#win)">
    <rect x="${wx - R}" y="${wy - R}" width="${2 * R}" height="${2 * R}" fill="url(#winSky)"/>
    <circle cx="1378" cy="138" r="92" fill="url(#glow)"/>
    <circle cx="1378" cy="138" r="54" fill="${C.frost}"/>
    <circle cx="1362" cy="126" r="8" fill="#dfe9fb"/><circle cx="1392" cy="154" r="5" fill="#dfe9fb"/>
    ${birds}
    <path d="M${wx - R} 300Q1260 274 1324 294T${wx + R} 284V${wy + R}H${wx - R}Z" fill="#dfeaff" opacity=".9"/>
    <path d="${lattice.join('')}" stroke="${C.night}" stroke-width="5"/>
  </g>
  <circle cx="${wx}" cy="${wy}" r="${R}" fill="none" stroke="${C.gold}" stroke-width="4"/>
  <circle cx="${wx}" cy="${wy}" r="${R + 9}" fill="none" stroke="${C.gold}" stroke-opacity=".45"/>
  ${kamon(wx, wy - R - 2, 14, C.gold2)}
  ${fan(1186, 362, 116, -165, -25)}
  ${tassel(1100, 0, 56, C.crimson, false)}

  ${['白', '鷺', 'の', '舞'].map((ch, i) => `<text x="428" y="${92 + i * 34}" text-anchor="middle" font-family="${JP}" font-size="23" fill="${C.ice}" fill-opacity=".6">${ch}</text>`).join('')}
  <path d="M452 70V222" stroke="${C.gold}" stroke-opacity=".6"/>
  ${kamon(492, 84, 15, C.gold)}
  <text x="516" y="90" font-family="${SERIF}" font-size="16" font-style="italic" letter-spacing="2" fill="${C.ice}">「 Frostflake Heron of the Backend 」</text>
  ${nameLines.map((l, i) => `<text x="478" y="${(nameLines.length > 1 ? 152 : 172) + i * 54}" font-family="${SERIF}" font-size="50" font-weight="700" fill="${C.frost}">${esc(l)}</text>`).join('\n  ')}
  <text x="480" y="246" font-family="${SERIF}" font-size="20" font-style="italic" fill="${C.ice}">${esc(content.user)}${kanjiTag(content, 18)}</text>
  <path d="M480 264H660" stroke="${C.gold}" stroke-opacity=".7"/><path d="M668 264l6 -6 6 6 -6 6z" fill="${C.crimson}"/>
  <text x="480" y="294" font-family="${SANS}" font-size="15" font-weight="600" letter-spacing="4" fill="${C.gold2}">${esc(content.role.toUpperCase())}</text>
  <g transform="translate(490 327)"><circle r="9" fill="none" stroke="${C.ice}" stroke-width="1.6"/><ellipse rx="4" ry="9" fill="none" stroke="${C.ice}" stroke-width="1.3"/><path d="M-9 0h18M-8 -4.5h16M-8 4.5h16" stroke="${C.ice}" stroke-width="1.1"/></g>
  <text x="508" y="333" font-family="${SANS}" font-size="18" font-weight="600" letter-spacing=".5" fill="${C.frost}">${esc(site)}</text>

  <rect y="356" width="${W}" height="${H - 356}" fill="url(#sg)"/>
  <path d="M0 356H${W}" stroke="${C.gold}" stroke-width="2"/>
  ${petalsStill}
</svg>
`;
}

// ---------------------------------------------------------------- assets + README
function assets(content, ctx = {}) {
  VERSIONS = content.versions || {};
  const out = { 'header.svg': header(content), 'divider.svg': divider(), 'footer.svg': footer(), 'stack.svg': stackPanel(content, ctx.icons || {}), 'prologue.svg': prologue(content), 'letter.svg': closingLetter(content), 'version-note.svg': versionNote(content), ...Object.fromEntries([0, 1, 2, 3, 4].map(k => [`lanterns-${k + 1}.svg`, lanternString(k * 2)])) };
  HEADINGS.forEach((_, i) => { out[`ch-${i + 1}.svg`] = heading(i); });
  content.projects.forEach((p, i) => {
    out[`card-${p.key}.svg`] = card(p, flavorOf(p, i), i);
    out[`row-${p.key}.svg`] = row(p, flavorOf(p, i), i);
  });
  ['linkedin', 'email', 'portfolio'].forEach((k, i) => { out[`contact-${k}.svg`] = letter(k, 61 + i); });
  return out;
}

// the version labels from content.js; assets() sets them before anything is drawn
let VERSIONS = {};

// a project's version, as a small tag painted on the omikuji stick's head
function versionTag(p, cx, cy) {
  const v = (VERSIONS[p.version || 'v1'] || {}).tag;
  if (!v) return '';
  const ai = p.version === 'v2', w = v.length * 6.2 + 16;
  return `<rect x="${(cx - w / 2).toFixed(1)}" y="${cy - 9}" width="${w.toFixed(1)}" height="15" rx="7.5" fill="${ai ? '#2b4f9e' : '#6e2c25'}" fill-opacity=".95" stroke="#fff3dc" stroke-opacity=".7"/>
  <text x="${cx}" y="${cy + 2}" text-anchor="middle" font-family="${SANS}" font-size="8.5" font-weight="700" letter-spacing=".8" fill="#fff3dc">${esc(v.toUpperCase())}</text>`;
}

// a small omikuji-paper strip explaining the version numbers
function versionNote(content) {
  const { v1, v2, intro = [] } = content.versions;
  // the intro sits above the two entries; everything below it shifts down to make room
  const top = intro.length ? 22 + intro.length * 18 : 0;
  const W = 800, H = 100 + top, rnd = rng(13);
  const wob = (n, amp) => Array.from({ length: n }, (_, k) => `L${(92 + (k + 1) * 616 / n).toFixed(1)} ${(14 + (rnd() - .5) * amp).toFixed(1)}`).join('');
  const wobB = (n, amp) => Array.from({ length: n }, (_, k) => `L${(708 - (k + 1) * 616 / n).toFixed(1)} ${(H - 12 + (rnd() - .5) * amp).toFixed(1)}`).join('');
  const ey = 28 + top;
  const entry = (x, v, filled) => `<rect x="${x}" y="${ey}" width="${v.note.length * 7.4 + 18}" height="18" rx="9" fill="${filled ? INK : 'none'}" stroke="${INK}" stroke-width="1.2"/>
    <text x="${x + (v.note.length * 7.4 + 18) / 2}" y="${ey + 13}" text-anchor="middle" font-family="${SANS}" font-size="11" font-weight="700" fill="${filled ? '#fffdf7' : INK}">${esc(v.note)}</text>
    <text x="${x + v.note.length * 7.4 + 26}" y="${ey + 13.5}" font-family="${SERIF}" font-size="12.5" font-style="italic" fill="#2b2418">${esc(v.text)}</text>`;
  const introSvg = intro.map((l, k) => `<text x="400" y="${44 + k * 18}" text-anchor="middle" font-family="${SERIF}" font-size="13" fill="#2b2418">${esc(l)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(`${intro.join(' ')} ${v1.note}: ${v1.text}. ${v2.note}: ${v2.text}.`)}">
  <defs><linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#f1e8d4"/></linearGradient>
    <filter id="sh" x="-5%" y="-20%" width="110%" height="160%"><feDropShadow dx="1" dy="4" stdDeviation="4" flood-color="#000" flood-opacity=".4"/></filter></defs>
  <g transform="rotate(-.6 400 ${H / 2})">
    <path d="M92 14${wob(32, 2.4)}L711 ${H - 12}${wobB(44, 3.5)}Z" fill="url(#paper)" filter="url(#sh)"/>
    <rect x="104" y="22" width="592" height="${H - 42}" fill="none" stroke="${INK}" stroke-opacity=".55"/>
    ${introSvg}
    ${top ? `<path d="M170 ${ey - 12}H384M416 ${ey - 12}H630" stroke="${INK}" stroke-opacity=".3" stroke-dasharray="2 4"/>${kamon(400, ey - 12, 8, INK)}` : ''}
    <g transform="translate(0 4)">${entry(250, v1, false)}</g>
    <g transform="translate(0 30)">${entry(250, v2, true)}</g>
  </g>
</svg>`;
}

// lantern colours from the theme's palette: [body, ribs, lettering, glow]
// crimson (cords and seals), ice blue (Languages, moonlight), gold (frames, Databases),
// sakura pink (Frameworks, petals), lavender (Architecture & Patterns)
const LANTERN_COLOURS = [
  ['#d64555', '#a8263c', '#fff3ef', '#ff9a6a'],
  ['#cfe8ff', '#8fb6e6', '#2b4f9e', '#cfe6ff'],
  ['#e6c46a', '#b8913a', '#4a3208', '#ffe2a0'],
  ['#f6a6c1', '#d9789c', '#6e1f3a', '#ffc2d6'],
  ['#c3a6ff', '#9278d6', '#2e2270', '#d9c8ff'],
];

// a string of paper lanterns on a sagging cord, hung in the gap between chapters
function lanternString(shift = 0) {
  const W = 800, H = 70, y0 = 8, sag = 30;
  const cordY = x => { const t = x / W; return (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag) + t * t * y0; };
  const lantern = (x, k) => {
    const y = cordY(x), red = (k + shift) % 5 === 0;
    const [body, rib, ink, glow] = LANTERN_COLOURS[(k + shift) % 5];
    return `<g class="sway" style="transform-origin:${x}px ${y.toFixed(1)}px;animation-delay:${(-k * .7).toFixed(1)}s">
      <path d="M${x} ${y.toFixed(1)}V${(y + 6).toFixed(1)}" stroke="#d6b25e" stroke-width="1.2"/>
      <circle cx="${x}" cy="${(y + 20).toFixed(1)}" r="20" fill="${glow}" opacity=".22"/>
      <rect x="${x - 7}" y="${(y + 6).toFixed(1)}" width="14" height="3" rx="1" fill="#2a1d18"/>
      <ellipse cx="${x}" cy="${(y + 20).toFixed(1)}" rx="11" ry="12" fill="${body}"/>
      <path d="M${x - 11} ${(y + 15).toFixed(1)}Q${x} ${(y + 17).toFixed(1)} ${x + 11} ${(y + 15).toFixed(1)}M${x - 11} ${(y + 25).toFixed(1)}Q${x} ${(y + 27).toFixed(1)} ${x + 11} ${(y + 25).toFixed(1)}" fill="none" stroke="${rib}" stroke-width=".9"/>
      <text x="${x}" y="${(y + 24).toFixed(1)}" text-anchor="middle" font-family="${JP}" font-size="9" font-weight="700" fill="${ink}">${['祭', '花', '雪', '月', '縁'][(k + shift) % 5]}</text>
      <rect x="${x - 7}" y="${(y + 31).toFixed(1)}" width="14" height="3" rx="1" fill="#2a1d18"/>
      <path d="M${x} ${(y + 34).toFixed(1)}V${(y + 40).toFixed(1)}" stroke="${red ? '#d6b25e' : '#c8364f'}" stroke-width="1.4"/>
      <path d="M${x - 2} ${(y + 40).toFixed(1)}L${x - 3} ${(y + 48).toFixed(1)}H${x + 3}L${x + 2} ${(y + 40).toFixed(1)}Z" fill="${red ? '#d6b25e' : '#c8364f'}"/>
    </g>`;
  };
  const xs = [96, 248, 400, 552, 704];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="">
  <style>${SWAY_CSS}</style>
  <path d="M0 ${y0}Q${W / 2} ${y0 + sag * 2} ${W} ${y0}" fill="none" stroke="#c8364f" stroke-width="2.4"/>
  <path d="M0 ${y0}Q${W / 2} ${y0 + sag * 2} ${W} ${y0}" fill="none" stroke="#f0d999" stroke-opacity=".6" stroke-width="1" stroke-dasharray="3 5"/>
  ${xs.map(lantern).join('')}
</svg>`;
}

// project cards four to a row. Widths are a share of the README column, so the row still
// fits when the page is zoomed in; GitHub strips CSS, so a space keeps them apart.
const cardRows = cards => Array.from({ length: Math.ceil(cards.length / 4) }, (_, r) =>
  cards.slice(r * 4, r * 4 + 4).join('\n&nbsp;\n')).join('\n<br/>\n');

function readme(content, a) {
  // Everything is one HTML block with no blank lines: GitHub then adds no paragraph margins,
  // so the images stack into a single column with only hairline seams between them.
  const img = (file, alt, width = '100%') => '<img src="' + a(file) + '" width="' + width + '" alt="' + esc(alt) + '"/>';
  const ch = i => img('ch-' + (i + 1) + '.svg', 'Chapter ' + ROMAN[i] + ' — ' + HEADINGS[i]);
  let gap = 0;
  const lanterns = () => img('lanterns-' + (++gap) + '.svg', '');
  const c = content.contacts;
  const v = content.versions;
  const parts = [
    img('header.svg', 'Frostflake Heron — ' + content.name + ' | ' + content.user + ', ' + content.role),
    lanterns(),
    ch(0),
    img('prologue.svg', prologueAlt(content)),
    lanterns(),
    ch(1),
    img('stack.svg', 'Tech stack — ' + content.stack.map(g => g.title + ': ' + g.items.map(i => i.label).join(', ')).join('; ')),
    lanterns(),
    ch(2),
    img('version-note.svg', (v.intro || []).join(' ') + ' ' + v.v1.note + ': ' + v.v1.text + '. ' + v.v2.note + ': ' + v.v2.text + '.'),
    cardRows(content.projects.map((p, i) => linked(p, img('card-' + p.key + '.svg', p.name + ' — ' + flavorOf(p, i).epithet, '22%')))),
    ...content.projects.map(p => linked(p, img('row-' + p.key + '.svg', (p.fullName || p.name) + ': ' + p.desc + (p.base ? ' Stands on ' + Object.entries(p.base).map(([r, k]) => k[0].toUpperCase() + k.slice(1) + ' (' + r.toUpperCase() + ')').join(' and ') + '.' : '') + ' ' + p.stack.join(', ')))),
    lanterns(),
    ch(3),
    img('records-activity.svg', 'Contribution ledger: last 31 days and the past year'),
    img('records-laurels.svg', 'Ranks: commits, pull requests, reviews, issues, stars, repositories, followers and experience'),
    lanterns(),
    ch(4),
    img('letter.svg', content.closing.replace(/\n/g, ' ')),
    ['<a href="' + c.linkedin + '">' + img('contact-linkedin.svg', 'LinkedIn', '32%') + '</a>',
      '<a href="mailto:' + c.email + '">' + img('contact-email.svg', 'Email: ' + c.email, '32%') + '</a>',
      '<a href="' + c.portfolio + '">' + img('contact-portfolio.svg', 'Portfolio: ' + c.portfolio.replace(/^https?:\/\//, ''), '32%') + '</a>'].join('\n&nbsp;\n'),
    img('footer.svg', 'Until the next festival — may the snow fall gently on your code.'),
  ];
  return '<div align="center">\n' + parts.join('\n<br/>\n') + '\n</div>\n';
}

const records = {
  font: SANS,
  markFont: JP,
  panel: NAVY_LO, panel2: NAVY_HI, line: '#4255a6', line2: C.gold,
  panelGradient: [[0, '#0d1745'], [.55, '#1f3d8c'], [1, '#4f86d4']],
  ink: C.ink, muted: C.muted,
  stroke: '#8cc8ff', area: '#8cc8ff', peak: C.pink,
  heat: ['#2c3b80', '#3557a0', '#4a80c4', '#78b2ea', '#c6e4ff'],
  ranks: [
    { name: 'Shirasagi', mark: '伍', col: C.gold },
    { name: 'Commissioner', mark: '肆', col: '#e0566e' },
    { name: 'Hatamoto', mark: '参', col: C.pink },
    { name: 'Retainer', mark: '弐', col: '#8cc8ff' },
    { name: 'Apprentice', mark: '壱', col: '#9aa6cf' },
  ],
  unwritten: { name: 'Unpainted', mark: '?', col: '#4a5a9e' },
  onRank: C.lacquer,
  labels: { last31: 'The last 31 days', year: 'A year of festivals', less: '少', more: '多' },

  // the activity ledger: a festival night behind the numbers
  statKanji: ['計', '連', '極', '祭'], // total, streak, longest, festival (busiest day)
  months: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'],
  areaGradient: true,
  glint: true,
  // the peak wears the glowing ice camellia from Ayaka's card, in miniature
  peakLabelGap: 22,
  peakMark: (x, y) => `<g transform="translate(${x.toFixed(1)} ${(y + 3).toFixed(1)})">
    <defs><radialGradient id="peakGlow"><stop offset="0" stop-color="#dff2ff" stop-opacity=".75"/><stop offset="1" stop-color="#dff2ff" stop-opacity="0"/></radialGradient></defs>
    <circle cy="-4" r="16" fill="url(#peakGlow)"/>
    <g transform="scale(.34)">
      ${[-70, -35, 0, 35, 70].map(a => `<ellipse cy="-20" rx="22" ry="28" transform="rotate(${a})" fill="#e8f4ff" fill-opacity=".6" stroke="#fff" stroke-opacity=".8" stroke-width="2.4"/>`).join('')}
      ${[-50, -15, 20, 55].map(a => `<ellipse cy="-14" rx="15" ry="20" transform="rotate(${a})" fill="#f6fbff" fill-opacity=".75" stroke="#fff" stroke-opacity=".8" stroke-width="2.4"/>`).join('')}
      <circle cy="-14" r="7" fill="#dff2ff"/>
    </g></g>`,
  backdrop: (W, H) => {
    const rnd = rng(17);
    return `${hills(W, H - 12, 1, '', 2.2)}${cloud(330, 180, 1.5, .09)}${cloud(640, 215, 1.2, .08)}${cloud(110, 160, 1, .07)}<g>${Array.from({ length: 40 }, () => `<circle cx="${(20 + rnd() * (W - 40)).toFixed(0)}" cy="${(20 + rnd() * (H - 40)).toFixed(0)}" r="${(rnd() * .9 + .3).toFixed(1)}" fill="${C.ice2}" opacity="${(.15 + rnd() * .35).toFixed(2)}"/>`).join('')}</g>
    <circle cx="200" cy="116" r="22" fill="${C.ice2}" opacity=".08"/>
    <mask id="moonCut"><circle cx="200" cy="116" r="8" fill="#fff"/><circle cx="204" cy="113" r="7" fill="#000"/></mask>
    <circle cx="200" cy="116" r="8" fill="${C.frost}" mask="url(#moonCut)"/>`;
  },
  foreground: (W, H) => {
    const pt = petals(rng(29), 7, W, H);
    return `<style>${pt.css}</style>${pt.els}`;
  },

  // the ranks: each card an omamori charm on a cord, ringed by a branch of plum in bloom,
  // or holding a closed bud where the rank is not yet reached
  ranksBackdrop: (W, H) => `${hills(W, H - 10, 1, '', 2.6)}${cloud(140, 30, .8, .1)}${cloud(520, 24, .9, .09)}${cloud(700, 200, .8, .08)}`,
  rankCard: ({ x, y, cw, ch, mx, my, rank, reached, title, caption, prog }) => {
    const col = reached ? rank.col : '#5d6db0';
    const bx0 = x + 12, bx1 = x + cw - 12, top = y + 18, bot = y + ch - 2;
    const cy = my + 14, barW = bx1 - bx0 - 28;
    const tagW = Math.max(80, rank.name.length * 8 + 24);
    const pouch = `M${bx0 + 16} ${top}H${bx1 - 16}L${bx1} ${top + 16}V${bot - 6}Q${bx1} ${bot} ${bx1 - 6} ${bot}H${bx0 + 6}Q${bx0} ${bot} ${bx0} ${bot - 6}V${top + 16}Z`;
    const blossom = (bx, by) => `<g transform="translate(${bx.toFixed(1)} ${by.toFixed(1)})">${[0, 72, 144, 216, 288].map(a => `<circle cy="-2.8" r="2.5" transform="rotate(${a})" fill="${col}"/>`).join('')}<circle r="1.2" fill="#fff4c2"/></g>`;
    const branch = side => `<path d="M${mx + side * 5} ${cy + 30}Q${mx + side * 38} ${cy + 16} ${mx + side * 31} ${cy - 12}Q${mx + side * 27} ${cy - 26} ${mx + side * 14} ${cy - 31}" fill="none" stroke="#a8836e" stroke-width="1.6" stroke-linecap="round"/>
      ${[[22, 24], [33, 7], [31, -13], [21, -27]].map(([dx, dy]) => blossom(mx + side * dx, cy + dy)).join('')}
      <circle cx="${mx + side * 35}" cy="${cy - 2}" r="1.6" fill="${col}" opacity=".8"/>`;
    const emblem = reached ? `${branch(-1)}${branch(1)}
      <circle cx="${mx}" cy="${cy}" r="18" fill="${NAVY_LO}" stroke="${col}" stroke-width="2"/>
      <text x="${mx}" y="${cy + 6}" text-anchor="middle" font-family="${JP}" font-size="16" font-weight="700" fill="${C.ink}">${esc(rank.mark)}</text>`
      : `<circle cx="${mx}" cy="${cy}" r="18" fill="none" stroke="${col}" stroke-width="1.4" stroke-dasharray="3 3"/>
      <path d="M${mx} ${cy + 9}V${cy + 15}" stroke="#7f9a68" stroke-width="1.6"/>
      <path d="M${mx - 5} ${cy + 6}L${mx} ${cy + 11}L${mx + 5} ${cy + 6}Z" fill="#7f9a68"/>
      <path d="M${mx} ${cy - 11}C${mx + 8} ${cy - 3} ${mx + 6} ${cy + 6} ${mx} ${cy + 8}C${mx - 6} ${cy + 6} ${mx - 8} ${cy - 3} ${mx} ${cy - 11}Z" fill="${col}" fill-opacity=".3" stroke="${col}" stroke-dasharray="2.5 2"/>`;
    return `
  <g>
    <defs><linearGradient id="pouch${x}${y}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${NAVY_HI}"/><stop offset="1" stop-color="${NAVY_LO}"/></linearGradient></defs>
    <path d="${pouch}" fill="url(#pouch${x}${y})" stroke="${col}" stroke-width="1.6"/>
    <path d="${pouch}" transform="translate(${mx} ${(top + bot) / 2}) scale(.9 .93) translate(${-mx} ${-(top + bot) / 2})" fill="none" stroke="${col}" stroke-opacity=".55" stroke-dasharray="3 3"/>
    <path d="M${mx - 3} ${y + 14}L${mx - 6} ${top + 8}M${mx + 3} ${y + 14}L${mx + 6} ${top + 8}" stroke="${col}" stroke-width="2"/>
    <ellipse cx="${mx - 7}" cy="${y + 9}" rx="7" ry="4.5" fill="none" stroke="${col}" stroke-width="2.2"/>
    <ellipse cx="${mx + 7}" cy="${y + 9}" rx="7" ry="4.5" fill="none" stroke="${col}" stroke-width="2.2"/>
    <circle cx="${mx}" cy="${y + 11}" r="3" fill="${col}"/>
    <rect x="${mx - tagW / 2}" y="${top + 8}" width="${tagW}" height="15" rx="3" fill="${col}" fill-opacity="${reached ? 1 : .55}"/>
    <text x="${mx}" y="${top + 19}" text-anchor="middle" font-family="${SANS}" font-size="8.5" font-weight="700" letter-spacing="2" fill="${reached ? C.lacquer : C.ink}">${esc(rank.name.toUpperCase())}</text>
    ${emblem}
    <text x="${mx}" y="${y + 124}" text-anchor="middle" font-family="${SANS}" font-size="14" font-weight="700" fill="${C.ink}">${esc(title)}</text>
    <text x="${mx}" y="${y + 140}" text-anchor="middle" font-family="${SANS}" font-size="11.5" fill="${C.muted}">${esc(caption)}</text>
    <rect x="${bx0 + 14}" y="${y + 147}" width="${barW}" height="5" rx="2.5" fill="${NAVY_HI}" stroke="${col}" stroke-opacity=".3"/>
    <rect x="${bx0 + 14}" y="${y + 147}" width="${Math.max(prog > 0 ? 5 : 0, prog * barW).toFixed(1)}" height="5" rx="2.5" fill="${col}"/>
  </g>`;
  },
};

module.exports = { id: 'ayaka', name: 'Frostflake Heron — Kamisato Ayaka', assets, readme, records, linkedinBanner };
