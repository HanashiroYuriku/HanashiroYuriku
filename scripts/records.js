// "Records" — the README's contribution ledger and rank cards (laurels), drawn in any
// theme's palette from GitHub GraphQL data. Used by build.js; no dependencies (Node 18+).
const { esc } = require('./lib');

const fmt = n => n.toLocaleString('en-US');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayLabel = d => `${MONTHS[+d.slice(5, 7) - 1]} ${+d.slice(8, 10)}`;

// ---------------------------------------------------------------- data
async function gql(token, query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'readme-records' },
    body: JSON.stringify({ query, variables }),
  });
  const body = await res.json();
  if (!res.ok || body.errors) throw new Error(`GitHub API: ${res.status} ${JSON.stringify(body.errors || body)}`);
  return body.data;
}

async function fetchRecords(login, token) {
  const base = await gql(token, `query($login:String!){ user(login:$login){
    createdAt followers{totalCount} pullRequests{totalCount} issues{totalCount}
    repositories(ownerAffiliations:OWNER, privacy:PUBLIC, isFork:false, first:100){ totalCount nodes{ stargazerCount } }
    contributionsCollection{ contributionYears contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } } }
  }}`, { login });
  const u = base.user;
  if (!u) throw new Error(`user ${login} not found`);

  // commits and reviews are only exposed per year: sum every contribution year
  let commits = 0, reviews = 0;
  for (const y of u.contributionsCollection.contributionYears) {
    const d = await gql(token, `query($login:String!,$from:DateTime!,$to:DateTime!){ user(login:$login){
      contributionsCollection(from:$from,to:$to){ totalCommitContributions restrictedContributionsCount totalPullRequestReviewContributions } } }`,
      { login, from: `${y}-01-01T00:00:00Z`, to: `${y}-12-31T23:59:59Z` });
    const c = d.user.contributionsCollection;
    commits += c.totalCommitContributions + c.restrictedContributionsCount;
    reviews += c.totalPullRequestReviewContributions;
  }

  return {
    fetchedAt: new Date().toISOString(),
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

// sample data, for previewing a design without a token (numbers are not real)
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
    mock: true, days, yearTotal: days.reduce((s, d) => s + d.count, 0),
    metrics: { commits: 955, reviews: 0, prs: 0, issues: 0, stars: 0, repos: 12, followers: 28, years: 4 },
  };
}

