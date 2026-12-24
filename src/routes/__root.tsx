import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useLocation,
} from "@tanstack/react-router";
import { PostHogProvider } from "@posthog/react";
import type { ReactNode } from "react";
import { BulbSymbol } from "~/components/bulb";
import { KathmanduTime } from "~/components/kathmandu-time";
import { metaClass, PageHeader } from "~/components/list";
import { SayHi } from "~/components/say-hi";
import { ThemeSwitch } from "~/components/theme-switch";
import { SITE_URL } from "~/lib/seo";
import { EMAIL } from "~/lib/answers";
import { cn } from "~/lib/utils";
import { ZONES, zoneOf } from "~/lib/zones";
import { useOutboundTags } from "~/lib/outbound";
import { getTheme } from "~/lib/theme.functions";
import appCss from "~/styles.css?url";
// Same files the stylesheet uses, so the preloads are the ones the text needs.
import textFont from "@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2?url";
import displayFont from "~/assets/shantell-sans-display.woff2?url";

const POSTHOG_TOKEN = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN;

/** PostHog in the browser only (it inits in an effect); off when no token is set. */
function Analytics({ children }: { children: ReactNode }) {
  if (!POSTHOG_TOKEN) return children;
  return (
    <PostHogProvider
      apiKey={POSTHOG_TOKEN}
      options={{
        // Sent through src/routes/ingest.$.ts; ui_host keeps toolbar links on PostHog.
        api_host: "/ingest",
        ui_host: "https://us.posthog.com",
        defaults: "2026-08-30",
      }}
    >
      {children}
    </PostHogProvider>
  );
}

export const Route = createRootRoute({
  loader: async () => ({ theme: await getTheme() }),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "color-scheme", content: "light dark" },
      { name: "theme-color", content: "#000000" },
      {
        name: "google-site-verification",
        content: "edGz_5Jr5VsLbGpxvQ3AZBAKtuEyNBgc_qtdthOPJKU",
      },
    ],
    links: [
      ...[displayFont, textFont].map((href) => ({
        rel: "preload",
        href,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous" as const,
      })),
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      {
        rel: "icon",
        type: "image/png",
        sizes: "32x32",
        href: "/favicon-32x32.png",
      },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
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
    ],
    scripts: [
      {
        // Scrollbar width, for full-bleed sections (gallery) that span the
        // viewport minus the scrollbar without a sideways scroll.
        children:
          "document.documentElement.style.setProperty('--sbw',innerWidth-document.documentElement.clientWidth+'px')",
      },
    ],
  }),
  shellComponent: RootDocument,
  component: Outlet,
  notFoundComponent: NotFound,
  errorComponent: ({ error }) => (
    <Message title="Something broke." body="Try again in a moment.">
      {import.meta.env.DEV && (
        <pre className="mt-8 overflow-x-auto rounded-lg bg-surface p-4 font-mono text-xs">
          {error instanceof Error ? error.stack : String(error)}
        </pre>
      )}
    </Message>
  ),
});

/** Everything a visitor might look for, at the end of every page. */
const FOOTER = [
  ...ZONES,
  { to: "/keymap", label: "Keymap" },
  { href: "/blogs.rss", label: "RSS" },
  { href: "/llms.txt", label: "llms.txt" },
  { href: "https://github.com/broisnees", label: "GitHub" },
  { href: "https://x.com/broisnees", label: "X" },
  { href: `mailto:${EMAIL}`, label: "Email" },
] as const;

/** The full HTML document. Header and main wrap every page, 404s included. */
function RootDocument({ children }: { children: ReactNode }) {
  // Undefined when the root itself errored; fall back to following the OS.
  const theme = Route.useLoaderData()?.theme ?? "system";
  const zone = useLocation({ select: (l) => zoneOf(l.pathname) });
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
      {/* Extensions (e.g. "vsc-initialized") write to <body>; ignore that in hydration. */}
      <body
        className="min-h-dvh font-sans text-base/[1.6] antialiased"
        suppressHydrationWarning
      >
        <Analytics>
          <div data-zone={zone}>
            <BulbSymbol />
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-bg focus:px-3 focus:py-2 focus:text-fg"
            >
              Skip to content
            </a>
            <div className="slab on-slab relative z-10">
              <header className="shell flex flex-wrap items-center gap-x-6 gap-y-1 py-4">
                {/* The home page already says my name, as big as it gets. */}
                <Link
                  to="/"
                  className="display mr-auto rounded-md py-1 text-xl"
                  aria-label="Nischal Dahal, home"
                >
                  {zone === "home" ? "@broisnees" : "Nischal Dahal"}
                </Link>
                <nav
                  aria-label="Main"
                  className={cn(
                    "order-last -mx-[1.6vw] flex w-[calc(100%+3.2vw)] justify-between sm:order-none sm:mx-0 sm:w-auto sm:gap-1",
                    // On a phone the home page has the same links, bigger.
                    zone === "home" && "hidden sm:flex",
                  )}
                >
                  {ZONES.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="flex h-10 items-center rounded-full px-[1.6vw] text-[clamp(0.8125rem,4.2vw,1rem)] font-[550] underline-offset-[0.3em] hover:underline hover:decoration-2 sm:px-3"
                      activeProps={{
                        className: "underline decoration-[3px]",
                      }}
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <SayHi />
              </header>
            </div>
            <main id="main" className="shell">
              {children}
            </main>
            <footer className="shell mt-28 pb-10">
              <div className="border-t-2 border-fg pt-6">
                <nav
                  aria-label="Footer"
                  className="-mx-2 flex flex-wrap text-text"
                >
                  {FOOTER.map((item) =>
                    "to" in item ? (
                      <Link
                        key={item.label}
                        to={item.to}
                        className="rounded-md px-2 py-1.5 hover:text-fg hover:underline"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <a
                        key={item.label}
                        href={item.href}
                        className="rounded-md px-2 py-1.5 hover:text-fg hover:underline"
                      >
                        {item.label}
                      </a>
                    ),
                  )}
                </nav>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <span className={`text-muted ${metaClass}`}>
                    <KathmanduTime /> in Kathmandu, Nepal
                  </span>
                  <ThemeSwitch theme={theme} />
                </div>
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
