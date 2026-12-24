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
      <ul className={`${indexClass} lg:ml-64`}>
        {PROFILES.map((p) => (
          <li key={p.name}>
            <a
              href={p.href}
              target="_blank"
              rel="noopener"
              className={`${indexRow} sm:grid-cols-[2.5rem_14rem_minmax(0,1fr)_auto] sm:py-5`}
            >
              <Icon
                icon={ICONS[p.name] ?? ArrowUpRight01Icon}
                size={24}
                className="text-fg"
              />
              <span className="contents max-sm:block">
                <span className={`${nameClass} display block text-xl`}>
                  {p.name}
                </span>
                <span className="block truncate text-muted">{p.handle}</span>
              </span>
              <Icon
                icon={ArrowUpRight01Icon}
                size={18}
                className="text-muted max-sm:hidden"
              />
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
