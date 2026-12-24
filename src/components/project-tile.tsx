import {
  ArrowUpRight01Icon,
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

function hostLabel(item: Item) {
  try {
    const url = new URL(item.href);
    if (url.host === "github.com") return item.repo ?? url.pathname.slice(1);
    return url.host.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}

/** Clean borderless list: generous breathing room, no horizontal divider lines. */
export const indexClass = "space-y-0.5";

export const indexRow =
  "group -mx-3 flex items-center gap-3.5 rounded-xl px-3 py-2.5 transition-[background-color] duration-150 ease-out hover:bg-surface";

export const nameClass = "text-fg font-[500] tracking-[-0.012em]";

function ProjectRow({
  item,
  stars,
  showcase = false,
}: {
  item: Item;
  stars?: Promise<Record<string, number>>;
  showcase?: boolean;
}) {
  const repo = repoOf(item);
  const host = showcase ? hostLabel(item) : undefined;
  return (
    <Link
      to="/projects/$slug"
      params={{ slug: slugOf(item) }}
      className={indexRow}
    >
      <ProjectIcon
        item={item}
        size={showcase ? 38 : 34}
        className="self-start transition-transform duration-200 ease-out group-hover:scale-[1.06] sm:self-center"
      />
      <span className="min-w-0 flex-1">
        <span className={cn(nameClass, "block text-[0.9375rem]/[1.35]")}>
          {item.name}
        </span>
        <span className="mt-0.5 block text-[0.875rem]/[1.45] text-pretty text-muted sm:truncate">
          {item.description}
        </span>
      </span>
      {showcase ? (
        host && (
          <span className="hidden shrink-0 items-center gap-1 font-mono text-xs text-muted opacity-0 transition-[opacity,translate] duration-150 ease-out group-hover:translate-x-0 group-hover:opacity-100 sm:inline-flex -translate-x-1">
            {host}
            <Icon icon={ArrowUpRight01Icon} size={12} />
          </span>
        )
      ) : (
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
        </span>
      )}
    </Link>
  );
}

export function ProjectIndex({
  items,
  stars,
  showcase = false,
}: {
  items: Item[];
  stars?: Promise<Record<string, number>>;
  /** Home spotlight mode: tactile icon lift, focus-dim list, hover host reveal. */
  showcase?: boolean;
}) {
  return (
    <ul className={cn(indexClass, showcase && "spotlight-list")}>
      {items.map((item) => (
        <li key={item.name}>
          <ProjectRow item={item} stars={stars} showcase={showcase} />
        </li>
      ))}
    </ul>
  );
}
