import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { PostActions } from "~/components/post-actions";
import { More, PageHeader } from "~/components/list";
import { Contents, Facts } from "~/components/rail";
import { MdxBody } from "~/components/mdx";
import { postContent } from "~/lib/mdx-content";
import { getPost, getPostMarkdown } from "~/lib/posts.functions";
import {
  absolute,
  AUTHOR,
  breadcrumbs,
  jsonLd,
  PERSON,
  readPath,
  seo,
} from "~/lib/seo";
import { formatDate } from "~/lib/site";
import { MOVED_POSTS } from "~/lib/redirects";

// Posts used to have an agent mode and a read mode. Old `?mode=` links still
// parse; the page is the same either way.
const searchSchema = z.object({
  mode: z.enum(["agent", "read"]).optional().catch(undefined),
});

export const Route = createFileRoute("/writing/$slug")({
  validateSearch: searchSchema,
  beforeLoad: ({ params }) => {
    const to = MOVED_POSTS[params.slug];
    if (to) throw redirect({ href: to, statusCode: 301 });
  },
  // The MDX chunk for the post, and its Markdown up front so "Copy page" can
  // write to the clipboard in the same click.
  loader: async ({ params }) => {
    const data = { data: { slug: params.slug } };
    const [post, markdown] = await Promise.all([
      getPost(data),
      getPostMarkdown(data),
      postContent.load(params.slug),
    ]);
    return { post, markdown };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { post } = loaderData;
    const description = post.description ?? `${post.title}, by Nischal Dahal.`;
    const path = readPath(post.slug);
    return {
      ...seo({
        title: post.title,
        description,
        path,
        type: "article",
        publishedTime: post.date,
        modifiedTime: post.modified,
        markdown: true,
        image: post.image,
        imageAlt: post.title,
      }),
      scripts: post.date
        ? [
            jsonLd(
              {
                "@type": "BlogPosting",
                "@id": `${absolute(path)}#article`,
                headline: post.title,
                description,
                datePublished: post.date,
                dateModified: post.modified,
                url: absolute(path),
                mainEntityOfPage: absolute(path),
                ...(post.image ? { image: absolute(post.image) } : {}),
                inLanguage: "en",
                wordCount: post.wordCount,
                author: AUTHOR,
                publisher: AUTHOR,
              },
              PERSON,
              breadcrumbs([
                { name: "Writing", path: "/writing" },
                { name: post.title, path },
              ]),
            ),
          ]
        : [],
    };
  },
  component: PostPage,
});

function PostPage() {
  const { post, markdown } = Route.useLoaderData();

  return (
    <article>
      <PageHeader
        long
        title={post.title}
        description={post.description}
        aside={
          <Facts
            facts={[
              ["Written by", "Nischal Dahal"],
              [
                "Published",
                post.date ? (
                  <time dateTime={post.date}>
                    {formatDate(post.date, "long")}
                  </time>
                ) : (
                  "Draft"
                ),
              ],
              ["Reading time", `${post.readMinutes} min`],
            ]}
          />
        }
      >
        {markdown !== undefined && (
          <PostActions slug={post.slug} markdown={markdown} />
        )}
      </PageHeader>

      <div className="split">
        <Contents headings={post.headings} />
        <div className="min-w-0">
          <MdxBody slug={post.slug} kind="writing" />
          <footer className="mt-14">
            <More to="/writing">All writing</More>
          </footer>
        </div>
      </div>
    </article>
  );
}
