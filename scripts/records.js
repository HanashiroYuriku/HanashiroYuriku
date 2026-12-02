#!/usr/bin/env node
// "Records of the Cycle" — draws the README's activity ledger and laurels (trophies)
// as As I've Written–styled SVGs, from the GitHub GraphQL API.
//
//   GITHUB_TOKEN=... node scripts/records.js [username]   # real data
//   node scripts/records.js --mock                        # sample data, for previewing the design
//
// Writes assets/records-activity.svg and assets/records-laurels.svg. No dependencies (Node 18+).
const fs = require('fs');
const path = require('path');

const USER = process.argv.slice(2).find(a => !a.startsWith('--')) || process.env.RECORDS_USER || 'HanashiroYuriku';
const MOCK = process.argv.includes('--mock');
const OUT = path.join(__dirname, '..', 'assets');

const SANS = "'Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif";
const C = {
  cream: '#f3eee2', cream2: '#e9e1cf', line: '#cdbfa4', line2: '#b9aa8c',
  ink: '#3a3530', muted: '#8a8274', arrow: '#c0693a',
  purple: '#7e5fae', blue: '#2f57a8', gold: '#e0b12a', red: '#c4392c',
};
// sequential ramp (amber, light -> dark) for the year ledger
const HEAT = ['#e6dcc6', '#ecd08a', '#e0a64a', '#c0693a', '#8c3f1c'];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmt = n => n.toLocaleString('en-US');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayLabel = d => `${MONTHS[+d.slice(5, 7) - 1]} ${+d.slice(8, 10)}`;

// ---------------------------------------------------------------- data
async function gql(query, variables) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN is not set (or pass --mock to preview with sample data)');
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'records-of-the-cycle' },
    body: JSON.stringify({ query, variables }),
  });
  const body = await res.json();
  if (!res.ok || body.errors) throw new Error(`GitHub API: ${res.status} ${JSON.stringify(body.errors || body)}`);
  return body.data;
}

async function fetchRecords(login) {
  const base = await gql(`query($login:String!){ user(login:$login){
    createdAt followers{totalCount} pullRequests{totalCount} issues{totalCount}
    repositories(ownerAffiliations:OWNER, privacy:PUBLIC, isFork:false, first:100){ totalCount nodes{ stargazerCount } }
    contributionsCollection{ contributionYears contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } } }
  }}`, { login });
  const u = base.user;
  if (!u) throw new Error(`user ${login} not found`);

  // commits and reviews are only exposed per year: sum every contribution year
  let commits = 0, reviews = 0;
  for (const y of u.contributionsCollection.contributionYears) {
    const d = await gql(`query($login:String!,$from:DateTime!,$to:DateTime!){ user(login:$login){
      contributionsCollection(from:$from,to:$to){ totalCommitContributions restrictedContributionsCount totalPullRequestReviewContributions } } }`,
      { login, from: `${y}-01-01T00:00:00Z`, to: `${y}-12-31T23:59:59Z` });
    const c = d.user.contributionsCollection;
    commits += c.totalCommitContributions + c.restrictedContributionsCount;
    reviews += c.totalPullRequestReviewContributions;
  }

  return {
    days: u.contributionsCollection.contributionCalendar.weeks.flatMap(w => w.contributionDays)
      .map(d => ({ date: d.date, count: d.contributionCount })),
    yearTotal: u.contributionsCollection.contributionCalendar.totalContributions,
    metrics: {
      commits, reviews,
      prs: u.pullRequests.totalCount,
      issues: u.issues.totalCount,
      stars: u.repositories.nodes.reduce((s, r) => s + r.stargazerCount, 0),
      repos: u.repositories.totalCount,
      followers: u.followers.totalCount,
      years: Math.floor((Date.now() - Date.parse(u.createdAt)) / (365.25 * 864e5)),
    },
  };
}

function mockRecords() {
  let seed = 42;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const days = [];
  const end = new Date(); end.setUTCHours(0, 0, 0, 0);
  const start = new Date(end); start.setUTCDate(start.getUTCDate() - 364 - start.getUTCDay());
  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const r = rnd();
    days.push({ date: d.toISOString().slice(0, 10), count: r < .35 ? 0 : Math.floor(r * r * 14) });
  }
  return {
    days, yearTotal: days.reduce((s, d) => s + d.count, 0),
    metrics: { commits: 955, reviews: 0, prs: 0, issues: 0, stars: 0, repos: 12, followers: 28, years: 4 },
  };
}

