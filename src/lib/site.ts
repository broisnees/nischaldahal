export type Platform = "macOS" | "Windows" | "Linux" | "Web" | "Android";

export const PLATFORMS: Platform[] = [
  "macOS",
  "Windows",
  "Linux",
  "Web",
  "Android",
];

export type Category =
  | "apps"
  | "tools"
  | "mcp"
  | "skills"
  | "npm"
  | "extensions"
  | "setup";

/** Every project sits in exactly one of these; the filter on /projects is one each. */
export const CATEGORIES: {
  id: Category;
  title: string;
  /** Short name for the filter pill. */
  label: string;
  blurb: string;
}[] = [
  { id: "apps", title: "Apps", label: "Apps", blurb: "Desktop and web apps." },
  {
    id: "tools",
    title: "Developer tools",
    label: "Tools",
    blurb: "CLIs and terminal utilities.",
  },
  {
    id: "mcp",
    title: "MCP servers",
    label: "MCP",
    blurb: "Tools that extend AI agents.",
  },
  {
    id: "skills",
    title: "Agent skills",
    label: "Skills",
    blurb: "Skills and plugins for coding agents.",
  },
  {
    id: "npm",
    title: "npm packages",
    label: "npm",
    blurb: "Published libraries on npm.",
  },
  {
    id: "extensions",
    title: "Browser extensions",
    label: "Extensions",
    blurb: "Chromium extensions and starter template.",
  },
  {
    id: "setup",
    title: "Setup",
    label: "Setup",
    blurb: "Machine, keyboard, and agent setup.",
  },
];

export type Item = {
  name: string;
  /** URL segment for /projects/<slug>; defaults to the name. */
  slug?: string;
  /** Where the product lives: its site, or the repo when there's no site. */
  href: string;
  description: string;
  /** Short 1-2 word domain label shown beside active/selected work. */
  tag?: string;
  /** owner/name on GitHub, when `href` points somewhere else. */
  repo?: string;
  category: Category;
  platforms?: Platform[];
  /** One copyable command, taken from the repo README. */
  install?: string;
  /** Package name on npm (published by me). */
  npm?: string;
  /** Currently active focus on the home page. */
  active?: boolean;
  /** Shown on the home page. */
  featured?: boolean;
};

const gh = (repo: string) => `https://github.com/broisnees/${repo}`;

