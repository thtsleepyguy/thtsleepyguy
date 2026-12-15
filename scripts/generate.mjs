import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), 'assets');
fs.mkdirSync(OUT_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// Config (Wajdan Ali / thtsleepyguy)
// ---------------------------------------------------------------------------
const CONFIG = {
  username: 'thtsleepyguy',
  displayName: 'WAJDAN',
  tagline: 'Software developer & web designer building products and cinematic sites',
  location: 'Rawalpindi, Pakistan',
  palette: {
    bg: '#0d1117',
    cardBorder: '#21262d',
    empty: '#161b22',
    r1: '#4a0c10',
    r2: '#8f1016',
    r3: '#c91b1b',
    r4: '#ff2a2a',
    text: '#e6edf3',
    muted: '#7d8590',
    accent: '#ff2a2a',
  },
  commits: [
    { hash: '7f4a21c', ref: 'HEAD -> main', msg: 'shipping MOTR — Pakistan-first motorcycle social & live-map app', time: 'today' },
    { hash: '3e9c80b', ref: null, msg: 'building BugHunterX & Chaos Pilot developer tooling', time: 'this week' },
    { hash: 'a12d54e', ref: null, msg: 'refining wajdan.is-a.dev editorial portfolio & motion system', time: 'recent' },
    { hash: '9c0e71a', ref: null, msg: 'building Offer Replay for Atlassian Codegeist 2026', time: '2026' },
    { hash: '4b8f10d', ref: null, msg: 'init: software developer, web designer & product builder', time: '2024' },
  ],
  stack: [
    { name: 'JavaScript', short: 'JS', bg: '#f7df1e', fg: '#000000' },
    { name: 'TypeScript', short: 'TS', bg: '#3178c6', fg: '#ffffff' },
    { name: 'React', short: 'Re', bg: '#162834', fg: '#61dafb' },
    { name: 'Next.js', short: 'N', bg: '#111111', fg: '#ffffff' },
    { name: 'Node.js', short: 'No', bg: '#182b18', fg: '#5fa04e' },
    { name: 'Python', short: 'Py', bg: '#1a2738', fg: '#ffd43b' },
    { name: 'Tailwind', short: 'TW', bg: '#0f2533', fg: '#38bdf8' },
    { name: 'Three.js', short: '3D', bg: '#1b1b1b', fg: '#ffffff' },
    { name: 'GSAP', short: 'GS', bg: '#152918', fg: '#88ce02' },
    { name: 'Git', short: 'Gt', bg: '#2b1512', fg: '#f05032' },
  ],
  // Replaced automatically by GitHub GraphQL when GITHUB_TOKEN is present
  stats: {
    commits: 640,
    prs: 38,
    issues: 19,
    stars: 42,
    repos: 18,
  },
  languages: [
    { name: 'TypeScript', pct: 44, color: '#ff2a2a' },
    { name: 'JavaScript', pct: 26, color: '#c91b1b' },
    { name: 'CSS', pct: 14, color: '#e6edf3' },
    { name: 'HTML', pct: 10, color: '#8f1016' },
    { name: 'Python', pct: 6, color: '#4a0c10' },
  ],
  projects: [
    {
      name: 'wajdan-portfolio',
      desc: 'Editorial portfolio at wajdan.is-a.dev with asymmetric project register & restrained motion.',
      lang: 'TypeScript',
      tags: ['Next.js', 'Tailwind', 'GSAP'],
      intensity: [4, 3, 2, 1],
    },
    {
      name: 'bughunterx',
      desc: 'Automated security & bug hunting toolkit for reconnaissance, scanning, and workflow speed.',
      lang: 'Python',
      tags: ['Security', 'CLI', 'Automation'],
      intensity: [4, 4, 3, 2],
    },
    {
      name: 'chaos-pilot',
      desc: 'Resilience & chaos engineering experiment runner for testing systems under real failure modes.',
      lang: 'TypeScript',
      tags: ['Systems', 'Testing', 'DevOps'],
      intensity: [4, 3, 3, 1],
    },
    {
      name: 'MOTR',
      desc: 'Pakistan-first motorcycle social & live-map product for group ride coordination.',
      lang: 'TypeScript',
      tags: ['Mobile', 'Maps', 'Realtime'],
      intensity: [4, 4, 3, 2],
    },
  ],
};

// ---------------------------------------------------------------------------
// Optional live GitHub GraphQL fetch (used by GitHub Actions daily refresh)
// ---------------------------------------------------------------------------
async function fetchLiveStats() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return;
  try {
    const query = `
      query($login: String!) {
        user(login: $login) {
          repositories(first: 100, ownerAffiliations: OWNER, isFork: false) {
            totalCount
            nodes {
              stargazerCount
              languages(first: 5, orderBy: {field: SIZE, direction: DESC}) {
                edges { size node { name } }
              }
            }
          }
          pullRequests { totalCount }
          issues { totalCount }
          contributionsCollection {
            totalCommitContributions
            restrictedContributionsCount
          }
        }
      }
    `;
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, variables: { login: CONFIG.username } }),
    });
    if (!res.ok) return;
    const json = await res.json();
    const u = json?.data?.user;
    if (!u) return;

    const repos = u.repositories?.nodes || [];
    const stars = repos.reduce((acc, r) => acc + (r.stargazerCount || 0), 0);
    CONFIG.stats = {
      commits:
        (u.contributionsCollection?.totalCommitContributions || 0) +
        (u.contributionsCollection?.restrictedContributionsCount || 0),
      prs: u.pullRequests?.totalCount || 0,
      issues: u.issues?.totalCount || 0,
      stars,
      repos: u.repositories?.totalCount || 0,
    };

    const langTotals = {};
    for (const r of repos) {
      for (const edge of r.languages?.edges || []) {
        langTotals[edge.node.name] = (langTotals[edge.node.name] || 0) + edge.size;
      }
    }
    const sorted = Object.entries(langTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const totalBytes = sorted.reduce((s, [, v]) => s + v, 0);
    if (totalBytes > 0) {
      const colors = ['#ff2a2a', '#c91b1b', '#e6edf3', '#8f1016', '#4a0c10'];
      let rem = 100;
      CONFIG.languages = sorted.map(([name, size], idx) => {
        const pct = idx === sorted.length - 1 ? rem : Math.max(1, Math.round((size / totalBytes) * 100));
        rem -= pct;
        return { name, pct, color: colors[idx] || '#4a0c10' };
      });
    }
  } catch {
    // Fallback to static defaults
  }
}

