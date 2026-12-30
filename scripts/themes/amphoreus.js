// Theme: "As I've Written" — Amphoreus.
// Cream storybook pages, art-nouveau oracle cards with one accent colour each,
// chapter-list rows with orange arrow buttons, and an "Exomyth" navy desktop for contacts.
const { esc, wrap, rng, badge } = require('../lib');
const { prologuePanel, prologueAlt } = require('../prologue');
const { letterPanel } = require('../letter');

const SANS = "'Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif";
const SERIF = "Georgia,'Times New Roman',serif";
const C = {
  cream: '#f3eee2', cream2: '#e9e1cf', line: '#cdbfa4', line2: '#b9aa8c',
  ink: '#3a3530', muted: '#8a8274', arrow: '#c0693a',
  purple: '#7e5fae', blue: '#2f57a8', gold: '#e0b12a', red: '#c4392c',
  pink: '#b5397f', wine: '#a3262f', maroon: '#6e1f2a',
  navy: '#121c44', navy2: '#24357a',
};

// per-project flavour; projects not listed here take the next fallback in turn
const FLAVOR = {
  columbina: { epithet: 'Heir of Order', col: C.purple, glyph: 'moons' },
  furina: { epithet: 'Heir of Tides', col: C.blue, glyph: 'stake' },
  robin: { epithet: 'Heir of Song', col: C.gold, glyph: 'mic' },
  ayaka: { epithet: 'Heir of Blossom', col: C.red, glyph: 'flower' },
  sandrone: { epithet: 'Heir of Teatime', col: C.wine, glyph: 'cup' },
  pulonia: { epithet: 'Heir of Clockwork', col: C.maroon, glyph: 'gear' },
  aino: { epithet: 'Heir of Sparks', col: C.pink, glyph: 'bolt' },
  nicole: { epithet: 'Heir of Hexes', col: C.navy2, glyph: 'moon' },
};
const WIP = p => p.status === 'wip';
const FALLBACK = [
  { epithet: 'Heir of Code', col: C.purple, glyph: 'moon' },
  { epithet: 'Heir of Code', col: C.blue, glyph: 'drop' },
  { epithet: 'Heir of Code', col: C.gold, glyph: 'note' },
  { epithet: 'Heir of Code', col: C.red, glyph: 'flower' },
];
const flavorOf = (p, i) => FLAVOR[p.key] || FALLBACK[i % FALLBACK.length];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

const infinityPath = (cx, cy, w, h) => {
  const a = w / 2, b = h / 2;
  return `M${cx - a} ${cy}C${cx - a} ${cy - b} ${cx - a * .25} ${cy - b} ${cx} ${cy}C${cx + a * .25} ${cy + b} ${cx + a} ${cy + b} ${cx + a} ${cy}C${cx + a} ${cy - b} ${cx + a * .25} ${cy - b} ${cx} ${cy}C${cx - a * .25} ${cy + b} ${cx - a} ${cy + b} ${cx - a} ${cy}Z`;
};

// line-art Greek column
const column = (x, y, h, w = 40, stroke = C.line2) => `
  <g fill="none" stroke="${stroke}" stroke-width="1.4">
    <path d="M${x - w / 2 - 10} ${y}h${w + 20}M${x - w / 2 - 6} ${y + 6}h${w + 12}"/>
    <path d="M${x - w / 2 - 4} ${y + 6}q-6 6 0 12M${x + w / 2 + 4} ${y + 6}q6 6 0 12"/>
    <rect x="${x - w / 2}" y="${y + 18}" width="${w}" height="${h}"/>
    ${[-.3, -.1, .1, .3].map(o => `<path d="M${x + o * w} ${y + 24}v${h - 12}"/>`).join('')}
    <path d="M${x - w / 2 - 6} ${y + h + 18}h${w + 12}M${x - w / 2 - 12} ${y + h + 26}h${w + 24}"/>
  </g>`;

// feather wing (dir = -1 left, 1 right)
const wing = (x, y, dir, col = C.line2) => `
  <g fill="${C.cream}" stroke="${col}" stroke-width="1.2" transform="translate(${x} ${y}) scale(${dir} 1)">
    <path d="M0 0C14 -10 34 -12 52 -6C38 -2 22 2 0 6Z"/>
    <path d="M0 6C12 2 28 2 44 6C32 10 18 12 0 12Z"/>
    <path d="M0 12C10 10 22 12 34 16C24 19 12 19 0 17Z"/>
  </g>`;

