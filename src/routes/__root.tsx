import {
  ArrowUpRight01Icon,
  FavouriteIcon,
} from "@hugeicons/core-free-icons";
import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import { PostHogProvider } from "@posthog/react";
import type { ReactNode } from "react";
import { Icon } from "~/components/icon";
import { PageHeader } from "~/components/list";
import { SayHi } from "~/components/say-hi";
import { ThemeSwitch } from "~/components/theme-switch";
import { SITE_URL } from "~/lib/seo";
import { useOutboundTags } from "~/lib/outbound";
import { getTheme, type Theme } from "~/lib/theme.functions";
import appCss from "~/styles.css?url";

const BG = { light: "#fcfcfd", dark: "#09090b" };

const POSTHOG_TOKEN = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN;

function Analytics({ children }: { children: ReactNode }) {
  if (!POSTHOG_TOKEN) return children;
  return (
    <PostHogProvider
      apiKey={POSTHOG_TOKEN}
      options={{
        api_host: "/ingest",
        ui_host: "https://us.posthog.com",
        defaults: "2026-08-30",
      }}
    >
      {children}
    </PostHogProvider>
  );
}

function themeColor(theme: Theme) {
  if (theme !== "system") return [{ name: "theme-color", content: BG[theme] }];
  return (["light", "dark"] as const).map((scheme) => ({
    name: "theme-color",
    content: BG[scheme],
    media: `(prefers-color-scheme: ${scheme})`,
  }));
}

export const Route = createRootRoute({
  loader: async () => ({ theme: await getTheme() }),
  head: ({ loaderData }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "color-scheme", content: "light dark" },
      ...themeColor(loaderData?.theme ?? "system"),
      {
        name: "google-site-verification",
        content: "edGz_5Jr5VsLbGpxvQ3AZBAKtuEyNBgc_qtdthOPJKU",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico?v=2", sizes: "32x32" },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=2" },
      { rel: "manifest", href: "/site.webmanifest" },
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: "Nischal Dahal (RSS)",
        href: `${SITE_URL}/blogs.rss`,
      },
      {
        rel: "alternate",
        type: "application/feed+json",
        title: "Nischal Dahal (JSON Feed)",
        href: `${SITE_URL}/feed.json`,
      },
      {
        rel: "alternate",
        type: "text/plain",
        title: "Nischal Dahal (llms.txt)",
        href: `${SITE_URL}/llms.txt`,
      },
    ],
    scripts: [
      {
        children:
          "document.documentElement.style.setProperty('--sbw',innerWidth-document.documentElement.clientWidth+'px');if(/Win|Linux/i.test(navigator.platform||navigator.userAgent)&&!/Android/i.test(navigator.userAgent))document.documentElement.dataset.font='adwaita'",
      },
    ],
  }),
  shellComponent: RootDocument,
  component: Outlet,
  notFoundComponent: NotFound,
  errorComponent: ({ error }) => (
    <Message title="Something broke." body="Try again in a moment.">
      {import.meta.env.DEV && (
        <pre className="mt-6 overflow-x-auto rounded-lg bg-surface p-4 font-mono text-xs">
          {error instanceof Error ? error.stack : String(error)}
        </pre>
      )}
    </Message>
  ),
});

const NAV = [
  { to: "/projects", label: "Projects" },
  { to: "/writing", label: "Writing" },
  { to: "/ask", label: "Ask" },
  { to: "/links", label: "Links" },
] as const;

const FOOTER_EXPLORE = [
  { to: "/projects", label: "Projects" },
  { to: "/writing", label: "Writing" },
  { to: "/ask", label: "Ask" },
  { to: "/gallery", label: "Gallery" },
  { to: "/keymap", label: "Keymap" },
] as const;

const FOOTER_ELSEWHERE = [
  { href: "https://github.com/broisnees", label: "GitHub" },
  { href: "https://x.com/broisnees", label: "X" },
  { to: "/links", label: "Links" },
  { href: "/blogs.rss", label: "RSS" },
  { href: "/llms.txt", label: "llms.txt" },
] as const;

