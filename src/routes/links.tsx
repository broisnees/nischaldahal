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
import { breadcrumbs, jsonLd, seo } from "~/lib/seo";
import { PROFILES } from "~/lib/site";

export const Route = createFileRoute("/links")({
  head: () => ({
    ...seo({
      title: "Links",
      description:
        "Where to find Nischal Dahal (@broisnees): GitHub, X, npm, and more.",
      path: "/links",
      markdown: true,
    }),
    scripts: [jsonLd(breadcrumbs([{ name: "Links", path: "/links" }]))],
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
      <PageHeader title="Links" description="Where else to find me." />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PROFILES.map((p) => (
          <li key={p.name}>
            <a
              href={p.href}
              target="_blank"
              rel="noopener"
              className="row flex items-center gap-4 p-5 shadow-hairline-inset"
            >
              <Icon
                icon={ICONS[p.name] ?? ArrowUpRight01Icon}
                size={28}
                className="shrink-0 text-fg"
              />
              <span className="min-w-0 flex-1">
                <span className="row-title block text-lg/[1.3] font-[650] text-fg">
                  {p.name}
                </span>
                <span className="block truncate text-muted">{p.handle}</span>
              </span>
              <Icon
                icon={ArrowUpRight01Icon}
                size={20}
                className="row-arrow shrink-0 text-fg"
              />
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
