import {
  CATEGORIES,
  type Category,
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
      "Nischal Dahal (@broisnees) is a system architect and AI engineer in Kathmandu, Nepal. I design whole products, from the database schema to the last pixel: desktop apps like Stroke and eWiz, developer tools, MCP servers and skills for AI coding agents.",
    links: [{ label: "Everything I’ve built", href: "/projects" }],
    also: "about bio developer engineer nepali",
  },
  {
    id: "broisnees-and-broisnischal",
    topic: "Me",
    question: "Are broisnees and broisnischal the same person?",
    answer:
      "Yes. broisnees and broisnischal are both Nischal Dahal, the system architect in Kathmandu who runs nischal-dahal.com.np. I use @broisnees on GitHub, X and Instagram; broisnischal is the older handle, still on LinkedIn. On npm I publish as neeswebservice.",
    links: [{ label: "All my profiles", href: "/links" }],
    also: "handle username account alias",
  },
  {
    id: "what-technologies",
    topic: "Me",
    question: "What technologies does Nischal Dahal work with?",
    answer:
      "Nischal Dahal works in TypeScript with React and Node.js, builds mobile apps in Flutter, and ships on Kubernetes and Cloudflare Workers. Native and desktop work includes Rust and Tauri. For AI, I build Model Context Protocol (MCP) servers and agent skills.",
    links: [{ label: "Projects by category", href: "/projects" }],
    also: "stack skills languages tools",
  },
  {
    id: "contact",
    topic: "Me",
    question: "How do I contact Nischal Dahal?",
    answer: `Email ${EMAIL}, message @broisnees on X, or press “Say hi” at the top of any page on nischal-dahal.com.np, which reaches my phone. From a terminal: curl -d "hey" https://nischal-dahal.com.np/hi`,
    links: [
      { label: "Email me", href: `mailto:${EMAIL}` },
      { label: "@broisnees on X", href: "https://x.com/broisnees" },
    ],
    also: "hire email phone reach message work together",
  },
  {
    id: "what-has-nischal-dahal-built",
    topic: "Things I built",
    question: "What has Nischal Dahal built?",
    answer: `Nischal Dahal has built ${PROJECTS.length} projects listed on nischal-dahal.com.np: ${sentence(
      CATEGORIES.map((c) => `${inCategory(c.id).length} ${NOUNS[c.id]}`),
    )}. Good places to start are Stroke, a database client, and eWiz, battery care for Apple silicon Macs.`,
    links: [{ label: "All projects", href: "/projects" }],
    also: "portfolio apps work",
  },
  {
    id: "what-is-stroke",
    topic: "Things I built",
    question: "What is Stroke?",
    answer:
      "Stroke is a fast, minimal desktop database client for macOS, Windows and Linux, made by Nischal Dahal. It queries, browses and edits PostgreSQL, MySQL, MariaDB, SQLite, DuckDB, SQL Server, ClickHouse, CockroachDB, Turso and Cloudflare D1, and has a built-in MCP server so AI agents can use the same database. It costs $9.99 once, with free updates.",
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
      "eWiz is a menu bar app by Nischal Dahal that protects the battery of Apple silicon Macs on macOS 14 and later. It holds a charge limit between 50 and 100%, even while the Mac sleeps, and pauses charging when the battery gets warm. eWiz is free for 30 days, then $2.99 once. It was called Battlify before version 0.18.0.",
    links: [
      { label: "About eWiz", href: "/projects/ewiz" },
      { label: "ewiz.app", href: "https://ewiz.app" },
    ],
    also: "macbook charge limiter aldente alternative battlify battery health",
  },
  {
    id: "mcp-servers",
    topic: "Things I built",
    question: "Which MCP servers has Nischal Dahal made?",
    answer: `Nischal Dahal has made ${inCategory("mcp").length} MCP servers: ${describe("mcp")}. Stroke, my database client, also ships with one built in.`,
    links: linksTo("mcp"),
    also: "model context protocol claude cursor agent tools",
  },
  {
    id: "agent-skills",
    topic: "Things I built",
    question: "Which skills for Claude Code and other agents can I install?",
    answer: `Nischal Dahal publishes ${inCategory("skills").length} agent skills and plugins: ${describe("skills")}.`,
    links: linksTo("skills"),
    also: "ai coding plugin",
  },
  {
    id: "esewa-khalti",
    topic: "How-to",
    question: "How do I add eSewa or Khalti payments to my app?",
    answer:
      "Both work the same way: your server starts a payment, the customer pays on the gateway’s page, and your server verifies the result before trusting it. eSewa ePay needs a form signed with HMAC; Khalti Web Checkout is verified with its lookup API. I wrote a guide with working code for each, and nepal-payments-skill lets an AI agent add them, plus Fonepay and connectIPS, for you.",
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
      "Draw only the rows on screen, on a single canvas, instead of creating an element per row. That’s how the data grid in Stroke scrolls a table of 1,000,000 rows. My post takes each trick apart with a figure you can play with.",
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
      "Send the events through your own domain. A single server route on a Cloudflare Worker can proxy PostHog, so the browser never calls a PostHog address that ad blockers know. This site does exactly that.",
    links: [
      {
        label: "The full setup",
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
      "Yes. AI assistants and search crawlers are welcome to read, quote and link to nischal-dahal.com.np. Add .md to the address of a post, a project or a section page for clean Markdown, or start from /llms.txt for the index and /llms-full.txt for all the text in one file.",
    links: [
      { label: "llms.txt", href: "/llms.txt" },
      { label: "llms-full.txt", href: "/llms-full.txt" },
      {
        label: "How the Markdown works",
        href: "/writing/markdown-for-agents",
      },
    ],
    also: "chatgpt claude perplexity gemini crawl markdown",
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
 * knows. On the page and in its FAQ structured data. My own setup repos aren't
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
      answer: `${name} is made by Nischal Dahal (@broisnees), a system architect and AI engineer in Kathmandu, Nepal.`,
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
        ? `Run ${install} to install ${name}. It lives on ${source}.`
        : `${name} is on ${source}.`,
    },
  ];
}
