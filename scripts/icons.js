// Brand logos for artwork that draws its own badges. SVG shown through <img> cannot load
// outside images, so each logo is inlined as a path. Logos come from Simple Icons and are
// cached in assets/icons/, so builds work offline once fetched.
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'assets', 'icons');
const CDN = slug => `https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/${slug}.svg`;

// returns { slug: pathData } for every logo in the content's stack; a logo that cannot be
// fetched is left out, and its badge is drawn without one
async function loadIcons(content) {
  fs.mkdirSync(DIR, { recursive: true });
  const slugs = [...new Set(content.stack.flatMap(g => g.items.map(i => i.logo)).filter(Boolean))];
  const icons = {};
  for (const slug of slugs) {
    const file = path.join(DIR, `${slug}.svg`);
    if (!fs.existsSync(file)) {
      try {
        const res = await fetch(CDN(slug));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        fs.writeFileSync(file, await res.text());
      } catch (e) {
        console.warn(`icon "${slug}" unavailable (${e.message}); drawing its badge without a logo`);
        continue;
      }
    }
    const d = fs.readFileSync(file, 'utf8').match(/ d="([^"]+)"/);
    if (d) icons[slug] = d[1];
  }
  return icons;
}

module.exports = { loadIcons };