export const PROJECTS: Item[] = [
  // Apps (active flagship projects first)
  {
    name: "stroke.click",
    slug: "stroke",
    href: "https://stroke.click",
    description: "Desktop database client with a built-in MCP server.",
    tag: "Database",
    category: "apps",
    active: true,
    featured: true,
    platforms: ["macOS", "Windows", "Linux"],
  },
  {
    name: "A1Edit",
    slug: "a1edit",
    href: "https://a1edit.app",
    repo: "panelab/a1edit",
    description:
      "Open-source cross-platform video editor modeled on Premiere Pro.",
    tag: "Video editor",
    category: "apps",
    active: true,
    featured: true,
    platforms: ["macOS", "Windows", "Linux"],
    install: "curl -fsSL https://a1edit.app/install.sh | sh",
  },
  {
    name: "pentine",
    slug: "pentine",
    href: "https://github.com/panelab/pentine",
    repo: "panelab/pentine",
    description:
      "Endless board for notes, LaTeX, ink, graphs, and flashcards.",
    tag: "Learning",
    category: "apps",
    active: true,
    featured: true,
    platforms: ["macOS", "Windows", "Linux"],
  },
  {
    name: "Purnima",
    slug: "purnima",
    href: "https://purnima.safis.fyi/",
    description:
      "Nepali calendar with BS/AD dates, tithi, festivals, and reminders.",
    tag: "Calendar",
    category: "apps",
    active: true,
    featured: true,
    platforms: ["Web", "Android"],
  },
  {
    name: "smooly",
    href: "https://smooly.pages.dev",
    repo: "panelab/smooly",
    description:
      "Smooth scrolling, button remapping, and gestures for any mouse.",
    tag: "Mouse utility",
    category: "apps",
    active: true,
    featured: true,
    platforms: ["macOS", "Windows", "Linux"],
  },
  {
    name: "eWiz",
    slug: "ewiz",
    href: "https://ewiz.app",
    description: "Menu bar battery care for Apple silicon Macs.",
    tag: "macOS",
    category: "apps",
    featured: true,
    platforms: ["macOS"],
  },
  {
    name: "deck",
    href: gh("deck"),
    description: "Terminals, browser, and coding agents in one Mac window.",
    tag: "Workspace",
    category: "apps",
    active: true,
    featured: true,
    platforms: ["macOS"],
  },
  {
    name: "decibel",
    href: gh("decibel"),
    description:
      "Per-app volume, 10-band EQ, and media controls in the Mac menu bar.",
    tag: "Audio",
    category: "apps",
    featured: true,
    platforms: ["macOS"],
  },
  {
    name: "cool-notch",
    href: gh("cool-notch"),
    description: "Live activities, HUDs, and widgets in the MacBook notch.",
    category: "apps",
    platforms: ["macOS"],
  },
  {
    name: "claudebot",
    href: gh("claudebot"),
    description: "Pixel desktop pet modeled on Clawd from Claude Code.",
    category: "apps",
    platforms: ["macOS", "Windows", "Linux"],
  },
  {
    name: "Pool Clash",
    slug: "pool",
    href: "https://pool.ewiz.app",
    repo: "broisnees/pool",
    description:
      "Online 8-ball pool in the browser with quick match, private rooms, and a bot.",
    category: "apps",
    platforms: ["Web"],
  },
  {
    name: "commit-rank",
    href: gh("commit-rank"),
    description:
      "GitHub leaderboards ranking commits, PRs, and reviews by country.",
    category: "apps",
    platforms: ["Web"],
  },
  {
    name: "bill",
    href: gh("bill"),
    description: "IRD-compliant invoicing for Nepali businesses.",
    category: "apps",
    platforms: ["Web", "Android"],
  },
  {
    name: "discerns.app",
    slug: "discerns",
    href: "https://discerns.app",
    repo: "broisnees/discerns",
    description:
      "Shared clipboard for teams and AI agents: prompts, memories, snippets, and env files.",
    tag: "AI memory",
    category: "apps",
    platforms: ["Web"],
  },
  {
    name: "zorail",
    href: gh("zorail"),
    description: "Self-hosted disposable inboxes for organizations.",
    category: "apps",
    platforms: ["macOS", "Linux", "Windows"],
    install:
      "curl -fsSL https://raw.githubusercontent.com/broisnees/zorail/main/scripts/install-cli.sh | bash",
  },
  {
    name: "rim",
    href: gh("rim"),
    description:
      "Turns Mac trackpad edges and corners into haptic controls.",
    category: "apps",
    platforms: ["macOS"],
  },
  {
    name: "snipost",
    href: gh("snipost"),
    description: "macOS screenshot tool: snip, style, and post.",
    category: "apps",
    platforms: ["macOS"],
  },
  {
    name: "strata",
    href: gh("strata"),
    description: "Lightweight activity monitor for macOS.",
    category: "apps",
    platforms: ["macOS"],
  },
  {
    name: "panespace",
    href: gh("panespace"),
    description: "i3-style tiling window manager for macOS.",
    tag: "Window mgr",
    category: "apps",
    featured: true,
    platforms: ["macOS"],
  },
  {
    name: "rzen",
    href: gh("rzen"),
    description: "Zen-style browser written in Rust.",
    category: "apps",
    platforms: ["macOS"],
  },
  {
    name: "vacora",
    href: gh("vacora"),
    description: "Checks brand and product name availability across 100+ sites.",
    category: "apps",
    platforms: ["Web"],
  },
  {
    name: "torendo",
    href: gh("torendo"),
    description: "NEPSE stock market analyzer built with Streamlit.",
    category: "apps",
    platforms: ["Web"],
  },

  // Developer tools
  {
    name: "phobos",
    href: gh("phobos"),
    description: "Claude Code skills and hooks that cut wasted tokens.",
    category: "skills",
    platforms: ["macOS", "Linux", "Windows"],
    install:
      "git clone https://github.com/broisnees/phobos.git ~/src/phobos && bash ~/src/phobos/install.sh",
  },
  {
    name: "zap",
    href: gh("zap"),
    description:
      "Cross-platform universal package manager that detects your OS.",
    category: "tools",
    platforms: ["macOS", "Linux", "Windows"],
    install:
      "curl -fsSL https://raw.githubusercontent.com/broisnees/zap/master/install.sh | bash",
  },
  {
    name: "paper",
    href: gh("paper"),
    description:
      "Terminal wallpaper manager for Wallhaven, Unsplash, and Pexels.",
    category: "tools",
    platforms: ["Linux", "macOS", "Windows"],
    install:
      "curl -fsSL https://raw.githubusercontent.com/broisnees/paper/master/install.sh | bash",
  },
  {
    name: "ezyenv",
    href: gh("ezyenv"),
    description: "Generates .env.example files from your .env files.",
    category: "tools",
    install: "npx ezyenv",
    npm: "ezyenv",
  },
  {
    name: "selfaction",
    href: gh("selfaction"),
    description: "Self-hosted runners and cache compatible with GitHub Actions.",
    category: "tools",
    platforms: ["macOS", "Linux"],
    install: "go install github.com/broisnees/selfaction@latest",
  },

  // MCP servers
  {
    name: "wasper",
    href: gh("wasper"),
    description: "Host an MCP server and API proxy from any OpenAPI spec.",
    tag: "MCP",
    category: "mcp",
    platforms: ["macOS", "Linux"],
    install: "npm install -g wasper-cli",
    npm: "wasper-cli",
  },
  {
    name: "azure-mcp",
    href: gh("azure-mcp"),
    description: "Manage Azure Boards through MCP tools.",
    category: "mcp",
    install: "npx azure-board-mcp install",
    npm: "azure-board-mcp",
  },
  {
    name: "vite-mcp",
    href: gh("vite-mcp"),
    description:
      "Vite plugin giving MCP clients browser access during development.",
    category: "mcp",
    install: "npm install vite-mcp",
    npm: "vite-mcp",
  },
  {
    name: "registry-mcp",
    href: gh("registry-mcp"),
    description: "Search npm, JSR, and Deno registries from one MCP tool.",
    category: "mcp",
  },
  {
    name: "connect-mcp",
    href: gh("connect-mcp"),
    description: "MCP server giving Claude shell access to remote machines.",
    category: "mcp",
  },

  // Libraries
  {
    name: "strokedb",
    href: "https://stroke.click/studio",
    repo: "stroke-app/stroke",
    description:
      "Opens your project database in Stroke or the web studio.",
    category: "npm",
    install: "npx strokedb",
    npm: "strokedb",
  },
  {
    name: "prisma-type-generator",
    href: gh("prisma-type-generator"),
    description: "TypeScript type generator for Prisma schemas.",
    category: "npm",
    install: "npm install prisma-type-generator",
    npm: "prisma-type-generator",
  },
  {
    name: "mailcheckr",
    href: gh("mailcheckr"),
    description:
      "Email validation covering syntax, typos, disposable domains, MX, and SMTP.",
    category: "npm",
    install: "bun add mailcheckr",
    npm: "mailcheckr",
  },
  {
    name: "envnest",
    href: gh("nestenv"),
    description: "Type-safe environment variable validation for NestJS.",
    category: "npm",
    install: "npm install envnest",
    npm: "envnest",
  },

  // Agent skills
  {
    name: "kleos",
    href: gh("kleos"),
    description:
      "Agent skill for SEO, GEO, AEO, and ads that gets websites found on Google and AI answers.",
    tag: "SEO & GEO",
    category: "skills",
    install: "npx skills add broisnees/kleos -g",
  },
  {
    name: "safis.fyi",
    slug: "safis",
    href: "https://safis.fyi",
    repo: "broisnees/safis",
    description: "Agent skill that turns ideas into interactive pages.",
    tag: "Agent skill",
    category: "skills",
    active: true,
    featured: true,
    install: "npx skills add broisnees/safis -g",
  },
  {
    name: "nepal-payments-skill",
    href: gh("nepal-payments-skill"),
    description:
      "Agent skill adding eSewa, Khalti, Fonepay, and connectIPS to any app.",
    tag: "Payments",
    category: "skills",
    install: "npx skills add broisnees/nepal-payments-skill -g",
  },
  {
    name: "claude-sudo",
    href: gh("claude-sudo"),
    description:
      "Sudo mode for Claude Code with zero repetitive approval prompts.",
    category: "skills",
    install:
      "curl -fsSL https://raw.githubusercontent.com/broisnees/claude-sudo/main/install.sh | bash",
  },

  // Browser extensions
  {
    name: "where2search",
    href: gh("where2search"),
    description: "Search across AI tools and search engines from one bar.",
    category: "extensions",
  },
  {
    name: "chrome-extension-template",
    href: gh("chrome-extension-template"),
    description: "Minimal starter template for Chrome extensions.",
    category: "extensions",
  },

  // Setup
  {
    name: "dotfiles",
    href: gh("dotfiles"),
    description: "Shell, editor, and Omarchy/Hyprland desktop config.",
    category: "setup",
    platforms: ["Linux"],
    install:
      "git clone https://github.com/broisnees/dotfiles.git ~/dotfiles && ~/dotfiles/install.sh",
  },
  {
    name: "keyboard",
    href: gh("keyboard"),
    description:
      "Epomaker TH40 on custom QMK firmware with Claude Code status lamps.",
    category: "setup",
    install:
      "git clone https://github.com/broisnees/keyboard.git && cd keyboard && ./setup.sh",
  },
  {
    name: "skills",
    href: gh("skills"),
    description: "Claude skills that write cleanly without AI filler.",
    category: "skills",
    install:
      "git clone https://github.com/broisnees/skills.git ~/src/claude-skills && bash ~/src/claude-skills/me/install.sh",
  },
  {
    name: "tower",
    href: gh("tower"),
    description: "Control plane for Claude Code and Codex agents in tmux.",
    category: "setup",
    platforms: ["Linux"],
    install:
      "git clone https://github.com/broisnees/tower ~/tower && cd ~/tower && make install",
  },
  {
    name: "pcvison",
    href: gh("pcvison"),
    description: "Lets Claude inspect and control a Linux desktop.",
    category: "setup",
    platforms: ["Linux"],
  },
  {
    name: "phone",
    href: gh("phone"),
    description:
      "Rooted Nothing Phone (1) setup: Magisk, LSPosed modules, and recovery kit.",
    category: "setup",
    platforms: ["Android"],
  },
];