const glyph = (kind, col, id = 'm') => ({
  moon: `<mask id="${id}"><circle r="24" fill="#fff"/><circle cx="11" cy="-8" r="20" fill="#000"/></mask>
         <circle r="24" fill="${col}" mask="url(#${id})"/>
         <path d="M14 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="${col}"/>`,
  drop: `<path d="M0 -26C11 -10 18 -1 18 9A18 18 0 1 1 -18 9C-18 -1 -11 -10 0 -26Z" fill="${col}"/>`,
  note: `<g fill="${col}"><ellipse cx="-12" cy="16" rx="8" ry="6" transform="rotate(-20 -12 16)"/>
         <ellipse cx="14" cy="10" rx="8" ry="6" transform="rotate(-20 14 10)"/></g>
         <path d="M-5 14V-20L21 -26V8M-5 -12L21 -18" fill="none" stroke="${col}" stroke-width="3"/>`,
  flower: `<g fill="${col}">${[0, 72, 144, 216, 288].map(r => `<ellipse cy="-13" rx="10" ry="14" transform="rotate(${r})"/>`).join('')}</g>
         <circle r="7" fill="${C.cream}"/><circle r="3.5" fill="${col}"/>`,
  gear: `<path d="${Array.from({ length: 8 }, (_, k) => {
    const a = k * 45 * Math.PI / 180, t = 11 * Math.PI / 180;
    const P = (ang, r) => `${(Math.cos(ang) * r).toFixed(1)} ${(Math.sin(ang) * r).toFixed(1)}`;
    return `${k ? 'L' : 'M'}${P(a - t * 1.6, 18)}L${P(a - t, 25)}L${P(a + t, 25)}L${P(a + t * 1.6, 18)}`;
  }).join('')}Z" fill="${col}"/><circle r="8" fill="${C.cream}"/>`,
  // a teacup on its saucer, with steam
  cup: `<path d="M-17 -6H17Q16 14 0 17Q-16 14 -17 -6Z" fill="${col}"/>
         <path d="M16 -2C27 -2 27 11 14 11" fill="none" stroke="${col}" stroke-width="3.4"/>
         <ellipse cy="20" rx="24" ry="4.5" fill="${col}"/>
         <path d="M-7 -12q-4 -6 0 -12M7 -12q-4 -6 0 -12" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/>`,
  // a hex bolt seen from the side
  bolt: `<path d="M-15 -24H15L19 -17L15 -10H-15L-19 -17Z" fill="${col}"/>
         <rect x="-8" y="-10" width="16" height="34" fill="${col}"/>
         <path d="M-8 -3L8 1M-8 5L8 9M-8 13L8 17" stroke="${C.cream}" stroke-width="2"/>`,
  // four moons stacked, waxing from crescent to full (lit shapes only, so it works on any background)
  moons: `<g fill="${col}">
         <path d="M0 -28A7 7 0 0 1 0 -14A3.5 7 0 0 0 0 -28Z"/>
         <path d="M0 -14A7 7 0 0 1 0 0Z"/>
         <path d="M0 0A7 7 0 0 1 0 14A3.5 7 0 0 1 0 0Z"/>
         <circle cy="21" r="7"/></g>
         <g fill="none" stroke="${col}" stroke-width="1.2">${[-21, -7, 7, 21].map(y => `<circle cy="${y}" r="7"/>`).join('')}</g>`,
  // a descending stake with an ornate guard
  stake: `<g fill="${col}"><path d="M0 -30L4 -25L0 -20L-4 -25Z"/><rect x="-1.6" y="-21" width="3.2" height="6"/>
         <path d="M-14 -14Q-8 -20 -3 -15H3Q8 -20 14 -14Q8 -12 4 -11H-4Q-8 -12 -14 -14Z"/>
         <path d="M-3.4 -11H3.4L2 18L0 24L-2 18Z"/>
         <path d="M-9 17Q-4 15 0 22Q4 15 9 17Q4 21 0 29Q-4 21 -9 17Z"/></g>`,
  // a winged microphone on its stand
  mic: `<g fill="${col}"><path d="M-8 -16C-16 -26 -26 -26 -30 -24C-24 -20 -18 -16 -8 -10Z"/><path d="M8 -16C16 -26 26 -26 30 -24C24 -20 18 -16 8 -10Z"/>
         <rect x="-7" y="-28" width="14" height="22" rx="7"/></g>
         <path d="M-5 -21H5M-5 -16H5M-5 -11H5" stroke="${C.cream}" stroke-width="1.4"/>
         <path d="M0 -6V20M0 20L-10 28M0 20L10 28" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`,
}[kind]);

