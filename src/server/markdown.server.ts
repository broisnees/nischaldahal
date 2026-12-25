import { ANSWERS, EMAIL, TOPICS } from "~/lib/answers";
import { SITE_URL } from "~/lib/seo";
import {
  CATEGORIES,
  CURRENT,
  findProject,
  type Item,
  PROFILES,
  PROJECTS,
  repoOf,
  slugOf,
} from "~/lib/site";
import { stripMdx } from "./mdx.server";
import { getPostMarkdown, getPosts } from "./posts.server";
import { getProjectMeta, writtenProjects } from "./projects.server";

/** Links inside a page are relative; in Markdown read elsewhere they can't be. */
const full = (href: string) => (href.startsWith("/") ? SITE_URL + href : href);
const absolutize = (md: string) => md.replaceAll("](/", `](${SITE_URL}/`);

const published = () => getPosts().filter((post) => post.date);

const postList = () =>
  published()
    .map(
      (post) =>
        `- [${post.title}](${SITE_URL}/writing/${post.slug}.md) (${post.date})${post.description ? `: ${post.description}` : ""}`,
    )
    .join("\n");

const currentList = () =>
  CURRENT.map(
    (p) =>
      `- [${p.name}](${SITE_URL}/projects/${slugOf(p)}.md): ${p.description}`,
  ).join("\n");

const projectList = () =>
  CATEGORIES.map((category) => {
    const items = PROJECTS.filter((p) => p.category === category.id)
      .map(
        (p) =>
          `- [${p.name}](${SITE_URL}/projects/${slugOf(p)}.md): ${p.description}`,
      )
      .join("\n");
    return `### ${category.title}\n\n${items}`;
  }).join("\n\n");

const answerText = () =>
  TOPICS.map((topic) => {
    const items = ANSWERS.filter((a) => a.topic === topic).map((a) => {
      const links = a.links
        ?.map((l) => `- [${l.label}](${full(l.href)})`)
        .join("\n");
      return [`### ${a.question}`, a.answer, links]
        .filter(Boolean)
        .join("\n\n");
    });
    return `## ${topic}\n\n${items.join("\n\n")}`;
  }).join("\n\n");

const INTRO = `> ${ANSWERS[0].answer}`;

const PROFILE_SCOPE = `## Engineering Profile

- **Roles & Focus:** AI Engineer, System Architect, Solution Engineer, Product Engineer, Open Source Contributor
- **Location:** Kathmandu, Nepal
- **Handles:** GitHub \`@broisnees\`, X \`@broisnees\`, LinkedIn \`broisnischal\`, npm \`neeswebservice\`
- **AI Engineering:** Model Context Protocol (MCP) servers (wasper, vite-mcp, azure-mcp, registry-mcp, connect-mcp, Stroke built-in MCP), coding agent skills (kleos, safis.fyi, phobos, nepal-payments-skill, claude-sudo), and agent workspaces (deck, discerns.app, tower).
- **Systems Architecture & Solutions Engineering:** High-performance database tooling (Stroke, 1M-row canvas grid), self-hosted CI runners (selfaction), Cloudflare Workers edge proxies, Kubernetes infrastructure, and Nepali payment gateway integrations (eSewa, Khalti, Fonepay, connectIPS).
- **Product Engineering:** Native macOS and cross-platform desktop and mobile applications (Stroke, A1Edit, pentine, Purnima, smooly, eWiz, deck, panespace, decibel, cool-notch, rim, strata).
- **Open Source:** ${PROJECTS.length} public projects, developer CLIs, npm libraries, and technical guides.`;

/** What /projects/<slug> knows, as a list of facts. */
function facts(item: Item) {
  const repo = repoOf(item);
  return [
    `- Made by: Nischal Dahal (${SITE_URL})`,
    `- Type: ${CATEGORIES.find((c) => c.id === item.category)!.title}`,
    item.platforms?.length && `- Runs on: ${item.platforms.join(", ")}`,
    !item.href.includes("github.com") && `- Website: ${item.href}`,
    repo && `- Source: https://github.com/${repo}`,
    item.npm && `- npm: https://www.npmjs.com/package/${item.npm}`,
    item.install && `- Install: \`${item.install}\``,
  ]
    .filter(Boolean)
    .join("\n");
}

