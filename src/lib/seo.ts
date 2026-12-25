export const SITE_URL = "https://nischal-dahal.com.np";
export const NAME = "Nischal Dahal";

const HANDLE = "@broisnees";
/** 1200x630 card for pages without their own; built by `bun run og`. */
const DEFAULT_IMAGE = "/og/default.png";

export const DEFAULT_KEYWORDS = [
  "Nischal Dahal",
  "broisnees",
  "AI engineer",
  "system architect",
  "solution engineer",
  "product engineer",
  "open source contributor",
  "software engineer Nepal",
  "Kathmandu",
  "MCP servers",
  "AI coding agents",
  "developer tools",
  "desktop apps",
  "Stroke database client",
  "A1Edit",
  "pentine",
  "Purnima Nepali calendar",
  "smooly",
  "eWiz",
  "safis",
  "kleos",
  "TypeScript",
  "Rust",
  "React",
  "Cloudflare Workers",
];

export function absolute(path: string) {
  return new URL(path, SITE_URL).href;
}

/** A post's canonical URL. */
export const readPath = (slug: string) => `/writing/${slug}`;

type Seo = {
  /** Page name; the site name is appended. Omit on the home page. */
  title?: string;
  description: string;
  path: string;
  type?: "website" | "article" | "profile";
  publishedTime?: string;
  image?: string;
  imageAlt?: string;
  modifiedTime?: string;
  keywords?: string[];
  /** The page has a Markdown version at `path` + ".md" ("/index.md" for home). */
  markdown?: boolean;
  /** Keep thin pages (e.g. a project with no write-up yet) out of search. */
  noindex?: boolean;
};

/** Fit a page title cleanly inside Google's ~60 character display budget. */
function buildTitle(title?: string) {
  if (!title) return `${NAME} | AI Engineer & System Architect`;
  const withName = `${title} | ${NAME}`;
  if (withName.length <= 60) return withName;
  const withHandle = `${title} | ${HANDLE}`;
  if (withHandle.length <= 60) return withHandle;
  if (title.length <= 60) return title;
  return `${title.slice(0, 57).replace(/\s+\S*$/, "")}...`;
}

/** Meta tags and canonical link for a route's `head()`. */
export function seo({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  modifiedTime,
  markdown = false,
  image = DEFAULT_IMAGE,
  imageAlt,
  noindex = false,
}: Seo) {
  const fullTitle = buildTitle(title);
  const url = absolute(path);
  const imageUrl = absolute(image);
  const alt = imageAlt ?? title ?? NAME;

  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { name: "author", content: NAME },
      {
        name: "robots",
        // Let search and AI overviews quote as much as they need, with a big image.
        content: noindex
          ? "noindex, follow"
          : "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
      },
      { property: "og:type", content: type },
      { property: "og:site_name", content: NAME },
      { property: "og:locale", content: "en_US" },
      { property: "og:url", content: url },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:image", content: imageUrl },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: alt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: HANDLE },
      { name: "twitter:creator", content: HANDLE },
      { name: "twitter:title", content: fullTitle },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: imageUrl },
      { name: "twitter:image:alt", content: alt },
      ...(publishedTime
        ? [
            { property: "article:published_time", content: publishedTime },
            {
              property: "article:modified_time",
              content: modifiedTime ?? publishedTime,
            },
            { property: "article:author", content: SITE_URL },
          ]
        : []),
    ],
    links: [
      { rel: "canonical", href: url },
      ...(markdown
        ? [
            {
              rel: "alternate",
              type: "text/markdown",
              title: `${title ?? NAME} (Markdown)`,
              href: absolute(path === "/" ? "/index.md" : `${path}.md`),
            },
          ]
        : []),
    ],
  };
}

