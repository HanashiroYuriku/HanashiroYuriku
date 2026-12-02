#!/usr/bin/env node
// Writes the LinkedIn cover image (1584×396) as exports/linkedin-banner.svg.
//   node scripts/linkedin.js [website]
// Turn it into a PNG by opening it in a browser and taking a screenshot at 1584×396
// (or 3168×792 for a sharper 2× version).
const fs = require('fs');
const path = require('path');
const content = require('./content');
const ayaka = require('./themes/ayaka');

const site = process.argv[2] || 'dionisius.seleniasync.com';
const out = path.join(__dirname, '..', 'exports', 'linkedin-banner.svg');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, ayaka.linkedinBanner(content, site));
console.log(`wrote ${path.relative(process.cwd(), out)} (${site})`);