// ---------------------------------------------------------------------------
// 5x7 Pixel Font for contribution-square name
// ---------------------------------------------------------------------------
const FONT_5X7 = {
  W: [
    '10001',
    '10001',
    '10001',
    '10101',
    '10101',
    '11011',
    '10001',
  ],
  A: [
    '01110',
    '10001',
    '10001',
    '11111',
    '10001',
    '10001',
    '10001',
  ],
  J: [
    '00111',
    '00010',
    '00010',
    '00010',
    '10010',
    '10010',
    '01100',
  ],
  D: [
    '11110',
    '10001',
    '10001',
    '10001',
    '10001',
    '10001',
    '11110',
  ],
  N: [
    '10001',
    '11001',
    '10101',
    '10011',
    '10001',
    '10001',
    '10001',
  ],
};

// 28x28 portrait mosaic (0=bg, 1=black frame/web, 2..5=crimson suit, 6=white eyes)
const PORTRAIT_GRID = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'scripts', 'portrait-grid.json'), 'utf8')
);
const PORTRAIT_COLORS = ['none', '#1e080a', '#6e1117', '#a8181f', '#e32222', '#ff4747', '#f0f6fc'];

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function colorForLevel(lvl) {
  const p = CONFIG.palette;
  return [p.empty, p.r1, p.r2, p.r3, p.r4][lvl] || p.empty;
}

