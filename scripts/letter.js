// The closing letter: the README's closing line written as a signed, handwritten note that
// sits above the contact envelopes. Themes supply the paper, ornaments and seal.
const { esc, wrap } = require('./lib');

// handwriting faces on common systems, with the generic cursive family as the fallback
const HAND = "'Segoe Script','Snell Roundhand','Brush Script MT','Lucida Handwriting',cursive";
const JP = "'Yu Mincho','Hiragino Mincho ProN','Noto Serif JP','MS Mincho',serif";

// s: { greeting, ps, ink, faint, paper(W,H), deco(W,H), seal(x,y) }
function letterPanel(content, s) {
  const W = 800, x0 = 150;
  const sign = content.signature || { name: content.name };
  const body = content.closing.split('\n').flatMap(l => wrap(l, 40));
  let y = 92;
  const lines = body.map((l, k) => `<text x="${x0}" y="${y + k * 38}" font-family="${HAND}" font-size="22" fill="${s.ink}">${esc(l)}</text>`).join('\n  ');
  y += (body.length - 1) * 38 + 36;
  const psY = y;
  y += 46;
  const signY = y;
  const H = y + 44;
  const rules = Array.from({ length: Math.floor((H - 70) / 38) }, (_, k) => `<path d="M${x0 - 10} ${100 + k * 38}H650" stroke="${s.faint}" stroke-opacity=".5"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(`${s.greeting} ${content.closing.replace(/\n/g, ' ')} ${s.ps} — ${sign.name}${sign.kanji ? ` (${sign.kanji})` : ''}`)}">
  ${s.paper(W, H)}
  ${rules}
  ${s.deco(W, H)}
  <text x="${x0}" y="52" font-family="${HAND}" font-size="20" fill="${s.ink}" fill-opacity=".85">${esc(s.greeting)}</text>
  ${lines}
  <text x="${x0}" y="${psY}" font-family="${HAND}" font-size="16" fill="${s.ink}" fill-opacity=".75">${esc(s.ps)}</text>
  <text x="${sign.kanji ? 520 : 600}" y="${signY}" text-anchor="end" font-family="${HAND}" font-size="21" fill="${s.ink}">— ${esc(sign.name)}</text>
  ${sign.kanji ? `<text x="532" y="${signY}" font-family="${JP}" font-size="18" letter-spacing="1" fill="${s.ink}">${esc(sign.kanji)}</text>` : ''}
  ${s.seal(640, signY - 8)}
</svg>
`;
}

module.exports = { letterPanel };
