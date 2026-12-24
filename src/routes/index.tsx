import {
  Billiard01Icon,
  GithubIcon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Icon } from "~/components/icon";
import { More, pill, RowBody, rowClass, Section } from "~/components/list";
import { ProjectIndex } from "~/components/project-tile";
import { ANSWERS } from "~/lib/answers";
import { listPosts } from "~/lib/posts.functions";
import { jsonLd, PERSON, seo, WEBSITE } from "~/lib/seo";
import { FEATURED, formatDate, PROJECTS, SETUP } from "~/lib/site";

export const Route = createFileRoute("/")({
  loader: () => listPosts(),
  head: () => ({
    ...seo({
      description:
        "Nischal Dahal (@broisnees) is a system architect and AI engineer in Kathmandu, Nepal, building desktop apps like Stroke, developer tools and MCP servers.",
      path: "/",
      type: "profile",
      markdown: true,
    }),
    scripts: [
      jsonLd(WEBSITE, {
        "@type": "ProfilePage",
        "@id": `${WEBSITE.url}/#profile`,
        url: WEBSITE.url,
        name: "Nischal Dahal",
        isPartOf: { "@id": WEBSITE["@id"] },
        mainEntity: PERSON,
      }),
    ],
  }),
  component: Home,
});

/** Pool Clash, my online 8-ball game. */
const POOL = "https://pool.ewiz.app";

/** The questions worth a spot on the home page. */
const ASKED = ["what-is-stroke", "esewa-khalti", "mcp-servers", "contact"].map(
  (id) => ANSWERS.find((a) => a.id === id)!,
);

const LINKS = [
  { label: "GitHub", href: "https://github.com/broisnees", icon: GithubIcon },
  { label: "X", href: "https://x.com/broisnees", icon: NewTwitterIcon },
];

function Home() {
  const posts = Route.useLoaderData().slice(0, 5);

  return (
    <>
      {/* The drawing stands on the line that closes the header. */}
      <header className="grid items-end gap-x-12 gap-y-8 border-b border-line lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="pb-10 max-lg:order-last sm:pb-14">
          <h1 className="display text-[clamp(3rem,9vw,6.5rem)]/[0.95] tracking-[-0.045em]">
            Nischal Dahal
          </h1>
          <p className="mt-6 max-w-[34rem] text-xl/[1.5] tracking-[-0.01em] text-pretty">
            I’m a system architect and AI engineer in Kathmandu, Nepal. I build
            desktop apps, developer tools, MCP servers and skills for AI coding
            agents.
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            {LINKS.map((link) => (
              <a key={link.label} href={link.href} className={pill}>
                <Icon icon={link.icon} size={14} className="text-muted" />
                {link.label}
              </a>
            ))}
            <a href={POOL} className={pill}>
              <Icon icon={Billiard01Icon} size={14} className="text-muted" />
              Play pool
            </a>
          </div>
        </div>
        <div
          role="img"
          aria-label="Drawing of me with lightning for hair, thinking"
          className="drawing w-44 sm:w-56 lg:w-full"
        />
      </header>

      <section aria-labelledby="projects" className="mt-12 sm:mt-16">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 id="projects" className="display text-xl/7">
            Projects
          </h2>
          <More to="/projects">All {PROJECTS.length} projects</More>
        </div>
        <ProjectIndex items={FEATURED} large />
      </section>

      {posts.length > 0 && (
        <Section title="Writing" aside={<More to="/writing">All writing</More>}>
          <ul className="-mt-2.5">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  to="/writing/$slug"
                  params={{ slug: post.slug }}
                  className={rowClass}
                >
                  <RowBody
                    title={post.title}
                    description={post.description}
                    detail={post.date && formatDate(post.date)}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Questions" aside={<More to="/ask">All answers</More>}>
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {ASKED.map((item) => (
            <div key={item.id}>
              <dt className="font-[550] text-balance text-fg">
                <Link to="/ask" hash={item.id} className="hover:underline">
                  {item.question}
                </Link>
              </dt>
              <dd className="mt-1.5 line-clamp-4 text-[0.9375rem]/[1.55] text-pretty text-muted">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section
        title="Setup"
        aside={
          <p className="mt-2 text-sm text-pretty text-muted">
            The machine, keyboard and agents I work with. The keyboard’s layers
            are on the{" "}
            <Link to="/keymap" className="link">
              keymap
            </Link>
            .
          </p>
        }
      >
        <ProjectIndex items={SETUP} />
      </Section>
    </>
  );
}
