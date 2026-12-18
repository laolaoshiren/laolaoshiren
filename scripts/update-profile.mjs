#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ASSETS_DIR = path.join(ROOT, "assets");

const USERNAME = process.env.GITHUB_USERNAME || "laolaoshiren";

const FEATURED_PROJECTS = [
  {
    name: "claude-code-skills-zh",
    title: "claude-code-skills-zh",
    kicker: "MAIN · 长期维护",
    line1: "面向中文开发者的 Claude Code / Codex / Cursor",
    line2: "Skills 精选集：479+ 核验资源与 22 个原创中文技能",
    tags: ["Skills", "MCP", "一键安装"],
    liveLabel: "claude-skills.bt199.com",
    accentDark: "#a78bfa",
    accentLight: "#6d28d9",
    glowDark: "#7c3aed",
    glowLight: "#ede9fe",
    icon: "sparkles",
    langFallback: "Python",
  },
  {
    name: "ai-hot",
    title: "ai-hot",
    kicker: "LIVE · 每 6h 自动更新",
    line1: "面向中文用户的 AI 工具、模型、Agent 与资讯导航",
    line2: "GitHub + 网站双向信息流，打开即看最新动态",
    tags: ["AI 热榜", "自动同步", "在线浏览"],
    liveLabel: "aihot.bt199.com",
    accentDark: "#fb923c",
    accentLight: "#c2410c",
    glowDark: "#ea580c",
    glowLight: "#ffedd5",
    icon: "trend",
    langFallback: "Python",
  },
];

const LANG_COLORS = {
  JavaScript: { dark: "#facc15", light: "#ca8a04" },
  Python: { dark: "#38bdf8", light: "#0284c7" },
  TypeScript: { dark: "#60a5fa", light: "#2563eb" },
  PowerShell: { dark: "#a78bfa", light: "#6d28d9" },
  Vue: { dark: "#34d399", light: "#059669" },
  Shell: { dark: "#4ade80", light: "#16a34a" },
  Go: { dark: "#22d3ee", light: "#0891b2" },
  HTML: { dark: "#fb923c", light: "#ea580c" },
  CSS: { dark: "#c084fc", light: "#7e22ce" },
  Other: { dark: "#94a3b8", light: "#64748b" },
};

const GRAPHQL_QUERY = `
query($login: String!) {
  user(login: $login) {
    login
    name
    followers { totalCount }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
          }
        }
      }
    }
    repositories(first: 100, privacy: PUBLIC, ownerAffiliations: OWNER) {
      totalCount
      nodes {
        name
        isFork
        isArchived
        stargazerCount
        forkCount
        homepageUrl
        url
        pushedAt
        primaryLanguage { name color }
        licenseInfo { spdxId }
      }
    }
  }
}
`;

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function fmtNum(n) {
  return Number(n || 0).toLocaleString("en-US");
}

function visualTextWidth(text, fontSize) {
  let w = 0;
  for (const ch of String(text)) {
    const code = ch.codePointAt(0);
    if (
      (code >= 0x2e80 && code <= 0x9fff) ||
      (code >= 0xf900 && code <= 0xfaff) ||
      (code >= 0xff00 && code <= 0xff60) ||
      (code >= 0xffe0 && code <= 0xffe6)
    ) {
      w += fontSize * 1.02;
    } else if (ch === " ") {
      w += fontSize * 0.32;
    } else if ("iljtI1!.,:;|".includes(ch)) {
      w += fontSize * 0.34;
    } else if ("mwMW@".includes(ch)) {
      w += fontSize * 0.85;
    } else if (code >= 0x41 && code <= 0x5a) {
      w += fontSize * 0.68;
    } else {
      w += fontSize * 0.56;
    }
  }
  return w;
}

