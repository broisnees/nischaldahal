import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { PageHeader, RowBody, rowClass } from "~/components/list";
import { SearchField } from "~/components/search-field";
import { listPosts } from "~/lib/posts.functions";
import { absolute, AUTHOR, breadcrumbs, jsonLd, PERSON, seo } from "~/lib/seo";
import { formatDate } from "~/lib/site";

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
        aside={`${posts.length} posts`}
      >
        <div className="mt-5">
          <SearchField
            label="Filter posts"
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

      {[...years].map(([year, group]) => (
        <section key={year} className="mb-8 last:mb-0">
          <h2 className="label mb-2 tabular-nums">{year}</h2>
          <ul className="divide-y divide-line border-y border-line">
            {group.map((post) => (
              <li key={post.slug}>
                <Link
                  to="/writing/$slug"
                  params={{ slug: post.slug }}
                  className={rowClass}
                >
                  <RowBody
                    title={post.title}
                    description={post.description}
                    detail={post.date && formatDate(post.date)}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
