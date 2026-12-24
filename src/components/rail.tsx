import type { ReactNode } from "react";

/** Compact inline jump strip for long posts or project write-ups. */
export function Contents({
  headings,
}: {
  headings: { id: string; text: string }[];
}) {
  if (headings.length < 3) return null;
  return (
    <nav
      aria-labelledby="contents"
      className="mb-7 border-b border-line pb-4 text-[0.8125rem]"
    >
      <h2 id="contents" className="label mb-2">
        On this page
      </h2>
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className="text-muted transition-[color] duration-150 ease-out hover:text-fg"
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Compact inline metadata strip; empty entries are omitted. */
export function Facts({
  facts,
}: {
  facts: [name: string, value: ReactNode][];
}) {
  const entries = facts.filter(([, value]) => Boolean(value));
  if (entries.length === 0) return null;
  return (
    <dl className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
      {entries.map(([name, value]) => (
        <div key={name} className="flex items-baseline gap-1.5">
          <dt className="text-muted">{name}</dt>
          <dd className="font-[550] text-fg">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