// ---------------------------------------------------------------- shared pieces
const frame = (w, h) => `
  <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="10" fill="${C.cream}" stroke="${C.line}"/>
  <rect x="10" y="10" width="${w - 20}" height="${h - 20}" rx="6" fill="none" stroke="${C.line2}"/>`;

function streaks(days) {
  let longest = 0, run = 0;
  for (const d of days) { run = d.count ? run + 1 : 0; longest = Math.max(longest, run); }
  // the current streak may still continue today, so an empty today does not break it
  let i = days.length - 1, current = 0;
  if (i >= 0 && !days[i].count) i--;
  for (; i >= 0 && days[i].count; i--) current++;
  return { current, longest };
}

// ---------------------------------------------------------------- activity ledger
function activitySvg({ days, yearTotal }) {
  const W = 800, H = 470;
  const { current, longest } = streaks(days);
  const busiest = days.reduce((a, d) => (d.count > a.count ? d : a), { count: 0, date: '' });

  // stat row (hero numbers)
  const stats = [
    ['Contributions · last year', fmt(yearTotal)],
    ['Current streak', `${current} day${current === 1 ? '' : 's'}`],
    ['Longest streak', `${longest} day${longest === 1 ? '' : 's'}`],
    ['Busiest day', busiest.count ? `${busiest.count} · ${dayLabel(busiest.date)}` : '—'],
  ];
  const statW = 180;
  const statRow = stats.map(([label, value], i) => {
    const x = 28 + i * (statW + 8);
    return `
  <rect x="${x}" y="26" width="${statW}" height="64" rx="6" fill="${C.cream2}" fill-opacity=".6"/>
  <text x="${x + 14}" y="48" font-family="${SANS}" font-size="11" fill="${C.muted}">${esc(label)}</text>
  <text x="${x + 14}" y="76" font-family="${SANS}" font-size="22" font-weight="700" fill="${C.ink}">${esc(value)}</text>`;
  }).join('');

  // 31-day area chart (single series: title names it, no legend)
  const last = days.slice(-31);
  const cx0 = 64, cx1 = 772, cy0 = 136, cy1 = 268;
  // headroom above the peak so its label never meets the chart title
  const top = Math.max(4, Math.ceil(Math.max(...last.map(d => d.count)) * 1.25 / 4) * 4);
  const X = i => cx0 + (i / (last.length - 1)) * (cx1 - cx0);
  const Y = v => cy1 - (v / top) * (cy1 - cy0);
  const pts = last.map((d, i) => [X(i), Y(d.count)]);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const area = `${line}L${cx1} ${cy1}L${cx0} ${cy1}Z`;
  const grid = [0, top / 2, top].map(v => `
  <path d="M${cx0} ${Y(v).toFixed(1)}H${cx1}" stroke="${C.line}" stroke-width="1" ${v ? 'stroke-dasharray="3 4"' : ''}/>
  <text x="${cx0 - 10}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end" font-family="${SANS}" font-size="11" fill="${C.muted}">${v}</text>`).join('');
  const xLabels = last.map((d, i) => (i % 5 === 0 || i === last.length - 1) ? `
  <text x="${X(i).toFixed(1)}" y="${cy1 + 18}" text-anchor="middle" font-family="${SANS}" font-size="11" fill="${C.muted}">${dayLabel(d.date)}</text>` : '').join('');
  const peakI = last.reduce((b, d, i) => (d.count > last[b].count ? i : b), 0);
  const [px, py] = pts[peakI];
  const peak = last[peakI].count ? `
  <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" fill="${C.purple}" stroke="${C.cream}" stroke-width="2"/>
  <text x="${px.toFixed(1)}" y="${(py - 12).toFixed(1)}" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="700" fill="${C.ink}">${last[peakI].count}</text>` : '';

  // year ledger heatmap (sequential: one hue, light -> dark)
  const weeks = [];
  days.forEach((d, i) => { const w = Math.floor(i / 7); (weeks[w] = weeks[w] || []).push(d); });
  const max = Math.max(1, ...days.map(d => d.count));
  const level = c => (c === 0 ? 0 : Math.min(4, Math.ceil((c / max) * 4)));
  const cs = 11, cg = 2, hx = 28 + Math.max(0, (744 - weeks.length * (cs + cg)) / 2), hy = 340;
  // a month label sits on the first week of that month; drop one that would crowd the next
  const starts = [];
  weeks.forEach((w, i) => { const m = w[0].date.slice(5, 7); if (!starts.length || starts[starts.length - 1].m !== m) starts.push({ i, m }); });
  const months = starts.map(({ i, m }, k) => {
    const nextI = k + 1 < starts.length ? starts[k + 1].i : weeks.length;
    return nextI - i < 3 ? '' : `<text x="${hx + i * (cs + cg)}" y="${hy - 8}" font-family="${SANS}" font-size="10" fill="${C.muted}">${MONTHS[+m - 1]}</text>`;
  }).join('');
  const cells = weeks.map((w, i) => w.map((d, j) =>
    `<rect x="${hx + i * (cs + cg)}" y="${hy + j * (cs + cg)}" width="${cs}" height="${cs}" rx="2" fill="${HEAT[level(d.count)]}"><title>${d.count} on ${d.date}</title></rect>`).join('')).join('');
  const lx = W - 28 - 5 * (cs + cg) - 64;
  const legend = `
  <text x="${lx}" y="${hy + 7 * (cs + cg) + 18}" font-family="${SANS}" font-size="10" fill="${C.muted}">Less</text>
  ${HEAT.map((c, i) => `<rect x="${lx + 28 + i * (cs + cg)}" y="${hy + 7 * (cs + cg) + 8}" width="${cs}" height="${cs}" rx="2" fill="${c}"/>`).join('')}
  <text x="${lx + 32 + 5 * (cs + cg)}" y="${hy + 7 * (cs + cg) + 18}" font-family="${SANS}" font-size="10" fill="${C.muted}">More</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Contribution ledger for ${esc(USER)}: ${fmt(yearTotal)} contributions in the last year, current streak ${current} days, longest streak ${longest} days.">
  ${frame(W, H)}
  ${statRow}
  <text x="28" y="122" font-family="${SANS}" font-size="13" font-weight="700" fill="${C.ink}">The last 31 days</text>
  ${grid}${xLabels}
  <path d="${area}" fill="${C.gold}" fill-opacity=".28"/>
  <path d="${line}" fill="none" stroke="${C.arrow}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
  ${peak}
  <path d="M28 304H772" stroke="${C.line}"/>
  <text x="28" y="${hy - 22}" font-family="${SANS}" font-size="13" font-weight="700" fill="${C.ink}">A year in the ledger</text>
  ${months}${cells}${legend}
</svg>
`;
}