// ---------------------------------------------------------------- assets
function header(content) {
  const rnd = rng(11);
  const tiles = content.projects.slice(0, 4).map((p, i) => ({ p, f: flavorOf(p, i) }));
  const tileX = 652, tileW = 92, gap = 18;
  // split the name over two lines when it is long
  const nameLines = content.name.length > 20
    ? [content.name.split(' ').slice(0, -1).join(' '), content.name.split(' ').slice(-1)[0]]
    : [content.name];
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 470" width="1200" height="470" role="img" aria-label="As I've Written — Amphoreus: Saga of Code. ${esc(content.name)}, ${esc(content.user)}, ${esc(content.role)}">
  <defs>
    <linearGradient id="ui" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b2440"/><stop offset="1" stop-color="#2c3656"/></linearGradient>
    <linearGradient id="spine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".47" stop-color="#6b5a3c" stop-opacity=".22"/>
      <stop offset=".5" stop-color="#6b5a3c" stop-opacity=".35"/><stop offset=".53" stop-color="#6b5a3c" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
    </linearGradient>
    <filter id="sh" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000" flood-opacity=".45"/></filter>
  </defs>
  <style>.tw{animation:tw 4s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.2}50%{opacity:.9}}
  .new{animation:pulse 2.4s ease-in-out infinite}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.55}}</style>
  <rect width="1200" height="470" rx="16" fill="url(#ui)"/>
  ${Array.from({ length: 40 }, () => `<circle class="tw" cx="${(rnd() * 1200).toFixed(0)}" cy="${(rnd() * 470).toFixed(0)}" r="${(rnd() * 1.2 + .3).toFixed(1)}" fill="#cfd8ff" style="animation-delay:${(rnd() * 4).toFixed(1)}s"/>`).join('')}

  <circle cx="44" cy="36" r="13" fill="none" stroke="#e8e2d2" stroke-width="1.5"/>
  <path d="${infinityPath(44, 36, 16, 8)}" fill="none" stroke="#e8e2d2" stroke-width="1.6"/>
  <text x="68" y="31" font-family="${SANS}" font-size="11" fill="#a9b0c4">As I've Written</text>
  <text x="68" y="47" font-family="${SANS}" font-size="14" font-weight="600" fill="#f3eee2">Amphoreus: Saga of Code.exe</text>
  <path d="M1150 28l14 14M1164 28l-14 14" stroke="#e8e2d2" stroke-width="2"/>

  <g filter="url(#sh)">
    <rect x="62" y="70" width="1076" height="360" rx="6" fill="${C.cream2}"/>
    <rect x="70" y="66" width="1060" height="360" rx="4" fill="${C.cream}"/>
  </g>
  <rect x="70" y="66" width="1060" height="360" fill="url(#spine)"/>
  <rect x="86" y="82" width="1028" height="328" fill="none" stroke="${C.line}" stroke-width="1"/>

  ${column(132, 120, 230, 38)}
  <path d="M92 400h96" stroke="${C.line2}" stroke-width="1.4"/>
  <path d="M532 82v70l16 -12 16 12v-70z" fill="${C.red}"/>
  <path d="${infinityPath(548, 108, 18, 8)}" fill="none" stroke="${C.cream}" stroke-width="1.6"/>
  <text x="372" y="134" text-anchor="middle" font-family="${SANS}" font-size="12" letter-spacing="5" fill="${C.muted}">PROLOGUE · THE CHRONICLER</text>
  ${nameLines.map((l, i) => `<text x="372" y="${nameLines.length > 1 ? 186 + i * 42 : 206}" text-anchor="middle" font-family="${SANS}" font-size="36" font-weight="700" fill="${C.ink}">${esc(l)}</text>`).join('\n  ')}
  <text x="372" y="262" text-anchor="middle" font-family="${SERIF}" font-size="18" font-style="italic" fill="${C.muted}">${esc(content.user)}${content.userKanji ? `<tspan font-family="'Yu Mincho','Hiragino Mincho ProN','Noto Serif JP','MS Mincho',serif" font-style="normal" font-size="16">  ${esc(content.userKanji)}</tspan>` : ''}</text>
  <path d="M292 284h64M388 284h64" stroke="${C.line2}"/><path d="M372 277l7 7-7 7-7-7z" fill="${C.arrow}"/>
  <text x="372" y="316" text-anchor="middle" font-family="${SANS}" font-size="14" font-weight="600" letter-spacing="4" fill="${C.arrow}">${esc(content.role.toUpperCase())}</text>
  <text x="372" y="352" text-anchor="middle" font-family="${SERIF}" font-size="14" font-style="italic" fill="${C.muted}">“Every cycle the tale is written anew —</text>
  <text x="372" y="372" text-anchor="middle" font-family="${SERIF}" font-size="14" font-style="italic" fill="${C.muted}">and every line of code is a vow kept.”</text>

  <text x="${tileX}" y="124" font-family="${SANS}" font-size="11" fill="${C.muted}">Index</text>
  <text x="${tileX}" y="156" font-family="${SANS}" font-size="28" font-weight="700" fill="${C.ink}">Table of Contents</text>
  ${column(1078, 104, 150, 26)}
  ${tiles.map(({ p, f }, i) => {
    const x = tileX + i * (tileW + gap);
    return `
  <rect x="${x}" y="182" width="${tileW}" height="${tileW}" rx="4" fill="${f.col}"/>
  <rect x="${x + 4}" y="186" width="${tileW - 8}" height="${tileW - 8}" rx="2" fill="none" stroke="${C.cream}" stroke-opacity=".55"/>
  <g transform="translate(${x + tileW / 2} ${182 + tileW / 2}) scale(1.1)">${glyph(f.glyph, C.cream, `t${i}`)}</g>
  ${i === 0 ? `<g class="new"><rect x="${x + tileW - 34}" y="176" width="40" height="16" rx="3" fill="#e58a2c"/><text x="${x + tileW - 14}" y="188" text-anchor="middle" font-family="${SANS}" font-size="10" font-weight="700" fill="#fff">New</text></g>` : ''}
  <text x="${x}" y="296" font-family="${SANS}" font-size="10" fill="${C.muted}">Chapter ${ROMAN[i]}</text>
  <text x="${x}" y="314" font-family="${SANS}" font-size="13" font-weight="600" fill="${C.ink}">${esc(f.epithet)}</text>
  <text x="${x}" y="331" font-family="${SANS}" font-size="12" fill="${C.muted}">${esc(p.name)}</text>`;
  }).join('')}
  <path d="M${tileX} 360h430" stroke="${C.line}"/>
  <text x="${tileX}" y="386" font-family="${SANS}" font-size="12" fill="${C.muted}">${content.projects.length} chronicles recorded · the cycle continues</text>

  <circle cx="1002" cy="450" r="7" fill="none" stroke="#e8e2d2" stroke-width="1.3"/><path d="M999 447l6 6M1005 447l-6 6" stroke="#e8e2d2" stroke-width="1.3"/>
  <text x="1015" y="454" font-family="${SANS}" font-size="12" fill="#e8e2d2">Confirm</text>
  <circle cx="1088" cy="450" r="7" fill="none" stroke="#e8e2d2" stroke-width="1.3"/><circle cx="1088" cy="450" r="3" fill="none" stroke="#e8e2d2"/>
  <text x="1101" y="454" font-family="${SANS}" font-size="12" fill="#e8e2d2">Back</text>
  <text x="40" y="454" font-family="${SANS}" font-size="10" fill="#7f88a3">UID ${esc(content.user.toUpperCase())}</text>
