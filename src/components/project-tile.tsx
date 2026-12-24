import { NpmIcon, StarIcon } from "@hugeicons/core-free-icons";
import { Await, Link } from "@tanstack/react-router";
import { Suspense } from "react";
import { type Item, repoOf, slugOf } from "~/lib/site";
import { cn } from "~/lib/utils";
import { Icon } from "./icon";
import { ProjectIcon } from "./project-icon";
import { PLATFORM_ICONS } from "./tags";

/** Where it runs, as small muted icons; the words go to screen readers. */
function Runs({ item }: { item: Item }) {
  const marks = [
    ...(item.platforms ?? []).map((p) => ({
      icon: PLATFORM_ICONS[p],
      label: p,
    })),
    ...(item.npm && item.category !== "npm"
      ? [{ icon: NpmIcon, label: "npm" }]
      : []),
  ];
  if (marks.length === 0) return null;
  return (
    <span className="flex items-center gap-1.5 text-muted">
      <span className="sr-only">{marks.map((m) => m.label).join(", ")}</span>
      {marks.map((m) => (
        <span key={m.label} title={m.label} className="grid">
          <Icon icon={m.icon} size={14} />
        </span>
      ))}
    </span>
  );
}

/** An open list: thin lines between rows, no boxes. */
export const indexClass = "divide-y divide-line border-y border-line";

/** The link in an index row. Its `.name` is underlined on hover. */
export const indexRow =
  "group grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-x-4 py-4 sm:gap-x-5";

export const nameClass =
  "text-fg underline decoration-transparent decoration-2 underline-offset-4 transition-[text-decoration-color] duration-150 ease-out group-hover:decoration-current";

/**
 * One project as an index row: icon, name, what it is, where it runs. The
 * description sits beside the name where there's room and under it on a phone.
 * Stars (only above 30) stream in without moving anything.
 */
function ProjectRow({
  item,
  stars,
  large,
}: {
  item: Item;
  stars?: Promise<Record<string, number>>;
  large: boolean;
}) {
  const repo = repoOf(item);
  return (
    <Link
      to="/projects/$slug"
      params={{ slug: slugOf(item) }}
      className={cn(
        indexRow,
        large
          ? "sm:grid-cols-[2.5rem_14rem_minmax(0,1fr)_auto] sm:py-6 lg:grid-cols-[2.5rem_19rem_minmax(0,1fr)_auto]"
          : "sm:grid-cols-[2.5rem_12rem_minmax(0,1fr)_auto]",
      )}
    >
      <ProjectIcon item={item} size={40} className="max-sm:self-start" />
      <span className="contents max-sm:block">
        <span
          className={cn(
            nameClass,
            "block break-words",
            large ? "display text-xl sm:text-[1.75rem]/[1.15]" : "font-[575]",
          )}
        >
          {item.name}
        </span>
        <span className="block text-[0.9375rem]/[1.5] text-pretty text-muted max-sm:mt-0.5">
          {item.description}
        </span>
      </span>
      <span className="hidden items-center gap-3 sm:flex">
        {repo && stars && (
          // Its own boundary: Await adds none for a null fallback, and the
          // whole page would hide while the stars load.
          <Suspense fallback={null}>
            <Await promise={stars} fallback={null}>
              {(counts) =>
                counts[repo] ? (
                  <span
                    aria-label={`${counts[repo]} GitHub stars`}
                    className="flex items-center gap-1 text-[0.8125rem] text-muted tabular-nums"
                  >
                    <Icon icon={StarIcon} size={13} />
                    {counts[repo]}
                  </span>
                ) : null
              }
            </Await>
          </Suspense>
        )}
        <Runs item={item} />
      </span>
    </Link>
  );
}

export function ProjectIndex({
  items,
  stars,
  large = false,
}: {
  items: Item[];
  stars?: Promise<Record<string, number>>;
  /** Bigger names, for the home page. */
  large?: boolean;
}) {
  return (
    <ul className={indexClass}>
      {items.map((item) => (
        <li key={item.name}>
          <ProjectRow item={item} stars={stars} large={large} />
        </li>
      ))}
    </ul>
  );
}
