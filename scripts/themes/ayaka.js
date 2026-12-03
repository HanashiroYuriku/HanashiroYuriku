// Theme: "Frostflake Heron" — a Kamisato Ayaka–inspired night festival.
// Lacquer-navy plates with gold trim, ice blue and crimson cords; a round shoji window
// with the moon, a folding fan, fireworks, falling sakura and seigaiha waves.
// Projects are hanafuda-style flower cards; contacts are sealed letters under the sakura.
// All artwork here is original: no game art, logos or crests are reproduced.
const { esc, wrap, rng, md } = require('../lib');

const SANS = "'Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif";
const SERIF = "Georgia,'Times New Roman',serif";
const JP = "'Yu Mincho','Hiragino Mincho ProN','Noto Serif JP','MS Mincho',serif";
const C = {
  night: '#0d1230', navy: '#161d47', navy2: '#222c66', lacquer: '#141a3e',
  ice: '#a9d4ff', ice2: '#d8ecff', frost: '#f2f8ff',
  gold: '#d6b25e', gold2: '#f0d999',
  crimson: '#c8364f', pink: '#f29bbb', sakura: '#f9c9d9',
  ink: '#eef3ff', muted: '#9aa6cf', washi: '#fbf6ec',
};

// per-project hanafuda card: col = plaque/bar colour, light = text colour on navy
const FLAVOR = {
  columbina: { epithet: 'Moon over Susuki', col: '#5a4aa8', light: '#c3b8ff', scene: 'moon' },
  furina: { epithet: 'Waves of Seigaiha', col: '#2f5fb0', light: '#8cc8ff', scene: 'waves' },
  robin: { epithet: 'Warbler in Bloom', col: '#c2456f', light: '#f6a6c1', scene: 'warbler' },
  ayaka: { epithet: 'Camellia in Snow', col: C.crimson, light: '#ff9aab', scene: 'camellia' },
  sandrone: { epithet: 'Maples over the Stream', col: '#c0532a', light: '#ffb08a', scene: 'maple' },
  pulonia: { epithet: 'Paulownia in Bloom', col: '#2f7f6f', light: '#8fe0cc', scene: 'paulownia' },
  aino: { epithet: 'Iris by the Bridge', col: '#4f7f3a', light: '#b5e08f', scene: 'iris' },
};
const WIP = p => p.status === 'wip';
const FALLBACK = Object.values(FLAVOR);
const flavorOf = (p, i) => FLAVOR[p.key] || FALLBACK[i % FALLBACK.length];
const KANJI = ['壱', '弐', '参', '肆', '伍', '陸', '漆', '捌', '玖', '拾'];
const CHAPTER = ['第一章', '第二章', '第三章', '第四章', '第五章'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

// ---------------------------------------------------------------- motifs
const PETAL = 'M0 -5L2 -10C6 -9 9 -4 7 2C5 7 2 10 0 10C-2 10 -5 7 -7 2C-9 -4 -6 -9 -2 -10Z';

// sakura petals drifting down; negative delays so they are already mid-air on load
function petals(rnd, n, w, h, cols = [C.sakura, C.pink, '#ffe1ea']) {
  const css = `.fall{animation:fall linear infinite}@keyframes fall{from{transform:translate(0,-24px) rotate(0)}to{transform:translate(-140px,${h + 24}px) rotate(560deg)}}`;
  const els = Array.from({ length: n }, () => {
    const x = (rnd() * (w + 140)).toFixed(0), dur = (9 + rnd() * 9).toFixed(1), del = (-rnd() * 18).toFixed(1);
    const s = (.55 + rnd() * .6).toFixed(2), col = cols[Math.floor(rnd() * cols.length)];
    return `<g transform="translate(${x} 0)"><g class="fall" style="animation-duration:${dur}s;animation-delay:${del}s"><path d="${PETAL}" transform="scale(${s})" fill="${col}" opacity=".9"/></g></g>`;
  }).join('');
  return { css, els };
}

// original emblem: a six-armed snowflake around a small five-petal blossom
function crest(cx, cy, r, col, w = 1.6) {
  const arms = [0, 60, 120, 180, 240, 300].map(a => `<g transform="rotate(${a})"><path d="M0 ${-r * .42}V${-r * .92}M${-r * .17} ${-r * .74}L0 ${-r * .6}L${r * .17} ${-r * .74}"/></g>`).join('');
  const petal = [0, 72, 144, 216, 288].map(a => `<ellipse cy="${-r * .2}" rx="${r * .12}" ry="${r * .2}" transform="rotate(${a})"/>`).join('');
  return `<g transform="translate(${cx} ${cy})"><g fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round">${arms}<circle r="${r}" stroke-opacity=".55"/></g><g fill="${col}">${petal}</g><circle r="${r * .07}" fill="${C.night}"/></g>`;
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
  for (let k = 0; k < ribs; k++) {
    const a = a0 + k * step, b = a + step;
    panels += `<path d="M${P(a, inner)}L${P(a, r)}L${P(b, r)}L${P(b, inner)}Z" fill="${k % 2 ? C.gold : C.gold2}"/>`;
  }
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

// a firework burst that blooms and fades on a loop
function burst(x, y, r, col, delay) {
  const rays = Array.from({ length: 18 }, (_, i) => {
    const a = i / 18 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    return `<path d="M${(x + c * r * .3).toFixed(1)} ${(y + s * r * .3).toFixed(1)}L${(x + c * r).toFixed(1)} ${(y + s * r).toFixed(1)}"/><circle cx="${(x + c * r * 1.08).toFixed(1)}" cy="${(y + s * r * 1.08).toFixed(1)}" r="1.6"/>`;
  }).join('');
  return `<g class="fw" style="transform-origin:${x}px ${y}px;animation-delay:${delay}s" stroke="${col}" fill="${col}" stroke-width="1.6" stroke-linecap="round">${rays}</g>`;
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
    <clipPath id="win"><circle cx="${wx}" cy="${wy}" r="${R}"/></clipPath>
    ${seigaiha('sg', '#6f93d6', '#141c4c', 18)}
  </defs>
  <style>${FW_CSS}${SWAY_CSS}${pt.css}.tw{animation:tw 4s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.2}50%{opacity:1}}</style>
  <g clip-path="url(#frame)">
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  ${Array.from({ length: 55 }, () => `<circle class="tw" cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * 360).toFixed(0)}" r="${(rnd() * 1.2 + .3).toFixed(1)}" fill="${C.ice2}" style="animation-delay:${(rnd() * 4).toFixed(1)}s"/>`).join('')}
  ${burst(190, 92, 68, C.pink, 0)}${burst(500, 58, 46, C.ice, 1.2)}${burst(1110, 70, 52, C.gold2, 2.1)}${burst(700, 150, 34, C.sakura, .7)}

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
  <text x="114" y="282" font-family="${SERIF}" font-size="22" font-style="italic" fill="${C.ice}">${esc(content.user)}</text>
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
    <linearGradient id="lq" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.navy}"/><stop offset="1" stop-color="${C.night}"/></linearGradient>
    ${seigaiha('sg', '#3d559c', C.night, 12, 1)}
    <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".7"/></linearGradient>
    <mask id="m"><rect x="480" y="10" width="310" height="76" fill="url(#fade)"/></mask>
  </defs>
  <style>${SWAY_CSS}</style>
  <rect x="1" y="1" width="798" height="94" rx="10" fill="url(#lq)" stroke="${C.gold}" stroke-width="1.5"/>
  <rect x="480" y="10" width="310" height="76" fill="url(#sg)" mask="url(#m)"/>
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
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0e2a"/><stop offset="1" stop-color="#1d2766"/></linearGradient>
    <clipPath id="frame"><rect width="1200" height="150" rx="14"/></clipPath>
    ${seigaiha('sg', '#6f93d6', '#141c4c', 14)}
  </defs>
  <style>${FW_CSS}${pt.css}</style>
  <g clip-path="url(#frame)">
    <rect width="1200" height="150" fill="url(#sky)"/>
    ${burst(150, 56, 40, C.pink, 0)}${burst(1050, 50, 44, C.ice, 1.6)}${burst(880, 40, 26, C.gold2, .8)}
    ${kamon(600, 30, 16, C.gold)}
    <text x="600" y="78" text-anchor="middle" font-family="${SERIF}" font-size="21" font-style="italic" fill="${C.frost}">Until the next festival — may the snow fall gently on your code.</text>
    <text x="600" y="104" text-anchor="middle" font-size="12" letter-spacing="4" fill="${C.ice}" fill-opacity=".8"><tspan font-family="${JP}">また会いましょう</tspan><tspan font-family="${SANS}"> · TO BE CONTINUED</tspan></text>
    <rect y="122" width="1200" height="28" fill="url(#sg)"/>
    <path d="M0 122H1200" stroke="${C.gold}" stroke-width="1.5"/>
    ${pt.els}
  </g>
</svg>`;
}

// ---------------------------------------------------------------- hanafuda cards
const SCENES = {
  moon: () => {
    const grass = Array.from({ length: 16 }, (_, i) => {
      const x = 24 + i * 12.5, h = 70 + (i * 37 % 50), lean = (i % 2 ? 1 : -1) * (10 + i % 3 * 6);
      return `<path d="M${x} 314Q${x + lean * .4} ${314 - h * .6} ${x + lean} ${314 - h}" stroke="#1a1440" stroke-width="3" fill="none"/>
      <ellipse cx="${x + lean}" cy="${314 - h}" rx="3" ry="9" transform="rotate(${lean} ${x + lean} ${314 - h})" fill="#d9cfa0" opacity=".8"/>`;
    }).join('');
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#21184f"/><stop offset="1" stop-color="#6a58b0"/></linearGradient>
      <radialGradient id="mg"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      <circle cx="120" cy="140" r="96" fill="url(#mg)"/><circle cx="120" cy="140" r="56" fill="#f6f0ff"/>
      <circle cx="104" cy="128" r="8" fill="#e6defa"/><circle cx="134" cy="156" r="5" fill="#e6defa"/>
      <path d="M22 262Q80 236 130 252T218 244V314H22Z" fill="#1a1440"/>${grass}`;
  },
  waves: () => `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3f1ff"/><stop offset="1" stop-color="#8ec0f2"/></linearGradient>
      ${seigaiha('wv', '#e8f3ff', '#2f5fb0', 14, 1.4)}</defs>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      <circle cx="120" cy="120" r="70" fill="#fff" opacity=".35"/>
      <path d="M120 66C140 96 152 112 152 132A32 32 0 1 1 88 132C88 112 100 96 120 66Z" fill="#2f6fc7"/>
      <path d="M104 136A16 16 0 0 0 118 152" fill="none" stroke="#cfe6ff" stroke-width="4" stroke-linecap="round"/>
      <path d="M22 214Q50 196 76 212T130 210T184 208T218 206V314H22Z" fill="url(#wv)"/>
      <path d="M22 214Q50 196 76 212T130 210T184 208T218 206" fill="none" stroke="#fff" stroke-width="3"/>`,
  warbler: () => {
    const flowers = [[60, 236], [92, 214], [150, 176], [188, 150], [176, 112], [112, 250], [204, 182], [70, 196]].map(([x, y], i) =>
      `<g transform="translate(${x} ${y}) rotate(${i * 23})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-6" rx="5" ry="7" transform="rotate(${a})" fill="#e8638f"/>`).join('')}<circle r="3" fill="#fff4c2"/></g>`).join('');
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1f5"/><stop offset="1" stop-color="#f6bfd2"/></linearGradient></defs>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      <path d="M22 262C70 250 110 220 150 186S206 128 220 112" stroke="#4a2f2a" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M150 186C170 190 190 186 214 174M92 230C80 214 72 200 66 186" stroke="#4a2f2a" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${flowers}
      <g transform="translate(118 178)">
        <path d="M-14 4L-34 14L-30 4Z" fill="#5f7a38"/>
        <ellipse cx="0" cy="0" rx="18" ry="11" fill="#86a34f"/>
        <path d="M-10 -4Q0 -12 12 -2Q2 4 -10 -4Z" fill="#5f7a38"/>
        <circle cx="16" cy="-8" r="9" fill="#86a34f"/><circle cx="19" cy="-10" r="2" fill="#1d1d1d"/>
        <path d="M24 -8L32 -6L24 -4Z" fill="#d18a2b"/>
        <path d="M-4 10L-6 16M4 10L4 16" stroke="#4a2f2a" stroke-width="2"/>
      </g>
      <g fill="${C.gold}"><path d="M160 92V70l12 -3V86" stroke="${C.gold}" stroke-width="2.4" fill="none"/><ellipse cx="156" cy="93" rx="5" ry="3.5"/><ellipse cx="168" cy="87" rx="5" ry="3.5"/>
      <path d="M66 120V102" stroke="${C.gold}" stroke-width="2.4"/><ellipse cx="62" cy="121" rx="5" ry="3.5"/><path d="M66 102q6 2 8 8" stroke="${C.gold}" stroke-width="2.4" fill="none"/></g>`;
  },
  camellia: () => {
    const flakes = [[48, 70, 7], [190, 84, 9], [70, 280, 6], [196, 250, 8], [40, 170, 5], [166, 60, 5]].map(([x, y, r]) => crest(x, y, r, '#ffffff', 1.2)).join('');
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f7ff"/><stop offset="1" stop-color="#c9def8"/></linearGradient></defs>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>${flakes}
      <g fill="#2f5d50"><ellipse cx="78" cy="226" rx="34" ry="14" transform="rotate(-30 78 226)"/><ellipse cx="166" cy="228" rx="34" ry="14" transform="rotate(32 166 228)"/>
      <ellipse cx="120" cy="252" rx="30" ry="12" transform="rotate(88 120 252)"/></g>
      <path d="M60 236L100 212M180 238L142 214" stroke="#1f4036" stroke-width="2"/>
      <g transform="translate(120 172)">
        ${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-30" rx="26" ry="32" transform="rotate(${a})" fill="${C.crimson}"/>`).join('')}
        ${[36, 108, 180, 252, 324].map(a => `<ellipse cy="-17" rx="16" ry="20" transform="rotate(${a})" fill="#e0566e"/>`).join('')}
        <circle r="13" fill="#e9c46a"/>${Array.from({ length: 10 }, (_, k) => `<circle cx="${(Math.cos(k * .63) * 8).toFixed(1)}" cy="${(Math.sin(k * .63) * 8).toFixed(1)}" r="2" fill="#a8741a"/>`).join('')}
        <path d="M-40 -34Q-20 -50 4 -46" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>
      </g>`;
  },
  maple: () => {
    // a five-lobed leaf with shorter lower lobes
    const leaf = (x, y, s, r, col) => {
      const lobe = [1, .82, .6, .6, .82];
      const pts = Array.from({ length: 10 }, (_, k) => {
        const a = (-90 + k * 36) * Math.PI / 180, rr = k % 2 ? .38 : lobe[k / 2];
        return `${(Math.cos(a) * rr * 14).toFixed(1)} ${(Math.sin(a) * rr * 14).toFixed(1)}`;
      }).join('L');
      return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M${pts}Z" fill="${col}"/><path d="M0 0V14" stroke="${col}" stroke-width="1.4"/></g>`;
    };
    const cols = ['#d2452b', '#e8742f', '#f2a33a', '#b8322a'];
    const leaves = [[150, 78, 1.5, 10], [182, 104, 1.1, -20], [124, 112, 1.2, 30], [196, 70, .9, 5], [94, 150, 1, -35], [160, 150, .8, 50],
      [60, 196, .9, 15], [130, 196, 1.1, -10], [184, 214, .8, 40], [80, 238, .7, -25]]
      .map(([x, y, s, r], k) => leaf(x, y, s, r, cols[k % cols.length])).join('');
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1dc"/><stop offset="1" stop-color="#f3c18f"/></linearGradient></defs>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      <circle cx="70" cy="96" r="30" fill="#fff" opacity=".45"/>
      <path d="M218 52C190 62 168 76 140 86M176 70C170 88 172 100 180 112M150 82C140 96 132 104 120 110" stroke="#5a3424" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${leaves}
      <path d="M22 262Q60 248 100 262T180 260T218 254V314H22Z" fill="#5e98d6"/>
      <path d="M30 276Q70 264 110 276T200 272M40 294Q80 284 120 294T214 290" fill="none" stroke="#e6f2ff" stroke-width="2.4" stroke-linecap="round"/>
      ${leaf(150, 284, .7, 25, '#e8742f')}${leaf(70, 302, .6, -40, '#d2452b')}`;
  },
  paulownia: () => {
    // three upright flower spikes (5-7-5) above three broad leaves
    const spike = (x, rows) => Array.from({ length: rows }, (_, r) => {
      const n = Math.max(1, Math.ceil((rows - r) / 2)), y = 196 - r * 15;
      return Array.from({ length: n }, (_, k) => `<circle cx="${(x + (k - (n - 1) / 2) * 11).toFixed(1)}" cy="${y}" r="5.4" fill="${(r + k) % 2 ? '#7b5fb5' : '#a98bd6'}"/>`).join('');
    }).join('');
    const heart = (x, y, s, r) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 22C-26 6 -30 -14 -14 -20C-6 -23 0 -16 0 -10C0 -16 6 -23 14 -20C30 -14 26 6 0 22Z" fill="#2f6f5f"/>
      <path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 18V-8M0 4L-12 -6M0 4L12 -6" stroke="#9fd8c4" stroke-width="1.4" fill="none"/>`;
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0faf6"/><stop offset="1" stop-color="#b6e0d2"/></linearGradient></defs>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      <circle cx="176" cy="84" r="26" fill="${C.gold2}" opacity=".55"/>
      <path d="M78 214V180M120 214V140M162 214V180" stroke="#3f7f60" stroke-width="2.4"/>
      ${spike(78, 5)}${spike(120, 7)}${spike(162, 5)}
      ${heart(78, 252, 1.3, -24)}${heart(162, 252, 1.3, 24)}${heart(120, 266, 1.6, 0)}`;
  },
  iris: () => {
    const flower = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
        ${[-40, 40, 180].map(r => `<ellipse cy="14" rx="9" ry="16" transform="rotate(${r})" fill="#5b3fa8"/><path d="M0 4V20" stroke="#f2c84b" stroke-width="2.4" transform="rotate(${r})"/>`).join('')}
        ${[-20, 20, 0].map(r => `<ellipse cy="-14" rx="6" ry="14" transform="rotate(${r * 1.6})" fill="#8a6fd6"/>`).join('')}</g>`;
    const blades = [[44, 170, -6], [64, 120, 4], [90, 150, -3], [112, 98, 5], [142, 128, -4], [164, 150, 6], [190, 112, -5], [206, 170, 3]]
      .map(([x, top, lean]) => `<path d="M${x} 300Q${x + lean} ${(300 + top) / 2} ${x + lean * 2} ${top}" stroke="#4f8f3a" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('');
    return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f9ee"/><stop offset="1" stop-color="#cfe3b4"/></linearGradient></defs>
      <rect x="22" y="42" width="196" height="272" fill="url(#bg)"/>
      <rect x="22" y="268" width="196" height="46" fill="#9cc7e8"/>
      <path d="M30 282Q70 274 110 282T210 280" fill="none" stroke="#e8f4ff" stroke-width="2"/>
      ${blades}
      ${flower(70, 140, 1)}${flower(124, 110, 1.15)}${flower(178, 150, .95)}
      <path d="M22 262L118 238L126 252L22 280Z" fill="#7a4e2d"/><path d="M112 254L218 276V296L104 268Z" fill="#8c5c36"/>
      <path d="M22 262L118 238M112 254L218 276" stroke="#5a3820" stroke-width="2"/>`;
  },
};

