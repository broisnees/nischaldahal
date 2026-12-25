import {
  ArrowLeft02Icon,
  ArrowUpRight01Icon,
  GithubIcon,
  NpmIcon,
  StarIcon,
} from "@hugeicons/core-free-icons";
import { Await, createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Suspense } from "react";
import { Icon } from "~/components/icon";
import { InstallCommand } from "~/components/install-command";
import { ProjectIcon, projectLogo } from "~/components/project-icon";
import { ProjectIndex } from "~/components/project-tile";
import { More, pill, Section } from "~/components/list";
import { MdxBody } from "~/components/mdx";
import { getStars } from "~/lib/github.functions";
import { projectContent } from "~/lib/mdx-content";
import { questionsAbout } from "~/lib/answers";
import { getProject } from "~/lib/projects.functions";
import { absolute, AUTHOR, breadcrumbs, jsonLd, PERSON, seo } from "~/lib/seo";
import {
  CATEGORIES,
  type Category,
  type Item,
  MOVED_PROJECTS,
  PROJECTS,
  repoOf,
  slugOf,
} from "~/lib/site";

function categoryTitle(id: Category) {
  return CATEGORIES.find((c) => c.id === id)?.title ?? id;
}

export const Route = createFileRoute("/projects/$slug")({
  beforeLoad: ({ params }) => {
    const moved = MOVED_PROJECTS[params.slug];
    if (moved) {
      throw redirect({
        to: "/projects/$slug",
        params: { slug: moved },
        statusCode: 301,
      });
    }
  },
  loader: async ({ params }) => {
    const [project] = await Promise.all([
      getProject({ data: { slug: params.slug } }),
      projectContent.load(params.slug),
    ]);
    return { project, stars: getStars() };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { project } = loaderData;
    const repo = repoOf(project);
    const page = absolute(`/projects/${project.slug}`);
    const logo = projectLogo(project.slug);
    const library = project.category === "npm";
    const alternateName = [
      project.name.replace(/\.(click|fyi|app)$/, ""),
      project.slug,
      project.npm,
    ].filter(
      (x, i, all): x is string =>
        Boolean(x) && x !== project.name && all.indexOf(x) === i,
    );
    const questions = questionsAbout(project);
    const links = [
      project.href.includes("github.com") ? undefined : project.href,
      repo && `https://github.com/${repo}`,
      project.npm && `https://www.npmjs.com/package/${project.npm}`,
    ].filter((x): x is string => Boolean(x));

    const offerPrice: Record<string, { price: string; name?: string }> = {
      stroke: { price: "9.99", name: "One-time license (2 devices)" },
      ewiz: { price: "2.99", name: "One-time license after 30-day free trial" },
      a1edit: { price: "0", name: "Free and open source" },
      pentine: { price: "0", name: "Free and open source" },
      purnima: { price: "0", name: "Free" },
      smooly: { price: "0", name: "Free and open source" },
      kleos: { price: "0", name: "Free and open source (MIT)" },
      safis: { price: "0", name: "Free and open source" },
    };
    const offer = offerPrice[project.slug];

    return {
      ...seo({
        title: project.metaTitle,
        description: project.metaDescription,
        path: `/projects/${project.slug}`,
        type: project.hasWriteup ? "article" : "website",
        publishedTime: project.published,
        modifiedTime: project.modified,
        markdown: true,
        image: project.image,
        imageAlt: project.name,
        noindex: !project.hasWriteup,
      }),
      scripts: [
        jsonLd(
          library
            ? {
                "@type": "SoftwareSourceCode",
                "@id": `${page}#project`,
                name: project.name,
                ...(alternateName.length ? { alternateName } : {}),
                description: project.metaDescription,
                url: page,
                ...(repo
                  ? { codeRepository: `https://github.com/${repo}` }
                  : {}),
                ...(logo ? { image: absolute(logo) } : {}),
                sameAs: links,
                ...(project.published
                  ? {
                      datePublished: project.published,
                      dateModified: project.modified,
                    }
                  : {}),
                author: AUTHOR,
                creator: AUTHOR,
              }
            : {
                "@type": "SoftwareApplication",
                "@id": `${page}#project`,
                name: project.name,
                ...(alternateName.length ? { alternateName } : {}),
                description: project.metaDescription,
                url: page,
                applicationCategory:
                  project.category === "apps"
                    ? "UtilitiesApplication"
                    : "DeveloperApplication",
                ...(project.platforms?.length
                  ? { operatingSystem: project.platforms.join(", ") }
                  : {}),
                ...(logo ? { image: absolute(logo) } : {}),
                ...(project.install ? { installUrl: page } : {}),
                ...(offer
                  ? {
                      offers: {
                        "@type": "Offer",
                        price: offer.price,
                        priceCurrency: "USD",
                        availability: "https://schema.org/InStock",
                        url: project.href,
                        ...(offer.name ? { name: offer.name } : {}),
                      },
                    }
                  : {}),
                sameAs: links,
                ...(project.published
                  ? {
                      datePublished: project.published,
                      dateModified: project.modified,
                    }
                  : {}),
                author: AUTHOR,
                creator: AUTHOR,
              },
          ...(questions.length
            ? [
                {
                  "@type": "FAQPage",
                  "@id": `${page}#questions`,
                  about: { "@id": `${page}#project` },
                  mainEntity: questions.map((q) => ({
                    "@type": "Question",
                    name: q.question,
                    acceptedAnswer: { "@type": "Answer", text: q.answer },
                  })),
                },
              ]
            : []),
          PERSON,
          breadcrumbs([
            { name: "Projects", path: "/projects" },
            {
              name: categoryTitle(project.category),
              path: `/projects?filter=${project.category}`,
            },
            { name: project.name, path: `/projects/${project.slug}` },
          ]),
        ),
      ],
    };
  },
  component: ProjectPage,
});