function getTheme(mode) {
  if (mode === "dark") {
    return {
      mode: "dark",
      bgA: "#0b1020",
      bgB: "#11172b",
      bgC: "#091221",
      surface: "#0f172a",
      surfaceAlt: "#162036",
      surfaceOp: "0.86",
      panelTop: "#1a253d",
      dotColor: "#94a3b8",
      dotOp: "0.14",
      border: "#25324b",
      borderFrameA: "#8b5cf6",
      borderFrameB: "#334155",
      borderFrameC: "#06b6d4",
      borderOp: "0.52",
      text: "#f8fafc",
      textSecondary: "#cbd5e1",
      textMuted: "#94a3b8",
      textSubtle: "#64748b",
      titleGradA: "#ffffff",
      titleGradB: "#e2e8f0",
      titleGradC: "#c4b5fd",
      violet: "#a78bfa",
      violetBg: "#2e1065",
      violetBgOp: "0.42",
      violetBorder: "#7c3aed",
      cyan: "#38bdf8",
      emerald: "#34d399",
      emeraldBg: "#064e3b",
      amber: "#fbbf24",
      gridLine: "#1e293b",
      barMuted: "#26334d",
      barGradA: "#38bdf8",
      barGradB: "#8b5cf6",
      tagBg: "#172033",
      tagBorder: "#2b3a55",
      tagText: "#cbd5e1",
      auraA: "#7c3aed",
      auraAOp: "0.30",
      auraB: "#06b6d4",
      auraBOp: "0.24",
      btnBg: "#11192c",
      btnBorder: "#2c3b57",
      btnText: "#e2e8f0",
      btnPrimaryA: "#6d28d9",
      btnPrimaryB: "#0284c7",
      btnPrimaryText: "#ffffff",
      btnPrimaryBorder: "#8b5cf6",
      dividerFade: "#6366f1",
      dividerCyan: "#06b6d4",
      termCmd: "#e2e8f0",
      termKey: "#38bdf8",
      termVal: "#a78bfa",
      termOk: "#34d399",
      termComment: "#64748b",
    };
  }
  return {
    mode: "light",
    bgA: "#ffffff",
    bgB: "#f8fafc",
    bgC: "#f1f5f9",
    surface: "#ffffff",
    surfaceAlt: "#f8fafc",
    surfaceOp: "0.94",
    panelTop: "#f1f5f9",
    dotColor: "#64748b",
    dotOp: "0.14",
    border: "#e2e8f0",
    borderFrameA: "#a78bfa",
    borderFrameB: "#cbd5e1",
    borderFrameC: "#38bdf8",
    borderOp: "0.75",
    text: "#0f172a",
    textSecondary: "#334155",
    textMuted: "#64748b",
    textSubtle: "#94a3b8",
    titleGradA: "#0f172a",
    titleGradB: "#1e293b",
    titleGradC: "#5b21b6",
    violet: "#6d28d9",
    violetBg: "#ede9fe",
    violetBgOp: "0.9",
    violetBorder: "#c4b5fd",
    cyan: "#0284c7",
    emerald: "#059669",
    emeraldBg: "#d1fae5",
    amber: "#d97706",
    gridLine: "#e2e8f0",
    barMuted: "#e2e8f0",
    barGradA: "#0ea5e9",
    barGradB: "#7c3aed",
    tagBg: "#f1f5f9",
    tagBorder: "#cbd5e1",
    tagText: "#334155",
    auraA: "#c4b5fd",
    auraAOp: "0.42",
    auraB: "#bae6fd",
    auraBOp: "0.45",
    btnBg: "#ffffff",
    btnBorder: "#cbd5e1",
    btnText: "#1e293b",
    btnPrimaryA: "#6d28d9",
    btnPrimaryB: "#0284c7",
    btnPrimaryText: "#ffffff",
    btnPrimaryBorder: "#6d28d9",
    dividerFade: "#7c3aed",
    dividerCyan: "#0284c7",
    termCmd: "#0f172a",
    termKey: "#0284c7",
    termVal: "#6d28d9",
    termOk: "#059669",
    termComment: "#94a3b8",
  };
}

const FONT_CSS = `
.sans { font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif; }
.mono { font-family: "JetBrains Mono", "Cascadia Code", "Fira Code", Consolas, "SFMono-Regular", monospace; }
`;

async function loadData() {
  const inputIdx = process.argv.indexOf("--input");
  if (inputIdx !== -1 && process.argv[inputIdx + 1]) {
    const raw = fs.readFileSync(process.argv[inputIdx + 1], "utf8").replace(/^\uFEFF/, "");
    return JSON.parse(raw);
  }

  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "laolaoshiren-profile-updater",
      },
      body: JSON.stringify({
        query: GRAPHQL_QUERY,
        variables: { login: USERNAME },
      }),
    });
    if (!res.ok) {
      throw new Error(`GitHub GraphQL HTTP ${res.status}: ${await res.text()}`);
    }
    const json = await res.json();
    if (json.errors?.length) {
      throw new Error(`GitHub GraphQL error: ${JSON.stringify(json.errors)}`);
    }
    return json;
  }

  // Fallback for local runs with gh CLI authenticated
  const out = execFileSync(
    "gh",
    ["api", "graphql", "-f", `query=${GRAPHQL_QUERY}`, "-f", `login=${USERNAME}`],
    { encoding: "utf8" }
  );
  return JSON.parse(out);
}

function computeStats(payload) {
  const user = payload.data.user;
  const origRepos = user.repositories.nodes.filter((r) => !r.isFork);
  const totalStars = origRepos.reduce((s, r) => s + (r.stargazerCount || 0), 0);
  const totalForks = origRepos.reduce((s, r) => s + (r.forkCount || 0), 0);

  const repoMap = Object.fromEntries(
    user.repositories.nodes.map((r) => [r.name, r])
  );

  // Language distribution by count of original repos with a primaryLanguage
  const langCounts = {};
  for (const r of origRepos) {
    const lang = r.primaryLanguage?.name;
    if (!lang) continue;
    langCounts[lang] = (langCounts[lang] || 0) + 1;
  }
  const langEntries = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const totalLangRepos = langEntries.reduce((s, [, c]) => s + c, 0);

  // Contribution calendar analytics
  const cal = user.contributionsCollection.contributionCalendar;
  const days = cal.weeks.flatMap((w) => w.contributionDays);
  const activeDays = days.filter((d) => d.contributionCount > 0).length;

  let longestStreak = 0;
  let running = 0;
  for (const d of days) {
    if (d.contributionCount > 0) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].contributionCount > 0) {
      currentStreak += 1;
    } else if (i === days.length - 1) {
      // Allow today to have 0 commits yet without breaking yesterday's streak
      continue;
    } else {
      break;
    }
  }

  // Monthly contributions for the last 12 calendar months
  const monthBuckets = new Map();
  for (const d of days) {
    const m = d.date.slice(0, 7);
    monthBuckets.set(m, (monthBuckets.get(m) || 0) + d.contributionCount);
  }
  const months = Array.from(monthBuckets.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-12)
    .map(([ym, count]) => ({
      ym,
      label: ym.slice(5),
      yearShort: ym.slice(2, 4),
      count,
    }));

  const updatedDate =
    process.env.PROFILE_UPDATED_DATE ||
    new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);

  return {
    login: user.login,
    displayName: user.name || "老实人",
    followers: user.followers?.totalCount || 0,
    origRepoCount: origRepos.length,
    totalStars,
    totalForks,
    totalContributions: cal.totalContributions || 0,
    totalCommits: user.contributionsCollection.totalCommitContributions || 0,
    totalPRs: user.contributionsCollection.totalPullRequestContributions || 0,
    totalIssues: user.contributionsCollection.totalIssueContributions || 0,
    activeDays,
    totalCalendarDays: days.length,
    longestStreak,
    currentStreak,
    months,
    langEntries,
    totalLangRepos,
    repoMap,
    updatedDate,
  };
}

