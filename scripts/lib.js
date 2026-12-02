// Small helpers shared by every theme.

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// greedy word wrap by character count
function wrap(text, max) {
  const lines = [];
  let line = '';
  for (const w of text.split(' ')) {
    if ((line + ' ' + w).trim().length > max) { lines.push(line); line = w; } else line = (line + ' ' + w).trim();
  }
  return line ? [...lines, line] : lines;
}

// deterministic pseudo-random numbers, so regenerated SVGs only change when the design does
function rng(seed) {
  return () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
}

// a shields.io "for-the-badge" badge
function badge({ label, logo }, bg, logoColor) {
  const text = encodeURIComponent(label).replace(/-/g, '--').replace(/_/g, '__');
  const logoPart = logo ? `&logo=${logo}&logoColor=${logoColor}` : '';
  return `<img src="https://img.shields.io/badge/${text}-${bg}?style=for-the-badge${logoPart}" alt="${esc(label)}"/>`;
}

// markdown **bold** -> <b>, for text placed inside HTML blocks
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

module.exports = { esc, wrap, rng, badge, md };
