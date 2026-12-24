import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "~/lib/seo";

/**
 * Everyone may crawl everything. The AI search and assistant crawlers are named
 * as well: some only trust a group with their own name, and it keeps a later
 * rule for "*" from shutting them out by accident.
 */
const AI_CRAWLERS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
];

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(
          `User-agent: *
Allow: /

${AI_CRAWLERS.map((name) => `User-agent: ${name}`).join("\n")}
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`,
          { headers: { "Content-Type": "text/plain; charset=utf-8" } },
        ),
    },
  },
});