// ---------------------------------------------------------------------------
// 1. HERO SVG (Portrait mosaic + Pixel Name + Tagline)
// ---------------------------------------------------------------------------
function buildHeroSvg() {
  const W = 860;
  const H = 260;
  const p = CONFIG.palette;

  const rects = [];

  // Left: 28x28 portrait mosaic from user's photo
  const pCell = 6;
  const pGap = 1.2;
  const pX0 = 32;
  const pY0 = 28;
  for (let r = 0; r < PORTRAIT_GRID.length; r++) {
    for (let c = 0; c < PORTRAIT_GRID[r].length; c++) {
      const lvl = Number(PORTRAIT_GRID[r][c]);
      if (lvl === 0) continue;
      const x = (pX0 + c * (pCell + pGap)).toFixed(1);
      const y = (pY0 + r * (pCell + pGap)).toFixed(1);
      const delay = ((r * 0.035 + c * 0.025) % 1.6).toFixed(2);
      rects.push(
        `<rect class="sq" x="${x}" y="${y}" width="${pCell}" height="${pCell}" rx="1.2" fill="${PORTRAIT_COLORS[lvl]}" style="animation-delay:${delay}s"/>`
      );
    }
  }

  // Right: Contribution-square pixel name (WAJDAN)
  const letters = CONFIG.displayName.split('');
  const cell = 13;
  const gap = 3;
  const letterGap = 14;
  const nameX0 = 268;
  const nameY0 = 48;

  let cursorX = nameX0;
  let idx = 0;
  for (const ch of letters) {
    const grid = FONT_5X7[ch];
    if (!grid) {
      cursorX += 24;
      continue;
    }
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const x = cursorX + c * (cell + gap);
        const y = nameY0 + r * (cell + gap);
        if (grid[r][c] === '1') {
          const delay = (0.3 + idx * 0.028).toFixed(2);
          const shade = (r + c) % 4 === 0 ? p.r3 : p.r4;
          rects.push(
            `<rect class="sq-name" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${shade}" style="animation-delay:${delay}s"/>`
          );
          idx++;
        } else {
          rects.push(
            `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${p.empty}" opacity="0.35"/>`
          );
        }
      }
    }
    cursorX += 5 * (cell + gap) + letterGap;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeXml(CONFIG.displayName)} — ${escapeXml(CONFIG.tagline)}">
  <style>
    .bg { fill: ${p.bg}; stroke: ${p.cardBorder}; stroke-width: 1; }
    .sq { opacity: 0; animation: buildHold 8s ease-in-out infinite; }
    .sq-name { opacity: 0; animation: buildHold 8s ease-in-out infinite; }
    .tagline { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 14.5px; font-weight: 500; fill: ${p.text}; opacity: 0; animation: fadeHold 8s ease-in-out 1.4s infinite; }
    .loc { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; font-size: 12px; fill: ${p.muted}; opacity: 0; animation: fadeHold 8s ease-in-out 1.7s infinite; }
    @keyframes buildHold {
      0%, 4% { opacity: 0; transform: scale(0.6); transform-box: fill-box; transform-origin: center; }
      14%, 82% { opacity: 1; transform: scale(1); }
      92%, 100% { opacity: 0; transform: scale(0.75); }
    }
    @keyframes fadeHold {
      0%, 5% { opacity: 0; }
      18%, 82% { opacity: 1; }
      94%, 100% { opacity: 0; }
    }
  </style>
  <rect class="bg" x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10"/>
  ${rects.join('\n  ')}
  <text class="tagline" x="${nameX0}" y="192">${escapeXml(CONFIG.tagline)}</text>
  <g class="loc">
    <rect x="${nameX0}" y="206" width="8" height="8" rx="1.5" fill="${p.accent}"/>
    <text x="${nameX0 + 16}" y="214">${escapeXml(CONFIG.location)}  ·  wajdan.is-a.dev</text>
  </g>
