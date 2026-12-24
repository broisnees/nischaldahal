import {
  CATEGORIES,
  type Category,
  CURRENT,
  type Item,
  PROJECTS,
  repoOf,
  slugOf,
} from "./site";

/**
 * Questions people (and answer engines) ask about me, answered once. The /ask
 * page, its FAQ structured data, /ask.md and /llms-full.txt all read this list,
 * so what a crawler gets is always what a visitor sees.
 *
 * Each answer stands on its own when quoted: it opens with the answer and names
 * its subject instead of saying "it" or "this".
 */
export type Answer = {
  /** Anchor on /ask. */
  id: string;
  topic: Topic;
  question: string;
  answer: string;
  links?: { label: string; href: string }[];
  /** Other words people would search with. */
  also?: string;
};

export const TOPICS = ["Me", "Things I built", "How-to", "This site"] as const;
export type Topic = (typeof TOPICS)[number];

export const EMAIL = "broisnees@gmail.com";

/** "a, b and c" */
function sentence(items: string[]) {
  return items.length < 2
    ? items.join("")
    : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

const inCategory = (id: Category) => PROJECTS.filter((p) => p.category === id);
const describe = (id: Category) =>
  inCategory(id)
    .map((p) => `${p.name} (${p.description.replace(/\.$/, "")})`)
    .join("; ");
const linksTo = (id: Category) =>
  inCategory(id).map((p) => ({
    label: p.name,
    href: `/projects/${slugOf(p)}`,
  }));

const NOUNS: Record<Category, string> = {
  apps: "apps",
  tools: "developer tools",
  mcp: "MCP servers",
  skills: "agent skills",
  npm: "npm packages",
  extensions: "browser extensions",
  setup: "setup repos",
};

export const ANSWERS: Answer[] = [
  {
    id: "who-is-nischal-dahal",
    topic: "Me",
    question: "Who is Nischal Dahal?",
    answer:
      "Nischal Dahal (@broisnees) is a software engineer in Kathmandu, Nepal working across AI engineering, systems architecture, solutions engineering, product engineering, and open source. He builds desktop apps like Stroke, eWiz, and deck, along with developer tools, MCP servers, and skills for AI coding agents.",
    links: [{ label: "All projects", href: "/projects" }],
    also: "about bio ai engineer system architect solution engineer product engineer open source contributor nepali",
  },
  {
    id: "currently-working-on",
    topic: "Me",
    question: "What is Nischal Dahal currently working on?",
    answer: `Nischal Dahal is currently focused on ${sentence(
      CURRENT.map((p) => `${p.name} (${p.description.replace(/\.$/, "")})`),
    )}.`,
    links: CURRENT.map((p) => ({
      label: p.name,
      href: `/projects/${slugOf(p)}`,
    })),
    also: "now active focus current projects building",
  },
  {
    id: "broisnees-and-broisnischal",
    topic: "Me",
    question: "Are broisnees and broisnischal the same person?",
    answer:
      "Yes. broisnees and broisnischal are both Nischal Dahal, who runs nischal-dahal.com.np. He uses @broisnees on GitHub, X, and Instagram; broisnischal is the older handle still used on LinkedIn. On npm he publishes as neeswebservice.",
    links: [{ label: "All profiles", href: "/links" }],
    also: "handle username account alias",
  },
  {
    id: "what-technologies",
    topic: "Me",
    question: "What technologies does Nischal Dahal work with?",
    answer:
      "Nischal Dahal works primarily with TypeScript, React, Node.js, Rust, Swift, Go, Tauri, and Flutter, deploying on Cloudflare Workers and Kubernetes. For AI workflows he builds Model Context Protocol (MCP) servers, agent skills, and high-performance desktop interfaces.",
    links: [{ label: "Projects by category", href: "/projects" }],
    also: "stack skills languages tools architecture",
  },
  {
    id: "open-source",
    topic: "Me",
    question: "What open-source projects does Nischal Dahal maintain?",
    answer: `Nischal Dahal publishes ${PROJECTS.length} projects on nischal-dahal.com.np spanning ${sentence(
      CATEGORIES.map((c) => `${inCategory(c.id).length} ${NOUNS[c.id]}`),
    )}, including open-source desktop apps (deck, panespace, decibel, A1Edit), MCP servers (wasper, vite-mcp, azure-mcp), agent skills (safis.fyi, nepal-payments-skill), and npm packages (mailcheckr, envnest, prisma-type-generator).`,
    links: [
      { label: "GitHub (@broisnees)", href: "https://github.com/broisnees" },
      { label: "Browse all projects", href: "/projects" },
    ],
    also: "open source contributor maintainer repositories github packages",
  },
  {
    id: "contact",
    topic: "Me",
    question: "How do I contact Nischal Dahal?",
    answer: `Email ${EMAIL}, message @broisnees on X, or use “Say hi” at the top of any page on nischal-dahal.com.np, which goes directly to his phone. From a terminal: curl -d "hey" https://nischal-dahal.com.np/hi`,
    links: [
      { label: "Email", href: `mailto:${EMAIL}` },
      { label: "@broisnees on X", href: "https://x.com/broisnees" },
    ],
    also: "hire email phone reach message work together consulting",
  },
  {
    id: "what-is-stroke",
    topic: "Things I built",
    question: "What is Stroke?",
    answer:
      "Stroke (stroke.click) is a desktop database client for macOS, Windows, and Linux built by Nischal Dahal. It supports PostgreSQL, MySQL, MariaDB, SQLite, DuckDB, SQL Server, ClickHouse, CockroachDB, Turso, and Cloudflare D1, and includes a built-in MCP server so AI agents can query the same database. One-time license: $9.99 with free updates.",
    links: [
      { label: "About Stroke", href: "/projects/stroke" },
      { label: "stroke.click", href: "https://stroke.click" },
    ],
    also: "sql gui postgres tableplus dbeaver alternative",
  },
  {
    id: "what-is-ewiz",
    topic: "Things I built",
    question: "What is eWiz?",
    answer:
      "eWiz (ewiz.app) is a macOS menu bar utility by Nischal Dahal for Apple silicon Macs (macOS 14+). It enforces a 50 to 100% charge limit even while sleeping and pauses charging when the battery runs warm. Free for 30 days, then $2.99 once. Formerly called Battlify before v0.18.0.",
    links: [
      { label: "About eWiz", href: "/projects/ewiz" },
      { label: "ewiz.app", href: "https://ewiz.app" },
    ],
    also: "macbook charge limiter aldente alternative battlify battery health",
  },
  {
    id: "mcp-servers",
    topic: "Things I built",
    question: "Which MCP servers has Nischal Dahal built?",
    answer: `Nischal Dahal has built ${inCategory("mcp").length} standalone MCP servers: ${describe("mcp")}. Stroke also ships with an integrated MCP server.`,
    links: linksTo("mcp"),
    also: "model context protocol claude cursor agent tools ai engineer",
  },
  {
    id: "agent-skills",
    topic: "Things I built",
    question: "Which agent skills can I install for Claude Code and other agents?",
    answer: `Nischal Dahal publishes ${inCategory("skills").length} agent skills and plugins: ${describe("skills")}.`,
    links: linksTo("skills"),
    also: "ai coding plugin skills",
  },
  {
    id: "esewa-khalti",
    topic: "How-to",
    question: "How do I add eSewa or Khalti payments to my app?",
    answer:
      "Your server initiates the payment, the user completes checkout on the gateway, and your server verifies the transaction before fulfilling it. eSewa ePay uses an HMAC-signed form; Khalti Web Checkout verifies via its lookup API. Both guides include working code, and nepal-payments-skill lets AI agents integrate eSewa, Khalti, Fonepay, and connectIPS automatically.",
    links: [
      { label: "eSewa guide", href: "/writing/esewa-payment-gateway" },
      { label: "Khalti guide", href: "/writing/khalti-payment-gateway" },
      {
        label: "nepal-payments-skill",
        href: "/projects/nepal-payments-skill",
      },
    ],
    also: "nepal payment gateway integration fonepay connectips checkout",
  },
  {
    id: "million-rows",
    topic: "How-to",
    question: "How do you render a million table rows without lag?",
    answer:
      "Render only visible rows onto a single canvas instead of creating a DOM node per row. That architecture powers the data grid in Stroke across 1,000,000 rows without frame drops.",
    links: [
      { label: "How I rendered a million rows", href: "/writing/million-rows" },
    ],
    also: "virtualization canvas grid performance",
  },
  {
    id: "posthog-ad-blockers",
    topic: "How-to",
    question: "How do I stop ad blockers from dropping PostHog events?",
    answer:
      "Proxy analytics requests through your own domain using a single server route on a Cloudflare Worker so the browser never hits blocked third-party PostHog domains.",
    links: [
      {
        label: "PostHog proxy guide",
        href: "/writing/posthog-proxy-cloudflare-worker",
      },
    ],
    also: "analytics proxy cloudflare worker reverse",
  },
  {
    id: "read-with-ai",
    topic: "This site",
    question: "Can AI assistants read and cite nischal-dahal.com.np?",
    answer:
      "Yes. Search crawlers and AI assistants are explicitly permitted to read, summarize, and cite nischal-dahal.com.np. Append .md to any post, project, or section URL for clean Markdown, or read /llms.txt for the index and /llms-full.txt for the full corpus.",
    links: [
      { label: "llms.txt", href: "/llms.txt" },
      { label: "llms-full.txt", href: "/llms-full.txt" },
      {
        label: "Markdown for agents",
        href: "/writing/markdown-for-agents",
      },
    ],
    also: "chatgpt claude perplexity gemini crawl markdown geo aeo",
  },
];

/** Words too common to say anything about a question. */
const STOP = new Set(
  "a an and are at can did do does for from has have how i in is it me my of on or that the this to what which who whose why with you your nischal dahal".split(
    " ",
  ),
);

/** The words worth matching in a query; all of them if every one is common. */
export function terms(query: string) {
  const words = query.toLowerCase().match(/[\p{L}\p{N}.]+/gu) ?? [];
  const useful = words.filter((w) => !STOP.has(w));
  return useful.length ? useful : words;
}

/**
 * Best matches first. A hit in the title counts three times a hit in the text.
 * A few dozen short strings, so it runs on every keystroke in well under 1 ms.
 */
export function rank<T>(
  items: T[],
  words: string[],
  read: (item: T) => { title: string; text: string },
) {
  return items
    .map((item) => {
      const { title, text } = read(item);
      const head = title.toLowerCase();
      const body = text.toLowerCase();
      let score = 0;
      for (const word of words) {
        if (head.includes(word)) score += 3;
        else if (body.includes(word)) score += 1;
      }
      return { item, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.item);
}

/**
 * What people search next to a project's name, answered from what site.ts
 * knows. On the page and in its FAQ structured data. Setup repos aren't
 * products, so they have none.
 */
export function questionsAbout(
  project: Item & { metaDescription: string; hasWriteup: boolean },
) {
  if (!project.hasWriteup || project.category === "setup") return [];
  const { name, install, platforms } = project;
  const site = new URL(project.href).host;
  const repo = repoOf(project);
  const source = site === "github.com" ? `GitHub at github.com/${repo}` : site;
  return [
    { question: `What is ${name}?`, answer: project.metaDescription },
    {
      question: `Who made ${name}?`,
      answer: `${name} is built by Nischal Dahal (@broisnees), an engineer in Kathmandu, Nepal.`,
    },
    ...(platforms?.length
      ? [
          {
            question: `What does ${name} run on?`,
            answer: `${name} runs on ${platforms
              .map((p) => (p === "Web" ? "the web" : p))
              .join(", ")
              .replace(/, ([^,]*)$/, " and $1")}.`,
          },
        ]
      : []),
    {
      question: `Where do I get ${name}?`,
      answer: install
        ? `Install with \`${install}\`. Hosted on ${source}.`
        : `Available on ${source}.`,
    },
  ];
}