/** One JSON-LD script holding every node for the page, linked by @id. */
export function jsonLd(...nodes: Record<string, unknown>[]) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({
      "@context": "https://schema.org",
      "@graph": nodes,
    }).replace(/</g, "\\u003c"),
  };
}

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export const PERSON = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: NAME,
  alternateName: ["broisnees", "broisnischal", "neeswebservice"],
  url: SITE_URL,
  mainEntityOfPage: SITE_URL,
  image: absolute("/avatar.jpg"),
  description:
    "Nischal Dahal (@broisnees) is an AI engineer, system architect, solution engineer, product engineer, and open-source contributor based in Kathmandu, Nepal. Creator of Stroke, eWiz, safis, deck, panespace, MCP servers, and developer tools.",
  jobTitle: [
    "AI Engineer",
    "System Architect",
    "Solution Engineer",
    "Product Engineer",
    "Open Source Contributor",
  ],
  hasOccupation: [
    {
      "@type": "Occupation",
      name: "AI Engineer",
      description:
        "Builds Model Context Protocol (MCP) servers, AI coding agent skills, LLM workflow tools, and agentic developer infrastructure.",
      skills:
        "Model Context Protocol, AI Agents, Claude Code Skills, LLM Tooling, Prompt Engineering",
    },
    {
      "@type": "Occupation",
      name: "System Architect",
      description:
        "Designs full-stack architectures, database clients, high-throughput interfaces, edge systems on Cloudflare Workers, and Kubernetes deployments.",
      skills:
        "Distributed Systems, Database Architecture, Cloudflare Workers, Kubernetes, TypeScript, Rust, Go",
    },
    {
      "@type": "Occupation",
      name: "Solution Engineer",
      description:
        "Designs and ships end-to-end technical integrations including Nepali payment gateways (eSewa, Khalti, Fonepay, connectIPS), self-hosted CI runners, and enterprise tooling.",
      skills:
        "Technical Architecture, API Integration, Payment Gateways, DevOps, Developer Platforms",
    },
    {
      "@type": "Occupation",
      name: "Product Engineer",
      description:
        "Designs, engineers, and ships cross-platform desktop and native macOS products including Stroke, eWiz, deck, panespace, decibel, and A1Edit.",
      skills:
        "Product Design, macOS Development, Desktop Apps, Tauri, Swift, React, UX Engineering",
    },
    {
      "@type": "Occupation",
      name: "Open Source Contributor",
      description:
        "Maintains 45+ open-source repositories, npm libraries, MCP servers, developer CLIs, and agent skills under @broisnees.",
      skills:
        "Open Source Maintenance, npm Packages, CLI Tools, Developer Experience, Documentation",
    },
  ],
  email: "mailto:broisnees@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Kathmandu",
    addressRegion: "Bagmati",
    addressCountry: "NP",
  },
  knowsAbout: [
    "AI Engineering",
    "Systems Architecture",
    "Solutions Engineering",
    "Product Engineering",
    "Open Source Software",
    "Model Context Protocol (MCP)",
    "AI Coding Agents",
    "Generative Engine Optimization (GEO)",
    "TypeScript",
    "Rust",
    "Swift",
    "Go",
    "React",
    "Node.js",
    "Tauri",
    "Flutter",
    "PostgreSQL",
    "SQLite",
    "DuckDB",
    "ClickHouse",
    "Kubernetes",
    "Cloudflare Workers",
    "macOS Applications",
    "Desktop Applications",
    "Developer Tools",
    "Nepali Payment Gateways",
    "eSewa",
    "Khalti",
  ],
  sameAs: [
    "https://github.com/broisnees",
    "https://x.com/broisnees",
    "https://instagram.com/broisnees",
    "https://linkedin.com/in/broisnischal",
    "https://www.npmjs.com/~neeswebservice",
    "https://pub.dev/publishers/nischal-dahal.com.np/packages",
    "https://gist.github.com/broisnees",
  ],
};

export const WEBSITE = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE_URL,
  name: NAME,
  alternateName: "broisnees",
  description:
    "Projects, open-source tools, and technical writing by Nischal Dahal: AI engineer, system architect, solution engineer, and product engineer.",
  inLanguage: "en",
  publisher: { "@id": PERSON_ID },
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${SITE_URL}/ask?q={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

export const AUTHOR = { "@id": PERSON_ID };

/** Home > ... trail, for search result breadcrumbs. */
export function breadcrumbs(trail: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}
