import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowUpRight01Icon,
  DartIcon,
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
  Gallery: Image01Icon,
  RSS: RssIcon,
};

function Links() {
  return (
    <>
      <PageHeader title="Links" description="Where to find me elsewhere." />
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
                <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:justify-between sm:gap-4">
                  <span className={`${nameClass} block text-[0.9375rem]`}>
                    {p.name}
                  </span>
                  <span className="block truncate font-mono text-xs text-muted">
                    {p.handle}
                  </span>
                </span>
                <Icon
                  icon={ArrowUpRight01Icon}
                  size={15}
                  className="shrink-0 text-faint transition-[color] duration-150 ease-out group-hover:text-fg"
                />
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