</svg>`;
}

// ---------------------------------------------------------------------------
// 2. ABOUT SVG (git log --graph)
// ---------------------------------------------------------------------------
function buildAboutSvg() {
  const W = 860;
  const rowH = 34;
  const H = 74 + CONFIG.commits.length * rowH;
  const p = CONFIG.palette;

  const lineStartY = 66;
  const lineEndY = 66 + (CONFIG.commits.length - 1) * rowH;

  const rows = CONFIG.commits
    .map((c, i) => {
      const y = 66 + i * rowH;
      const delay = (0.25 + i * 0.22).toFixed(2);
      const isHead = i === 0;
      const node = isHead
        ? `<rect x="33" y="${y - 5}" width="10" height="10" rx="2" fill="${p.bg}" stroke="${p.accent}" stroke-width="2"/>`
        : `<rect x="33" y="${y - 5}" width="10" height="10" rx="2" fill="${p.accent}"/>`;
      const refSpan = c.ref ? `<tspan fill="${p.accent}" font-weight="600"> (${escapeXml(c.ref)})</tspan>` : '';
      return `
  <g class="row" style="animation-delay:${delay}s">
    ${node}
    <text class="mono" x="58" y="${y + 4}">
      <tspan fill="${p.muted}">${escapeXml(c.hash)}</tspan>${refSpan}
      <tspan fill="${p.text}">  ${escapeXml(c.msg)}</tspan>
    </text>
    <text class="time" x="${W - 28}" y="${y + 4}" text-anchor="end">${escapeXml(c.time)}</text>
  </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="About git log graph">
  <style>
    .bg { fill: ${p.bg}; stroke: ${p.cardBorder}; stroke-width: 1; }
    .hdr { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 700; fill: ${p.text}; }
    .cmd { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; font-size: 12px; fill: ${p.muted}; }
    .mono { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; font-size: 12.5px; }
    .time { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; font-size: 11.5px; fill: ${p.muted}; }
    .rail { stroke: ${p.r2}; stroke-width: 2; stroke-dasharray: 220; stroke-dashoffset: 220; animation: drawRail 9s ease-in-out infinite; }
    .row { opacity: 0; animation: rowReveal 9s ease-in-out infinite; }
    @keyframes drawRail {
      0%, 5% { stroke-dashoffset: 220; }
      28%, 84% { stroke-dashoffset: 0; }
      95%, 100% { stroke-dashoffset: 220; }
    }
    @keyframes rowReveal {
      0%, 6% { opacity: 0; }
      18%, 84% { opacity: 1; }
      94%, 100% { opacity: 0; }
    }
  </style>
  <rect class="bg" x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10"/>
  <rect x="24" y="21" width="9" height="9" rx="2" fill="${p.accent}"/>
  <text class="hdr" x="40" y="30">about</text>
  <text class="cmd" x="92" y="30">git log --graph</text>
  <line class="rail" x1="38" y1="${lineStartY}" x2="38" y2="${lineEndY}"/>
  ${rows}
