import {
  Billiard01Icon,
  GithubIcon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Icon } from "~/components/icon";
import { More, pill, RowBody, rowClass, Section } from "~/components/list";
import { ProjectList } from "~/components/project-tile";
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

const LINKS = [
  { label: "GitHub", href: "https://github.com/broisnees", icon: GithubIcon },
  { label: "X", href: "https://x.com/broisnees", icon: NewTwitterIcon },
];

function Home() {
  const posts = Route.useLoaderData().slice(0, 5);

  return (
    <>
      <header>
        <div
          role="img"
          aria-label="Drawing of me with lightning for hair, thinking"
          className="drawing -ml-1 w-36 sm:w-44"
        />
        <h1 className="display mt-6 text-[2rem]/[1.15] sm:text-[2.5rem]/[1.1]">
          Nischal Dahal
        </h1>
        <p className="mt-2 text-lg/[1.5] tracking-[-0.01em] text-muted">
          System architect and AI engineer in Kathmandu.
        </p>
        <p className="mt-6 text-[1.0625rem]/[1.65] tracking-[-0.01em] text-pretty">
          I design the whole thing, from the database schema to the last pixel.
          I build my own tools: desktop apps like{" "}
          <a href="https://stroke.click" className="link">
            Stroke
          </a>
          , developer tools, and skills for AI coding agents. Platform-agnostic,
          allergic to bloat, and I pipe things into{" "}
          <code className="code-inline">{"<(...)"}</code> for fun.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          {LINKS.map((link) => (
            <a key={link.label} href={link.href} className={pill}>
              <Icon icon={link.icon} size={14} className="text-muted" />
              {link.label}
            </a>
          ))}
          <Link to="/ask" className={pill}>
            Ask me
          </Link>
          <a href={POOL} className={pill}>
            <Icon icon={Billiard01Icon} size={14} className="text-muted" />
            Play pool
          </a>
        </div>
      </header>

      <Section title="Projects">
        <ProjectList items={FEATURED} />
        <More to="/projects">All {PROJECTS.length} projects</More>
      </Section>

      {posts.length > 0 && (
        <Section title="Writing">
          <ul>
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  to="/writing/$slug"
                  params={{ slug: post.slug }}
                  className={rowClass}
                >
                  <RowBody
                    title={post.title}
                    detail={post.date && formatDate(post.date)}
                  />
                </Link>
              </li>
            ))}
          </ul>
          <More to="/writing">All writing</More>
        </Section>
      )}

      <Section title="Setup">
        <p className="-mt-2 mb-4 text-pretty text-muted">
          The machine, keyboard and agents I work with every day. Every layer of
          the keyboard is on the{" "}
          <Link to="/keymap" className="link">
            keymap
          </Link>
          .
        </p>
        <ProjectList items={SETUP} />
      </Section>
    </>
  );
}
