import {
  ArrowUpRight01Icon,
  Billiard01Icon,
  GithubIcon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons";
import { createFileRoute } from "@tanstack/react-router";
import { CharacterStage } from "~/components/character-stage";
import { Icon } from "~/components/icon";
import { More, Section } from "~/components/list";
import { ProjectIndex } from "~/components/project-tile";
import {
  absolute,
  DEFAULT_KEYWORDS,
  jsonLd,
  PERSON,
  seo,
  WEBSITE,
} from "~/lib/seo";
import { CURRENT, PROJECTS, SELECTED, slugOf } from "~/lib/site";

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

const LINKS = [
  { label: "GitHub", href: "https://github.com/broisnees", icon: GithubIcon },
  { label: "X", href: "https://x.com/broisnees", icon: NewTwitterIcon },
  { label: "Play pool", href: POOL, icon: Billiard01Icon },
];

function Home() {
  return (
    <>
      <header className="flex items-start justify-between gap-6 sm:items-center sm:gap-10">
        <div className="min-w-0">
          <h1 className="display text-[2rem]/[1.1] tracking-[-0.035em] sm:text-[2.5rem]/[1.08]">
            Nischal Dahal
          </h1>
          <p className="mt-3 max-w-[30rem] text-[0.9375rem]/[1.65] text-pretty text-muted">
            Building native desktop apps, developer tools, and open-source
            software for AI workflows.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.8125rem] text-muted">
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
        aside={<More to="/projects">All {PROJECTS.length} projects</More>}
        className="mt-11 sm:mt-14"
      >
        <ProjectIndex items={CURRENT} showcase />
      </Section>
    </>
  );
}
