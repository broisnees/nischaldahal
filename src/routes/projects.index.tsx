import { Search01Icon } from "@hugeicons/core-free-icons";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { z } from "zod";
import { Icon } from "~/components/icon";
import { PageHeader } from "~/components/list";
import { ProjectGrid } from "~/components/project-tile";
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
    const category = CATALOG_CATEGORIES.find(
      (c) => c.id === loaderData?.filter,
    );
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
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Categories current={activeFilter} />
          <InlineFilter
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

      <div className="space-y-10">
        {groups.map(({ category, items }) => (
          <section key={category.id} aria-labelledby={`cat-${category.id}`}>
            <h2
              id={`cat-${category.id}`}
              className="mb-3.5 flex items-baseline gap-2"
            >
              <span className="text-xs font-[500] text-fg">
                {category.title}
              </span>
              <span className="font-mono text-[0.6875rem] text-muted tabular-nums">
                {items.length}
              </span>
            </h2>
            {activeFilter && (
              <p className="mb-4 max-w-[38rem] text-xs/[1.6] text-muted">
                {category.blurb} Browse open-source releases, source
                repositories, and install guides built by Nischal Dahal, or
                switch back to all projects above.
              </p>
            )}
            <ProjectGrid items={items} stars={stars} />
          </section>
        ))}
      </div>
    </>
  );
}

/** Flush-aligned plain text tabs, zero pill borders or stray offset boxes. */
function Categories({ current }: { current?: Filter }) {
  return (
    <nav
      aria-label="Categories"
      className="scroll-row flex items-center gap-x-4 text-xs"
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
              "shrink-0 py-1 whitespace-nowrap transition-[color] duration-150 ease-out",
              active
                ? "font-[500] text-fg underline decoration-fg decoration-1 underline-offset-6"
                : "text-muted hover:text-fg",
            )}
          >
            {option.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Compact inline filter input aligned cleanly on the right of the tab bar. */
function InlineFilter({
  defaultValue,
  onChange,
}: {
  defaultValue?: string;
  onChange: (value: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (
        target.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
      )
        return;
      e.preventDefault();
      input.current?.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <label className="group flex h-8 w-full cursor-text items-center gap-2 rounded-lg bg-surface px-2.5 transition-[background-color,box-shadow] duration-150 ease-out focus-within:bg-surface-hover focus-within:ring-1 focus-within:ring-faint sm:w-44">
      <Icon
        icon={Search01Icon}
        size={13}
        className="shrink-0 text-muted group-focus-within:text-fg"
      />
      <input
        ref={input}
        type="search"
        aria-label="Filter projects"
        placeholder="Filter..."
        defaultValue={defaultValue}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.currentTarget.value = "";
          onChange("");
          e.currentTarget.blur();
        }}
        className="min-w-0 flex-1 bg-transparent text-xs text-fg outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:appearance-none"
      />
      <kbd className="hidden font-mono text-[0.6875rem] text-faint group-focus-within:opacity-0 sm:inline">
        /
      </kbd>
    </label>
  );
}
