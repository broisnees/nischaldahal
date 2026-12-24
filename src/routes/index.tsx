import {
  Billiard01Icon,
  GithubIcon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Icon } from "~/components/icon";
import { More, pill, Section } from "~/components/list";
import { ProjectIndex, ProjectTwoCol } from "~/components/project-tile";
import { listPosts } from "~/lib/posts.functions";
import { absolute, DEFAULT_KEYWORDS, jsonLd, PERSON, seo, WEBSITE } from "~/lib/seo";
import {
  CATEGORIES,
  CURRENT,
  formatDate,
  PROJECTS,
  SELECTED,
  slugOf,
} from "~/lib/site";

export const Route = createFileRoute("/")({
  loader: () => listPosts(),
  head: () => ({
    ...seo({
      description:
        "Nischal Dahal (@broisnees) — AI engineer, system architect, solution engineer, product engineer, and open-source contributor in Kathmandu, Nepal. Creator of Stroke, eWiz, safis, deck, panespace, MCP servers, and developer tools.",
      keywords: DEFAULT_KEYWORDS,
      path: "/",
      type: "profile",
      markdown: true,
    }),
    scripts: [
      jsonLd(
        WEBSITE,
        {
          "@type": "ProfilePage",
          "@id": `${WEBSITE.url}/#profile`,
          url: WEBSITE.url,
          name: "Nischal Dahal",
          isPartOf: { "@id": WEBSITE["@id"] },
          mainEntity: PERSON,
        },
        {
          "@type": "ItemList",
          "@id": `${WEBSITE.url}/#featured-projects`,
          name: "Featured and active projects by Nischal Dahal",
          itemListElement: [...CURRENT, ...SELECTED].map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.name,
            description: item.description,
            url: absolute(`/projects/${slugOf(item)}`),
          })),
        },
      ),
    ],
  }),
  component: Home,
});

const POOL = "https://pool.ewiz.app";

const LINKS = [
  { label: "GitHub", href: "https://github.com/broisnees", icon: GithubIcon },
  { label: "X", href: "https://x.com/broisnees", icon: NewTwitterIcon },
];

const CATEGORY_COUNTS = CATEGORIES.map((c) => ({
  ...c,
  count: PROJECTS.filter((p) => p.category === c.id).length,
}));

function Home() {
  const allPosts = Route.useLoaderData();
  const posts = allPosts.slice(0, 5);

  return (
    <>
      {/* Compact hero: identity, clear plain-English focus, and drawing — zero bloat. */}
      <header className="flex items-start justify-between gap-5 border-b border-line pb-7 sm:items-center sm:gap-10">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h1 className="display text-[1.75rem]/[1.1] tracking-[-0.03em] sm:text-[2.125rem]/[1.08]">
              Nischal Dahal
            </h1>
            <span className="text-xs text-muted">Kathmandu</span>
          </div>
          <p className="mt-2.5 max-w-[34rem] text-[0.9375rem]/[1.55] text-pretty text-text">
            Building desktop apps, developer tools, and open-source software for
            AI workflows — databases, macOS utilities, MCP servers, and agent
            skills.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            {LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener"
                className={pill}
              >
                <Icon icon={link.icon} size={13} className="text-muted" />
                {link.label}
              </a>
            ))}
            <a
              href={POOL}
              target="_blank"
              rel="noopener"
              className={pill}
            >
              <Icon icon={Billiard01Icon} size={13} className="text-muted" />
              Play pool
            </a>
          </div>
        </div>
        <div
          role="img"
          aria-label="Drawing of Nischal Dahal with lightning for hair, thinking"
          className="drawing w-20 shrink-0 sm:w-28"
        />
      </header>

      {/* Immediately above the fold: what I'm actively building right now. */}
      <Section
        title="Currently working on"
        id="current"
        leading={<span aria-hidden className="status-dot" />}
        aside={<More to="/projects">All {PROJECTS.length} projects</More>}
        className="mt-7 sm:mt-8"
      >
        <ProjectIndex items={CURRENT} showTag />
      </Section>

      {/* Breadth at a peek: open hairline 2-column index + category counts. */}
      <Section
        title="More work"
        id="work"
        aside={
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            {CATEGORY_COUNTS.map((c) => (
              <Link
                key={c.id}
                to="/projects"
                search={{ filter: c.id }}
                className="transition-[color] duration-150 ease-out hover:text-fg tabular-nums"
              >
                {c.label} <span className="text-faint">{c.count}</span>
              </Link>
            ))}
          </div>
        }
      >
        <ProjectTwoCol items={SELECTED} />
      </Section>

      {posts.length > 0 && (
        <Section
          title="Writing"
          id="writing"
          aside={<More to="/writing">All {allPosts.length} posts</More>}
        >
          <ul className="divide-y divide-line border-y border-line">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  to="/writing/$slug"
                  params={{ slug: post.slug }}
                  className="-mx-2.5 flex flex-col gap-0.5 rounded-lg px-2.5 py-2.5 transition-[background-color] duration-150 ease-out hover:bg-surface sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <span className="min-w-0 text-[0.9375rem] font-[550] text-pretty text-fg">
                    {post.title}
                  </span>
                  {post.date && (
                    <span className="shrink-0 font-mono text-xs text-muted tabular-nums">
                      {formatDate(post.date)}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Compact closing row: setup + Q&A without hogging vertical space. */}
      <section className="mt-10 grid gap-6 border-t border-line pt-6 sm:mt-12 sm:grid-cols-2 sm:gap-10">
        <div>
          <h2 className="text-[0.8125rem] font-[600] text-fg">Setup</h2>
          <p className="mt-1.5 text-[0.8125rem]/[1.55] text-pretty text-muted">
            40% TH40 keyboard on custom QMK firmware, Linux dotfiles, and tmux
            agent tooling. See the{" "}
            <Link to="/keymap" className="link">
              keymap
            </Link>{" "}
            or{" "}
            <Link
              to="/projects"
              search={{ filter: "setup" }}
              className="link"
            >
              setup repos
            </Link>
            .
          </p>
        </div>
        <div>
          <h2 className="text-[0.8125rem] font-[600] text-fg">Questions</h2>
          <p className="mt-1.5 text-[0.8125rem]/[1.55] text-pretty text-muted">
            Quick answers on tools, stack, and Nepal payment guides on{" "}
            <Link to="/ask" className="link">
              Ask
            </Link>
            , or read everything in Markdown via{" "}
            <a href="/llms.txt" className="link">
              llms.txt
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}