function ProjectPage() {
  const { project, stars } = Route.useLoaderData();
  const repo = repoOf(project);
  const questions = questionsAbout(project);
  const isGitHub = project.href.includes("github.com");

  const meta = [
    categoryTitle(project.category),
    project.platforms?.join(" · "),
  ].filter(Boolean);

  return (
    <article>
      <Link
        to="/projects"
        className="group mb-6 inline-flex items-center gap-1.5 text-xs text-muted transition-[color] duration-150 ease-out hover:text-fg"
      >
        <Icon
          icon={ArrowLeft02Icon}
          size={13}
          className="transition-[translate] duration-150 ease-out group-hover:-translate-x-0.5"
        />
        Projects
      </Link>

      <header className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <ProjectIcon item={project} size={42} />
            <div>
              <h1 className="display text-[1.375rem]/[1.2] sm:text-[1.5rem]/[1.2]">
                {project.name}
              </h1>
              <p className="mt-0.5 font-mono text-xs text-muted">
                {meta.join(" / ")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {!isGitHub && (
              <a
                href={project.href}
                target="_blank"
                rel="noopener"
                className="button-accent h-8 gap-1.5 px-3.5 text-xs"
              >
                Visit
                <Icon icon={ArrowUpRight01Icon} size={13} />
              </a>
            )}
            {repo && (
              <a
                href={`https://github.com/${repo}`}
                target="_blank"
                rel="noopener"
                className={isGitHub ? "button-accent h-8 gap-1.5 px-3.5 text-xs" : pill}
              >
                <Icon
                  icon={GithubIcon}
                  size={13}
                  className={isGitHub ? undefined : "text-muted"}
                />
                GitHub
                <Suspense fallback={null}>
                  <Await promise={stars} fallback={null}>
                    {(counts) =>
                      counts[repo] ? (
                        <span
                          className={`flex items-center gap-1 font-mono text-xs tabular-nums ${
                            isGitHub ? "opacity-80" : "text-muted"
                          }`}
                        >
                          <Icon icon={StarIcon} size={11} />
                          {counts[repo]}
                        </span>
                      ) : null
                    }
                  </Await>
                </Suspense>
              </a>
            )}
            {project.npm && (
              <a
                href={`https://www.npmjs.com/package/${project.npm}`}
                target="_blank"
                rel="noopener"
                className={pill}
              >
                <Icon icon={NpmIcon} size={13} className="text-muted" />
                npm
              </a>
            )}
          </div>
        </div>

        <p className="mt-4 max-w-[38rem] text-[0.9375rem]/[1.6] text-pretty text-muted">
          {project.description}
        </p>
      </header>

      {project.install && (
        <section aria-label="Install" className="mb-7">
          <InstallCommand command={project.install} />
        </section>
      )}

      {project.hasWriteup ? (
        <MdxBody slug={project.slug} kind="projects" />
      ) : (
        <p className="text-sm text-muted">Write-up coming soon.</p>
      )}

      {questions.length > 0 && (
        <Section title="Quick facts" className="mt-12">
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {questions.map((q) => (
              <div key={q.question}>
                <dt className="text-sm font-[500] text-fg">{q.question}</dt>
                <dd className="mt-1 text-[0.8125rem]/[1.55] break-words text-pretty text-muted">
                  {q.answer}
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      <Related project={project} />
    </article>
  );
}

function Related({ project }: { project: Item & { slug: string } }) {
  const group = PROJECTS.filter((p) => p.category === project.category);
  const here = group.findIndex((p) => slugOf(p) === project.slug);
  const related = [...group.slice(here + 1), ...group.slice(0, here)].slice(
    0,
    4,
  );
  if (related.length === 0) return null;
  return (
    <Section
      title={`More ${categoryTitle(project.category).toLowerCase()}`}
      aside={<More to="/projects">All projects</More>}
      className="mt-12"
    >
      <ProjectIndex items={related} />
    </Section>
  );
}
