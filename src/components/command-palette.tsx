import {
  ArrowRight02Icon,
  Billiard01Icon,
  Moon02Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { rootRouteId, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useRef, useState } from "react";
import { CURRENT, PROJECTS, slugOf } from "~/lib/site";
import { setTheme, type Theme } from "~/lib/theme.functions";
import { cn } from "~/lib/utils";
import { Icon } from "./icon";
import { ProjectIcon } from "./project-icon";

type Entry = {
  id: string;
  group: "Working on" | "Pages" | "Projects" | "Actions";
  title: string;
  subtitle?: string;
  keywords?: string;
  project?: (typeof PROJECTS)[number];
  run: () => void;
};

const PAGES = [
  { to: "/", title: "Home", subtitle: "Overview and active work" },
  { to: "/projects", title: "Projects", subtitle: `All ${PROJECTS.length} projects` },
  { to: "/writing", title: "Writing", subtitle: "Technical posts and guides" },
  { to: "/ask", title: "Ask", subtitle: "Quick answers and search" },
  { to: "/links", title: "Links", subtitle: "GitHub, X, npm, and more" },
  { to: "/keymap", title: "Keymap", subtitle: "40% TH40 QMK keyboard layers" },
  { to: "/gallery", title: "Gallery", subtitle: "Photos from my album" },
] as const;

export function CommandPalette({ theme }: { theme: Theme }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const router = useRouter();
  const saveTheme = useServerFn(setTheme);

  function close() {
    setOpen(false);
    setQuery("");
    setSelected(0);
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          if (!next) {
            setQuery("");
            setSelected(0);
          }
          return next;
        });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => inputRef.current?.focus());
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const entries = useMemo<Entry[]>(() => {
    const activeSlugs = new Set(CURRENT.map((p) => slugOf(p)));
    const activeEntries: Entry[] = CURRENT.map((p) => ({
      id: `active-${slugOf(p)}`,
      group: "Working on",
      title: p.name,
      subtitle: p.description,
      keywords: `${p.category} ${p.tag ?? ""} ${p.platforms?.join(" ") ?? ""}`,
      project: p,
      run: () => {
        close();
        void navigate({ to: "/projects/$slug", params: { slug: slugOf(p) } });
      },
    }));

    const pageEntries: Entry[] = PAGES.map((p) => ({
      id: `page-${p.to}`,
      group: "Pages",
      title: p.title,
      subtitle: p.subtitle,
      run: () => {
        close();
        void navigate({ to: p.to });
      },
    }));

    const otherProjects: Entry[] = PROJECTS.filter(
      (p) => !activeSlugs.has(slugOf(p)),
    ).map((p) => ({
      id: `project-${slugOf(p)}`,
      group: "Projects",
      title: p.name,
      subtitle: p.description,
      keywords: `${p.category} ${p.tag ?? ""} ${p.platforms?.join(" ") ?? ""}`,
      project: p,
      run: () => {
        close();
        void navigate({ to: "/projects/$slug", params: { slug: slugOf(p) } });
      },
    }));

    const actions: Entry[] = [
      {
        id: "action-theme",
        group: "Actions",
        title: "Switch theme",
        subtitle: "Flip between light and dark mode",
        keywords: "dark light mode color",
        run: async () => {
          close();
          const pinned = document.documentElement.dataset.theme;
          const isDark =
            pinned === "dark" ||
            (!pinned &&
              (theme === "dark" ||
                (theme === "system" &&
                  window.matchMedia("(prefers-color-scheme: dark)").matches)));
          const next: "light" | "dark" = isDark ? "light" : "dark";
          document.documentElement.dataset.theme = next;
          await saveTheme({ data: next });
          await router.invalidate({ filter: (m) => m.routeId === rootRouteId });
        },
      },
      {
        id: "action-pool",
        group: "Actions",
        title: "Play Pool Clash",
        subtitle: "pool.ewiz.app",
        keywords: "game 8-ball billiard",
        run: () => {
          close();
          window.open("https://pool.ewiz.app", "_blank", "noopener");
        },
      },
    ];

    return [...activeEntries, ...pageEntries, ...otherProjects, ...actions];
  }, [navigate, router, saveTheme, theme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Default state: active projects, core pages, and quick actions.
      return entries.filter((e) => e.group !== "Projects");
    }
    return entries
      .filter((e) =>
        `${e.title} ${e.subtitle ?? ""} ${e.keywords ?? ""}`
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 12);
  }, [entries, query]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  function onInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelected((s) => (filtered.length ? (s + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelected((s) =>
        filtered.length ? (s - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === "Enter" && filtered[selected]) {
      e.preventDefault();
      filtered[selected].run();
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open quick jump palette"
        title="Quick jump (Cmd+K)"
        className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs text-muted transition-[color,background-color,scale] duration-150 ease-out hover:bg-surface-hover hover:text-fg active:scale-[0.96]"
      >
        <Icon icon={Search01Icon} size={14} />
        <kbd className="hidden font-mono text-[0.6875rem] text-muted sm:inline">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick jump"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-[12vh] backdrop-blur-sm"
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div className="palette-panel w-full max-w-[34rem] overflow-hidden rounded-2xl bg-bg shadow-raised">
            <div className="flex items-center gap-2.5 px-4 py-3">
              <Icon icon={Search01Icon} size={16} className="shrink-0 text-muted" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onInputKeyDown}
                placeholder="Jump to a project, page, or action..."
                className="min-w-0 flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:appearance-none"
              />
              <kbd className="rounded-md bg-surface px-1.5 py-0.5 font-mono text-[0.6875rem] text-muted">
                esc
              </kbd>
            </div>

            <div className="max-h-[55vh] overflow-y-auto px-2 pb-2">
              {filtered.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-muted">
                  No matches for “{query}”.
                </p>
              ) : (
                filtered.map((entry, idx) => {
                  const prevGroup = idx > 0 ? filtered[idx - 1]?.group : null;
                  const showHeader = entry.group !== prevGroup;
                  const active = idx === selected;
                  return (
                    <div key={entry.id}>
                      {showHeader && (
                        <div className="px-2.5 pt-2.5 pb-1 font-mono text-[0.6875rem] text-muted">
                          {entry.group}
                        </div>
                      )}
                      <button
                        type="button"
                        onMouseEnter={() => setSelected(idx)}
                        onClick={entry.run}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-[background-color] duration-100",
                          active ? "bg-surface-hover text-fg" : "text-text",
                        )}
                      >
                        {entry.project ? (
                          <ProjectIcon item={entry.project} size={24} />
                        ) : entry.id === "action-theme" ? (
                          <span className="grid size-6 shrink-0 place-items-center rounded-md bg-surface text-muted">
                            <Icon icon={Moon02Icon} size={13} />
                          </span>
                        ) : entry.id === "action-pool" ? (
                          <span className="grid size-6 shrink-0 place-items-center rounded-md bg-surface text-muted">
                            <Icon icon={Billiard01Icon} size={13} />
                          </span>
                        ) : (
                          <span className="grid size-6 shrink-0 place-items-center rounded-md bg-surface text-muted">
                            <Icon icon={ArrowRight02Icon} size={12} />
                          </span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-[550] text-fg">
                            {entry.title}
                          </span>
                          {entry.subtitle && (
                            <span className="block truncate text-xs text-muted">
                              {entry.subtitle}
                            </span>
                          )}
                        </span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