function card(p, f, i) {
  const rnd = rng(100 + i * 7);
  const pt = petals(rnd, 4, 196, 272);
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 400" width="240" height="400" role="img" aria-label="${esc(p.name)} — ${esc(f.epithet)}${WIP(p) ? ' (in progress)' : ''}">
  <defs><clipPath id="sc"><rect x="22" y="42" width="196" height="272" rx="6"/></clipPath></defs>
  <style>${pt.css}${SWAY_CSS}</style>
  <rect x="1" y="1" width="238" height="398" rx="10" fill="${C.lacquer}" stroke="${C.gold}" stroke-width="2"/>
  <rect x="9" y="9" width="222" height="382" rx="6" fill="none" stroke="${C.gold}" stroke-opacity=".45"/>
  <text x="120" y="31" text-anchor="middle" font-family="${SANS}" font-size="9" letter-spacing="2.5" fill="${C.gold2}">${esc(f.epithet.toUpperCase())}</text>
  <g clip-path="url(#sc)">${SCENES[f.scene]()}<g transform="translate(22 42)">${pt.els}</g>
    ${WIP(p) ? `<g transform="translate(218 42) rotate(45)"><rect x="-90" y="44" width="180" height="18" fill="#3b4a8f"/><path d="M-90 46H90M-90 60H90" stroke="${C.gold2}" stroke-opacity=".7"/>
      <text y="57" text-anchor="middle" font-family="${SANS}" font-size="8.5" font-weight="700" letter-spacing="1.5" fill="#fff"><tspan font-family="${JP}">未完</tspan> · IN PROGRESS</text></g>` : ''}</g>
  <rect x="22" y="42" width="196" height="272" rx="6" fill="none" stroke="${C.gold}" stroke-width="1.4"/>
  <rect x="38" y="324" width="164" height="34" rx="3" fill="${f.col}"/>
  <rect x="42" y="328" width="156" height="26" rx="2" fill="none" stroke="${C.gold2}" stroke-opacity=".7"/>
  <text x="120" y="346" text-anchor="middle" font-family="${SERIF}" font-size="15" font-weight="700" letter-spacing="3" fill="#fff">${esc(p.name.toUpperCase())}</text>
  <text x="26" y="346" text-anchor="middle" font-family="${JP}" font-size="13" fill="${C.gold}">${KANJI[i] || ''}</text>
  <g class="sway" style="transform-origin:120px 358px">
    <path d="M120 358V366" stroke="${C.gold}" stroke-width="2"/><circle cx="120" cy="369" r="3.5" fill="${C.gold2}"/>
    <path d="M116 372L113 392H127L124 372Z" fill="${C.gold}"/>
  </g>
</svg>`;
}

// a project as an omikuji (fortune slip) stick lying on its side: a plain wooden shaft with
// a lacquered head painted with plum blossoms and its number, and a 大吉 seal at the tip
function row(p, f, i) {
  const rnd = rng(300 + i * 13);
  const stack = p.stack.join(' · ');
  const d = wrap(p.desc, 80);
  const h = 92 + d.length * 18;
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
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 ${h}" width="800" height="${h}" role="img" aria-label="${esc(p.name)}${p.status === 'wip' ? ' (in progress)' : ''}: ${esc(p.desc)} (${esc(stack)})">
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

  <!-- writing on the wood -->
  <text x="${tx}" y="${yf + 26}" font-family="${SERIF}" font-size="19" font-weight="700" fill="#43260f">${esc(p.name)} <tspan font-family="${SANS}" font-weight="400" font-size="13" fill="#7a5530">· ${esc(f.epithet)}</tspan>${WIP(p) ? `<tspan font-family="${SANS}" font-weight="700" font-size="11" letter-spacing="1.2" fill="#3b4a8f">  · IN PROGRESS</tspan>` : ''}</text>
  ${d.map((l, k) => `<text x="${tx}" y="${yf + 48 + k * 18}" font-family="${SANS}" font-size="13" fill="#3f2a17">${esc(l)}</text>`).join('')}
  <text x="${tx}" y="${yf + 48 + d.length * 18 + 4}" font-family="${SANS}" font-size="11.5" font-weight="700" fill="${f.col}">${esc(stack)}</text>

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
function letter(kind, seed) {
  const rnd = rng(seed);
  const pt = petals(rnd, 6, 240, 190);
  const blossoms = [[214, 22], [196, 38], [226, 50], [180, 16]].map(([x, y]) =>
    `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-5" rx="4.5" ry="6" transform="rotate(${a})" fill="#f4a0bd"/>`).join('')}<circle r="2.4" fill="#fff4c2"/></g>`).join('');
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 190" width="240" height="190" role="img" aria-label="${esc(LETTER_LABEL[kind])}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fcdf7"/><stop offset="1" stop-color="#e6f2ff"/></linearGradient>
    <clipPath id="frame"><rect width="240" height="190" rx="10"/></clipPath>
    <filter id="sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#1d2a5c" flood-opacity=".25"/></filter>
  </defs>
  <style>${pt.css}</style>
  <g clip-path="url(#frame)">
    <rect width="240" height="190" fill="url(#bg)"/>
    <path d="M240 6C214 14 196 30 172 34M214 18C206 30 204 44 208 56" stroke="#5a3b33" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${blossoms}
    <g filter="url(#sh)">
      <rect x="55" y="56" width="130" height="86" rx="3" fill="${C.washi}" stroke="#d8cfbd"/>
    </g>
    <path d="M55 56L120 104L185 56" fill="none" stroke="#cfc3ad" stroke-width="1.4"/>
    <path d="M55 142L104 102M185 142L136 102" stroke="#e1d8c6" stroke-width="1.2"/>
    <circle cx="120" cy="102" r="19" fill="#a8263c"/>
    <circle cx="120" cy="102" r="15" fill="${C.crimson}" stroke="#8e1f35"/>
    <g transform="translate(120 102)">${SEAL_ICON[kind]}</g>
    <text x="120" y="172" text-anchor="middle" font-family="${SERIF}" font-size="16" font-weight="700" fill="#1d2a5c">${esc(LETTER_LABEL[kind])}</text>
    ${pt.els}
  </g>
  <rect x="1" y="1" width="238" height="188" rx="10" fill="none" stroke="${C.gold}" stroke-width="2"/>
</svg>`;
}

// ---------------------------------------------------------------- tech stack panel
// One image instead of loose badges, so the stack sits on a namecard-like night scene:
// a crescent moon, curling clouds and waves, and a gold-to-indigo fan with a camellia.
const STACK_COL = ['#a9d4ff', '#f29bbb', '#f0d999'];

function cloud(x, y, s, op) {
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}">
    <path d="M-60 10Q-62 -8 -44 -10Q-40 -30 -18 -26Q-8 -44 14 -36Q34 -42 40 -22Q62 -22 60 0Q66 14 50 14H-50Q-62 14 -60 10Z" fill="#8fbdf2"/>
    <path d="M-30 4a9 9 0 1 1 9 -9M14 -6a7 7 0 1 0 -7 -7M38 4a6 6 0 1 1 6 -6" fill="none" stroke="#d7eaff" stroke-width="2.2" stroke-linecap="round"/>
  </g>`;
}