/** Active projects currently being built, shown first on the home page. */
const CURRENT_ORDER = ["stroke", "a1edit", "pentine", "purnima", "smooly"];
export const CURRENT = CURRENT_ORDER.flatMap(
  (slug) => PROJECTS.find((p) => (p.slug ?? p.name) === slug) ?? [],
);

/** Additional notable projects spanning apps, MCP, and skills. */
const SELECTED_ORDER = [
  "safis",
  "ewiz",
  "deck",
  "panespace",
  "decibel",
  "discerns",
  "wasper",
  "nepal-payments-skill",
];
export const SELECTED = SELECTED_ORDER.flatMap(
  (slug) => PROJECTS.find((p) => (p.slug ?? p.name) === slug) ?? [],
);

/** Backwards-compatible featured list. */
export const FEATURED = [...CURRENT, ...SELECTED.slice(0, 2)];

export const SETUP = PROJECTS.filter((p) => p.category === "setup");

/** Setup items shown on the home page, including personal agent skills. */
const HOME_SETUP_ORDER = [
  "dotfiles",
  "keyboard",
  "skills",
  "tower",
  "pcvison",
  "phone",
];
export const HOME_SETUP = HOME_SETUP_ORDER.flatMap(
  (slug) => PROJECTS.find((p) => (p.slug ?? p.name) === slug) ?? [],
);

