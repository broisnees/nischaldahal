import {
  Billiard01Icon,
  FileAttachmentIcon,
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
        "Nischal Dahal (@broisnees) is a system architect, AI engineer and UI/UX designer in Kathmandu, Nepal, building tools like Stroke and writing about web development.",
      path: "/",
      type: "profile",
    }),
    scripts: [jsonLd(WEBSITE, PERSON)],
  }),
  component: Home,
});

/** Pool Clash, my online 8-ball game. */
const POOL = "https://pool.ewiz.app";

const LINKS = [
  { label: "GitHub", href: "https://github.com/broisnees", icon: GithubIcon },
  { label: "X", href: "https://x.com/broisnees", icon: NewTwitterIcon },
  { label: "Resume", href: "/resume.pdf", icon: FileAttachmentIcon },
];

function Home() {
  const posts = Route.useLoaderData().slice(0, 5);

  return (
    <>
      <header>
        <img
          src="/avatar.jpg"
          alt=""
          width={64}
          height={64}
          className="size-16 rounded-full outline-1 -outline-offset-1 outline-(--image-outline)"
        />
        <h1 className="display mt-6 text-[2rem]/[1.15] sm:text-[2.5rem]/[1.1]">
          Nischal Dahal
        </h1>
        <p className="mt-2 text-lg/[1.5] tracking-[-0.01em] text-muted">
          System architect and AI engineer in Kathmandu.
        </p>
        <p className="mt-6 text-[1.0625rem]/[1.65] tracking-[-0.01em] text-pretty">
          I design the whole thing, from the database schema to the last pixel.
          By day I lead projects at AITC International, across web, Flutter apps
          and infra. On the side I build my own tools: desktop apps like{" "}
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
          <Link to="/about" className={pill}>
            More about me
          </Link>
          <a href={POOL} className={pill}>
            <Icon icon={Billiard01Icon} size={14} className="text-accent" />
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