// ---------------------------------------------------------------- shared pieces
const frame = (t, w, h) => `
  ${t.panelGradient ? `<defs><linearGradient id="panelBg" x1="0" y1="0" x2=".35" y2="1">${t.panelGradient.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs>` : ''}
  <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="10" fill="${t.panelGradient ? 'url(#panelBg)' : t.panel}" stroke="${t.line}"/>
  <rect x="10" y="10" width="${w - 20}" height="${h - 20}" rx="6" fill="none" stroke="${t.line2}"/>`;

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
function activitySvg({ days, yearTotal }, t, user) {
  const W = 800, H = 470, F = t.font;
  const { current, longest } = streaks(days);
  const busiest = days.reduce((a, d) => (d.count > a.count ? d : a), { count: 0, date: '' });

  // hero numbers
  const stats = [
    ['Contributions · last year', fmt(yearTotal)],
    ['Current streak', `${current} day${current === 1 ? '' : 's'}`],
    ['Longest streak', `${longest} day${longest === 1 ? '' : 's'}`],
    ['Busiest day', busiest.count ? `${busiest.count} · ${dayLabel(busiest.date)}` : '—'],
  ];
  const statW = 180;
  const statRow = stats.map(([label, value], i) => {
    const x = 28 + i * (statW + 8);
    // optional theme touches: a faint kanji watermark and a gilded top edge on each box
    const mark = t.statKanji ? `
  <text x="${x + statW - 12}" y="82" text-anchor="end" font-family="${t.markFont}" font-size="46" font-weight="700" fill="${t.ink}" fill-opacity=".1">${esc(t.statKanji[i])}</text>
  <rect x="${x + 10}" y="26" width="${statW - 20}" height="2" rx="1" fill="${t.line2}" fill-opacity=".7"/>` : '';
    return `
  <rect x="${x}" y="26" width="${statW}" height="64" rx="6" fill="${t.panel2}" fill-opacity=".6"/>${mark}
  <text x="${x + 14}" y="48" font-family="${F}" font-size="11" fill="${t.muted}">${esc(label)}</text>
  <text x="${x + 14}" y="76" font-family="${F}" font-size="22" font-weight="700" fill="${t.ink}">${esc(value)}</text>`;
  }).join('');

  // 31-day area chart (single series: the title names it, no legend)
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
  <path d="M${cx0} ${Y(v).toFixed(1)}H${cx1}" stroke="${t.line}" stroke-width="1" ${v ? 'stroke-dasharray="3 4"' : ''}/>
  <text x="${cx0 - 10}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end" font-family="${F}" font-size="11" fill="${t.muted}">${v}</text>`).join('');
  const xLabels = last.map((d, i) => (i % 5 === 0 || i === last.length - 1) ? `
  <text x="${X(i).toFixed(1)}" y="${cy1 + 18}" text-anchor="middle" font-family="${F}" font-size="11" fill="${t.muted}">${dayLabel(d.date)}</text>` : '').join('');
  const peakI = last.reduce((b, d, i) => (d.count > last[b].count ? i : b), 0);
  const [px, py] = pts[peakI];
  const peak = last[peakI].count ? `
  ${t.peakMark ? t.peakMark(px, py) : `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" fill="${t.peak}" stroke="${t.panel}" stroke-width="2"/>`}
  <text x="${px.toFixed(1)}" y="${(py - (t.peakLabelGap || 12)).toFixed(1)}" text-anchor="middle" font-family="${F}" font-size="12" font-weight="700" fill="${t.ink}">${last[peakI].count}</text>` : '';

  // the year as a heatmap (sequential: one hue)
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
    const name = t.months ? t.months[+m - 1] : MONTHS[+m - 1];
    // kanji month names are wider, so they need a week more of room
    return nextI - i < (t.months ? 4 : 3) ? '' : `<text x="${hx + i * (cs + cg)}" y="${hy - 8}" font-family="${t.months ? t.markFont : F}" font-size="10" fill="${t.muted}">${name}</text>`;
  }).join('');
  const cells = weeks.map((w, i) => w.map((d, j) =>
    `<rect x="${hx + i * (cs + cg)}" y="${hy + j * (cs + cg)}" width="${cs}" height="${cs}" rx="2" fill="${t.heat[level(d.count)]}"><title>${d.count} on ${d.date}</title></rect>`).join('')).join('');
  // optional: a little glint on the busiest days
  const glints = t.glint ? weeks.map((w, i) => w.map((d, j) => level(d.count) === 4
    ? `<path transform="translate(${hx + i * (cs + cg) + cs - 1} ${hy + j * (cs + cg) + 1})" d="M0 -4L1 -1L4 0L1 1L0 4L-1 1L-4 0L-1 -1Z" fill="#fff"/>` : '').join('')).join('') : '';
  const lx = W - 28 - 5 * (cs + cg) - 64, ly = hy + 7 * (cs + cg);
  const less = t.labels.less || 'Less', more = t.labels.more || 'More';
  const legendFont = t.labels.less ? t.markFont : F;
  const legend = `
  <text x="${lx + 20}" y="${ly + 18}" text-anchor="end" font-family="${legendFont}" font-size="10" font-weight="700" fill="${t.ink}">${esc(less)}</text>
  ${t.heat.map((c, i) => `<rect x="${lx + 28 + i * (cs + cg)}" y="${ly + 8}" width="${cs}" height="${cs}" rx="2" fill="${c}"/>`).join('')}
  <text x="${lx + 32 + 5 * (cs + cg)}" y="${ly + 18}" font-family="${legendFont}" font-size="10" font-weight="700" fill="${t.ink}">${esc(more)}</text>`;

  // optional: the area fades downward and the line glows
  const areaFill = t.areaGradient ? 'url(#areaFill)' : t.area;
  const areaDefs = t.areaGradient ? `<defs><linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.area}" stop-opacity=".55"/><stop offset="1" stop-color="${t.area}" stop-opacity="0"/></linearGradient></defs>` : '';
  const glow = t.areaGradient ? `<path d="${line}" fill="none" stroke="${t.stroke}" stroke-width="7" stroke-opacity=".18" stroke-linejoin="round" stroke-linecap="round"/>` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Contribution ledger for ${esc(user)}: ${fmt(yearTotal)} contributions in the last year, current streak ${current} days, longest streak ${longest} days.">
  ${areaDefs}
  ${frame(t, W, H)}
  ${t.backdrop ? t.backdrop(W, H) : ''}
  ${statRow}
  <text x="28" y="122" font-family="${F}" font-size="13" font-weight="700" fill="${t.ink}">${esc(t.labels.last31)}</text>
  ${grid}${xLabels}
  <path d="${area}" fill="${areaFill}" fill-opacity="${t.areaGradient ? 1 : .28}"/>
  ${glow}
  <path d="${line}" fill="none" stroke="${t.stroke}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
  ${peak}
  <path d="M28 304H772" stroke="${t.line}"/>
  <text x="28" y="${hy - 22}" font-family="${F}" font-size="13" font-weight="700" fill="${t.ink}">${esc(t.labels.year)}</text>
  ${months}${cells}${glints}${legend}
  ${t.foreground ? t.foreground(W, H) : ''}
</svg>
`;
}

// ---------------------------------------------------------------- rank cards
const LAURELS = [ // [metric, title, unit, thresholds from the highest rank down]
  ['commits', 'Commits', '', [2000, 1000, 500, 100, 1]],
  ['prs', 'Pull Requests', '', [500, 200, 50, 10, 1]],
  ['reviews', 'Reviews', '', [200, 70, 20, 5, 1]],
  ['issues', 'Issues', '', [500, 200, 50, 10, 1]],
  ['stars', 'Stars', '', [1000, 200, 50, 10, 1]],
  ['repos', 'Repositories', '', [100, 50, 20, 10, 1]],
  ['followers', 'Followers', '', [1000, 200, 50, 10, 1]],
  ['years', 'Experience', ' yr', [10, 7, 5, 3, 1]],
];

// leaves climb both sides of a circle, from the bottom (θ=25°) toward the top (θ=150°)
function wreath(cx, cy, col) {
  const leaves = [], r = 30;
  for (const side of [-1, 1]) {
    for (let k = 0; k < 7; k++) {
      const deg = 25 + k * 21, a = deg * Math.PI / 180;
      const x = cx + side * r * Math.sin(a), y = cy + r * Math.cos(a);
      leaves.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="7" ry="3" transform="rotate(${-side * deg} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${col}"/>`);
    }
  }
  return leaves.join('');
}

