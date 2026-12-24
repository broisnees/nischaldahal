import {
  Billiard01Icon,
  GithubIcon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Icon } from "~/components/icon";
import { More, pill, Section } from "~/components/list";
import { ProjectIndex } from "~/components/project-tile";
import { listPosts } from "~/lib/posts.functions";
import {
  absolute,
  DEFAULT_KEYWORDS,
  jsonLd,
  PERSON,
  seo,
  WEBSITE,
} from "~/lib/seo";
import { CURRENT, formatDate, PROJECTS, SELECTED, slugOf } from "~/lib/site";

export const Route = createFileRoute("/")({
  loader: () => listPosts(),
  head: () => ({
    ...seo({
      description:
        "Nischal Dahal (@broisnees) is an AI engineer, system architect, solution engineer, product engineer, and open-source contributor in Kathmandu, Nepal. Creator of Stroke, A1Edit, pentine, Purnima, smooly, MCP servers, and developer tools.",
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

function Home() {
  const allPosts = Route.useLoaderData();
  const posts = allPosts.slice(0, 5);

  return (
    <>
      <header className="flex items-start justify-between gap-6 sm:items-center sm:gap-10">
        <div className="min-w-0">
          <h1 className="display text-[1.75rem]/[1.15] tracking-[-0.03em] sm:text-[2rem]/[1.12]">
            Nischal Dahal
          </h1>
          <p className="mt-2.5 max-w-[31rem] text-[0.9375rem]/[1.6] text-pretty text-muted">
            Building desktop apps, developer tools, and open-source software for
            AI workflows from Kathmandu.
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
            <a href={POOL} target="_blank" rel="noopener" className={pill}>
              <Icon icon={Billiard01Icon} size={13} className="text-muted" />
              Play pool
            </a>
          </div>
        </div>
        <div
          role="img"
          aria-label="Drawing of Nischal Dahal with lightning for hair, thinking"
          className="drawing w-20 shrink-0 sm:w-24"
        />
      </header>

      <Section
        title="Working on"
        id="current"
        leading={<span aria-hidden className="status-dot" />}
        aside={<More to="/projects">All {PROJECTS.length} projects</More>}
        className="mt-10 sm:mt-12"
      >
        <ProjectIndex items={CURRENT} minimal />
      </Section>

      {posts.length > 0 && (
        <Section
          title="Writing"
          id="writing"
          aside={<More to="/writing">All {allPosts.length} posts</More>}
          className="mt-10 sm:mt-12"
        >
          <ul className="space-y-0.5">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  to="/writing/$slug"
                  params={{ slug: post.slug }}
                  className="-mx-3 flex flex-col gap-0.5 rounded-xl px-3 py-2 transition-[background-color] duration-150 ease-out hover:bg-surface sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <span className="min-w-0 text-[0.9375rem] font-[500] text-pretty text-fg">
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
    </>
  );
}
