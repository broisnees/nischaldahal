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

/** Clean borderless list: pure typography and soft spotlight focus, no hover boxes. */
export const indexClass = "space-y-1";

export const indexRow =
  "group flex items-center gap-3 py-1.5 transition-[color] duration-150 ease-out";

export const nameClass =
  "text-fg font-[500] tracking-[-0.01em] decoration-faint underline-offset-4 group-hover:underline";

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
  return (
    <Link
      to="/projects/$slug"
      params={{ slug: slugOf(item) }}
      className={indexRow}
    >
      <ProjectIcon
        item={item}
        size={28}
        className="self-start transition-transform duration-200 ease-out group-hover:scale-[1.06] sm:self-center"
      />
      <span className="min-w-0 flex-1">
        <span className="inline-flex items-center gap-1.5">
          <span className={cn(nameClass, "text-sm/[1.3]")}>{item.name}</span>
          <Icon
            icon={ArrowRight02Icon}
            size={12}
            className="-translate-x-1 text-muted opacity-0 transition-[opacity,translate] duration-150 ease-out group-hover:translate-x-0 group-hover:opacity-100"
          />
        </span>
        <span className="block text-[0.8125rem]/[1.45] text-pretty text-muted transition-[color] duration-150 ease-out group-hover:text-text sm:truncate">
          {item.description}
        </span>
      </span>
      {!showcase && (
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
  /** Spotlight focus mode without right-side platform clutter. */
  showcase?: boolean;
}) {
  return (
    <ul className={cn(indexClass, "spotlight-list")}>
      {items.map((item) => (
        <li key={item.name}>
          <ProjectRow item={item} stars={stars} showcase={showcase} />
        </li>
      ))}
    </ul>
  );
}

/**
 * Clean open 2-column project grid for /projects: no cards, no borders,
 * high scannability, subtle spotlight focus on hover.
 */
export function ProjectGrid({
  items,
  stars,
}: {
  items: Item[];
  stars?: Promise<Record<string, number>>;
}) {
  return (
    <ul className="spotlight-list grid gap-x-8 gap-y-4 sm:grid-cols-2">
      {items.map((item) => {
        const repo = repoOf(item);
        return (
          <li key={item.name}>
            <Link
              to="/projects/$slug"
              params={{ slug: slugOf(item) }}
              className="group flex items-start gap-3 py-0.5"
            >
              <ProjectIcon
                item={item}
                size={30}
                className="mt-0.5 transition-transform duration-200 ease-out group-hover:scale-[1.06]"
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <span className={cn(nameClass, "truncate text-sm/[1.3]")}>
                      {item.name}
                    </span>
                    <Icon
                      icon={ArrowRight02Icon}
                      size={11}
                      className="shrink-0 -translate-x-1 text-muted opacity-0 transition-[opacity,translate] duration-150 ease-out group-hover:translate-x-0 group-hover:opacity-100"
                    />
                  </span>
                  {repo && stars && (
                    <Suspense fallback={null}>
                      <Await promise={stars} fallback={null}>
                        {(counts) =>
                          counts[repo] ? (
                            <span
                              aria-label={`${counts[repo]} GitHub stars`}
                              className="flex shrink-0 items-center gap-0.5 font-mono text-[0.6875rem] text-muted tabular-nums"
                            >
                              <Icon icon={StarIcon} size={11} />
                              {counts[repo]}
                            </span>
                          ) : null
                        }
                      </Await>
                    </Suspense>
                  )}
                </span>
                <span className="mt-0.5 block text-xs/[1.5] text-pretty text-muted transition-[color] duration-150 ease-out group-hover:text-text">
                  {item.description}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