// ---------------------------------------------------------------- laurels (trophies)
const RANKS = [ // highest first
  { name: 'Titan', mark: 'V', col: C.gold },
  { name: 'Demigod', mark: 'IV', col: C.red },
  { name: 'Chrysos Heir', mark: 'III', col: C.purple },
  { name: 'Flame-Chaser', mark: 'II', col: C.blue },
  { name: 'Citizen', mark: 'I', col: '#a98457' },
];
const UNWRITTEN = { name: 'Unwritten', mark: '?', col: '#c3b9a6' };
const LAURELS = [ // [key, title, unit, thresholds for Titan..Citizen]
  ['commits', 'Commits', '', [2000, 1000, 500, 100, 1]],
  ['prs', 'Pull Requests', '', [500, 200, 50, 10, 1]],
  ['reviews', 'Reviews', '', [200, 70, 20, 5, 1]],
  ['issues', 'Issues', '', [500, 200, 50, 10, 1]],
  ['stars', 'Stars', '', [1000, 200, 50, 10, 1]],
  ['repos', 'Repositories', '', [100, 50, 20, 10, 1]],
  ['followers', 'Followers', '', [1000, 200, 50, 10, 1]],
  ['years', 'Experience', ' yr', [10, 7, 5, 3, 1]],
];

