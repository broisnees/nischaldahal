import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "~/lib/seo";

/**
 * Everyone may crawl everything. Search and AI/answer crawlers are named
 * explicitly so agentic search engines index and cite the site cleanly.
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
  "GoogleOther",
  "Applebot-Extended",
  "DuckAssistBot",
  "Amazonbot",
  "Meta-ExternalAgent",
  "Bingbot",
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
# LLMs index: ${SITE_URL}/llms.txt
`,
          { headers: { "Content-Type": "text/plain; charset=utf-8" } },
        ),
    },
  },
});
