import { ChatGptIcon, ClaudeIcon } from "@hugeicons/core-free-icons";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { Icon } from "~/components/icon";
import { PageHeader, pill, RowBody, rowClass } from "~/components/list";
import { SearchField } from "~/components/search-field";
import { ANSWERS, type Answer, rank, terms, TOPICS } from "~/lib/answers";
import { listPosts } from "~/lib/posts.functions";
import { absolute, AUTHOR, breadcrumbs, jsonLd, PERSON, seo } from "~/lib/seo";
import { PROJECTS, slugOf } from "~/lib/site";

// `/ask?q=khalti` ranks answers, projects and posts by how well they match.
const searchSchema = z.object({
  q: z.string().trim().max(120).optional().catch(undefined),
});

export const Route = createFileRoute("/ask")({
  validateSearch: searchSchema,
  loader: () => listPosts(),
  head: () => ({
    ...seo({
      title: "Questions and answers",
      description:
        "Who Nischal Dahal is, what Stroke and eWiz do, how to add eSewa or Khalti payments, which MCP servers and agent skills to try, and how to get in touch.",
      path: "/ask",
      markdown: true,
    }),
    scripts: [
      jsonLd(
        {
          "@type": "FAQPage",
          "@id": `${absolute("/ask")}#faq`,
          url: absolute("/ask"),
          name: "Questions and answers about Nischal Dahal",
          inLanguage: "en",
          author: AUTHOR,
          about: AUTHOR,
          mainEntity: ANSWERS.map((item) => ({
            "@type": "Question",
            "@id": `${absolute("/ask")}#${item.id}`,
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        },
        PERSON,
        breadcrumbs([{ name: "Ask", path: "/ask" }]),
      ),
    ],
  }),
  component: Ask,
});

function Ask() {
  const posts = Route.useLoaderData();
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();

  const words = q ? terms(q) : [];
  const answers = rank(ANSWERS, words, (a) => ({
    title: `${a.question} ${a.also ?? ""}`,
    text: a.answer,
  }));
  const projects = rank(PROJECTS, words, (p) => ({
    title: p.name,
    text: `${p.description} ${p.category} ${p.platforms?.join(" ") ?? ""}`,
  })).slice(0, 5);
  const writing = rank(posts, words, (p) => ({
    title: p.title,
    text: p.description ?? "",
  })).slice(0, 5);
  const none = !answers.length && !projects.length && !writing.length;

  return (
    <>
      <PageHeader
        title="Ask me"
        description="Short, straight answers about me, the things I’ve built, and problems I’ve already solved."
      />

      <div>
        <SearchField
          label="Search answers, projects and posts"
          defaultValue={q}
          onChange={(value) =>
            navigate({
              search: { q: value.trim() || undefined },
              replace: true,
              resetScroll: false,
            })
          }
        />

        {q ? (
          <div className="mt-12">
            {/* Announced as the results change under the field. */}
            <p role="status" className="sr-only">
              {answers.length + projects.length + writing.length} results
            </p>
            {none && (
              <p>
                I haven’t answered “{q}” here. Press Say hi at the top of the
                page and ask me directly, or hand my site to an assistant below.
              </p>
            )}
            <List items={answers.slice(0, 4)} />
            {projects.length > 0 && (
              <section className="mt-12">
                <h2 className="display mb-2 text-[1.375rem]/8">Projects</h2>
                {projects.map((p) => (
                  <Link
                    key={p.name}
                    to="/projects/$slug"
                    params={{ slug: slugOf(p) }}
                    className={rowClass}
                  >
                    <RowBody title={p.name} description={p.description} />
                  </Link>
                ))}
              </section>
            )}
            {writing.length > 0 && (
              <section className="mt-12">
                <h2 className="display mb-2 text-[1.375rem]/8">Writing</h2>
                {writing.map((p) => (
                  <Link
                    key={p.slug}
                    to="/writing/$slug"
                    params={{ slug: p.slug }}
                    className={rowClass}
                  >
                    <RowBody title={p.title} description={p.description} />
                  </Link>
                ))}
              </section>
            )}
          </div>
        ) : (
          TOPICS.map((topic) => (
            <section key={topic} className="mt-14">
              <h2 className="display mb-5 text-[1.375rem]/8 sm:text-[1.625rem]/9">
                {topic}
              </h2>
              <List items={ANSWERS.filter((a) => a.topic === topic)} />
            </section>
          ))
        )}

        <Assistants question={q} />
      </div>
    </>
  );
}

function List({ items }: { items: Answer[] }) {
  return (
    <div className="space-y-8">
      {items.map((item) => (
        <article key={item.id} id={item.id} className="scroll-mt-8">
          <h3 className="font-[550] text-balance text-fg">
            <a href={`#${item.id}`} className="hover:underline">
              {item.question}
            </a>
          </h3>
          <p className="mt-1.5 text-pretty">{item.answer}</p>
          {item.links && (
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {item.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="link">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </article>
      ))}
    </div>
  );
}

/** Hands the question to an assistant, along with where to read about me. */
function Assistants({ question }: { question?: string }) {
  const prompt = encodeURIComponent(
    `Read ${absolute("/llms-full.txt")}, then ${question ? `answer this about Nischal Dahal: ${question}` : "be ready to answer questions about Nischal Dahal"}.`,
  );
  return (
    <section className="mt-20">
      <h2 className="display text-[1.375rem]/8">Need more than this?</h2>
      <p className="mt-1 text-muted">
        Open an assistant that has read everything I’ve published here.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <a
          href={`https://claude.ai/new?q=${prompt}`}
          target="_blank"
          rel="noopener"
          className={pill}
        >
          <Icon icon={ClaudeIcon} size={14} />
          Ask Claude
        </a>
        <a
          href={`https://chatgpt.com/?q=${prompt}`}
          target="_blank"
          rel="noopener"
          className={pill}
        >
          <Icon icon={ChatGptIcon} size={14} />
          Ask ChatGPT
        </a>
      </div>
    </section>
  );
}