function renderHero(stats, mode) {
  const t = getTheme(mode);
  const p = `hero-${mode}`;
  const pills = [
    { label: "AI Tools", w: 82 },
    { label: "Claude Code / Skills", w: 158 },
    { label: "Automation", w: 102 },
    { label: "Open Source", w: 104 },
  ];
  let px = 0;
  const pillSvg = pills
    .map((pill) => {
      const node = `
      <rect x="${px}" y="0" width="${pill.w}" height="28" rx="8" fill="${t.tagBg}" stroke="${t.tagBorder}" stroke-width="1"/>
      <text x="${px + pill.w / 2}" y="18.5" text-anchor="middle" class="mono" font-size="12" font-weight="600" fill="${t.tagText}">${esc(pill.label)}</text>`;
      px += pill.w + 9;
      return node;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 304" width="1200" height="304" role="img" aria-labelledby="${p}-title ${p}-desc">
  <title id="${p}-title">老实人实验室 · laolaoshiren</title>
  <desc id="${p}-desc">专注 AI Agent 工具链、自动化工作流与量化交易运行时，长期交付开源项目与实用工具。</desc>
  <defs>
    <linearGradient id="${p}-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${t.bgA}"/>
      <stop offset="52%" stop-color="${t.bgB}"/>
      <stop offset="100%" stop-color="${t.bgC}"/>
    </linearGradient>
    <radialGradient id="${p}-glowA" cx="20%" cy="20%" r="54%">
      <stop offset="0%" stop-color="${t.auraA}" stop-opacity="${t.auraAOp}"/>
      <stop offset="100%" stop-color="${t.auraA}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${p}-glowB" cx="84%" cy="78%" r="48%">
      <stop offset="0%" stop-color="${t.auraB}" stop-opacity="${t.auraBOp}"/>
      <stop offset="100%" stop-color="${t.auraB}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${p}-frame" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${t.borderFrameA}" stop-opacity="${t.borderOp}"/>
      <stop offset="50%" stop-color="${t.borderFrameB}" stop-opacity="${mode === "dark" ? "0.35" : "0.75"}"/>
      <stop offset="100%" stop-color="${t.borderFrameC}" stop-opacity="${t.borderOp}"/>
    </linearGradient>
    <linearGradient id="${p}-titleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.titleGradA}"/>
      <stop offset="65%" stop-color="${t.titleGradB}"/>
      <stop offset="100%" stop-color="${t.titleGradC}"/>
    </linearGradient>
    <linearGradient id="${p}-accentBar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.borderFrameA}"/>
      <stop offset="50%" stop-color="${t.borderFrameC}"/>
      <stop offset="100%" stop-color="${t.emerald}"/>
    </linearGradient>
    <pattern id="${p}-dots" width="26" height="26" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.15" fill="${t.dotColor}" fill-opacity="${t.dotOp}"/>
    </pattern>
    <clipPath id="${p}-clip">
      <rect x="2" y="2" width="1196" height="300" rx="22"/>
    </clipPath>
    <style>${FONT_CSS}
      .${p}-auraA { animation: ${p}-driftA 10s ease-in-out infinite alternate; }
      .${p}-auraB { animation: ${p}-driftB 12s ease-in-out infinite alternate; }
      .${p}-pulse { animation: ${p}-pulseAnim 2.4s ease-in-out infinite; }
      .${p}-cursor { animation: ${p}-blink 1.15s steps(2, start) infinite; }
      @keyframes ${p}-driftA { from { transform: translate(0px, 0px); } to { transform: translate(22px, 12px); } }
      @keyframes ${p}-driftB { from { transform: translate(0px, 0px); } to { transform: translate(-20px, -12px); } }
      @keyframes ${p}-pulseAnim { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
      @keyframes ${p}-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
    </style>
  </defs>

  <g clip-path="url(#${p}-clip)">
    <rect x="0" y="0" width="1200" height="304" fill="url(#${p}-bg)"/>
    <rect x="0" y="0" width="1200" height="304" fill="url(#${p}-dots)"/>
    <g class="${p}-auraA">
      <circle cx="240" cy="58" r="320" fill="url(#${p}-glowA)"/>
    </g>
    <g class="${p}-auraB">
      <circle cx="1010" cy="255" r="290" fill="url(#${p}-glowB)"/>
    </g>
    <!-- Subtle top accent beam -->
    <rect x="0" y="0" width="1200" height="3" fill="url(#${p}-accentBar)" opacity="${mode === "dark" ? "0.78" : "0.68"}"/>
  </g>
  <rect x="2" y="2" width="1196" height="300" rx="22" fill="none" stroke="url(#${p}-frame)" stroke-width="1.5"/>

  <!-- Left column: Identity -->
  <g transform="translate(56, 46)">
    <!-- Status eyebrow -->
    <rect x="0" y="0" width="278" height="30" rx="15" fill="${t.violetBg}" fill-opacity="${t.violetBgOp}" stroke="${t.violetBorder}" stroke-opacity="${mode === "dark" ? "0.55" : "0.8"}" stroke-width="1"/>
    <circle class="${p}-pulse" cx="16" cy="15" r="4" fill="${t.emerald}"/>
    <text x="29" y="19.5" class="mono" font-size="12" font-weight="600" fill="${t.violet}">老实人实验室 · laolaoshiren</text>

    <!-- Main headline -->
    <text x="0" y="88" class="sans" font-size="44" font-weight="800" fill="url(#${p}-titleGrad)">你好，我是老实人</text>
    <text x="0" y="130" class="sans" font-size="22" font-weight="700" fill="${t.cyan}">做实用、顺手、能长期维护的 AI 工具</text>

    <!-- Concise value proposition -->
    <text x="0" y="164" class="sans" font-size="15.5" font-weight="400" fill="${t.textSecondary}">平时折腾 AI 工作流与自动化站点，重点只打磨少数拿得出手的作品</text>

    <!-- Tech pills -->
    <g transform="translate(0, 190)">
      ${pillSvg}
    </g>
  </g>

  <!-- Right column: Terminal summary card -->
  <g transform="translate(724, 42)">
    <rect x="0" y="0" width="424" height="220" rx="16" fill="${t.surface}" fill-opacity="${t.surfaceOp}" stroke="${t.border}" stroke-width="1.2"/>
    <path d="M16,0 H408 A16,16 0 0 1 424,16 V38 H0 V16 A16,16 0 0 1 16,0 Z" fill="${t.panelTop}"/>
    <line x1="0" y1="38" x2="424" y2="38" stroke="${t.border}" stroke-width="1"/>
    <circle cx="22" cy="19" r="5" fill="#f87171"/>
    <circle cx="38" cy="19" r="5" fill="#fbbf24"/>
    <circle cx="54" cy="19" r="5" fill="#34d399"/>
    <text x="212" y="23" text-anchor="middle" class="mono" font-size="11.5" fill="${t.textMuted}">laolaoshiren@lab ~</text>

    <text x="22" y="68" class="mono" font-size="12" fill="${t.termComment}"># 实时概况</text>
    <text x="22" y="96" class="mono" font-size="12.5" fill="${t.termKey}">stars</text>
    <text x="108" y="96" class="mono" font-size="12.5" fill="${t.textMuted}">→</text>
    <text x="130" y="96" class="mono" font-size="12.5" font-weight="700" fill="${t.amber}">${fmtNum(stats.totalStars)}</text>
    <text x="210" y="96" class="mono" font-size="12" fill="${t.textMuted}">(${fmtNum(stats.totalForks)} forks)</text>

    <text x="22" y="124" class="mono" font-size="12.5" fill="${t.termKey}">contrib</text>
    <text x="108" y="124" class="mono" font-size="12.5" fill="${t.textMuted}">→</text>
    <text x="130" y="124" class="mono" font-size="12.5" font-weight="700" fill="${t.termVal}">${fmtNum(stats.totalContributions)}</text>
    <text x="210" y="124" class="sans" font-size="12" fill="${t.textMuted}">近一年贡献</text>

    <text x="22" y="152" class="mono" font-size="12.5" fill="${t.termKey}">focus</text>
    <text x="108" y="152" class="mono" font-size="12.5" fill="${t.textMuted}">→</text>
    <text x="130" y="152" class="sans" font-size="12.5" font-weight="600" fill="${t.termCmd}">Skills 中文精选 · AI 热榜</text>

    <line x1="22" y1="176" x2="402" y2="176" stroke="${t.border}" stroke-width="1"/>
    <text x="22" y="199" class="mono" font-size="12" fill="${t.termOk}">✓</text>
    <text x="40" y="199" class="mono" font-size="12" fill="${t.cyan}">bt199.com</text>
    <rect class="${p}-cursor" x="116" y="187" width="7" height="14" rx="1.5" fill="${t.cyan}"/>
    <text x="402" y="199" text-anchor="end" class="sans" font-size="11.5" fill="${t.textMuted}">持续更新中</text>
  </g>
</svg>
`;
}

function renderButton({ id, label, width, icon, primary, mode }) {
  const t = getTheme(mode);
  const bg = primary ? `url(#${id}-bg)` : t.btnBg;
  const stroke = primary ? t.btnPrimaryBorder : t.btnBorder;
  const fg = primary ? t.btnPrimaryText : t.btnText;
  const iconColor = primary ? "#e0e7ff" : t.cyan;

  const iconPaths = {
    globe: `<circle cx="9" cy="9" r="6.8" fill="none" stroke="${iconColor}" stroke-width="1.5"/><path d="M2.5 9h13M9 2.2c2.1 2 2.1 11.6 0 13.6M9 2.2c-2.1 2-2.1 11.6 0 13.6" fill="none" stroke="${iconColor}" stroke-width="1.35"/>`,
    layers: `<path d="M9 2.5L2.5 6l6.5 3.5L15.5 6 9 2.5z" fill="none" stroke="${iconColor}" stroke-width="1.5" stroke-linejoin="round"/><path d="M2.5 9.5L9 13l6.5-3.5M2.5 12.8L9 16.2l6.5-3.4" fill="none" stroke="${iconColor}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`,
    flame: `<path d="M9.6 2.2c.2 2.2-1.4 3.4-2.2 4.6-.7 1.1-.8 2.1-.5 2.9-.8-.4-1.3-1.2-1.5-2.1C4 9 3.6 10.7 4.2 12.3a4.8 4.8 0 0 0 9.1-.8c.4-2.5-.9-4.7-2-6.1-.4-.5-.9-1.5-1.7-3.2z" fill="none" stroke="${iconColor}" stroke-width="1.5" stroke-linejoin="round"/>`,
    code: `<path d="M6.4 5.2L2.8 9l3.6 3.8M11.6 5.2L15.2 9l-3.6 3.8M9.9 3.8L8.1 14.2" fill="none" stroke="${iconColor}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  };

  const textW = visualTextWidth(label, 14.5);
  const groupW = 24 + textW;
  const startX = (width - groupW) / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 44" width="${width}" height="44" role="img" aria-label="${esc(label)}">
  <defs>
    ${primary ? `<linearGradient id="${id}-bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${t.btnPrimaryA}"/><stop offset="100%" stop-color="${t.btnPrimaryB}"/></linearGradient>` : ""}
    <style>${FONT_CSS}</style>
  </defs>
  <rect x="1" y="1" width="${width - 2}" height="42" rx="12" fill="${bg}" stroke="${stroke}" stroke-width="1.2"/>
  <g transform="translate(${startX.toFixed(1)}, 13)">
    ${iconPaths[icon] || ""}
  </g>
  <text x="${(startX + 25).toFixed(1)}" y="27" class="sans" font-size="14.5" font-weight="600" fill="${fg}">${esc(label)}</text>
</svg>
`;
}

function renderDivider(mode) {
  const t = getTheme(mode);
  const id = `div-${mode}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 18" width="1200" height="18" role="presentation">
  <defs>
    <linearGradient id="${id}-g" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.dividerFade}" stop-opacity="0"/>
      <stop offset="30%" stop-color="${t.dividerFade}" stop-opacity="${mode === "dark" ? "0.48" : "0.35"}"/>
      <stop offset="50%" stop-color="${t.dividerCyan}" stop-opacity="${mode === "dark" ? "0.7" : "0.48"}"/>
      <stop offset="70%" stop-color="${t.dividerFade}" stop-opacity="${mode === "dark" ? "0.48" : "0.35"}"/>
      <stop offset="100%" stop-color="${t.dividerFade}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect x="20" y="8" width="1160" height="1.5" rx="1" fill="url(#${id}-g)"/>
</svg>
`;
}

function projectIconSvg(kind, color) {
  switch (kind) {
    case "sparkles":
      return `<path d="M12 3l1.8 4.8L18.6 9.6l-4.8 1.8L12 16.2l-1.8-4.8L5.4 9.6l4.8-1.8L12 3z" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" fill="${color}"/>`;
    case "trend":
    default:
      return `<path d="M12.6 2.8c.3 3-1.8 4.5-2.8 6.1-.8 1.4-1 2.7-.6 3.9-1-.5-1.7-1.6-1.9-2.8C5.4 11.8 4.9 14.1 5.7 16.2a6.4 6.4 0 0 0 12.1-1c.5-3.4-1.2-6.3-2.6-8.2-.6-.8-1.3-2.1-2.6-4.2z" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/>`;
  }
}

function renderProjectCard(proj, repo, mode) {
  const t = getTheme(mode);
  const id = `card-${proj.name}-${mode}`;
  const accent = mode === "dark" ? proj.accentDark : proj.accentLight;
  const glow = mode === "dark" ? proj.glowDark : proj.glowLight;
  const stars = repo?.stargazerCount ?? 0;
  const forks = repo?.forkCount ?? 0;
  const lang = repo?.primaryLanguage?.name || proj.langFallback;
  const langDot = (LANG_COLORS[lang] || LANG_COLORS.Other)[mode];

  // Compact tag pills at y=148
  let tx = 28;
  const tagsSvg = proj.tags
    .map((tag) => {
      const w = Math.ceil(visualTextWidth(tag, 12.5) + 22);
      const s = `<rect x="${tx}" y="0" width="${w}" height="24" rx="6" fill="${t.tagBg}" stroke="${t.tagBorder}" stroke-width="1"/>
      <text x="${tx + w / 2}" y="16" text-anchor="middle" class="sans" font-size="12" font-weight="500" fill="${t.tagText}">${esc(tag)}</text>`;
      tx += w + 8;
      return s;
    })
    .join("");

  // Right-side star/fork badge
  const metricParts = [];
  if (stars > 0) metricParts.push(`★ ${fmtNum(stars)}`);
  if (forks > 0) metricParts.push(`⑂ ${fmtNum(forks)}`);
  const metricLabel = metricParts.length ? metricParts.join("  ·  ") : proj.liveLabel;
  const metricW = Math.max(82, Math.ceil(visualTextWidth(metricLabel, 12.5) + 24));
  const metricColor = stars > 0 ? t.amber : accent;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 584 202" width="584" height="202" role="img" aria-labelledby="${id}-t ${id}-d">
  <title id="${id}-t">${esc(proj.title)}</title>
  <desc id="${id}-d">${esc(proj.line1)} ${esc(proj.line2)}</desc>
  <defs>
    <linearGradient id="${id}-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${t.bgB}"/>
      <stop offset="100%" stop-color="${t.bgC}"/>
    </linearGradient>
    <radialGradient id="${id}-glow" cx="92%" cy="10%" r="55%">
      <stop offset="0%" stop-color="${glow}" stop-opacity="${mode === "dark" ? "0.22" : "0.75"}"/>
      <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="${id}-clip">
      <rect x="1.5" y="1.5" width="581" height="199" rx="18"/>
    </clipPath>
    <style>${FONT_CSS}</style>
  </defs>

  <g clip-path="url(#${id}-clip)">
    <rect x="0" y="0" width="584" height="202" fill="url(#${id}-bg)"/>
    <rect x="0" y="0" width="584" height="202" fill="url(#${id}-glow)"/>
    <rect x="0" y="0" width="584" height="3" fill="${accent}" opacity="${mode === "dark" ? "0.72" : "0.62"}"/>
  </g>
  <rect x="1.5" y="1.5" width="581" height="199" rx="18" fill="none" stroke="${t.border}" stroke-width="1.3"/>

  <!-- Icon badge -->
  <rect x="28" y="26" width="42" height="42" rx="12" fill="${t.surfaceAlt}" stroke="${accent}" stroke-opacity="${mode === "dark" ? "0.42" : "0.35"}" stroke-width="1.2"/>
  <g transform="translate(37, 35)">
    ${projectIconSvg(proj.icon, accent)}
  </g>

  <!-- Kicker & Title -->
  <text x="84" y="40" class="mono" font-size="11" font-weight="600" letter-spacing="0.6" fill="${accent}">${esc(proj.kicker)}</text>
  <text x="84" y="65" class="mono" font-size="21" font-weight="700" fill="${t.text}">${esc(proj.title)}</text>

  <!-- Metric pill top-right -->
  <rect x="${556 - metricW}" y="28" width="${metricW}" height="28" rx="8" fill="${t.surface}" fill-opacity="${t.surfaceOp}" stroke="${t.border}" stroke-width="1"/>
  <text x="${556 - metricW / 2}" y="46.5" text-anchor="middle" class="mono" font-size="12.5" font-weight="700" fill="${metricColor}">${esc(metricLabel)}</text>

  <!-- Two crisp Chinese description lines -->
  <text x="28" y="102" class="sans" font-size="15.5" font-weight="500" fill="${t.textSecondary}">${esc(proj.line1)}</text>
  <text x="28" y="126" class="sans" font-size="15" font-weight="400" fill="${t.textMuted}">${esc(proj.line2)}</text>

  <!-- Bottom tags -->
  <g transform="translate(0, 152)">
    ${tagsSvg}
  </g>

  <!-- Bottom right: primary language + live marker -->
  <g transform="translate(556, 168)">
    <text x="0" y="0" text-anchor="end" class="mono" font-size="12.5" font-weight="600" fill="${t.textSecondary}">${esc(lang)}</text>
    <circle cx="${-(visualTextWidth(lang, 12.5) + 17).toFixed(1)}" cy="-4" r="4.5" fill="${langDot}"/>
  </g>
</svg>
`;
}

function renderStats(stats, mode) {
  const t = getTheme(mode);
  const id = `stats-${mode}`;

  const kpis = [
    {
      label: "总获星数 · STARS",
      value: fmtNum(stats.totalStars),
      sub: `${fmtNum(stats.totalForks)} Forks · ${stats.followers} Followers`,
      accent: t.amber,
    },
    {
      label: "近一年贡献 · CONTRIBUTIONS",
      value: fmtNum(stats.totalContributions),
      sub: `${fmtNum(stats.totalCommits)} Commits · ${fmtNum(stats.totalPRs)} PRs`,
      accent: t.violet,
    },
    {
      label: "活跃天数 · ACTIVE DAYS",
      value: `${stats.activeDays}d`,
      sub: `统计周期共 ${stats.totalCalendarDays} 天`,
      accent: t.cyan,
    },
    {
      label: "最长连更 · STREAK",
      value: `${stats.longestStreak}d`,
      sub: `当前连续更新 ${stats.currentStreak} 天`,
      accent: t.emerald,
    },
  ];

  const kpiSvg = kpis
    .map((k, idx) => {
      const x = 36 + idx * 286;
      return `
    <g transform="translate(${x}, 28)">
      <rect x="0" y="0" width="268" height="96" rx="14" fill="${t.surface}" fill-opacity="${t.surfaceOp}" stroke="${t.border}" stroke-width="1.1"/>
      <rect x="18" y="0" width="44" height="2.5" rx="1" fill="${k.accent}" opacity="0.9"/>
      <text x="20" y="29" class="mono" font-size="11" font-weight="600" fill="${t.textMuted}">${esc(k.label)}</text>
      <text x="20" y="64" class="mono" font-size="30" font-weight="800" fill="${t.text}">${esc(k.value)}</text>
      <text x="20" y="83" class="sans" font-size="12" fill="${t.textMuted}">${esc(k.sub)}</text>
    </g>`;
    })
    .join("");

  // Monthly bar chart (left lower panel: x=36, y=142, w=688, h=146)
  const chartMax = Math.max(1, ...stats.months.map((m) => m.count));
  const peakIdx = stats.months.reduce(
    (best, m, i, arr) => (m.count > arr[best].count ? i : best),
    0
  );
  const barSlot = 640 / stats.months.length;
  const barW = 28;
  const baseLineY = 104;
  const maxBarH = 62;

  const barsSvg = stats.months
    .map((m, i) => {
      const cx = 24 + i * barSlot + barSlot / 2;
      const h = m.count > 0 ? Math.max(5, Math.round((m.count / chartMax) * maxBarH)) : 3;
      const by = baseLineY - h;
      const isPeak = i === peakIdx;
      const fill = m.count === 0
        ? t.barMuted
        : isPeak
        ? `url(#${id}-barPeak)`
        : `url(#${id}-barGrad)`;
      const countText =
        isPeak || m.count >= chartMax * 0.28 || i === stats.months.length - 1
          ? `<text x="${cx.toFixed(1)}" y="${(by - 6).toFixed(1)}" text-anchor="middle" class="mono" font-size="10.5" font-weight="${isPeak ? "700" : "500"}" fill="${isPeak ? t.cyan : t.textMuted}">${fmtNum(m.count)}</text>`
          : "";
      const axisText = `${Number(m.label)}月`;
      return `
      <rect x="${(cx - barW / 2).toFixed(1)}" y="${by}" width="${barW}" height="${h}" rx="6" fill="${fill}" opacity="${m.count === 0 ? "0.55" : isPeak ? "1" : "0.78"}"/>
      ${countText}
      <text x="${cx.toFixed(1)}" y="123" text-anchor="middle" class="sans" font-size="11" fill="${isPeak ? t.text : t.textSubtle}">${esc(axisText)}</text>`;
    })
    .join("");

  // Right lower panel: Language distribution by original repo count (x=744, y=142, w=420, h=146)
  const segTotalW = 376;
  let sx = 0;
  const segSvg = stats.langEntries
    .map(([lang, count], i) => {
      const w =
        i === stats.langEntries.length - 1
          ? Math.max(4, segTotalW - sx)
          : Math.max(6, Math.round((count / Math.max(1, stats.totalLangRepos)) * segTotalW));
      const color = (LANG_COLORS[lang] || LANG_COLORS.Other)[mode];
      const node = `<rect x="${sx}" y="0" width="${Math.max(2, w - (i === stats.langEntries.length - 1 ? 0 : 2))}" height="10" rx="3" fill="${color}"/>`;
      sx += w;
      return node;
    })
    .join("");

  const legendSvg = stats.langEntries
    .slice(0, 6)
    .map(([lang, count], i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const lx = col * 196;
      const ly = row * 24;
      const pct = Math.round((count / Math.max(1, stats.totalLangRepos)) * 100);
      const color = (LANG_COLORS[lang] || LANG_COLORS.Other)[mode];
      return `
      <g transform="translate(${lx}, ${ly})">
        <circle cx="5" cy="-4" r="4.5" fill="${color}"/>
        <text x="16" y="0" class="mono" font-size="12" font-weight="600" fill="${t.text}">${esc(lang)}</text>
        <text x="180" y="0" text-anchor="end" class="mono" font-size="11.5" fill="${t.textMuted}">${count} · ${pct}%</text>
      </g>`;
    })
    .join("");

  const periodStart = stats.months[0]?.ym || "";
  const periodEnd = stats.months[stats.months.length - 1]?.ym || "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320" width="1200" height="320" role="img" aria-labelledby="${id}-t ${id}-d">
  <title id="${id}-t">GitHub 实时活跃与统计 · laolaoshiren</title>
  <desc id="${id}-d">总获星 ${stats.totalStars}，近一年贡献 ${stats.totalContributions}，活跃 ${stats.activeDays} 天，原创仓库 ${stats.origRepoCount} 个。</desc>
  <defs>
    <linearGradient id="${id}-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${t.bgA}"/>
      <stop offset="100%" stop-color="${t.bgB}"/>
    </linearGradient>
    <linearGradient id="${id}-barGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${t.barGradB}"/>
      <stop offset="100%" stop-color="${t.barGradA}"/>
    </linearGradient>
    <linearGradient id="${id}-barPeak" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${t.emerald}"/>
      <stop offset="100%" stop-color="${t.cyan}"/>
    </linearGradient>
    <clipPath id="${id}-segClip">
      <rect x="0" y="0" width="${segTotalW}" height="10" rx="5"/>
    </clipPath>
    <style>${FONT_CSS}</style>
  </defs>

  <rect x="1.5" y="1.5" width="1197" height="317" rx="20" fill="url(#${id}-bg)" stroke="${t.border}" stroke-width="1.4"/>

  ${kpiSvg}

  <!-- Lower left: Monthly contribution bars -->
  <g transform="translate(36, 142)">
    <rect x="0" y="0" width="688" height="146" rx="14" fill="${t.surface}" fill-opacity="${t.surfaceOp}" stroke="${t.border}" stroke-width="1.1"/>
    <text x="22" y="25" class="sans" font-size="13" font-weight="700" fill="${t.text}">月度贡献节奏</text>
    <text x="666" y="25" text-anchor="end" class="mono" font-size="11" fill="${t.textMuted}">${esc(periodStart)} → ${esc(periodEnd)}</text>
    <line x1="22" y1="104" x2="666" y2="104" stroke="${t.gridLine}" stroke-width="1"/>
    ${barsSvg}
  </g>

  <!-- Lower right: Language distribution by original repo count -->
  <g transform="translate(744, 142)">
    <rect x="0" y="0" width="420" height="146" rx="14" fill="${t.surface}" fill-opacity="${t.surfaceOp}" stroke="${t.border}" stroke-width="1.1"/>
    <text x="22" y="25" class="sans" font-size="13" font-weight="700" fill="${t.text}">主力技术分布</text>
    <text x="398" y="25" text-anchor="end" class="sans" font-size="11" fill="${t.textMuted}">按原创仓库数统计</text>
    <g transform="translate(22, 42)" clip-path="url(#${id}-segClip)">
      ${segSvg}
    </g>
    <g transform="translate(22, 78)">
      ${legendSvg}
    </g>
  </g>

  <!-- Subtle update timestamp -->
  <text x="1164" y="307" text-anchor="end" class="mono" font-size="10.5" fill="${t.textSubtle}">Auto-synced via GitHub Actions · ${esc(stats.updatedDate)}</text>
</svg>
`;
}

function renderFooter(stats, mode) {
  const t = getTheme(mode);
  const id = `footer-${mode}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 94" width="1200" height="94" role="img" aria-label="慢慢打磨，长期维护 · 欢迎 Star、提 Issue 或交流协作">
  <defs>
    <linearGradient id="${id}-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${t.bgA}"/>
      <stop offset="50%" stop-color="${t.bgB}"/>
      <stop offset="100%" stop-color="${t.bgC}"/>
    </linearGradient>
    <linearGradient id="${id}-frame" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.borderFrameA}" stop-opacity="${t.borderOp}"/>
      <stop offset="50%" stop-color="${t.borderFrameC}" stop-opacity="${t.borderOp}"/>
      <stop offset="100%" stop-color="${t.emerald}" stop-opacity="${t.borderOp}"/>
    </linearGradient>
    <style>${FONT_CSS}</style>
  </defs>
  <rect x="1.5" y="1.5" width="1197" height="91" rx="18" fill="url(#${id}-bg)" stroke="url(#${id}-frame)" stroke-width="1.3"/>
  <text x="600" y="42" text-anchor="middle" class="sans" font-size="18" font-weight="700" fill="${t.text}">慢慢打磨，长期维护 · 欢迎 Star、提 Issue 或交流协作</text>
  <text x="600" y="69" text-anchor="middle" class="mono" font-size="12.5" fill="${t.textMuted}">github.com/laolaoshiren  ·  www.bt199.com  ·  updated ${esc(stats.updatedDate)}</text>
</svg>
`;
}

function writeAsset(filename, content) {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  fs.writeFileSync(path.join(ASSETS_DIR, filename), content, "utf8");
}

async function main() {
  const payload = await loadData();
  const stats = computeStats(payload);

  for (const mode of ["dark", "light"]) {
    writeAsset(`hero-${mode}.svg`, renderHero(stats, mode));
    writeAsset(
      `btn-lab-${mode}.svg`,
      renderButton({
        id: `btn-lab-${mode}`,
        label: "老实人实验室",
        width: 196,
        icon: "globe",
        primary: true,
        mode,
      })
    );
    writeAsset(
      `btn-skills-${mode}.svg`,
      renderButton({
        id: `btn-skills-${mode}`,
        label: "Skills 中文精选",
        width: 196,
        icon: "layers",
        primary: false,
        mode,
      })
    );
    writeAsset(
      `btn-aihot-${mode}.svg`,
      renderButton({
        id: `btn-aihot-${mode}`,
        label: "AI 热榜",
        width: 152,
        icon: "flame",
        primary: false,
        mode,
      })
    );
    writeAsset(
      `btn-repos-${mode}.svg`,
      renderButton({
        id: `btn-repos-${mode}`,
        label: "全部仓库",
        width: 158,
        icon: "code",
        primary: false,
        mode,
      })
    );
    writeAsset(`divider-${mode}.svg`, renderDivider(mode));
    writeAsset(`stats-${mode}.svg`, renderStats(stats, mode));
    writeAsset(`footer-${mode}.svg`, renderFooter(stats, mode));

    for (const proj of FEATURED_PROJECTS) {
      writeAsset(
        `card-${proj.name}-${mode}.svg`,
        renderProjectCard(proj, stats.repoMap[proj.name], mode)
      );
    }
  }

  console.log(
    `Generated profile assets for ${stats.login}: ${stats.totalStars} stars, ${stats.totalForks} forks, ${stats.totalContributions} contributions (${stats.updatedDate}).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
