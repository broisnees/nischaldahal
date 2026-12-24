import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { Icon } from "~/components/icon";
import { PageHeader } from "~/components/list";
import { SearchField } from "~/components/search-field";
import { ProjectList } from "~/components/project-tile";
import { CATEGORY_ICONS, FILTER_OPTIONS } from "~/components/tags";
import { getStars } from "~/lib/github.functions";
import { absolute, AUTHOR, breadcrumbs, jsonLd, seo } from "~/lib/seo";
import { CATEGORIES, FILTERS, type Filter, PROJECTS, slugOf } from "~/lib/site";
import { cn } from "~/lib/utils";

// `/projects?filter=mcp` shows one category; anything else is ignored.
// `?q=mac` narrows the list by name, one-liner and platform.
const searchSchema = z.object({
  filter: z.enum(FILTERS).optional().catch(undefined),
  q: z.string().trim().max(60).optional().catch(undefined),
});

export const Route = createFileRoute("/projects/")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ filter: search.filter }),
  // Not awaited: the list renders right away and star counts stream in after.
  loader: ({ deps }) => ({ stars: getStars(), filter: deps.filter }),
  // Each category is its own page for search: its own title, description
  // and canonical URL (/projects?filter=skills).
  head: ({ loaderData }) => {
    const category = CATEGORIES.find((c) => c.id === loaderData?.filter);
    const path = category ? `/projects?filter=${category.id}` : "/projects";
    const items = category
      ? PROJECTS.filter((p) => p.category === category.id)
      : PROJECTS;
    const names = items
      .slice(0, 5)
      .map((p) => p.name)
      .join(", ");
    return {
      ...seo({
        title: category ? `${category.title} by Nischal Dahal` : "Projects",
        description: category
          ? `${category.blurb} ${names}${items.length > 5 ? " and more" : ""}.`
          : "Apps, developer tools, MCP servers, agent skills and npm packages by Nischal Dahal: Stroke, eWiz, deck, panespace, safis and more.",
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
    ? PROJECTS.filter((p) => p.category === filter).length
    : PROJECTS.length;

function Projects() {
  const { filter, q } = Route.useSearch();
  const { stars } = Route.useLoaderData();
  const navigate = Route.useNavigate();
  const categories = filter
    ? CATEGORIES.filter((c) => c.id === filter)
    : CATEGORIES;

  // About 40 projects: a plain filter per keystroke costs well under a millisecond.
  const query = q?.toLowerCase();
  const matches = (category: Filter) =>
    PROJECTS.filter(
      (p) =>
        p.category === category &&
        (!query ||
          `${p.name} ${p.description} ${p.platforms?.join(" ") ?? ""}`
            .toLowerCase()
            .includes(query)),
    );
  const groups = categories
    .map((category) => ({ category, items: matches(category.id) }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      <PageHeader
        figure
        title="Projects"
        description="Apps, developer tools, agent skills and packages I’ve built."
      />

      {/* A directory: categories on the left, projects on the right. On
          narrow screens the categories become one swipeable row on top. */}
      <div className="directory">
        <Categories current={filter} />
        <div className="min-w-0">
          <div className="mb-8">
            <SearchField
              label="Search projects"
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
          {groups.length === 0 && (
            <p className="text-muted">Nothing matches “{q}”.</p>
          )}
          {groups.map(({ category, items }) => {
            return (
              <section
                key={category.id}
                aria-labelledby={`cat-${category.id}`}
                className="mb-14 last:mb-0"
              >
                <h2
                  id={`cat-${category.id}`}
                  className="mb-3 flex flex-wrap items-baseline gap-x-3"
                >
                  <span className="display text-3xl">{category.title}</span>
                  <span className="text-muted">{category.blurb}</span>
                </h2>
                <ProjectList items={items} stars={stars} />
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}

function Categories({ current }: { current?: Filter }) {
  return (
    <nav aria-label="Categories" className="directory-nav">
      {FILTER_OPTIONS.map((option) => {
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
              "flex h-11 shrink-0 items-center gap-2.5 rounded-full px-4 font-[550] whitespace-nowrap text-text hover:bg-surface-hover hover:text-fg",
              active &&
                "bg-(--wire) text-black hover:bg-(--wire) hover:text-black",
            )}
          >
            <Icon
              icon={option.value ? CATEGORY_ICONS[option.value] : option.icon}
              size={18}
              className="shrink-0"
            />
            <span className="flex-1">{option.label}</span>
            <span className="text-sm tabular-nums">{count(option.value)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
