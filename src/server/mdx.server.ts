import "@tanstack/react-start/server-only";
import { type ComponentType, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { mdxComponents } from "~/components/mdx";
// Pages with a generated 1200x630 card in public/og (see scripts/og.mjs),
// as "writing/<slug>" or "projects/<slug>".
import ogManifest from "~/lib/og-manifest.json";

const cards: string[] = ogManifest;
type Stats = { words: number; headings: Heading[] };
export type Heading = { id: string; text: string };
const stats = new WeakMap<ComponentType, Stats>();

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#x27;": "'",
};

/** Word count and top-level headings of a rendered MDX body, worked out once. */
export function statsFor(
  Content: ComponentType<{ components?: typeof mdxComponents }>,
): Stats {
  let result = stats.get(Content);
  if (!result) {
    // Same components as the page, so <Callout> and friends resolve.
    const html = renderToStaticMarkup(
      createElement(Content, { components: mdxComponents }),
    );
    const text = (part: string) => part.replace(/<[^>]+>/g, " ");
    result = {
      words: text(html).split(/\s+/).filter(Boolean).length,
      headings: [
        ...html.matchAll(/<h2[^>]* id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g),
      ].map(([, id, inner]) => ({
        id,
        text: inner
          .replace(/<[^>]+>/g, "")
          .replace(/&(?:amp|lt|gt|quot|#x27);/g, (e) => ENTITIES[e])
          .trim(),
      })),
    };
    stats.set(Content, result);
  }
  return result;
}

/** MDX source as plain Markdown: no frontmatter, imports, exports or JSX comments. */
export function stripMdx(source: string) {
  return source
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .replace(/^(import|export) .*$/gm, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function readMinutes(words: number) {
  return Math.max(1, Math.round(words / 220));
}

/** The generated social card for a page, if there is one. */
export function cardFor(kind: "writing" | "projects", slug: string) {
  const key = `${kind}/${slug}`;
  return cards.includes(key) ? `/og/${key}.png` : undefined;
}
