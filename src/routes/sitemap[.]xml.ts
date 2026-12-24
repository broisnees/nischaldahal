import { createFileRoute } from "@tanstack/react-router";
import { readPath, SITE_URL } from "~/lib/seo";
import { CATALOG_CATEGORIES } from "~/lib/site";
import { getPosts } from "~/server/posts.server";
import { getProjectMeta, writtenProjects } from "~/server/projects.server";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () => {
        const posts = getPosts().filter((post) => post.date);
        const projects = writtenProjects().map((slug) => ({
          loc: `/projects/${slug}`,
          lastmod: getProjectMeta(slug).modified,
        }));
        // Real dates only. A lastmod of "today" on every page teaches crawlers
        // to ignore the field, so pages without a date leave it out.
        const newest = (dates: (string | undefined)[]) =>
          dates.filter(Boolean).sort().at(-1);
        const lastPost = newest(posts.map((post) => post.modified));
        const lastProject = newest(projects.map((p) => p.lastmod));
        const entries: { loc: string; lastmod?: string }[] = [
          { loc: "/", lastmod: newest([lastPost, lastProject]) },
          { loc: "/ask" },
          { loc: "/projects", lastmod: lastProject },
          { loc: "/writing", lastmod: lastPost },
          { loc: "/links" },
          { loc: "/gallery" },
          { loc: "/keymap" },
          // Each category is its own page (own title and canonical).
          ...CATALOG_CATEGORIES.map((c) => ({ loc: `/projects?filter=${c.id}` })),
          ...projects,
          ...posts.map((post) => ({
            loc: readPath(post.slug),
            lastmod: post.modified,
          })),
        ];

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((u) => `  <url><loc>${SITE_URL}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`).join("\n")}
</urlset>`;

        return new Response(xml, {
          headers: { "Content-Type": "application/xml; charset=utf-8" },
        });
      },
    },
  },
});