function laurelsSvg({ metrics }, t, user) {
  const F = t.font;
  const cols = 4, cw = 182, ch = 168, gap = 12, pad = 18;
  const W = pad * 2 + cols * cw + (cols - 1) * gap;
  const H = pad * 2 + 2 * ch + gap;
  const cards = LAURELS.map(([key, title, unit, th], i) => {
    const v = metrics[key] || 0;
    const idx = th.findIndex(n => v >= n);
    const rank = idx === -1 ? t.unwritten : t.ranks[idx];
    // progress toward the next rank up
    const next = idx === -1 ? th[4] : idx === 0 ? null : th[idx - 1];
    const floor = idx === -1 ? 0 : th[idx];
    const prog = next == null ? 1 : Math.max(0, Math.min(1, (v - floor) / (next - floor)));
    const x = pad + (i % cols) * (cw + gap), y = pad + Math.floor(i / cols) * (ch + gap);
    const mx = x + cw / 2, my = y + 62, barW = cw - 40;
    const caption = `${fmt(v)}${unit}${next == null ? ' · max rank' : ` · next at ${fmt(next)}`}`;
    // a theme may draw the whole card itself
    if (t.rankCard) return t.rankCard({ x, y, cw, ch, mx, my, rank, reached: rank !== t.unwritten, title, caption, prog });
    return `
  <g>
    <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="6" fill="${t.panel}" stroke="${t.line}"/>
    <rect x="${x + 6}" y="${y + 6}" width="${cw - 12}" height="${ch - 12}" rx="3" fill="none" stroke="${t.line2}" stroke-opacity=".7"/>
    <path d="M${x + 6} ${y + 26}Q${x + 6} ${y + 6} ${x + 26} ${y + 6}H${x + cw - 26}Q${x + cw - 6} ${y + 6} ${x + cw - 6} ${y + 26}Z" fill="${rank.col}"/>
    <text x="${mx}" y="${y + 21}" text-anchor="middle" font-family="${F}" font-size="9" font-weight="700" letter-spacing="2.5" fill="${t.onRank}">${esc(rank.name.toUpperCase())}</text>
    ${rank === t.unwritten ? '' : wreath(mx, my, rank.col)}
    <circle cx="${mx}" cy="${my}" r="20" fill="${t.panel}" stroke="${rank.col}" stroke-width="2"/>
    <text x="${mx}" y="${my + 6}" text-anchor="middle" font-family="${t.markFont}" font-size="${rank.mark.length > 2 ? 14 : 17}" font-weight="700" fill="${t.ink}">${esc(rank.mark)}</text>
    <text x="${mx}" y="${y + 116}" text-anchor="middle" font-family="${F}" font-size="14" font-weight="700" fill="${t.ink}">${esc(title)}</text>
    <text x="${mx}" y="${y + 134}" text-anchor="middle" font-family="${F}" font-size="12" fill="${t.muted}">${fmt(v)}${unit}${next == null ? ' · max rank' : ` · next at ${fmt(next)}`}</text>
    <rect x="${x + 20}" y="${y + 146}" width="${barW}" height="5" rx="2.5" fill="${t.panel2}"/>
    <rect x="${x + 20}" y="${y + 146}" width="${Math.max(prog > 0 ? 5 : 0, prog * barW).toFixed(1)}" height="5" rx="2.5" fill="${rank.col}"/>
  </g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Ranks for ${esc(user)}: ${LAURELS.map(([k, title]) => `${title} ${metrics[k] || 0}`).join(', ')}">
  ${frame(t, W, H)}${t.ranksBackdrop ? t.ranksBackdrop(W, H) : ''}${cards}
</svg>
`;
}

module.exports = { fetchRecords, mockRecords, activitySvg, laurelsSvg };
