import {
  ArrowRight02Icon,
  ArrowUpRight01Icon,
  Billiard01Icon,
  FavouriteIcon,
  GithubIcon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CharacterStage } from "~/components/character-stage";
import { Icon } from "~/components/icon";
import { More, Section } from "~/components/list";
import { ProjectIcon } from "~/components/project-icon";
import { ProjectIndex } from "~/components/project-tile";
import {
  absolute,
  DEFAULT_KEYWORDS,
  jsonLd,
  PERSON,
  seo,
  WEBSITE,
} from "~/lib/seo";
import {
  CATALOG_PROJECTS,
  CURRENT,
  HOME_SETUP,
  SELECTED,
  slugOf,
} from "~/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    ...seo({
      description:
        "Nischal Dahal (@broisnees) is an AI engineer, system architect, solution engineer, product engineer, and open-source contributor in Kathmandu, Nepal. Creator of Stroke, A1Edit, pentine, Purnima, smooly, MCP servers, and developer tools.",
      keywords: DEFAULT_KEYWORDS,
      path: "/",
      type: "profile",
      markdown: true,
    }),
    scripts: [
      jsonLd(
        WEBSITE,
        {
          "@type": "ProfilePage",
          "@id": `${WEBSITE.url}/#profile`,
          url: WEBSITE.url,
          name: "Nischal Dahal",
          isPartOf: { "@id": WEBSITE["@id"] },
          mainEntity: PERSON,
        },
        {
          "@type": "ItemList",
          "@id": `${WEBSITE.url}/#featured-projects`,
          name: "Featured and active projects by Nischal Dahal",
          itemListElement: [...CURRENT, ...SELECTED].map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.name,
            description: item.description,
            url: absolute(`/projects/${slugOf(item)}`),
          })),
        },
      ),
    ],
  }),
  component: Home,
});

const POOL = "https://pool.ewiz.app";
const SPONSOR = "https://buymemomo.com/broisnees";

const LINKS = [
  { label: "GitHub", href: "https://github.com/broisnees", icon: GithubIcon },
  { label: "X", href: "https://x.com/broisnees", icon: NewTwitterIcon },
  { label: "Sponsor", href: SPONSOR, icon: FavouriteIcon },
  { label: "Play pool", href: POOL, icon: Billiard01Icon },
];

function Home() {
  return (
    <>
      <header className="flex items-start justify-between gap-6 sm:items-center sm:gap-10">
        <div className="min-w-0">
          <h1 className="display text-[1.375rem]/[1.2] tracking-[-0.025em] sm:text-[1.5rem]/[1.2]">
            Hi, I’m Nischal Dahal.
          </h1>
          <p className="mt-2 max-w-[30rem] text-sm/[1.6] text-pretty text-muted">
            Building native desktop apps, developer tools, and open-source
            software for AI workflows.
          </p>
          <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
            {LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener"
                className="group inline-flex items-center gap-1.5 transition-[color] duration-150 ease-out hover:text-fg"
              >
                <Icon icon={link.icon} size={14} />
                <span>{link.label}</span>
                <Icon
                  icon={ArrowUpRight01Icon}
                  size={12}
                  className="text-faint transition-[color,translate] duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg"
                />
              </a>
            ))}
          </div>
        </div>
        <CharacterStage />
      </header>

      <Section
        title="Working on"
        id="current"
        aside={
          <More to="/projects">All {CATALOG_PROJECTS.length} projects</More>
        }
        className="mt-10 sm:mt-12"
      >
        <ProjectIndex items={CURRENT} showcase />
      </Section>

      <Section
        title="Setup & skills"
        id="setup"
        aside={
          <Link
            to="/keymap"
            className="group inline-flex items-center gap-1 text-[0.8125rem] text-muted transition-[color] duration-150 ease-out hover:text-fg"
          >
            Keymap
            <Icon
              icon={ArrowRight02Icon}
              size={13}
              className="transition-[translate] duration-150 ease-out group-hover:translate-x-0.5"
            />
          </Link>
        }
        className="mt-10 sm:mt-12"
      >
        <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {HOME_SETUP.map((item) => (
            <li key={item.name}>
              <Link
                to="/projects/$slug"
                params={{ slug: slugOf(item) }}
                className="group flex items-start gap-3 py-0.5"
              >
                <ProjectIcon item={item} size={28} className="mt-0.5" />
                <span className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-sm/[1.3] font-[500] text-fg decoration-faint underline-offset-4 group-hover:underline">
                      {item.name === "skills" ? "broisnees/skills" : item.name}
                    </span>
                    <Icon
                      icon={ArrowRight02Icon}
                      size={11}
                      className="-translate-x-1 text-muted opacity-0 transition-[opacity,translate] duration-150 ease-out group-hover:translate-x-0 group-hover:opacity-100"
                    />
                  </span>
                  <span className="mt-0.5 block text-xs/[1.5] text-pretty text-muted transition-[color] duration-150 ease-out group-hover:text-text">
                    {item.description}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