/** A project as Markdown: one-liner, facts, then the write-up if there is one. */
export function getProjectMarkdown(slug: string) {
  const item = findProject(slug);
  if (!item) return undefined;
  const { source, published: date } = getProjectMeta(slug);
  return [
    `# ${item.name}`,
    `> ${item.description}`,
    `Source: ${SITE_URL}/projects/${slug}${date ? ` (${date})` : ""}`,
    facts(item),
    source && stripMdx(source),
  ]
    .filter(Boolean)
    .join("\n\n");
}

const PAGES: Record<string, () => string> = {
  "/": () => `# Nischal Dahal

${INTRO}

${PROFILE_SCOPE}

## Currently Building

${currentList()}

## Projects

${projectList()}

## Writing

${postList()}

## Contact

- Email: ${EMAIL}
- Answers to common questions: ${SITE_URL}/ask.md`,
  "/ask": () => `# Questions and answers about Nischal Dahal

Source: ${SITE_URL}/ask

${answerText()}`,
  "/projects": () =>
    `# Projects by Nischal Dahal\n\nSource: ${SITE_URL}/projects\n\n${projectList()}`,
  "/writing": () =>
    `# Writing by Nischal Dahal\n\nSource: ${SITE_URL}/writing\n\n${postList()}`,
  "/links": () =>
    `# Links for Nischal Dahal\n\nSource: ${SITE_URL}/links\n\n${PROFILES.map((p) => `- ${p.name}: [${p.handle}](${full(p.href)})`).join("\n")}\n- Email: ${EMAIL}`,
};

/** The Markdown twin of a page's path, or undefined when it has none. */
export function markdownFor(path: string) {
  const [, kind, slug] =
    /^\/(projects|writing)\/([a-z0-9.-]+)$/.exec(path) ?? [];
  const text = slug
    ? kind === "projects"
      ? getProjectMarkdown(slug)
      : getPostMarkdown(slug)
    : Object.hasOwn(PAGES, path)
      ? PAGES[path]()
      : undefined;
  return text && `${absolutize(text)}\n`;
}

/** /llms.txt: what's here and where, one line each. */
export function llmsIndex() {
  return `# Nischal Dahal

${INTRO}

Every page below has a Markdown version: add .md to its address, or send \`Accept: text/markdown\`. Complete corpus in one file: ${SITE_URL}/llms-full.txt

${PROFILE_SCOPE}

## Currently Building

${currentList()}

## Start Here

- [Questions and answers](${SITE_URL}/ask.md): profile, engineering focus, projects, and contact
- [Projects](${SITE_URL}/projects.md): ${PROJECTS.length} apps, tools, MCP servers, skills, and libraries
- [Writing](${SITE_URL}/writing.md): technical posts, newest first
- [Links](${SITE_URL}/links.md): verified profiles

## Writing

${postList()}

## Projects

${projectList()}

## Contact

- Email: ${EMAIL}
- Direct ping: POST ${SITE_URL}/hi with plain text, or form/JSON fields \`message\` and \`contact\`.

## Optional

- [Gallery](${SITE_URL}/gallery): photos
- [Keymap](${SITE_URL}/keymap): 40% keyboard layers
- [RSS](${SITE_URL}/blogs.rss), [JSON Feed](${SITE_URL}/feed.json), [Sitemap](${SITE_URL}/sitemap.xml)
`;
}

/** /llms-full.txt: profile, answers, every post and every write-up, in full. */
export function llmsFull() {
  return [
    `# Nischal Dahal\n\n${INTRO}\n\n${PROFILE_SCOPE}\n`,
    markdownFor("/ask"),
    ...published().map((post) => markdownFor(`/writing/${post.slug}`)),
    ...writtenProjects().map((slug) => markdownFor(`/projects/${slug}`)),
  ].join("\n---\n\n");
}
