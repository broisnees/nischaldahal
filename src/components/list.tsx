import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { cn } from "~/lib/utils";
import { Bulb } from "./bulb";
import { Icon } from "./icon";
import { SlabEdge } from "./slab-edge";

/** Self-hosted (96px) so the byline never waits on a third-party host. */
const AVATAR = "/avatar.jpg";

/** Small facts (dates, counts, places): quiet, with even digits. */
export const metaClass = "text-sm tabular-nums";

/** A quiet rounded action: Visit, GitHub, Resume. */
export const pill =
  "inline-flex h-10 items-center gap-2 rounded-full border-2 border-fg px-4 font-[550] text-fg transition-[background-color,color,scale] duration-120 ease-out hover:bg-fg hover:text-bg active:scale-[0.97]";

/**
 * The slab every page opens with: the section's color edge to edge, a big
 * title, then a lightning line. `children` sits under the description.
 */
export function PageHeader({
  title,
  description,
  icon,
  long = false,
  figure = false,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** A sentence rather than a word or two (post titles): one size down. */
  long?: boolean;
  /** My character beside the title, where there is room. */
  figure?: boolean;
  children?: ReactNode;
}) {
  return (
    <header className="full-bleed mb-12 sm:mb-16">
      <div className="slab on-slab">
        <div className="shell relative pt-8 pb-6 sm:pt-14 sm:pb-8">
          {figure && (
            <div aria-hidden className="header-figure">
              <img src="/character.svg" alt="" width={215} height={232} />
              <Bulb />
            </div>
          )}
          {icon && <div className="mb-5">{icon}</div>}
          <h1
            className={cn(
              "display max-w-[20ch] text-balance break-words",
              long
                ? "text-[clamp(2.25rem,5.6vw,4.25rem)]/[1.05]"
                : "text-[clamp(3rem,10vw,7rem)]/[0.98]",
            )}
          >
            {title}
          </h1>
          {description && (
            <p className="mt-4 max-w-[38rem] text-xl/[1.45] text-pretty sm:text-[1.375rem]/[1.45]">
              {description}
            </p>
          )}
          {children}
        </div>
      </div>
      <SlabEdge />
    </header>
  );
}

/** Avatar, name, then any facts about the page. */
export function Byline({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-muted",
        className,
      )}
    >
      <img
        src={AVATAR}
        alt=""
        width={22}
        height={22}
        className="size-[22px] rounded-full outline-1 -outline-offset-1 outline-(--image-outline)"
      />
      {/* The site header already names me on phones; skip it so facts stay on one line. */}
      <span className="hidden text-sm text-fg sm:inline">Nischal Dahal</span>
      {children}
    </div>
  );
}

/** A fact in the byline, set off with a dot. */
export function Fact({ children }: { children: ReactNode }) {
  return (
    <span className={`flex items-center gap-2.5 ${metaClass}`}>
      <span aria-hidden className="size-1 rounded-full bg-current" />
      {children}
    </span>
  );
}

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-24 sm:mt-32">
      <h2 className="display mb-6 text-[2.25rem]/[1.05] sm:mb-8 sm:text-[3.25rem]/[1.05]">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Classes for the link that wraps a `RowBody`. */
export const rowClass = "row flex items-start gap-4 py-3 leading-6";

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
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <span className="min-w-0">
          <span className="block text-lg/[1.4] font-[650] text-pretty text-fg">
            {title}
          </span>
          {description && (
            <span className="mt-0.5 line-clamp-2 block text-base/[1.45] text-pretty text-muted">
              {description}
            </span>
          )}
          {meta && (
            <span className="mt-1 block text-[0.8125rem] text-muted">
              {meta}
            </span>
          )}
        </span>
        {detail && (
          <span
            className={`shrink-0 whitespace-nowrap text-muted ${metaClass}`}
          >
            {detail}
          </span>
        )}
      </span>
      <Bulb className="row-bulb" />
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
    <Link to={to} className="button-solid group mt-6 h-11 px-5">
      {children}
      <Icon
        icon={ArrowRight02Icon}
        size={18}
        className="transition-[translate] duration-150 ease-out group-hover:translate-x-0.5"
      />
    </Link>
  );
}