function RootDocument({ children }: { children: ReactNode }) {
  const theme = Route.useLoaderData()?.theme ?? "system";
  useOutboundTags();

  return (
    <html
      lang="en"
      data-theme={theme === "system" ? undefined : theme}
      suppressHydrationWarning
    >
      <head>
        <HeadContent />
      </head>
      <body
        className="min-h-dvh font-sans text-[0.9375rem]/[1.6] antialiased"
        suppressHydrationWarning
      >
        <Analytics>
          <div className="mx-auto max-w-[44rem] px-5 pt-5 pb-14 sm:px-8 sm:pt-8">
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-bg focus:px-3 focus:py-2"
            >
              Skip to content
            </a>
            <header className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Link
                to="/"
                className="mr-auto font-mono text-sm font-[500] tracking-[-0.02em] text-fg sm:mr-4"
              >
                @broisnees
              </Link>
              <nav
                aria-label="Main"
                className="order-last -mx-2 flex w-full items-center gap-0.5 text-sm text-muted sm:order-none sm:mr-auto sm:w-auto"
              >
                {NAV.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="rounded-lg px-2.5 py-1 transition-[color,background-color] duration-150 ease-out hover:bg-surface hover:text-fg"
                    activeProps={{
                      className: "bg-surface text-fg font-[500]",
                    }}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="flex items-center gap-1">
                <a
                  href="https://github.com/broisnees"
                  target="_blank"
                  rel="noopener"
                  aria-label="GitHub"
                  className="grid size-8 place-items-center rounded-full text-muted transition-[color,background-color,scale] duration-150 ease-out hover:bg-surface-hover hover:text-fg active:scale-[0.96]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width={16}
                    height={16}
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                  </svg>
                </a>
                <ThemeSwitch theme={theme} />
                <SayHi />
              </div>
            </header>

            <main id="main" className="mt-10 sm:mt-14">
              {children}
            </main>

            <footer className="mt-24 flex flex-col justify-between gap-8 pb-4 sm:flex-row sm:items-end">
              <div className="space-y-3">
                <div>
                  <Link
                    to="/"
                    className="font-mono text-xs font-[500] text-fg"
                  >
                    @broisnees
                  </Link>
                  <p className="mt-1 text-xs text-muted">
                    Open-source tools, desktop apps, and notes.
                  </p>
                </div>
                <a
                  href="https://buymemomo.com/broisnees"
                  target="_blank"
                  rel="noopener"
                  className="group inline-flex h-8 items-center gap-1.5 rounded-full bg-surface px-3 text-xs font-[500] text-fg shadow-hairline-inset transition-[background-color,scale] duration-150 ease-out hover:bg-surface-hover active:scale-[0.96]"
                >
                  <Icon
                    icon={FavouriteIcon}
                    size={13}
                    className="text-muted transition-[color,scale] duration-150 ease-out group-hover:scale-110 group-hover:text-fg"
                  />
                  <span>Sponsor</span>
                  <Icon
                    icon={ArrowUpRight01Icon}
                    size={12}
                    className="text-faint transition-[color,translate] duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg"
                  />
                </a>
              </div>

              <div className="flex flex-col gap-2 sm:items-end">
                <nav
                  aria-label="Explore"
                  className="-mx-1.5 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-xs text-muted"
                >
                  {FOOTER_EXPLORE.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      className="rounded-md px-1.5 py-0.5 transition-[color] duration-150 ease-out hover:text-fg"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <nav
                  aria-label="Elsewhere"
                  className="-mx-1.5 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-xs text-muted"
                >
                  {FOOTER_ELSEWHERE.map((item) =>
                    "to" in item ? (
                      <Link
                        key={item.label}
                        to={item.to}
                        className="rounded-md px-1.5 py-0.5 transition-[color] duration-150 ease-out hover:text-fg"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <a
                        key={item.label}
                        href={item.href}
                        target={
                          item.href.startsWith("http") ? "_blank" : undefined
                        }
                        rel={
                          item.href.startsWith("http") ? "noopener" : undefined
                        }
                        className="rounded-md px-1.5 py-0.5 transition-[color] duration-150 ease-out hover:text-fg"
                      >
                        {item.label}
                      </a>
                    ),
                  )}
                </nav>
              </div>
            </footer>
          </div>
        </Analytics>
        <Scripts />
      </body>
    </html>
  );
}

function NotFound() {
  return (
    <Message title="Nothing here." body="This page moved or never existed." />
  );
}

function Message({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <>
      <PageHeader
        title={title}
        description={
          <>
            {body}{" "}
            <Link to="/" className="link text-fg">
              Back home
            </Link>
            .
          </>
        }
      />
      {children}
    </>
  );
}
