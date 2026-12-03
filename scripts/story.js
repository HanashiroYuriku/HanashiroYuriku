#!/usr/bin/env node
// Builds an Instagram story (1080×1920) from the Ayaka theme: the header, the seven hanafuda
// cards (rows of 4 and 3), the tech stack and the rank charms, on a night-sky gradient.
//   node scripts/story.js   -> exports/ig-story.html
// Then screenshot the HTML at 1080×1920, e.g. with a headless browser.
const fs = require('fs');
const path = require('path');
const content = require('./content');

const OUT = path.join(__dirname, '..', 'exports');
const ART = path.join(__dirname, '..', 'assets', 'ayaka');
fs.mkdirSync(OUT, { recursive: true });
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const art = f => '../assets/ayaka/' + f;

// a screenshot catches one instant: a still copy of the header with its fireworks in full bloom
fs.writeFileSync(path.join(OUT, 'story-header.svg'), fs.readFileSync(path.join(ART, 'header.svg'), 'utf8')
  .replace(/\.fw\{opacity:0;animation:fw 3\.6s ease-out infinite\}/, '.fw{opacity:1}'));

// a scatter of faint stars, fixed so the image is the same every time
let seed = 9;
const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
const stars = Array.from({ length: 70 }, () =>
  `<i style="left:${(rnd() * 1080).toFixed(0)}px;top:${(rnd() * 1920).toFixed(0)}px;opacity:${(.2 + rnd() * .6).toFixed(2)}"></i>`).join('');

const cards = content.projects.map(p => `<img class="card" src="${art(`card-${p.key}.svg`)}" alt="${esc(p.name)}">`);
const rows = [cards.slice(0, 4), cards.slice(4)].filter(r => r.length);

fs.writeFileSync(path.join(OUT, 'ig-story.html'), `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Instagram story</title>
<style>
  html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; }
  body { position: relative; background: linear-gradient(180deg, #0a0e2a 0%, #18205a 50%, #2a3a86 100%); }
  i { position: absolute; width: 3px; height: 3px; border-radius: 50%; background: #dff2ff; }
  .col { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; }
  .header { width: 1000px; border-radius: 14px; }
  .cards { display: flex; flex-direction: column; gap: 10px; }
  .row { display: flex; justify-content: center; gap: 14px; }
  .card { width: 190px; filter: drop-shadow(0 8px 14px rgba(0, 0, 0, .45)); }
  .stack { width: 740px; }
  .ranks { width: 760px; }
</style></head>
<body>
  ${stars}
  <div class="col">
    <img class="header" src="story-header.svg" alt="${esc(content.name)}">
    <div class="cards">${rows.map(r => `<div class="row">${r.join('')}</div>`).join('')}</div>
    <img class="stack" src="${art('stack.svg')}" alt="Tech stack">
    <img class="ranks" src="${art('records-laurels.svg')}" alt="Ranks">
  </div>
</body></html>
`);
console.log('wrote exports/ig-story.html');
