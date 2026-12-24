import {
  ArrowUpRight01Icon,
  GithubIcon,
  NpmIcon,
  StarIcon,
} from "@hugeicons/core-free-icons";
import { Await, createFileRoute, redirect } from "@tanstack/react-router";
import { Suspense } from "react";
import { Icon } from "~/components/icon";
import { InstallCommand } from "~/components/install-command";
import { ProjectIcon, projectLogo } from "~/components/project-icon";
import { ProjectList } from "~/components/project-tile";
import { More, PageHeader, pill } from "~/components/list";
import { MdxBody } from "~/components/mdx";
import { Contents, Facts } from "~/components/rail";
import { getStars } from "~/lib/github.functions";
import { projectContent } from "~/lib/mdx-content";
import { questionsAbout } from "~/lib/answers";
import { getProject } from "~/lib/projects.functions";
import { absolute, AUTHOR, breadcrumbs, jsonLd, PERSON, seo } from "~/lib/seo";
import {
  CATEGORIES,
  type Category,
  formatDate,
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
    // Not awaited: the page renders now and the star count streams in.
    return { project, stars: getStars() };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { project } = loaderData;
    const repo = repoOf(project);
    const page = absolute(`/projects/${project.slug}`);
    const logo = projectLogo(project.slug);
    const library = project.category === "npm";
    // Other spellings people search: "stroke" for stroke.click, the npm name.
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

    return {
      ...seo({
        // "eWiz: Menu bar battery care for Apple silicon Macs | Nischal Dahal"
        title: project.metaTitle,
        description: project.metaDescription,
        path: `/projects/${project.slug}`,
        type: project.hasWriteup ? "article" : "website",
        publishedTime: project.published,
        modifiedTime: project.modified,
        markdown: true,
        image: project.image,
        imageAlt: project.name,
        // A page with only a one-liner is too thin to rank; it joins the
        // index once it has a write-up.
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
                sameAs: links,
                ...(project.published
                  ? {
                      datePublished: project.published,
                      dateModified: project.modified,
                    }
                  : {}),
                author: AUTHOR,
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

  return (
    <article>
      <PageHeader
        title={project.name}
        description={project.description}
        icon={<ProjectIcon item={project} size={72} />}
      >
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {!isGitHub && (
            <a href={project.href} className={pill}>
              Visit
              <Icon icon={ArrowUpRight01Icon} size={18} />
            </a>
          )}
          {repo && (
            <a href={`https://github.com/${repo}`} className={pill}>
              <Icon icon={GithubIcon} size={18} />
              GitHub
              {/* Streams in after the page; empty for private repos. */}
              {/* Its own boundary: Await adds none for a null fallback, and the
                  whole page would hide while the stars load. */}
              <Suspense fallback={null}>
                <Await promise={stars} fallback={null}>
                  {(counts) =>
                    counts[repo] ? (
                      <span className="flex items-center gap-1 tabular-nums">
                        <Icon icon={StarIcon} size={13} />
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
              className={pill}
            >
              <Icon icon={NpmIcon} size={18} />
              npm
            </a>
          )}
        </div>
      </PageHeader>

      <div className="with-rail">
        <div className="rail space-y-10">
          <Facts
            facts={[
              ["Made by", "Nischal Dahal"],
              ["Type", categoryTitle(project.category)],
              ["Runs on", project.platforms?.join(", ")],
              [
                "Written",
                project.published && formatDate(project.published, "long"),
              ],
            ]}
          />
          {project.headings.length > 2 && (
            <Contents headings={project.headings} bare />
          )}
        </div>
        <div className="min-w-0">
          {project.install && (
            <section aria-label="Install" className="mb-10">
              <h2 className="mb-2 font-[650] text-fg">Install</h2>
              <InstallCommand command={project.install} />
            </section>
          )}

          {project.hasWriteup ? (
            <MdxBody slug={project.slug} kind="projects" />
          ) : (
            <p>I haven’t written this one up yet.</p>
          )}

          {questions.length > 0 && (
            <section aria-labelledby="questions" className="mt-16">
              <h2 id="questions" className="display text-3xl">
                Questions about {project.name}
              </h2>
              <dl className="mt-5 space-y-6">
                {questions.map((q) => (
                  <div key={q.question}>
                    <dt className="text-lg/[1.4] font-[650] text-fg">
                      {q.question}
                    </dt>
                    <dd className="mt-1 text-pretty">{q.answer}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </div>

      <Related project={project} />

      <footer>
        <More to="/projects">All projects</More>
      </footer>
    </article>
  );
}

/**
 * The next four in the same category, wrapping around, so every project is
 * linked from as many pages as its neighbors.
 */
function Related({ project }: { project: Item & { slug: string } }) {
  const group = PROJECTS.filter((p) => p.category === project.category);
  const here = group.findIndex((p) => slugOf(p) === project.slug);
  const related = [...group.slice(here + 1), ...group.slice(0, here)].slice(
    0,
    4,
  );
  if (related.length === 0) return null;
  return (
    <section aria-labelledby="related" className="mt-24">
      <h2 id="related" className="display mb-4 text-3xl">
        More {categoryTitle(project.category).toLowerCase()}
      </h2>
      <ProjectList
        items={related}
        className="grid gap-x-12 gap-y-1 lg:grid-cols-2"
      />
    </section>
  );
}
