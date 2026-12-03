// The prologue panel: the bio and four quick facts, each with an emblem, drawn as one image.
// Themes supply the paper, frame and ornaments; the layout and emblems are shared.
// The emblems are original drawings built from common motifs (a torii, tomoe, a gear and
// column, a map pin, a triquetra); they are not copies of any game's region emblems.
const { esc, wrap } = require('./lib');

// ---------------------------------------------------------------- emblems (drawn in a ~64px box around 0,0)
const EMBLEMS = {
  // a torii gate before a three-comma tomoe, a sakura above, cloud bands at the sides, in a diamond
  torii: c => `
    <path d="M0 -30L30 0L0 30L-30 0Z" fill="none" stroke="${c.fg}" stroke-width="1.4"/>
    <path d="M-34 -2H-24M-32 3H-22M24 -2H34M22 3H32" stroke="${c.fg}" stroke-width="1.8" stroke-linecap="round"/>
    <g fill="${c.fg}">${[0, 72, 144, 216, 288].map(a => `<circle cy="-2.6" r="2" transform="translate(0 -27) rotate(${a})"/>`).join('')}</g>
    <circle cy="-27" r="1.2" fill="${c.bg}"/>
    <g transform="translate(0 8)">
      <circle r="9.5" fill="none" stroke="${c.fg}" stroke-width="1.4"/>
      ${[0, 120, 240].map(a => `<g transform="rotate(${a})"><circle cy="-4" r="2.6" fill="${c.fg}"/><path d="M2.6 -4A5.5 5.5 0 0 1 -3.6 3.4" fill="none" stroke="${c.fg}" stroke-width="1.8" stroke-linecap="round"/></g>`).join('')}
    </g>
    <g fill="${c.fg}">
      <path d="M-25 -17Q0 -22 25 -17L23 -12.5Q0 -16 -23 -12.5Z"/>
      <rect x="-21" y="-7" width="42" height="3.4" rx="1"/>
      <rect x="-17" y="-13" width="4.4" height="35" rx="1"/><rect x="12.6" y="-13" width="4.4" height="35" rx="1"/>
      <rect x="-2" y="-13" width="4" height="6"/>
      <rect x="-19" y="21" width="8.4" height="3" rx="1"/><rect x="10.6" y="21" width="8.4" height="3" rx="1"/>
    </g>`,
  // a lion's head facing left and an Ionic column, held inside a gear
  academy: c => {
    const teeth = Array.from({ length: 56 }, (_, k) => {
      const a = (k / 56) * Math.PI * 2, r = (k % 4 === 1 || k % 4 === 2) ? 29 : 25.5;
      return `${k ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
    }).join('');
    return `
    <path d="${teeth}Z" fill="none" stroke="${c.fg}" stroke-width="1.6"/>
    <circle r="22" fill="none" stroke="${c.fg}" stroke-opacity=".5"/>
    <g fill="${c.fg}">
      <rect x="2" y="-17" width="18" height="2.6" rx="1"/>
      <circle cx="4" cy="-12" r="3"/><circle cx="18" cy="-12" r="3"/>
      <rect x="6" y="-13" width="10" height="3"/>
      <rect x="7" y="-9" width="8" height="25"/>
      <rect x="4.5" y="16" width="13" height="3" rx="1"/>
    </g>
    <path d="M9.5 -7V14M11 -7V14M12.5 -7V14" stroke="${c.bg}" stroke-width=".8"/>
    <path d="M1 -16L-6 -19L-7 -12L-15 -15L-13 -8L-21 -7L-16 -2L-22 3L-15 5L-18 11L-10 10L-9 17L-3 12L1 16Z" fill="${c.fg}"/>
    <path d="M-5 -8L-15 -2L-13 3L-6 3L-4 8L1 6L1 -10Z" fill="${c.bg}"/>
    <path d="M-15 -2L-18 0L-14 2" fill="${c.fg}"/>
    <circle cx="-8" cy="-4" r="1.3" fill="${c.fg}"/>`;
  },
  // a map pin with a dome and a glowing crystal
  waypoint: c => `
    <path d="M0 30C-9 16 -19 4 -19 -9C-19 -22 -10 -29 0 -31C10 -29 19 -22 19 -9C19 4 9 16 0 30Z" fill="none" stroke="${c.fg}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-12 -5A12 12 0 0 1 12 -5Z" fill="${c.fg}" fill-opacity=".55"/>
    <path d="M0 -16L8 -6L0 5L-8 -6Z" fill="#3ec8f0" stroke="#9ff3ff" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M0 -16L0 5" stroke="#bff6ff" stroke-opacity=".7"/>
    <circle cy="13" r="2" fill="${c.fg}"/>`,
  // a triquetra knot woven through a circle, inside a diamond
  knot: c => `
    <path d="M0 -31L31 0L0 31L-31 0Z" fill="none" stroke="${c.fg}" stroke-width="1.4"/>
    <path d="M0 -26L26 0L0 26L-26 0Z" fill="none" stroke="${c.fg}" stroke-opacity=".4"/>
    <circle r="13" fill="none" stroke="${c.fg}" stroke-width="2.6"/>
    ${[0, 120, 240].map(a => `<path transform="rotate(${a})" d="M0 7C-15 -1 -12 -21 0 -25C12 -21 15 -1 0 7Z" fill="none" stroke="${c.fg}" stroke-width="2.6" stroke-linejoin="round"/>`).join('')}
    ${[60, 180, 300].map(a => `<circle transform="rotate(${a})" cy="-20" r="1.8" fill="${c.fg}"/>`).join('')}`,
};

// ---------------------------------------------------------------- rich text (keeps **bold** across wrapped lines)
function richLines(paragraph, max) {
  const words = [];
  let bold = false;
  for (const part of paragraph.split('**')) {
    for (const w of part.split(' ').filter(Boolean)) words.push({ w, bold });
    bold = !bold;
  }
  const lines = [];
  let line = [], len = 0;
  for (const word of words) {
    // punctuation right after bold text sticks to the word before it
    word.attach = /^[.,;:!?)]+$/.test(word.w);
    if (len && !word.attach && len + 1 + word.w.length > max) { lines.push(line); line = []; len = 0; }
    line.push(word); len += (len && !word.attach ? 1 : 0) + word.w.length;
  }
  if (line.length) lines.push(line);
  return lines;
}
const renderRich = (line, boldFill) => line.map((t, i) =>
  `<tspan${t.bold ? ` font-weight="700" fill="${boldFill}"` : ''}>${i && !t.attach ? ' ' : ''}${esc(t.w)}</tspan>`).join('');

// plain text of the panel, for the image's alt text
const plain = content => [
  content.bio.join(' ').replace(/\*\*/g, ''),
  ...content.facts.map(f => `${f.label}: ${f.title}, ${f.sub}.`),
].join(' ');

// ---------------------------------------------------------------- panel
// s: { serif, sans, ink, muted, accent, emblem:{fg,bg,ring}, back(W,H), divider(x,y), seal(x,y) }
function prologuePanel(content, s) {
  const W = 800, x0 = 136, x1 = 676;
  const bio = richLines(content.bio.join(' '), 72);
  let y = s.top || 66;
  const bioSvg = bio.map((l, k) => `<text x="${W / 2}" y="${y + k * 26}" text-anchor="middle" font-family="${s.serif}" font-size="15.5" fill="${s.ink}">${renderRich(l, s.accent)}</text>`).join('\n  ');
  y += (bio.length - 1) * 26 + 34;
  const divY = y;
  y += 30;
  const colW = (x1 - x0) / 2, rowH = 104;
  const facts = content.facts.map((f, i) => {
    const cx = x0 + (i % 2) * colW, cy = y + Math.floor(i / 2) * rowH;
    const sub = wrap(f.sub, 30).slice(0, 3);
    return `
  <g transform="translate(${cx + 36} ${cy + 38})">
    <circle r="36" fill="${s.emblem.bg}"/>
    <circle r="36" fill="none" stroke="${s.emblem.ring}" stroke-width="1.6"/>
    <circle r="32" fill="none" stroke="${s.emblem.ring}" stroke-opacity=".45"/>
    <g transform="scale(.86)">${EMBLEMS[f.emblem](s.emblem)}</g>
  </g>
  <text x="${cx + 84}" y="${cy + 22}" font-family="${s.sans}" font-size="10" font-weight="700" letter-spacing="2.5" fill="${s.muted}">${esc(f.label.toUpperCase())}</text>
  <text x="${cx + 84}" y="${cy + 43}" font-family="${s.serif}" font-size="17" font-weight="700" fill="${s.ink}">${esc(f.title)}</text>
  ${sub.map((l, k) => `<text x="${cx + 84}" y="${cy + 62 + k * 16}" font-family="${s.sans}" font-size="12" fill="${s.ink}" fill-opacity=".78">${esc(l)}</text>`).join('')}`;
  }).join('');
  const H = y + 2 * rowH + (s.bottom || 40);
  // a small tilt makes a sheet of paper look laid down rather than printed
  const tilt = s.tilt ? ` transform="rotate(${s.tilt} ${W / 2} ${H / 2})"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(plain(content))}">
  <g${tilt}>
  ${s.back(W, H)}
  ${bioSvg}
  ${s.divider(W / 2, divY)}
  ${facts}
  ${s.seal(W, H)}
  </g>
</svg>
`;
}

module.exports = { prologuePanel, prologueAlt: plain };
