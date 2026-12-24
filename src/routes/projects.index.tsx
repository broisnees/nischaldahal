import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { PageHeader } from "~/components/list";
import { SearchField } from "~/components/search-field";
import { ProjectIndex } from "~/components/project-tile";
import { FILTER_OPTIONS } from "~/components/tags";
import { getStars } from "~/lib/github.functions";
import { absolute, AUTHOR, breadcrumbs, jsonLd, seo } from "~/lib/seo";
import {
  CATALOG_CATEGORIES,
  CATALOG_PROJECTS,
  FILTERS,
  type Filter,
  slugOf,
} from "~/lib/site";
import { cn } from "~/lib/utils";

const searchSchema = z.object({
  filter: z.enum(FILTERS).optional().catch(undefined),
  q: z.string().trim().max(60).optional().catch(undefined),
});

export const Route = createFileRoute("/projects/")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ filter: search.filter }),
  loader: ({ deps }) => ({ stars: getStars(), filter: deps.filter }),
  head: ({ loaderData }) => {
    const category = CATALOG_CATEGORIES.find((c) => c.id === loaderData?.filter);
    const path = category ? `/projects?filter=${category.id}` : "/projects";
    const items = category
      ? CATALOG_PROJECTS.filter((p) => p.category === category.id)
      : CATALOG_PROJECTS;
    const names = items
      .slice(0, 6)
      .map((p) => p.name)
      .join(", ");
    return {
      ...seo({
        title: category ? `${category.title} by Nischal Dahal` : "Projects",
        description: category
          ? `${category.blurb} ${names}${items.length > 6 ? " and more" : ""}.`
          : "Apps, developer tools, MCP servers, agent skills, and open-source npm packages by Nischal Dahal: Stroke, A1Edit, pentine, Purnima, smooly, eWiz, safis, and more.",
        keywords: [
          "Nischal Dahal projects",
          "open source contributor",
          "AI engineer projects",
          "MCP servers",
          "developer tools",
          ...items.slice(0, 12).map((p) => p.name),
        ],
        path,
        markdown: !category,
      }),
      scripts: [
        jsonLd(
          {
            "@type": "CollectionPage",
            name: category ? category.title : "Projects",
            url: absolute(path),
            author: AUTHOR,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: items.map((p, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: p.name,
                description: p.description,
                url: absolute(`/projects/${slugOf(p)}`),
              })),
            },
          },
          breadcrumbs([
            { name: "Projects", path: "/projects" },
            ...(category ? [{ name: category.title, path }] : []),
          ]),
        ),
      ],
    };
  },
  component: Projects,
});

const count = (filter?: Filter) =>
  filter
    ? CATALOG_PROJECTS.filter((p) => p.category === filter).length
    : CATALOG_PROJECTS.length;

function Projects() {
  const { filter, q } = Route.useSearch();
  const { stars } = Route.useLoaderData();
  const navigate = Route.useNavigate();
  const activeFilter = filter === "setup" ? undefined : filter;
  const categories = activeFilter
    ? CATALOG_CATEGORIES.filter((c) => c.id === activeFilter)
    : CATALOG_CATEGORIES;

  const query = q?.toLowerCase();
  const matches = (category: Filter) =>
    CATALOG_PROJECTS.filter(
      (p) =>
        p.category === category &&
        (!query ||
          `${p.name} ${p.description} ${p.tag ?? ""} ${p.platforms?.join(" ") ?? ""}`
            .toLowerCase()
            .includes(query)),
    );
  const groups = categories
    .map((category) => ({ category, items: matches(category.id) }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      <PageHeader
        title="Projects"
        description="Desktop apps, developer tools, MCP servers, agent skills, and open-source packages."
      >
        <div className="mt-5 space-y-3">
          <Categories current={activeFilter} />
          <SearchField
            label={`Search ${CATALOG_PROJECTS.length} projects...`}
            defaultValue={q}
            onChange={(value) =>
              navigate({
                search: (prev) => ({ ...prev, q: value.trim() || undefined }),
                replace: true,
                resetScroll: false,
              })
            }
          />
        </div>
      </PageHeader>

      {groups.length === 0 && (
        <p className="text-sm text-muted">Nothing matches “{q}”.</p>
      )}

      {groups.map(({ category, items }) => (
        <section
          key={category.id}
          aria-labelledby={`cat-${category.id}`}
          className="mb-8 last:mb-0"
        >
          <h2
            id={`cat-${category.id}`}
            className="mb-2 flex items-baseline gap-2"
          >
            <span className="text-xs font-[500] text-muted">
              {category.title}
            </span>
            <span className="font-mono text-[0.6875rem] text-faint tabular-nums">
              {items.length}
            </span>
          </h2>
          <ProjectIndex items={items} stars={stars} showcase />
        </section>
      ))}
    </>
  );
}

/** Clean borderless text tabs with zero bubble clutter. */
function Categories({ current }: { current?: Filter }) {
  return (
    <nav
      aria-label="Categories"
      className="scroll-row -mx-5 flex items-center gap-1 px-5 sm:-mx-2 sm:flex-wrap sm:px-0"
    >
      {FILTER_OPTIONS.filter((o) => o.value !== "setup").map((option) => {
        const active = current === option.value;
        return (
          <Link
            key={option.label}
            to="/projects"
            search={(prev) => ({ q: prev.q, filter: option.value })}
            replace
            resetScroll={false}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-7 shrink-0 items-baseline gap-1 rounded-md px-2 text-xs whitespace-nowrap transition-[color,background-color] duration-150 ease-out",
              active
                ? "bg-surface font-[500] text-fg"
                : "text-muted hover:text-fg",
            )}
          >
            <span>{option.label}</span>
            <span className="font-mono text-[0.6875rem] text-faint tabular-nums">
              {count(option.value)}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
