import { ArrowRight02Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import { Character } from "~/components/character";
import { Icon } from "~/components/icon";
import { Lamp } from "~/components/lamp";
import { More, RowBody, rowClass, Section } from "~/components/list";
import { ProjectList } from "~/components/project-tile";
import { SlabEdge } from "~/components/slab-edge";
import { track } from "~/lib/analytics";
import { ANSWERS } from "~/lib/answers";
import { listPosts } from "~/lib/posts.functions";
import { jsonLd, PERSON, seo, WEBSITE } from "~/lib/seo";
import { FEATURED, formatDate, PROJECTS, SETUP, slugOf } from "~/lib/site";
import { ZONES } from "~/lib/zones";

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

/** Everything not already on this page, so each project is one click away. */
const OTHERS = PROJECTS.filter(
  (p) => !FEATURED.includes(p) && !SETUP.includes(p),
);

/** The questions worth a spot on the home page. */
const ASKED = ["what-is-stroke", "esewa-khalti", "mcp-servers", "contact"];

const zone = (id: string) =>
  ({ "--wire": `var(--wire-${id})` }) as CSSProperties;

function Home() {
  const posts = Route.useLoaderData().slice(0, 5);
  const navigate = Route.useNavigate();

  function surprise() {
    const pick = PROJECTS[Math.floor(Math.random() * PROJECTS.length)];
    track("random_project_opened", { slug: slugOf(pick) });
    void navigate({ to: "/projects/$slug", params: { slug: slugOf(pick) } });
  }

  return (
    <>
      <header className="full-bleed">
        <div className="slab on-slab overflow-hidden">
          <div className="shell relative flex flex-col items-center pt-4 sm:pt-14">
            <Lamp />
            <Character onPoke={surprise} />
            {/* The character stands on the name. */}
            <h1 className="display home-name -mt-[0.06em]">Nischal Dahal</h1>
          </div>
          <div className="shell mt-6 flex flex-col gap-6 pb-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
            <p className="max-w-[35rem] text-xl/[1.45] text-pretty sm:text-[1.375rem]/[1.45]">
              System architect and AI engineer in Kathmandu, Nepal. I design the
              whole thing, from the database schema to the last pixel.
            </p>
            <nav
              aria-label="Sections"
              className="grid grid-cols-2 gap-2 sm:hidden"
            >
              {ZONES.map((item) => (
                <Link
                  key={item.id}
                  to={item.to}
                  style={{ background: `var(--wire-${item.id})` }}
                  className="flex h-14 items-center justify-between rounded-2xl px-4 font-display text-xl text-black first:col-span-2 active:scale-[0.97]"
                >
                  {item.label}
                  <Icon icon={ArrowRight02Icon} size={20} />
                </Link>
              ))}
            </nav>
            <AskBox />
          </div>
        </div>
        <SlabEdge />
      </header>

      <div style={zone("projects")}>
        <Section title="Start with these">
          <ProjectList
            items={FEATURED}
            simple
            className="grid gap-x-12 gap-y-1 lg:grid-cols-2"
          />
          <nav aria-label="Projects by name" className="mt-8">
            <p className="font-[650] text-fg">Or go straight to one</p>
            <ul className="-mx-2 mt-1 flex flex-wrap">
              {OTHERS.map((p) => (
                <li key={p.name}>
                  <Link
                    to="/projects/$slug"
                    params={{ slug: slugOf(p) }}
                    title={p.description}
                    className="block rounded-md px-2 py-1.5 hover:text-fg hover:underline"
                  >
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <More to="/projects">All {PROJECTS.length} projects</More>
        </Section>
      </div>

      {/* The answers get a slab of their own, in the Ask color. */}
      <section
        data-zone="ask"
        className="full-bleed mt-24 sm:mt-32"
        aria-labelledby="answers"
      >
        <SlabEdge top />
        <div className="slab on-slab">
          <div className="shell py-8 sm:py-12">
            <h2
              id="answers"
              className="display mb-8 text-[2.25rem]/[1.05] sm:mb-10 sm:text-[3.25rem]/[1.05]"
            >
              Quick answers
            </h2>
            <dl className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
              {ASKED.map((id) => {
                const item = ANSWERS.find((a) => a.id === id)!;
                return (
                  <div key={id}>
                    <dt className="text-xl/[1.35] font-[650] text-balance">
                      <Link to="/ask" hash={id} className="hover:underline">
                        {item.question}
                      </Link>
                    </dt>
                    <dd className="mt-2 text-pretty">{item.answer}</dd>
                  </div>
                );
              })}
            </dl>
            <More to="/ask">All {ANSWERS.length} answers</More>
          </div>
        </div>
        <SlabEdge />
      </section>

      <div style={zone("writing")}>
        <Section title="Latest writing">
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
      </div>

      <div style={zone("gallery")}>
        <Section title="My setup">
          <p className="mb-5 max-w-[38rem] text-lg/[1.5] text-pretty">
            The machine, keyboard and agents I work with every day. Every layer
            of the keyboard is on the{" "}
            <Link to="/keymap" className="link">
              keymap
            </Link>
            .
          </p>
          <ProjectList
            items={SETUP}
            simple
            className="grid gap-x-12 gap-y-1 lg:grid-cols-2"
          />
        </Section>
      </div>
    </>
  );
}

/** A plain GET form, so it works before (or without) JavaScript. */
function AskBox() {
  const navigate = Route.useNavigate();
  return (
    <form
      action="/ask"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        const q = String(new FormData(event.currentTarget).get("q")).trim();
        void navigate({ to: "/ask", search: { q: q || undefined } });
      }}
      className="flex h-14 w-full items-center gap-3 rounded-full bg-white pr-1.5 pl-5 text-black focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-white lg:max-w-[27rem]"
    >
      <Icon icon={Search01Icon} size={20} className="shrink-0" />
      <input
        name="q"
        type="search"
        aria-label="Search my answers, projects and posts"
        placeholder="Ask about me or my work"
        className="min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-[#5c5c5c]"
      />
      <button
        type="submit"
        className="h-11 rounded-full bg-(--wire-ask) px-5 font-[650] transition-[scale] duration-120 ease-out focus-visible:outline-black active:scale-[0.97]"
      >
        Ask
      </button>
    </form>
  );
}
