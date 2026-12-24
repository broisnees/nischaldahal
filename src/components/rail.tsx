import type { ReactNode } from "react";

/** Links to each section of a long page, for the label column. */
export function Contents({
  headings,
}: {
  headings: { id: string; text: string }[];
}) {
  // Short pages don't need it; the empty column keeps the text in place.
  if (headings.length < 3) return <div className="max-lg:hidden" />;
  return (
    // Phones get the text right away; the list only earns its place beside it.
    <nav aria-labelledby="contents" className="text-sm max-lg:hidden">
      <h2 id="contents" className="mb-1.5 font-[550] text-fg">
        On this page
      </h2>
      <ul>
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className="block py-1 leading-[1.4] text-muted transition-[color] duration-150 ease-out hover:text-fg"
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Name and value pairs; ones without a value are left out. */
export function Facts({
  facts,
}: {
  facts: [name: string, value: ReactNode][];
}) {
  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm lg:flex-col">
      {facts.map(
        ([name, value]) =>
          value && (
            <div key={name}>
              <dt className="text-muted">{name}</dt>
              <dd className="font-[550] text-fg">{value}</dd>
            </div>
          ),
      )}
    </dl>
  );
}