// the namecard fan: gold at the outer edge, deepening to indigo, with a white camellia
function nameFan(cx, cy, r, a0, a1, ribs = 14) {
  const P = (a, rr) => [cx + rr * Math.cos(a * Math.PI / 180), cy + rr * Math.sin(a * Math.PI / 180)].map(v => v.toFixed(1)).join(' ');
  const step = (a1 - a0) / ribs, inner = r * .36;
  let panels = '', sticks = '';
  for (let k = 0; k < ribs; k++) {
    const a = a0 + k * step, b = a + step;
    panels += `<path d="M${P(a, inner)}L${P(a, r)}L${P(b, r)}L${P(b, inner)}Z" fill="url(#paper)" stroke="#0b1030" stroke-opacity=".35" stroke-width=".8"/>`;
  }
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
  const W = 800, padX = 34, areaW = 500, chipH = 30, gapX = 8, gapY = 8;
  // rough width of 12px bold uppercase text with 1.5px tracking
  const textW = s => [...s.toUpperCase()].reduce((w, c) => w + (c === ' ' || c === '.' ? 5 : /[MW]/.test(c) ? 11.5 : /[I(]/.test(c) ? 5.5 : 8.6), 0);
  // lay the chips out; `limit(top)` is how far right a row starting at `top` may reach
  const layout = limit => {
  let y = 30;
  const body = [];
  content.stack.forEach((g, gi) => {
    const col = STACK_COL[gi % STACK_COL.length];
    body.push(`<text x="${padX}" y="${y + 13}" font-size="13" letter-spacing="3" fill="${C.gold2}"><tspan font-family="${JP}" font-size="15">${KANJI[gi]}</tspan><tspan font-family="${SANS}" font-weight="700"> · ${esc(g.title.toUpperCase())}</tspan></text>`);
    y += 26;
    let x = padX;
    for (const it of g.items) {
      const icon = it.logo && icons[it.logo];
      const w = 14 + (icon ? 24 : 0) + textW(it.label) + 12;
      if (x + w > limit(y)) { x = padX; y += chipH + gapY; }
      body.push(`<g>
    <rect x="${x}" y="${y}" width="${w.toFixed(0)}" height="${chipH}" rx="6" fill="#0b1235" fill-opacity=".78" stroke="${C.gold}" stroke-opacity=".55"/>
    ${icon ? `<path d="${icon}" transform="translate(${x + 13} ${y + 7}) scale(${(16 / 24).toFixed(4)})" fill="${col}"/>` : ''}
    <text x="${x + 14 + (icon ? 24 : 0)}" y="${y + 19.5}" font-family="${SANS}" font-size="12" font-weight="700" letter-spacing="1.5" fill="${C.frost}">${esc(it.label.toUpperCase())}</text>
  </g>`);
      x += w + gapX;
    }
    y += chipH + 24;
  });
  return { body, H: Math.max(260, y + 4) };
  };
  // the fan sits in the bottom-right corner: rows keep clear of its arc
  const fanR = H => Math.min(H - 24, 236);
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
      <stop offset="0" stop-color="#f3dc8e"/><stop offset=".45" stop-color="#c9a24a"/><stop offset=".62" stop-color="#2b3f8f"/><stop offset="1" stop-color="#16205a"/>
    </linearGradient>
    <radialGradient id="moonGlow"><stop offset="0" stop-color="#cfe3ff" stop-opacity=".45"/><stop offset="1" stop-color="#cfe3ff" stop-opacity="0"/></radialGradient>
    <mask id="cres"><circle cx="${W - 300}" cy="44" r="16" fill="#fff"/><circle cx="${W - 293}" cy="38" r="14" fill="#000"/></mask>
    <clipPath id="frame"><rect width="${W}" height="${H}" rx="14"/></clipPath>
  </defs>
  <style>${pt.css}.tw{animation:tw 4s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.2}50%{opacity:1}}</style>
  <g clip-path="url(#frame)">
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    ${Array.from({ length: 34 }, () => `<circle class="tw" cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * H * .6).toFixed(0)}" r="${(rnd() + .3).toFixed(1)}" fill="#e6f1ff" style="animation-delay:${(rnd() * 4).toFixed(1)}s"/>`).join('')}
    <circle cx="${W - 300}" cy="44" r="46" fill="url(#moonGlow)"/>
    <circle cx="${W - 300}" cy="44" r="16" fill="#eef5ff" mask="url(#cres)"/>
    ${cloud(W - 150, 54, 1.1, .22)}${cloud(560, H - 70, 1.3, .2)}${cloud(120, H - 26, 1.6, .18)}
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
  <text x="480" y="246" font-family="${SERIF}" font-size="20" font-style="italic" fill="${C.ice}">${esc(content.user)}</text>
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
  const out = { 'header.svg': header(content), 'divider.svg': divider(), 'footer.svg': footer(), 'stack.svg': stackPanel(content, ctx.icons || {}) };
  HEADINGS.forEach((_, i) => { out[`ch-${i + 1}.svg`] = heading(i); });
  content.projects.forEach((p, i) => {
    out[`card-${p.key}.svg`] = card(p, flavorOf(p, i), i);
    out[`row-${p.key}.svg`] = row(p, flavorOf(p, i), i);
  });
  ['linkedin', 'email', 'portfolio'].forEach((k, i) => { out[`contact-${k}.svg`] = letter(k, 61 + i); });
  return out;
}