</svg>`;
}

// ---------------------------------------------------------------------------
// 3. STACK SVG (ls ~/stack | wc -l) with real inline vector brand icons
// ---------------------------------------------------------------------------
const STACK_ICONS = {
  JavaScript: `<rect x="0" y="0" width="36" height="36" rx="7" fill="#f7df1e"/><text x="20" y="29" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" font-weight="900" fill="#111">JS</text>`,
  TypeScript: `<rect x="0" y="0" width="36" height="36" rx="7" fill="#3178c6"/><text x="20" y="29" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" font-weight="900" fill="#fff">TS</text>`,
  React: `<g transform="translate(18,18)"><circle r="3.2" fill="#61dafb"/><ellipse rx="14" ry="5.5" fill="none" stroke="#61dafb" stroke-width="1.6"/><ellipse rx="14" ry="5.5" fill="none" stroke="#61dafb" stroke-width="1.6" transform="rotate(60)"/><ellipse rx="14" ry="5.5" fill="none" stroke="#61dafb" stroke-width="1.6" transform="rotate(120)"/></g>`,
  'Next.js': `<circle cx="18" cy="18" r="16" fill="#000" stroke="#fff" stroke-width="1.4"/><path d="M12.5 25V11.5l13 16.5M23.5 11.5v9.5" stroke="#fff" stroke-width="2.1" stroke-linecap="round" fill="none"/>`,
  'Node.js': `<polygon points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5" fill="#1b301c" stroke="#5fa04e" stroke-width="1.8"/><text x="18" y="22" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" font-weight="800" fill="#8cc84b">JS</text>`,
  Python: `<path d="M18 5c-6.5 0-6 2.8-6 2.8v3h6.2v1H9.5S6 11.3 6 17.5s3.1 6 3.1 6h1.8v-2.9s-.1-3.1 3-3.1h5.2s2.9.1 2.9-2.8V8.1S22.4 5 18 5zm-2.9 1.8a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2z" fill="#3776ab"/><path d="M18 31c6.5 0 6-2.8 6-2.8v-3h-6.2v-1h8.7s3.5.5 3.5-5.7-3.1-6-3.1-6h-1.8v2.9s.1 3.1-3 3.1h-5.2s-2.9-.1-2.9 2.8v6.6S13.6 31 18 31zm2.9-1.8a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2z" fill="#ffd343"/>`,
  Tailwind: `<path d="M11 16c1.2-4.2 3.8-6.3 7.8-6.3 4.5 0 5.4 3.2 7.5 3.8 1.5.4 2.8-.1 4-1.5-1.2 4.2-3.8 6.3-7.8 6.3-4.5 0-5.4-3.2-7.5-3.8-1.5-.4-2.8.1-4 1.5zm-5 7.5c1.2-4.2 3.8-6.3 7.8-6.3 4.5 0 5.4 3.2 7.5 3.8 1.5.4 2.8-.1 4-1.5-1.2 4.2-3.8 6.3-7.8 6.3-4.5 0-5.4-3.2-7.5-3.8-1.5-.4-2.8.1-4 1.5z" fill="#38bdf8"/>`,
  'Three.js': `<g stroke="#ffffff" stroke-width="1.4" fill="none" stroke-linejoin="round"><polygon points="6,6 30,13 13,30"/><polygon points="6,6 18,9.5 9.5,18"/><polygon points="18,9.5 30,13 21.5,21.5"/><polygon points="9.5,18 21.5,21.5 13,30"/><polygon points="18,9.5 21.5,21.5 9.5,18"/></g>`,
  GSAP: `<rect x="1" y="1" width="34" height="34" rx="8" fill="#0e1f0e" stroke="#88ce02" stroke-width="1.5"/><text x="18" y="22.5" text-anchor="middle" font-family="Arial,sans-serif" font-size="11.5" font-weight="900" fill="#88ce02">GSAP</text>`,
  Git: `<g transform="translate(18,18) rotate(45)"><rect x="-12" y="-12" width="24" height="24" rx="4" fill="#f05032"/></g><circle cx="15" cy="13" r="2.2" fill="#fff"/><circle cx="15" cy="23" r="2.2" fill="#fff"/><circle cx="22" cy="18" r="2.2" fill="#fff"/><path d="M15 13v10M15 15l7 3" stroke="#fff" stroke-width="2" fill="none"/>`,
};