</svg>`;
}

const HEADINGS = [
  ['Chapter I', 'Prologue: The Chronicler', C.arrow],
  ['Chapter II', 'Coreflames Wielded', C.red],
  ['Chapter III', 'Oracle Cards of the Heirs', C.purple],
  ['Chapter IV', 'Records of the Cycle', C.gold],
  ['Chapter V', 'Exomyth: Letters to the Trailblazer', C.blue],
];
const heading = ([label, title, accent]) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 92" width="800" height="92" role="img" aria-label="${esc(label)}: ${esc(title)}">
  <rect x="1" y="1" width="798" height="90" rx="10" fill="${C.cream}" stroke="${C.line}"/>
  <rect x="10" y="10" width="780" height="72" rx="6" fill="none" stroke="${C.line}"/>
  <rect x="10" y="10" width="6" height="72" fill="${accent}"/>
  ${wing(64, 46, -1)}${wing(736, 46, 1)}
  <text x="400" y="38" text-anchor="middle" font-family="${SANS}" font-size="13" fill="${C.muted}">${esc(label)}</text>
  <text x="400" y="68" text-anchor="middle" font-family="${SANS}" font-size="26" font-weight="700" fill="${C.ink}">${esc(title)}</text>
</svg>`;

const divider = () => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 30" width="800" height="30" role="img" aria-label="divider">
  <path d="M90 15H340M460 15H710" stroke="${C.line2}" stroke-width="1.2"/>
  ${wing(380, 13, -1)}${wing(420, 13, 1)}
  <path d="M400 5l10 10-10 10-10-10z" fill="${C.arrow}"/><path d="M400 10l5 5-5 5-5-5z" fill="${C.cream}"/>
  <circle cx="90" cy="15" r="3" fill="${C.line2}"/><circle cx="710" cy="15" r="3" fill="${C.line2}"/>
