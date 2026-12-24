import { ChatGptIcon, ClaudeIcon } from "@hugeicons/core-free-icons";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { Icon } from "~/components/icon";
import {
  PageHeader,
  pill,
  RowBody,
  rowClass,
  Section,
} from "~/components/list";
import { SearchField } from "~/components/search-field";
import { ANSWERS, type Answer, rank, terms, TOPICS } from "~/lib/answers";
import { listPosts } from "~/lib/posts.functions";
import {
  absolute,
  AUTHOR,
  breadcrumbs,
  DEFAULT_KEYWORDS,
  jsonLd,
  PERSON,
  seo,
} from "~/lib/seo";
import { PROJECTS, slugOf } from "~/lib/site";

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
        "Direct answers about Nischal Dahal (@broisnees): active projects (Stroke, eWiz, safis, deck), AI engineering & MCP servers, open-source work, Nepal payment guides, and contact.",
      keywords: DEFAULT_KEYWORDS,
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
    text: `${p.description} ${p.category} ${p.tag ?? ""} ${p.platforms?.join(" ") ?? ""}`,
  })).slice(0, 5);
  const writing = rank(posts, words, (p) => ({
    title: p.title,
    text: p.description ?? "",
  })).slice(0, 5);
  const none = !answers.length && !projects.length && !writing.length;

  return (
    <>
      <PageHeader
        title="Ask"
        description="Short answers about my work, projects, and guides."
        aside={`${ANSWERS.length} answers`}
      >
        <div className="mt-5">
          <SearchField
            label="Search answers, projects, and posts"
            defaultValue={q}
            onChange={(value) =>
              navigate({
                search: { q: value.trim() || undefined },
                replace: true,
                resetScroll: false,
              })
            }
          />
        </div>
      </PageHeader>

      {q ? (
        <>
          <p role="status" className="sr-only">
            {answers.length + projects.length + writing.length} results
          </p>
          {none && (
            <p className="text-sm text-muted">
              Nothing matches “{q}”. Use Say hi at the top to ask directly, or
              open an assistant below.
            </p>
          )}
          {answers.length > 0 && (
            <Section title="Answers" className="mt-0">
              <List items={answers.slice(0, 5)} />
            </Section>
          )}
          {projects.length > 0 && (
            <Section title="Projects">
              <div className="divide-y divide-line border-y border-line">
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
              </div>
            </Section>
          )}
          {writing.length > 0 && (
            <Section title="Writing">
              <div className="divide-y divide-line border-y border-line">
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
              </div>
            </Section>
          )}
        </>
      ) : (
        TOPICS.map((topic, idx) => (
          <section
            key={topic}
            className={idx === 0 ? "" : "mt-9 border-t border-line pt-6"}
          >
            <h2 className="label mb-3">{topic}</h2>
            <List items={ANSWERS.filter((a) => a.topic === topic)} />
          </section>
        ))
      )}

      <Assistants question={q} />
    </>
  );
}

function List({ items }: { items: Answer[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <article key={item.id} id={item.id} className="scroll-mt-8 py-4">
          <h3 className="text-[0.9375rem] font-[575] text-balance text-fg">
            <a href={`#${item.id}`} className="hover:underline">
              {item.question}
            </a>
          </h3>
          <p className="mt-1.5 text-[0.875rem]/[1.6] text-pretty text-text">
            {item.answer}
          </p>
          {item.links && (
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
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

function Assistants({ question }: { question?: string }) {
  const prompt = encodeURIComponent(
    `Read ${absolute("/llms-full.txt")}, then ${question ? `answer this about Nischal Dahal: ${question}` : "be ready to answer questions about Nischal Dahal"}.`,
  );
  return (
    <Section title="Ask an assistant" className="border-t border-line pt-6">
      <p className="text-sm text-muted">
        Open an AI assistant with the full Markdown index of this site loaded.
      </p>
      <div className="mt-3.5 flex flex-wrap gap-2">
        <a
          href={`https://claude.ai/new?q=${prompt}`}
          target="_blank"
          rel="noopener"
          className={pill}
        >
          <Icon icon={ClaudeIcon} size={13} />
          Ask Claude
        </a>
        <a
          href={`https://chatgpt.com/?q=${prompt}`}
          target="_blank"
          rel="noopener"
          className={pill}
        >
          <Icon icon={ChatGptIcon} size={13} />
          Ask ChatGPT
        </a>
      </div>
    </Section>
  );
}
