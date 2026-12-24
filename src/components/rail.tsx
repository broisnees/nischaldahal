import { cn } from "~/lib/utils";

/** Links to each section of a long page. */
export function Contents({
  headings,
  bare = false,
}: {
  headings: { id: string; text: string }[];
  /** Already inside a rail with something else. */
  bare?: boolean;
}) {
  return (
    // Phones get the text right away; the list only earns its place beside it.
    <nav
      aria-labelledby="contents"
      className={cn("hidden lg:block", !bare && "rail")}
    >
      <h2 id="contents" className="mb-2 font-[650] text-fg">
        On this page
      </h2>
      <ul>
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className="block py-1 leading-[1.35] text-muted hover:text-fg hover:underline"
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
  facts: [name: string, value: string | undefined][];
}) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 lg:grid-cols-1">
      {facts.map(
        ([name, value]) =>
          value && (
            <div key={name}>
              <dt className="text-sm text-muted">{name}</dt>
              <dd className="font-[550] text-fg">{value}</dd>
            </div>
          ),
      )}
    </dl>
  );
}