function readme(content, a) {
  const ch = i => `<img src="${a(`ch-${i + 1}.svg`)}" width="85%" alt="Chapter ${ROMAN[i]} — ${HEADINGS[i]}"/>`;
  const div = `<img src="${a('divider.svg')}" width="70%" alt=""/>\n<br/><br/>`;
  const c = content.contacts;
  return `<div align="center">

<img src="${a('header.svg')}" width="100%" alt="Frostflake Heron — ${esc(content.name)} | ${esc(content.user)}, ${esc(content.role)}"/>

<br/><br/>

${ch(0)}

<br/><br/>

${content.bio.map(md).join('<br/>\n')}

${div}

${ch(1)}

<br/><br/>

<img src="${a('stack.svg')}" width="85%" alt="Tech stack — ${content.stack.map(g => `${esc(g.title)}: ${g.items.map(i => esc(i.label)).join(', ')}`).join('; ')}"/>

${div}

${ch(2)}

<br/><br/>

${content.projects.map((p, i) => `<a href="${p.url}"><img src="${a(`card-${p.key}.svg`)}" width="190" alt="${esc(p.name)} — ${esc(flavorOf(p, i).epithet)}"/></a>`).join('\n')}

<br/><br/>

${content.projects.map(p => `<a href="${p.url}"><img src="${a(`row-${p.key}.svg`)}" width="85%" alt="${esc(p.name)}: ${esc(p.desc)} ${esc(p.stack.join(', '))}"/></a>`).join('\n')}

${div}

${ch(3)}

<br/><br/>

<img src="${a('records-activity.svg')}" width="85%" alt="Contribution ledger: last 31 days and the past year"/>

<br/><br/>

<img src="${a('records-laurels.svg')}" width="85%" alt="Ranks: commits, pull requests, reviews, issues, stars, repositories, followers and experience"/>

${div}

${ch(4)}

<br/><br/>

<i>${esc(content.closing)}</i>

<br/><br/>

<a href="${c.linkedin}"><img src="${a('contact-linkedin.svg')}" width="200" alt="LinkedIn"/></a>
<a href="mailto:${c.email}"><img src="${a('contact-email.svg')}" width="200" alt="Email: ${esc(c.email)}"/></a>
<a href="${c.portfolio}"><img src="${a('contact-portfolio.svg')}" width="200" alt="Portfolio: ${esc(c.portfolio.replace(/^https?:\/\//, ''))}"/></a>

<br/><br/>

<img src="${a('footer.svg')}" width="100%" alt="Until the next festival — may the snow fall gently on your code."/>

</div>
`;
}

const records = {
  font: SANS,
  markFont: JP,
  panel: C.lacquer, panel2: '#1f2858', line: '#36427e', line2: C.gold,
  ink: C.ink, muted: C.muted,
  stroke: '#8cc8ff', area: '#8cc8ff', peak: C.pink,
  heat: ['#222b5c', '#2d4a8a', '#3f73b8', '#6fa8e6', '#bfe0ff'],
  ranks: [
    { name: 'Shirasagi', mark: '伍', col: C.gold },
    { name: 'Commissioner', mark: '肆', col: '#e0566e' },
    { name: 'Hatamoto', mark: '参', col: C.pink },
    { name: 'Retainer', mark: '弐', col: '#8cc8ff' },
    { name: 'Apprentice', mark: '壱', col: '#9aa6cf' },
  ],
  unwritten: { name: 'Unpainted', mark: '?', col: '#3a4478' },
  onRank: C.lacquer,
  labels: { last31: 'The last 31 days', year: 'A year of festivals' },
};

module.exports = { id: 'ayaka', name: 'Frostflake Heron — Kamisato Ayaka', assets, readme, records, linkedinBanner };
