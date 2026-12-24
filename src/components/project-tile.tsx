import {
  ArrowRight02Icon,
  NpmIcon,
  StarIcon,
} from "@hugeicons/core-free-icons";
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
          <Icon icon={m.icon} size={13} />
        </span>
      ))}
    </span>
  );
}

/** An open list: thin hairlines between rows, no boxes or cards. */
export const indexClass = "divide-y divide-line border-y border-line";

export const indexRow =
  "group -mx-2.5 flex items-center gap-3 rounded-lg px-2.5 py-2.5 transition-[background-color] duration-150 ease-out hover:bg-surface";

export const nameClass =
  "text-fg font-[575] tracking-[-0.015em] transition-[color] duration-150 ease-out";

/**
 * Compact open project row: crisp icon, name + optional short tag, 1-line
 * description, right-aligned stars + platforms + arrow. No boxes, zero wasted space.
 */
function ProjectRow({
  item,
  stars,
  showTag = false,
}: {
  item: Item;
  stars?: Promise<Record<string, number>>;
  showTag?: boolean;
}) {
  const repo = repoOf(item);
  return (
    <Link
      to="/projects/$slug"
      params={{ slug: slugOf(item) }}
      className={indexRow}
    >
      <ProjectIcon item={item} size={32} className="self-start sm:self-center" />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className={cn(nameClass, "text-[0.9375rem]/[1.3]")}>
            {item.name}
          </span>
          {showTag && item.tag && (
            <span className="font-mono text-[0.6875rem] text-muted">
              {item.tag}
            </span>
          )}
        </span>
        <span className="mt-0.5 block text-[0.8125rem]/[1.45] text-pretty text-muted sm:truncate">
          {item.description}
        </span>
      </span>
      <span className="hidden shrink-0 items-center gap-2.5 sm:flex">
        {repo && stars && (
          <Suspense fallback={null}>
            <Await promise={stars} fallback={null}>
              {(counts) =>
                counts[repo] ? (
                  <span
                    aria-label={`${counts[repo]} GitHub stars`}
                    className="flex items-center gap-1 font-mono text-xs text-muted tabular-nums"
                  >
                    <Icon icon={StarIcon} size={12} />
                    {counts[repo]}
                  </span>
                ) : null
              }
            </Await>
          </Suspense>
        )}
        <Runs item={item} />
        <Icon
          icon={ArrowRight02Icon}
          size={14}
          className="text-faint transition-[color,translate] duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-fg"
        />
      </span>
    </Link>
  );
}

export function ProjectIndex({
  items,
  stars,
  showTag = false,
}: {
  items: Item[];
  stars?: Promise<Record<string, number>>;
  showTag?: boolean;
}) {
  return (
    <ul className={indexClass}>
      {items.map((item) => (
        <li key={item.name}>
          <ProjectRow item={item} stars={stars} showTag={showTag} />
        </li>
      ))}
    </ul>
  );
}

/**
 * Open two-column hairline grid for selected work on the home page.
 * No card boxes — just clean editorial hairlines and crisp density.
 */
export function ProjectTwoCol({ items }: { items: Item[] }) {
  return (
    <ul className="grid border-t border-line sm:grid-cols-2">
      {items.map((item, i) => (
        <li
          key={item.name}
          className={cn(
            "border-b border-line",
            i % 2 === 0 ? "sm:border-r sm:pr-4" : "sm:pl-4",
          )}
        >
          <Link
            to="/projects/$slug"
            params={{ slug: slugOf(item) }}
            className="group -mx-2 flex items-start gap-2.5 rounded-lg px-2 py-2.5 transition-[background-color] duration-150 ease-out hover:bg-surface"
          >
            <ProjectIcon item={item} size={28} className="mt-0.5" />
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-2">
                <span className="truncate text-[0.875rem] font-[575] text-fg">
                  {item.name}
                </span>
                {item.tag && (
                  <span className="shrink-0 font-mono text-[0.6875rem] text-muted">
                    {item.tag}
                  </span>
                )}
              </span>
              <span className="mt-0.5 line-clamp-2 text-[0.8125rem]/[1.45] text-muted">
                {item.description}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
