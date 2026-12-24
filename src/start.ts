import { createMiddleware, createStart } from "@tanstack/react-start";
import { redirectFor } from "~/lib/redirects";
import { SITE_URL } from "~/lib/seo";

/** One canonical host: www.nischal-dahal.com.np 301s to the bare domain. */
const canonicalHost = createMiddleware().server(({ request, next }) => {
  const host = request.headers.get("host") ?? new URL(request.url).host;
  if (host.startsWith("www.")) {
    const url = new URL(request.url);
    url.host = host.slice(4);
    url.protocol = "https:";
    return Response.redirect(url.toString(), 301);
  }
  return next();
});

/** Old URLs and trailing slashes 301 to their current page in one hop. */
const oldUrls = createMiddleware().server(({ request, next }) => {
  const url = new URL(request.url);
  const to = redirectFor(url.pathname);
  if (to) {
    const target = new URL(to, url);
    if (!target.search) target.search = url.search;
    return Response.redirect(target.toString(), 301);
  }
  return next();
});

/**
 * Pages as Markdown for agents: `<page>.md`, or the page's own URL with
 * `Accept: text/markdown`. Browsers never ask for that, so they get HTML.
 */
const markdown = createMiddleware().server(async ({ request, next }) => {
  if (request.method !== "GET" && request.method !== "HEAD") return next();
  const { pathname } = new URL(request.url);
  const asked = pathname.endsWith(".md");
  if (!asked && !request.headers.get("accept")?.includes("text/markdown")) {
    return next();
  }
  const page = asked
    ? pathname.replace(/^\/index\.md$/, "/").replace(/\.md$/, "")
    : pathname;
  const { markdownFor } = await import("~/server/markdown.server");
  const text = markdownFor(page);
  if (text === undefined) {
    return asked ? new Response("Not found\n", { status: 404 }) : next();
  }
  return new Response(request.method === "HEAD" ? null : text, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      // Same content as the HTML page; search engines should index that one.
      Link: `<${SITE_URL}${page}>; rel="canonical"`,
      // No shared caching when one URL has two forms.
      "Cache-Control": asked ? "public, max-age=300" : "private, no-store",
      Vary: "Accept",
    },
  });
});

// Every page is content for readers and crawlers, so every route renders in
// full on the server. Slow, non-critical data streams in through <Await>.
export const startInstance = createStart(() => ({
  defaultSsr: true,
  requestMiddleware: [canonicalHost, oldUrls, markdown],
}));