</svg>`;

function card(p, f) {
  const cx = 120, cy = 205, col = f.col;
  const rays = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    return `<path d="M${cx} ${cy}L${(cx + Math.cos(a) * 200).toFixed(1)} ${(cy + Math.sin(a) * 200).toFixed(1)}"/>`;
  }).join('');
  const win = 'M34 112Q34 52 120 52Q206 52 206 112V318H34Z';
  const swirl = (x, y, sx, sy) => `<path transform="translate(${x} ${y}) scale(${sx} ${sy})" d="M0 34Q0 0 34 0M6 22q2-14 16-16M12 12a4 4 0 1 0 0.1 0" fill="none" stroke="${C.line2}" stroke-width="1.3"/>`;
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 400" width="240" height="400" role="img" aria-label="${esc(p.name)} — ${esc(f.epithet)}${WIP(p) ? ' (in progress)' : ''}">
  <defs><clipPath id="w"><path d="${win}"/></clipPath><clipPath id="card"><rect x="1" y="1" width="238" height="398" rx="8"/></clipPath></defs>
  <style>.halo{transform-origin:${cx}px ${cy}px;animation:spin 60s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}</style>
  <rect x="1" y="1" width="238" height="398" rx="8" fill="${C.cream}" stroke="${C.line}"/>
  <rect x="10" y="10" width="220" height="380" rx="4" fill="none" stroke="${C.line2}" stroke-width="1.2"/>
  ${swirl(16, 16, 1, 1)}${swirl(224, 16, -1, 1)}${swirl(16, 384, 1, -1)}${swirl(224, 384, -1, -1)}
  <text x="120" y="34" text-anchor="middle" font-family="${SANS}" font-size="9" letter-spacing="3" fill="${C.muted}">${esc(f.epithet.toUpperCase())}</text>
  <path d="${win}" fill="#ece4d2" stroke="${C.line2}" stroke-width="1.4"/>
  <g clip-path="url(#w)">
    <g class="halo" stroke="${C.line}" stroke-width="1">${rays}</g>
    <path d="M34 52H206V112Q206 86 180 78Q150 70 120 70Q90 70 60 78Q34 86 34 112Z" fill="${col}"/>
    <circle cx="92" cy="80" r="5" fill="${C.cream}"/><circle cx="148" cy="80" r="5" fill="${C.cream}"/>
    <circle cx="92" cy="80" r="2" fill="${col}"/><circle cx="148" cy="80" r="2" fill="${col}"/>
    <circle cx="${cx}" cy="${cy}" r="70" fill="none" stroke="${col}" stroke-opacity=".35" stroke-width="1.4"/>
    <circle cx="${cx}" cy="${cy}" r="58" fill="${C.cream}" stroke="${col}" stroke-opacity=".6"/>
    <g transform="translate(${cx} ${cy}) scale(1.7)">${glyph(f.glyph, col)}</g>
    <path d="M34 300Q80 284 120 296Q160 308 206 292V318H34Z" fill="${col}" opacity=".85"/>
  </g>
  ${WIP(p) ? `<g clip-path="url(#card)"><g transform="translate(239 1) rotate(45)"><rect x="-80" y="34" width="160" height="17" fill="${C.ink}"/><path d="M-80 36H80M-80 49H80" stroke="${C.cream}" stroke-opacity=".5"/>
    <text y="46.5" text-anchor="middle" font-family="${SANS}" font-size="8" font-weight="700" letter-spacing="1.8" fill="${C.cream}">UNFINISHED</text></g></g>` : ''}
  <path d="M120 44l5 5-5 5-5-5z" fill="${col}"/>
  ${wing(64, 352, -1)}${wing(176, 352, 1)}
  <path d="M30 336h14v28H30l6-14z" fill="${col}" opacity=".7"/><path d="M210 336h-14v28h14l-6-14z" fill="${col}" opacity=".7"/>
  <rect x="40" y="330" width="160" height="30" rx="2" fill="${col}"/>
  <rect x="44" y="334" width="152" height="22" fill="none" stroke="${C.cream}" stroke-opacity=".6"/>
  <text x="120" y="350" text-anchor="middle" font-family="${SANS}" font-size="13" font-weight="700" letter-spacing="4" fill="${C.cream}">${esc(p.name.toUpperCase())}</text>
</svg>`;
}