/** Product projects shown on /projects (personal setup lives on the home page). */
export const CATALOG_PROJECTS = PROJECTS.filter((p) => p.category !== "setup");
export const CATALOG_CATEGORIES = CATEGORIES.filter((c) => c.id !== "setup");

/** /projects?filter=<category> */
export const FILTERS = [
  "apps",
  "tools",
  "mcp",
  "skills",
  "npm",
  "extensions",
  "setup",
] as const satisfies readonly Category[];
export type Filter = (typeof FILTERS)[number];

export const PROFILES: { name: string; handle: string; href: string }[] = [
  {
    name: "GitHub",
    handle: "@broisnees",
    href: "https://github.com/broisnees",
  },
  { name: "X", handle: "@broisnees", href: "https://x.com/broisnees" },
  {
    name: "Instagram",
    handle: "@broisnees",
    href: "https://instagram.com/broisnees",
  },
  {
    name: "npm",
    handle: "~neeswebservice",
    href: "https://www.npmjs.com/~neeswebservice",
  },
  {
    name: "Dart pub",
    handle: "nischal-dahal.com.np",
    href: "https://pub.dev/publishers/nischal-dahal.com.np/packages",
  },
  {
    name: "Gists",
    handle: "@broisnees",
    href: "https://gist.github.com/broisnees",
  },
  {
    name: "Sponsor",
    handle: "buymemomo.com/broisnees",
    href: "https://buymemomo.com/broisnees",
  },
  { name: "Gallery", handle: "Photos from my album", href: "/gallery" },
  { name: "RSS", handle: "Writing feed", href: "/blogs.rss" },
];

/** Every project gets a page at /projects/<slug>. */
export const ALL_PROJECTS = PROJECTS;

export function slugOf(item: Item) {
  return item.slug ?? item.name;
}

/** Old project slugs, 301'd to where they live now. */
export const MOVED_PROJECTS: Record<string, string> = {
  // Merged into smooly, which now covers Windows, macOS and Linux.
  "smooly-linux": "smooly",
};

export function findProject(slug: string) {
  return PROJECTS.find((item) => slugOf(item) === slug);
}

/** `owner/name` for every item that lives on GitHub. */
export function repoOf(item: Item) {
  return item.repo ?? item.href.match(/github\.com\/([^/]+\/[^/?#]+)/)?.[1];
}

export function formatDate(iso: string, style: "short" | "long" = "short") {
  return new Date(iso).toLocaleDateString("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: style === "long" ? "long" : "short",
    day: style === "long" ? "numeric" : undefined,
  });
}
