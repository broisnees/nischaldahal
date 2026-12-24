import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { cn } from "~/lib/utils";
import { Icon } from "./icon";

/** Small facts (dates, counts, places): quiet, with even digits. */
export const metaClass = "text-sm tabular-nums";

/** A quiet rounded action: Visit, GitHub. */
export const pill =
  "inline-flex h-8 items-center gap-1.5 rounded-full bg-surface px-3.5 text-sm text-fg shadow-hairline-inset transition-[background-color,scale] duration-150 ease-out hover:bg-surface-hover active:scale-[0.96]";

/**
 * The block every page opens with, on the shared grid: `aside` (an icon, a
 * count, facts) in the label column, the title and `children` in the wide one.
 */
export function PageHeader({
  title,
  description,
  aside,
  long = false,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  aside?: ReactNode;
  /** A sentence rather than a word or two (post titles): one size down. */
  long?: boolean;
  children?: ReactNode;
}) {
  return (
    <header className="split mb-12 border-b border-line pb-10 sm:mb-16 sm:pb-14">
      <div className="text-sm text-muted lg:pt-2">{aside}</div>
      <div>
        <h1
          className={cn(
            "display text-balance break-words",
            long
              ? "text-[clamp(2rem,4.5vw,3.25rem)]/[1.08]"
              : "text-[clamp(2.75rem,7vw,4.5rem)]/[1]",
          )}
        >
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-[38rem] text-lg/[1.55] tracking-[-0.01em] text-pretty text-muted">
            {description}
          </p>
        )}
        {children}
      </div>
    </header>
  );
}

/** A titled part of a page: the name (and `aside`) on the left, content on the right. */
export function Section({
  title,
  id,
  aside,
  children,
}: {
  title: ReactNode;
  id?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="split mt-20 border-t border-line pt-6 sm:mt-28">
      <div>
        <h2 id={id} className="display text-xl/7">
          {title}
        </h2>
        {aside}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/**
 * Classes for the link that wraps a `RowBody`. Text stays on the column edge;
 * the hover fill reaches 12px outside it.
 */
export const rowClass =
  "-mx-3 flex flex-col gap-0.5 rounded-xl px-3 py-2.5 leading-6 transition-[background-color] duration-150 ease-out hover:bg-surface-hover sm:flex-row sm:items-baseline sm:justify-between sm:gap-6";

/** One list row: title (and description) on the left, a quiet fact on the right. */
export function RowBody({
  title,
  description,
  meta,
  detail,
}: {
  title: string;
  description?: string;
  /** A third, smaller line: platforms and the like. */
  meta?: ReactNode;
  detail?: ReactNode;
}) {
  return (
    <>
      <span className="min-w-0">
        <span className="block font-[550] text-pretty text-fg">{title}</span>
        {description && (
          <span className="mt-0.5 line-clamp-2 block text-sm/[1.5] text-pretty text-muted">
            {description}
          </span>
        )}
        {meta && (
          <span className="mt-1 block text-[0.8125rem] text-muted">{meta}</span>
        )}
      </span>
      {detail && (
        <span className={`shrink-0 whitespace-nowrap text-muted ${metaClass}`}>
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
      className="group mt-2 inline-flex items-center gap-1.5 text-sm text-muted transition-[color] duration-150 ease-out hover:text-fg"
    >
      {children}
      <Icon
        icon={ArrowRight02Icon}
        size={14}
        className="text-accent transition-[translate] duration-150 ease-out group-hover:translate-x-0.5"
      />
    </Link>
  );
}
