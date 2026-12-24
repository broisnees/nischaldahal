import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { PageHeader } from "~/components/list";
import { SearchField } from "~/components/search-field";
import { listPosts } from "~/lib/posts.functions";
import { absolute, AUTHOR, breadcrumbs, jsonLd, PERSON, seo } from "~/lib/seo";

const searchSchema = z.object({
  q: z.string().trim().max(60).optional().catch(undefined),
});

export const Route = createFileRoute("/writing/")({
  validateSearch: searchSchema,
  loader: () => listPosts(),
  head: ({ loaderData: posts }) => ({
    ...seo({
      title: "Writing",
      description:
        "Technical articles by Nischal Dahal on fast interfaces, AI agents, Markdown for agents, Nepal payment gateways (Khalti, eSewa), React Router, Cloudflare Workers, and deployment.",
      keywords: [
        "Nischal Dahal writing",
        "AI agents",
        "eSewa payment gateway",
        "Khalti payment gateway",
        "Cloudflare Workers",
        "React Router",
        "system architecture",
      ],
      path: "/writing",
      markdown: true,
    }),
    scripts: [
      jsonLd(
        {
          "@type": "Blog",
          "@id": `${absolute("/writing")}#blog`,
          url: absolute("/writing"),
          name: "Writing by Nischal Dahal",
          author: AUTHOR,
          blogPost: (posts ?? [])
            .filter((post) => post.date)
            .map((post) => ({
              "@type": "BlogPosting",
              headline: post.title,
              url: absolute(`/writing/${post.slug}`),
              datePublished: post.date,
            })),
        },
        PERSON,
        breadcrumbs([{ name: "Writing", path: "/writing" }]),
      ),
    ],
  }),
  component: Writing,
});

function formatMonthDay(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "2-digit",
  });
}

function Writing() {
  const posts = Route.useLoaderData();
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();

  const query = q?.toLowerCase();
  const matches = query
    ? posts.filter((post) =>
        `${post.title} ${post.description ?? ""}`.toLowerCase().includes(query),
      )
    : posts;

  const years = new Map<string, typeof matches>();
  for (const post of matches) {
    const year = post.date?.slice(0, 4) ?? "Drafts";
    years.set(year, [...(years.get(year) ?? []), post]);
  }

  return (
    <>
      <PageHeader
        title="Writing"
        description={
          <>
            Notes on engineering, tools, and systems.{" "}
            <a href="/blogs.rss" className="link">
              RSS
            </a>
            .
          </>
        }
      >
        <div className="mt-4">
          <SearchField
            label={`Search ${posts.length} posts...`}
            defaultValue={q}
            onChange={(value) =>
              navigate({
                search: { q: value.trim() || undefined },
                replace: true,
              })
            }
          />
        </div>
      </PageHeader>

      {years.size === 0 && (
        <p className="text-sm text-muted">Nothing matches “{q}”.</p>
      )}

      <div className="space-y-7">
        {[...years].map(([year, group]) => (
          <section
            key={year}
            className="grid gap-2 sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-4"
          >
            <h2 className="pt-1.5 font-mono text-xs text-muted tabular-nums">
              {year}
            </h2>
            <ul className="spotlight-list space-y-0.5">
              {group.map((post) => (
                <li key={post.slug}>
                  <Link
                    to="/writing/$slug"
                    params={{ slug: post.slug }}
                    className="group flex items-baseline justify-between gap-4 py-1.5 transition-[color] duration-150 ease-out"
                  >
                    <span className="min-w-0 text-sm font-[500] text-pretty text-fg decoration-faint underline-offset-4 group-hover:underline">
                      {post.title}
                    </span>
                    {post.date && (
                      <span className="shrink-0 font-mono text-xs text-muted tabular-nums">
                        {formatMonthDay(post.date)}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