const wreath = (cx, cy, col) => {
  // leaves climb both sides of a circle, from the bottom (θ=25°) toward the top (θ=150°)
  const leaves = [], r = 30;
  for (const side of [-1, 1]) {
    for (let k = 0; k < 7; k++) {
      const deg = 25 + k * 21, t = deg * Math.PI / 180;
      const x = cx + side * r * Math.sin(t), y = cy + r * Math.cos(t);
      leaves.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="7" ry="3" transform="rotate(${-side * deg} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${col}"/>`);
    }
  }
  return leaves.join('');
};

function laurelsSvg({ metrics }) {
  const cols = 4, cw = 182, ch = 168, gap = 12, pad = 18;
  const W = pad * 2 + cols * cw + (cols - 1) * gap;
  const H = pad * 2 + 2 * ch + gap;
  const cards = LAURELS.map(([key, title, unit, th], i) => {
    const v = metrics[key] || 0;
    const idx = th.findIndex(t => v >= t);
    const rank = idx === -1 ? UNWRITTEN : RANKS[idx];
    // progress toward the next rank up
    const next = idx === -1 ? th[4] : idx === 0 ? null : th[idx - 1];
    const floor = idx === -1 ? 0 : th[idx];
    const prog = next == null ? 1 : Math.max(0, Math.min(1, (v - floor) / (next - floor)));
    const x = pad + (i % cols) * (cw + gap), y = pad + Math.floor(i / cols) * (ch + gap);
    const mx = x + cw / 2, my = y + 62;
    const barW = cw - 40;
    return `
  <g>
    <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="6" fill="${C.cream}" stroke="${C.line}"/>
    <rect x="${x + 6}" y="${y + 6}" width="${cw - 12}" height="${ch - 12}" rx="3" fill="none" stroke="${C.line2}" stroke-opacity=".7"/>
    <path d="M${x + 6} ${y + 26}Q${x + 6} ${y + 6} ${x + 26} ${y + 6}H${x + cw - 26}Q${x + cw - 6} ${y + 6} ${x + cw - 6} ${y + 26}Z" fill="${rank.col}"/>
    <text x="${mx}" y="${y + 21}" text-anchor="middle" font-family="${SANS}" font-size="9" font-weight="700" letter-spacing="2.5" fill="${C.cream}">${esc(rank.name.toUpperCase())}</text>
    ${rank === UNWRITTEN ? '' : wreath(mx, my, rank.col)}
    <circle cx="${mx}" cy="${my}" r="20" fill="${C.cream}" stroke="${rank.col}" stroke-width="2"/>
    <text x="${mx}" y="${my + 6}" text-anchor="middle" font-family="Georgia,serif" font-size="${rank.mark.length > 2 ? 14 : 17}" font-weight="700" fill="${C.ink}">${rank.mark}</text>
    <text x="${mx}" y="${y + 116}" text-anchor="middle" font-family="${SANS}" font-size="14" font-weight="700" fill="${C.ink}">${esc(title)}</text>
    <text x="${mx}" y="${y + 134}" text-anchor="middle" font-family="${SANS}" font-size="12" fill="${C.muted}">${fmt(v)}${unit}${next == null ? ' · max rank' : ` · next at ${fmt(next)}`}</text>
    <rect x="${x + 20}" y="${y + 146}" width="${barW}" height="5" rx="2.5" fill="${C.cream2}"/>
    <rect x="${x + 20}" y="${y + 146}" width="${Math.max(prog > 0 ? 5 : 0, prog * barW).toFixed(1)}" height="5" rx="2.5" fill="${rank.col}"/>
  </g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Laurels for ${esc(USER)}: ${LAURELS.map(([k, t]) => `${t} ${metrics[k] || 0}`).join(', ')}">
  ${frame(W, H)}${cards}
</svg>
`;
}

// ---------------------------------------------------------------- main
(async () => {
  const data = MOCK ? mockRecords() : await fetchRecords(USER);
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'records-activity.svg'), activitySvg(data));
  fs.writeFileSync(path.join(OUT, 'records-laurels.svg'), laurelsSvg(data));
  console.log(`records written for ${USER}${MOCK ? ' (mock data)' : ''}`);
})().catch(e => { console.error(e.message); process.exit(1); });