function row(p, f, i) {
  const stack = p.stack.join(' · ');
  const d = wrap(p.desc, 88);
  const h = 70 + d.length * 18;
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 ${h}" width="800" height="${h}" role="img" aria-label="${esc(p.name)}${p.status === 'wip' ? ' (in progress)' : ''}: ${esc(p.desc)} (${esc(stack)})">
  <rect x="1" y="1" width="798" height="${h - 2}" rx="8" fill="${C.cream}" stroke="${C.line}"/>
  <rect x="1" y="1" width="8" height="${h - 2}" rx="4" fill="${f.col}"/>
  <circle cx="44" cy="${h / 2}" r="17" fill="none" stroke="${C.line2}" stroke-width="1.4"/>
  <text x="44" y="${h / 2 + 5}" text-anchor="middle" font-family="${SERIF}" font-size="14" fill="${C.muted}">${ROMAN[i]}</text>
  <text x="78" y="30" font-family="${SANS}" font-size="17" font-weight="700" fill="${C.ink}">${esc(p.name)} <tspan font-weight="400" font-size="13" fill="${C.muted}">· ${esc(f.epithet)}</tspan>${WIP(p) ? `<tspan font-weight="700" font-size="10.5" letter-spacing="1.4" fill="${C.arrow}">  · UNFINISHED CHAPTER</tspan>` : ''}</text>
  ${d.map((l, k) => `<text x="78" y="${52 + k * 18}" font-family="${SANS}" font-size="13" fill="${C.ink}" fill-opacity=".85">${esc(l)}</text>`).join('')}
  <text x="78" y="${52 + d.length * 18 + 4}" font-family="${SANS}" font-size="11.5" font-weight="600" fill="${f.col}">${esc(stack)}</text>
  <rect x="726" y="${h / 2 - 20}" width="56" height="40" rx="4" fill="${C.arrow}"/>
  <path d="M748 ${h / 2 - 8}l10 8-10 8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

const EXO_ICON = {
  linkedin: `<text x="0" y="12" text-anchor="middle" font-family="${SANS}" font-size="34" font-weight="800" fill="#fff">in</text>`,
  email: `<rect x="-22" y="-15" width="44" height="30" rx="3" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M-20 -12L0 4 20 -12" fill="none" stroke="#fff" stroke-width="2.6"/>`,
  portfolio: `<circle r="20" fill="none" stroke="#fff" stroke-width="2.4"/><ellipse rx="9" ry="20" fill="none" stroke="#fff" stroke-width="2"/><path d="M-20 0h40M-17 -10h34M-17 10h34" stroke="#fff" stroke-width="1.8"/>`,
};
const EXO_LABEL = { linkedin: 'LinkedIn.exe', email: 'Letters.wav', portfolio: 'Portfolio.exe' };
function exo(kind, seed) {
  const rnd = rng(seed);
  const label = EXO_LABEL[kind];
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 190" width="240" height="190" role="img" aria-label="${esc(label)}">
  <defs><radialGradient id="bg" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="${C.navy2}"/><stop offset="1" stop-color="${C.navy}"/></radialGradient></defs>
  <style>.tw{animation:tw 3.5s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.15}50%{opacity:.9}}
  .ring{transform-origin:120px 80px;animation:r 30s linear infinite}@keyframes r{to{transform:rotate(360deg)}}</style>
  <rect width="240" height="190" rx="10" fill="url(#bg)"/>
  ${Array.from({ length: 22 }, () => `<circle class="tw" cx="${(rnd() * 240).toFixed(0)}" cy="${(rnd() * 190).toFixed(0)}" r="${(rnd() + .3).toFixed(1)}" fill="#bcd0ff" style="animation-delay:${(rnd() * 3.5).toFixed(1)}s"/>`).join('')}
  <path d="M0 190L46 132 92 190Z" fill="#0b1333" opacity=".8"/><path d="M150 190L200 120 250 190Z" fill="#0b1333" opacity=".8"/>
  <circle class="ring" cx="120" cy="80" r="56" fill="none" stroke="#8fb0ff" stroke-opacity=".25" stroke-dasharray="3 7"/>
  <path d="M10 22V10H22M218 10H230V22M10 168V180H22M218 180H230V168" fill="none" stroke="#c9d6ff" stroke-opacity=".6" stroke-width="1.4"/>
  <rect x="88" y="48" width="64" height="64" rx="10" fill="#2a3f8f" stroke="#9fb6ff" stroke-opacity=".7"/>
  <g transform="translate(120 80)">${EXO_ICON[kind]}</g>
  <text x="120" y="146" text-anchor="middle" font-family="${SANS}" font-size="14" font-weight="600" fill="#fff">${esc(label)}</text>
</svg>`;
}

const footer = () => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 150" width="1200" height="150" role="img" aria-label="To be continued in the next cycle">
  <style>.flow{stroke-dasharray:12 8;animation:f 5s linear infinite}@keyframes f{to{stroke-dashoffset:-200}}</style>
  <rect x="1" y="1" width="1198" height="148" rx="12" fill="${C.cream}" stroke="${C.line}"/>
  <rect x="12" y="12" width="1176" height="126" rx="8" fill="none" stroke="${C.line2}"/>
  ${column(70, 30, 70, 28)}${column(1130, 30, 70, 28)}
  <path d="${infinityPath(600, 46, 70, 22)}" fill="none" stroke="${C.line}" stroke-width="2.4"/>
  <path d="${infinityPath(600, 46, 70, 22)}" fill="none" stroke="${C.arrow}" stroke-width="2.4" class="flow"/>
  <text x="600" y="92" text-anchor="middle" font-family="${SANS}" font-size="20" font-weight="700" fill="${C.ink}">The tale is never finished — only carried into the next cycle.</text>
  <text x="600" y="118" text-anchor="middle" font-family="${SANS}" font-size="12" letter-spacing="4" fill="${C.muted}">— AS I'VE WRITTEN · TO BE CONTINUED —</text>
</svg>`;

// ---------------------------------------------------------------- prologue (a page of the chronicle)
const pageBack = (W, H) => `<rect x="40" y="6" width="720" height="${H - 12}" rx="10" fill="${C.cream}" stroke="${C.line}"/>
  <rect x="52" y="18" width="696" height="${H - 36}" rx="6" fill="none" stroke="${C.line2}"/>
  ${column(84, 40, H - 110, 24)}${column(716, 40, H - 110, 24)}`;

const pageDivider = (x, y) => `<path d="M${x - 210} ${y}H${x - 64}M${x + 64} ${y}H${x + 210}" stroke="${C.line2}" stroke-width="1.2"/>
  ${wing(x - 18, y - 8, -1)}${wing(x + 18, y - 8, 1)}
  <path d="M${x} ${y - 9}l9 9-9 9-9-9z" fill="${C.arrow}"/><path d="M${x} ${y - 4}l4 4-4 4-4-4z" fill="${C.cream}"/>`;

const prologue = content => prologuePanel(content, {
  serif: SERIF, sans: SANS, ink: C.ink, muted: C.muted, accent: '#8a3b1d',
  emblem: { fg: '#ecdfc2', bg: '#2c3656', ring: C.line2 },
  back: pageBack, divider: pageDivider, seal: () => '',
});

// ---------------------------------------------------------------- closing letter (parchment with a wax seal)
const closingLetter = content => letterPanel(content, {
  greeting: 'Dear Trailblazer,',
  ps: 'Open any file below to reach me.',
  ink: '#3a2a1e', faint: C.line,
  paper: (W, H) => `<defs><radialGradient id="parch" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#f7f0de"/><stop offset=".8" stop-color="#ecdfc0"/><stop offset="1" stop-color="#d9c59a"/></radialGradient>
    <filter id="sh" x="-5%" y="-5%" width="110%" height="120%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#000" flood-opacity=".4"/></filter></defs>
    <g filter="url(#sh)"><path d="M110 16Q300 8 500 14T692 14Q698 ${H * .5} 690 ${H - 14}Q500 ${H - 6} 300 ${H - 12}T108 ${H - 12}Q102 ${H * .5} 110 16Z" fill="url(#parch)"/></g>
    <rect x="124" y="30" width="552" height="${H - 60}" rx="4" fill="none" stroke="${C.line2}" stroke-opacity=".6"/>`,
  deco: () => `<path d="M560 46H648" stroke="${C.line2}"/><path d="M656 40l6 6-6 6-6-6z" fill="${C.arrow}"/>`,
  seal: (x, y) => `<g transform="translate(${x + 12} ${y})">
    <path d="M0 -19C8 -21 16 -14 18 -6C22 2 16 12 8 16C0 21 -10 18 -15 11C-21 3 -18 -9 -10 -15C-6 -18 -3 -19 0 -19Z" fill="#a8263c"/>
    <circle r="12" fill="#c43b4e" stroke="#7e1a2a"/>
    <path d="${infinityPath(0, 0, 14, 7)}" fill="none" stroke="#f6d9dc" stroke-width="1.6"/></g>`,
});

function assets(content) {
  const out = {
    'letter.svg': closingLetter(content),
    'prologue.svg': prologue(content),
    'header.svg': header(content),
    'divider.svg': divider(),
    'footer.svg': footer(),
  };
  HEADINGS.forEach((h, i) => { out[`ch-${i + 1}.svg`] = heading(h); });
  content.projects.forEach((p, i) => {
    out[`card-${p.key}.svg`] = card(p, flavorOf(p, i));
    out[`row-${p.key}.svg`] = row(p, flavorOf(p, i), i);
  });
  ['linkedin', 'email', 'portfolio'].forEach((k, i) => { out[`contact-${k}.svg`] = exo(k, 31 + i); });
  return out;
}

// ---------------------------------------------------------------- README
function readme(content, a) {
  const BADGE_BG = 'f3eee2';
  const LOGO = ['c4392c', '2f57a8', '7e5fae'];
  const ch = i => `<img src="${a(`ch-${i + 1}.svg`)}" width="85%" alt="${HEADINGS[i][0]} — ${HEADINGS[i][1]}"/>`;
  const div = `<img src="${a('divider.svg')}" width="70%" alt=""/>\n<br/><br/>`;
  const c = content.contacts;
  return `<div align="center">

<img src="${a('header.svg')}" width="100%" alt="As I've Written — Amphoreus: Saga of Code. ${esc(content.name)} | ${esc(content.user)}, ${esc(content.role)}"/>

<br/><br/>

${ch(0)}

<br/><br/>

<img src="${a('prologue.svg')}" width="85%" alt="${esc(prologueAlt(content))}"/>

${div}

${ch(1)}

<br/><br/>

${content.stack.map((g, i) => `<b>${ROMAN[i]} · ${esc(g.title)}</b><br/>
${g.items.map(it => badge(it, BADGE_BG, LOGO[i % LOGO.length])).join('\n')}`).join('\n\n')}

${div}

${ch(2)}

<br/><br/>

${content.projects.map((p, i) => `${p.url ? `<a href="${p.url}">` : ''}<img src="${a(`card-${p.key}.svg`)}" width="190" alt="${esc(p.name)} — ${esc(flavorOf(p, i).epithet)}"/>${p.url ? '</a>' : ''}`).join('\n')}

<br/><br/>

${content.projects.map(p => `${p.url ? `<a href="${p.url}">` : ''}<img src="${a(`row-${p.key}.svg`)}" width="85%" alt="${esc(p.name)}: ${esc(p.desc)} ${esc(p.stack.join(', '))}"/>${p.url ? '</a>' : ''}`).join('\n')}

${div}

${ch(3)}

<br/><br/>

<img src="${a('records-activity.svg')}" width="85%" alt="Contribution ledger: last 31 days and the past year"/>

<br/><br/>

<img src="${a('records-laurels.svg')}" width="85%" alt="Laurels: commits, pull requests, reviews, issues, stars, repositories, followers and experience"/>

${div}

${ch(4)}

<br/><br/>

<img src="${a('letter.svg')}" width="85%" alt="${esc(content.closing.replace(/\n/g, ' '))}"/>

<br/><br/>

<a href="${c.linkedin}"><img src="${a('contact-linkedin.svg')}" width="200" alt="LinkedIn"/></a>
<a href="mailto:${c.email}"><img src="${a('contact-email.svg')}" width="200" alt="Email: ${esc(c.email)}"/></a>
<a href="${c.portfolio}"><img src="${a('contact-portfolio.svg')}" width="200" alt="Portfolio: ${esc(c.portfolio.replace(/^https?:\/\//, ''))}"/></a>

<br/><br/>

<img src="${a('footer.svg')}" width="100%" alt="The tale is never finished — only carried into the next cycle."/>

</div>
`;
}

// ---------------------------------------------------------------- records palette
const records = {
  font: SANS,
  markFont: 'Georgia,serif',
  panel: C.cream, panel2: C.cream2, line: C.line, line2: C.line2,
  ink: C.ink, muted: C.muted,
  stroke: C.arrow, area: C.gold, peak: C.purple,
  heat: ['#e6dcc6', '#ecd08a', '#e0a64a', '#c0693a', '#8c3f1c'],
  ranks: [
    { name: 'Titan', mark: 'V', col: C.gold },
    { name: 'Demigod', mark: 'IV', col: C.red },
    { name: 'Chrysos Heir', mark: 'III', col: C.purple },
    { name: 'Flame-Chaser', mark: 'II', col: C.blue },
    { name: 'Citizen', mark: 'I', col: '#a98457' },
  ],
  unwritten: { name: 'Unwritten', mark: '?', col: '#c3b9a6' },
  onRank: C.cream,
  labels: { last31: 'The last 31 days', year: 'A year in the ledger' },
};

module.exports = { id: 'amphoreus', name: "As I've Written — Amphoreus", assets, readme, records };