function buildStackSvg() {
  const W = 860;
  const H = 136;
  const p = CONFIG.palette;

  const itemW = 78;
  const startX = 36;
  const items = CONFIG.stack
    .map((s, i) => {
      const x = startX + i * itemW;
      const delay = (0.15 + i * 0.1).toFixed(2);
      const icon = STACK_ICONS[s.name] || '';
      return `
  <g class="item" style="animation-delay:${delay}s">
    <g transform="translate(${x + 15}, 52)">${icon}</g>
    <text class="lbl" x="${x + 33}" y="110" text-anchor="middle">${escapeXml(s.name)}</text>
  </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tech stack">
  <style>
    .bg { fill: ${p.bg}; stroke: ${p.cardBorder}; stroke-width: 1; }
    .hdr { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 700; fill: ${p.text}; }
    .cmd { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; font-size: 12px; fill: ${p.muted}; }
    .lbl { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 11px; fill: ${p.muted}; }
    .item { opacity: 0; animation: popHold 9s ease-in-out infinite; }
    @keyframes popHold {
      0%, 4% { opacity: 0; transform: translateY(6px); }
      16%, 84% { opacity: 1; transform: translateY(0); }
      95%, 100% { opacity: 0; transform: translateY(-4px); }
    }
  </style>
  <rect class="bg" x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10"/>
  <rect x="24" y="21" width="9" height="9" rx="2" fill="${p.accent}"/>
  <text class="hdr" x="40" y="30">stack</text>
  <text class="cmd" x="88" y="30">ls ~/stack | wc -l  ${CONFIG.stack.length}</text>
  ${items}
</svg>`;
}

// ---------------------------------------------------------------------------
// 4. STATS SVG (Stacked contribution-square bar chart)
// ---------------------------------------------------------------------------
function buildStatsSvg() {
  const W = 420;
  const H = 220;
  const p = CONFIG.palette;

  const entries = [
    { label: 'commits', val: CONFIG.stats.commits, segs: 11 },
    { label: 'PRs', val: CONFIG.stats.prs, segs: 6 },
    { label: 'issues', val: CONFIG.stats.issues, segs: 5 },
    { label: 'stars', val: CONFIG.stats.stars, segs: 8 },
    { label: 'repos', val: CONFIG.stats.repos, segs: 6 },
  ];

  const baseY = 180;
  const segH = 8;
  const segGap = 2;
  const barW = 46;
  const colGap = 26;
  const startX = 42;

  const bars = entries
    .map((e, colIdx) => {
      const x = startX + colIdx * (barW + colGap);
      const segRects = [];
      for (let s = 0; s < e.segs; s++) {
        const y = baseY - (s + 1) * (segH + segGap);
        const shade = s >= e.segs - 2 ? p.r4 : s >= e.segs - 5 ? p.r3 : p.r2;
        const delay = (0.15 + colIdx * 0.12 + s * 0.05).toFixed(2);
        segRects.push(
          `<rect class="seg" x="${x}" y="${y}" width="${barW}" height="${segH}" rx="2" fill="${shade}" style="animation-delay:${delay}s"/>`
        );
      }
      const valY = baseY - e.segs * (segH + segGap) - 8;
      return `
  <g>
    ${segRects.join('\n    ')}
    <text class="val" x="${x + barW / 2}" y="${valY}" text-anchor="middle">${e.val.toLocaleString()}</text>
    <text class="lbl" x="${x + barW / 2}" y="198" text-anchor="middle">${e.label}</text>
  </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="GitHub stats">
  <style>
    .bg { fill: ${p.bg}; stroke: ${p.cardBorder}; stroke-width: 1; }
    .hdr { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 700; fill: ${p.text}; }
    .val { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; font-size: 12px; font-weight: 700; fill: ${p.text}; }
    .lbl { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; font-size: 11px; fill: ${p.muted}; }
    .seg { opacity: 0; animation: segRise 8s ease-in-out infinite; }
    @keyframes segRise {
      0%, 5% { opacity: 0; }
      18%, 84% { opacity: 1; }
      94%, 100% { opacity: 0; }
    }
  </style>
  <rect class="bg" x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10"/>
  <rect x="24" y="21" width="9" height="9" rx="2" fill="${p.accent}"/>
  <text class="hdr" x="40" y="30">stats</text>
  ${bars}
</svg>`;
}

// ---------------------------------------------------------------------------
// 5. LANGUAGES SVG (10x10 waffle chart of contribution squares)
// ---------------------------------------------------------------------------
function buildLanguagesSvg() {
  const W = 420;
  const H = 220;
  const p = CONFIG.palette;

  // Build 100-cell color array
  const cells = [];
  for (const lang of CONFIG.languages) {
    for (let i = 0; i < lang.pct && cells.length < 100; i++) {
      cells.push(lang.color);
    }
  }
  while (cells.length < 100) cells.push(p.empty);

  const cell = 12;
  const gap = 3;
  const x0 = 28;
  const y0 = 52;
  const rects = [];
  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const x = x0 + c * (cell + gap);
    const y = y0 + r * (cell + gap);
    const delay = (0.1 + i * 0.015).toFixed(2);
    rects.push(
      `<rect class="sq" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${cells[i]}" style="animation-delay:${delay}s"/>`
    );
  }

  const legend = CONFIG.languages
    .map((l, idx) => {
      const y = 66 + idx * 28;
      return `
  <g>
    <rect x="206" y="${y - 9}" width="10" height="10" rx="2" fill="${l.color}"/>
    <text class="lname" x="224" y="${y}">${escapeXml(l.name)}</text>
    <text class="lpct" x="${W - 26}" y="${y}" text-anchor="end">${l.pct}.0%</text>
  </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Top languages">
  <style>
    .bg { fill: ${p.bg}; stroke: ${p.cardBorder}; stroke-width: 1; }
    .hdr { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 700; fill: ${p.text}; }
    .lname { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; font-size: 12px; fill: ${p.text}; }
    .lpct { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; font-size: 12px; fill: ${p.muted}; }
    .sq { opacity: 0; animation: cellPop 8s ease-in-out infinite; }
    @keyframes cellPop {
      0%, 4% { opacity: 0; }
      16%, 84% { opacity: 1; }
      94%, 100% { opacity: 0; }
    }
  </style>
  <rect class="bg" x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10"/>
  <rect x="24" y="21" width="9" height="9" rx="2" fill="${p.accent}"/>
  <text class="hdr" x="40" y="30">languages</text>
  ${rects.join('\n  ')}
  ${legend}
</svg>`;
}

// ---------------------------------------------------------------------------
// 6. STREAK SVG (Crimson contribution heatmap)
// ---------------------------------------------------------------------------
function buildStreakSvg() {
  const W = 860;
  const H = 178;
  const p = CONFIG.palette;

  const cols = 50;
  const rows = 7;
  const cell = 12;
  const gap = 3;
  const x0 = 64;
  const y0 = 62;

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthLabels = months
    .map((m, i) => `<text class="lbl" x="${x0 + Math.round((i * cols) / 12) * (cell + gap)}" y="52">${m}</text>`)
    .join('\n  ');

  const rects = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      // Deterministic organic-looking contribution pattern
      const seed = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
      const frac = seed - Math.floor(seed);
      const wave = c > 28 && c < 46 ? 0.25 : 0;
      const v = frac + wave;
      const lvl = v > 0.88 ? 4 : v > 0.68 ? 3 : v > 0.45 ? 2 : v > 0.25 ? 1 : 0;
      const x = x0 + c * (cell + gap);
      const y = y0 + r * (cell + gap);
      const delay = (0.05 + c * 0.04).toFixed(2);
      rects.push(
        `<rect class="sq" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${colorForLevel(lvl)}" style="animation-delay:${delay}s"/>`
      );
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Contribution streak">
  <style>
    .bg { fill: ${p.bg}; stroke: ${p.cardBorder}; stroke-width: 1; }
    .hdr { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 700; fill: ${p.text}; }
    .lbl { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; font-size: 10.5px; fill: ${p.muted}; }
    .sq { opacity: 0; animation: sweep 9s ease-in-out infinite; }
    @keyframes sweep {
      0%, 3% { opacity: 0; }
      14%, 84% { opacity: 1; }
      95%, 100% { opacity: 0; }
    }
  </style>
  <rect class="bg" x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10"/>
  <rect x="24" y="21" width="9" height="9" rx="2" fill="${p.accent}"/>
  <text class="hdr" x="40" y="30">streak</text>
  ${monthLabels}
  <text class="lbl" x="28" y="${y0 + 1 * (cell + gap) + 10}">Mon</text>
  <text class="lbl" x="28" y="${y0 + 3 * (cell + gap) + 10}">Wed</text>
  <text class="lbl" x="28" y="${y0 + 5 * (cell + gap) + 10}">Fri</text>
  ${rects.join('\n  ')}
</svg>`;
}

// ---------------------------------------------------------------------------
// 7. PROJECTS SVG (gh repo list --pinned)
// ---------------------------------------------------------------------------
function buildProjectsSvg() {
  const W = 860;
  const H = 286;
  const p = CONFIG.palette;

  const cardW = 398;
  const cardH = 104;
  const gapX = 16;
  const gapY = 14;
  const x0 = 24;
  const y0 = 52;

  const cards = CONFIG.projects
    .map((proj, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = x0 + col * (cardW + gapX);
      const y = y0 + row * (cardH + gapY);
      const delay = (0.2 + i * 0.18).toFixed(2);

      const sqs = proj.intensity
        .map(
          (lvl, k) =>
            `<rect x="${x + cardW - 56 + k * 11}" y="${y + 16}" width="8" height="8" rx="1.5" fill="${colorForLevel(lvl)}"/>`
        )
        .join('');

      const tags = proj.tags
        .map((t, k) => `<text class="tag" x="${x + 110 + k * 56}" y="${y + 88}">${escapeXml(t)}</text>`)
        .join('');

      // Simple 2-line wrap at ~50 chars
      const words = proj.desc.split(' ');
      let line1 = '';
      let line2 = '';
      for (const w of words) {
        if ((line1 + ' ' + w).trim().length <= 50) line1 = (line1 + ' ' + w).trim();
        else line2 = (line2 + ' ' + w).trim();
      }

      return `
  <g class="card" style="animation-delay:${delay}s">
    <rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="8" fill="#0b0f14" stroke="${p.cardBorder}" stroke-width="1"/>
    <text class="rname" x="${x + 16}" y="${y + 25}">${escapeXml(proj.name)}</text>
    <rect x="${x + 16 + proj.name.length * 8.2 + 10}" y="${y + 13}" width="44" height="16" rx="8" fill="none" stroke="${p.cardBorder}"/>
    <text class="pub" x="${x + 16 + proj.name.length * 8.2 + 32}" y="${y + 24}" text-anchor="middle">Public</text>
    ${sqs}
    <text class="desc" x="${x + 16}" y="${y + 49}">${escapeXml(line1)}</text>
    <text class="desc" x="${x + 16}" y="${y + 65}">${escapeXml(line2)}</text>
    <rect x="${x + 16}" y="${y + 79}" width="8" height="8" rx="2" fill="${p.accent}"/>
    <text class="lang" x="${x + 30}" y="${y + 88}">${escapeXml(proj.lang)}</text>
    ${tags}
  </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Pinned projects">
  <style>
    .bg { fill: ${p.bg}; stroke: ${p.cardBorder}; stroke-width: 1; }
    .hdr { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 700; fill: ${p.text}; }
    .cmd { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; font-size: 12px; fill: ${p.muted}; }
    .rname { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; font-size: 13.5px; font-weight: 700; fill: ${p.accent}; }
    .pub { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; font-size: 10px; fill: ${p.muted}; }
    .desc { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 12px; fill: ${p.muted}; }
    .lang { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; font-size: 11px; fill: ${p.text}; }
    .tag { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; font-size: 10.5px; fill: ${p.muted}; }
    .card { opacity: 0; animation: cardIn 9s ease-in-out infinite; }
    @keyframes cardIn {
      0%, 5% { opacity: 0; }
      18%, 84% { opacity: 1; }
      94%, 100% { opacity: 0; }
    }
  </style>
  <rect class="bg" x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10"/>
  <rect x="24" y="21" width="9" height="9" rx="2" fill="${p.accent}"/>
  <text class="hdr" x="40" y="30">projects</text>
  <text class="cmd" x="108" y="30">gh repo list --pinned</text>
  ${cards}
</svg>`;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  await fetchLiveStats();
  fs.writeFileSync(path.join(OUT_DIR, 'hero.svg'), buildHeroSvg(), 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'about.svg'), buildAboutSvg(), 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'stack.svg'), buildStackSvg(), 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'stats.svg'), buildStatsSvg(), 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'languages.svg'), buildLanguagesSvg(), 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'streak.svg'), buildStreakSvg(), 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'projects.svg'), buildProjectsSvg(), 'utf8');
  console.log('Generated 7 animated SVGs in', OUT_DIR);
}

main();
