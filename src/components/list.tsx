import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { cn } from "~/lib/utils";
import { Icon } from "./icon";

/** Small facts (dates, counts, places): quiet, with even digits. */
export const metaClass = "text-xs tabular-nums";

/** A quiet rounded action: Visit, GitHub. */
export const pill =
  "inline-flex h-7.5 items-center gap-1.5 rounded-full bg-surface px-3 text-[0.8125rem] text-fg shadow-hairline-inset transition-[background-color,scale] duration-150 ease-out hover:bg-surface-hover active:scale-[0.96]";

/**
 * Compact header for every inner page: clean hierarchy, zero wasted vertical space.
 */
export function PageHeader({
  title,
  description,
  aside,
  icon,
  long = false,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  /** Short quiet counter or metadata line. */
  aside?: ReactNode;
  /** Optional leading icon (e.g., project icon). */
  icon?: ReactNode;
  /** Long article titles sit slightly tighter. */
  long?: boolean;
  children?: ReactNode;
}) {
  return (
    <header className="mb-8">
      <div className="flex items-start gap-3.5">
        {icon && <div className="mt-0.5 shrink-0">{icon}</div>}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h1
              className={cn(
                "display text-balance break-words",
                long
                  ? "text-[1.375rem]/[1.25] sm:text-[1.625rem]/[1.2]"
                  : "text-[1.375rem]/[1.2] sm:text-[1.5rem]/[1.2]",
              )}
            >
              {title}
            </h1>
            {aside && (
              <div className="font-mono text-xs text-muted tabular-nums">
                {aside}
              </div>
            )}
          </div>
          {description && (
            <p className="mt-1.5 max-w-[38rem] text-sm/[1.6] text-pretty text-muted">
              {description}
            </p>
          )}
        </div>
      </div>
      {children}
    </header>
  );
}

/** Compact section with a clean top hairline and inline right action. */
export function Section({
  title,
  id,
  leading,
  aside,
  className,
  children,
}: {
  title: ReactNode;
  id?: string;
  leading?: ReactNode;
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("mt-10 sm:mt-12", className)}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2
          id={id}
          className="flex items-center gap-2 text-[0.8125rem] font-[600] tracking-[-0.01em] text-fg"
        >
          {leading}
          {title}
        </h2>
        {aside}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/**
 * Compact hairline-free interactive row for posts and search matches.
 */
export const rowClass =
  "-mx-2.5 flex flex-col gap-0.5 rounded-lg px-2.5 py-2 leading-snug transition-[background-color] duration-150 ease-out hover:bg-surface sm:flex-row sm:items-baseline sm:justify-between sm:gap-6";

/** One list row: title (and optional description) on the left, quiet fact on the right. */
export function RowBody({
  title,
  description,
  meta,
  detail,
}: {
  title: string;
  description?: string;
  meta?: ReactNode;
  detail?: ReactNode;
}) {
  return (
    <>
      <span className="min-w-0">
        <span className="block text-[0.9375rem] font-[550] text-pretty text-fg">
          {title}
        </span>
        {description && (
          <span className="mt-0.5 line-clamp-1 text-[0.8125rem]/[1.45] text-pretty text-muted">
            {description}
          </span>
        )}
        {meta && (
          <span className="mt-0.5 block text-xs text-muted">{meta}</span>
        )}
      </span>
      {detail && (
        <span
          className={`shrink-0 whitespace-nowrap font-mono text-muted ${metaClass}`}
        >
          {detail}
        </span>
      )}
    </>
  );
}

export function More({
  to,
  children,
}: {
  to: "/projects" | "/writing" | "/ask";
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-1 text-[0.8125rem] text-muted transition-[color] duration-150 ease-out hover:text-fg"
    >
      {children}
      <Icon
        icon={ArrowRight02Icon}
        size={13}
        className="transition-[translate] duration-150 ease-out group-hover:translate-x-0.5"
      />
    </Link>
  );
}
