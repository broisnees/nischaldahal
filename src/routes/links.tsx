import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowUpRight01Icon,
  DartIcon,
  FavouriteIcon,
  GithubIcon,
  Image01Icon,
  InstagramIcon,
  NewTwitterIcon,
  NpmIcon,
  RssIcon,
  SourceCodeIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { Icon } from "~/components/icon";
import { PageHeader } from "~/components/list";
import { indexClass, indexRow, nameClass } from "~/components/project-tile";
import { breadcrumbs, jsonLd, PERSON, seo } from "~/lib/seo";
import { PROFILES } from "~/lib/site";

export const Route = createFileRoute("/links")({
  head: () => ({
    ...seo({
      title: "Links",
      description:
        "Verified profiles for Nischal Dahal (@broisnees): GitHub, X, Instagram, npm, Dart pub, Gists, Gallery, and RSS.",
      path: "/links",
      markdown: true,
    }),
    scripts: [jsonLd(PERSON, breadcrumbs([{ name: "Links", path: "/links" }]))],
  }),
  component: Links,
});

const ICONS: Record<string, IconSvgElement> = {
  GitHub: GithubIcon,
  X: NewTwitterIcon,
  Instagram: InstagramIcon,
  npm: NpmIcon,
  "Dart pub": DartIcon,
  Gists: SourceCodeIcon,
  Sponsor: FavouriteIcon,
  Gallery: Image01Icon,
  RSS: RssIcon,
};

const DESCRIPTIONS: Record<string, string> = {
  GitHub: "Open-source apps, developer tools, MCP servers, and agent skills.",
  X: "Product updates, build logs, and short notes.",
  Instagram: "Photos and travel moments.",
  npm: "Published TypeScript libraries and CLI packages.",
  "Dart pub": "Published Dart and Flutter packages.",
  Gists: "Quick scripts, configs, and snippets.",
  Sponsor: "Support open-source desktop apps and tools on buymemomo.com.",
  Gallery: "Photographs from Kathmandu and travels (2023 to 2025).",
  RSS: "Subscribe to new technical writing in any feed reader.",
};

function Links() {
  return (
    <>
      <PageHeader
        title="Links"
        description="Verified profiles, package registries, and feeds for Nischal Dahal (@broisnees)."
      />
      <ul className={indexClass}>
        {PROFILES.map((p) => {
          const external = p.href.startsWith("http");
          return (
            <li key={p.name}>
              <a
                href={p.href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener" : undefined}
                className={indexRow}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface text-fg shadow-hairline-inset">
                  <Icon icon={ICONS[p.name] ?? ArrowUpRight01Icon} size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-4">
                    <span className={`${nameClass} block text-sm`}>
                      {p.name}
                    </span>
                    <span className="block truncate font-mono text-xs text-muted">
                      {p.handle}
                    </span>
                  </span>
                  {DESCRIPTIONS[p.name] && (
                    <span className="mt-0.5 block text-xs text-muted">
                      {DESCRIPTIONS[p.name]}
                    </span>
                  )}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
