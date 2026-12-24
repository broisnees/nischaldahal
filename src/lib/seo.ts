export const SITE_URL = "https://nischal-dahal.com.np";
export const NAME = "Nischal Dahal";

const HANDLE = "@broisnees";
/** 1200x630 card for pages without their own; built by `bun run og`. */
const DEFAULT_IMAGE = "/og/default.png";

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
  /** The page has a Markdown version at `path` + ".md" ("/index.md" for home). */
  markdown?: boolean;
  /** Keep thin pages (e.g. a project with no write-up yet) out of search. */
  noindex?: boolean;
};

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
  const fullTitle = title
    ? `${title} | ${NAME}`
    : `${NAME} · System architect in Kathmandu`;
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
          : "index, follow, max-snippet:-1, max-image-preview:large",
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
    }),
  };
}

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export const PERSON = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: NAME,
  alternateName: ["broisnees", "broisnischal"],
  url: SITE_URL,
  image: absolute("/avatar.jpg"),
  description:
    "System architect and AI engineer in Kathmandu, Nepal. Designs the whole thing, from the database schema to the last pixel: desktop apps, developer tools, MCP servers and agent skills.",
  jobTitle: "System architect",
  email: "mailto:broisnees@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Kathmandu",
    addressCountry: "NP",
  },
  knowsAbout: [
    "TypeScript",
    "React",
    "Node.js",
    "Flutter",
    "Kubernetes",
    "Cloudflare Workers",
    "Model Context Protocol",
    "Desktop apps",
    "AI agents",
    "Nepali payment gateways",
  ],
  sameAs: [
    "https://github.com/broisnees",
    "https://x.com/broisnees",
    "https://instagram.com/broisnees",
    "https://linkedin.com/in/broisnischal",
    "https://www.npmjs.com/~neeswebservice",
    "https://pub.dev/publishers/nischal-dahal.com.np/packages",
  ],
};

export const WEBSITE = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE_URL,
  name: NAME,
  description: "Projects and writing by Nischal Dahal, a system architect.",
  inLanguage: "en",
  publisher: { "@id": PERSON_ID },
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
