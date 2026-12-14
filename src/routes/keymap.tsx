import {
  ArrowUpRight01Icon,
  GithubIcon,
  KeyboardIcon,
} from "@hugeicons/core-free-icons";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Icon } from "~/components/icon";
import { PageHeader } from "~/components/list";
import { breadcrumbs, jsonLd, seo } from "~/lib/seo";

/** Drawn by keymap-drawer in broisnees/keyboard (drawings/keymap.svg); copied into public/. */
const SOURCE =
  "https://github.com/broisnees/keyboard/blob/master/drawings/keymap.svg";

export const Route = createFileRoute("/keymap")({
  head: () => ({
    ...seo({
      title: "Keymap",
      description:
        "Every layer and combo of my Epomaker TH40 on custom QMK firmware: Base, Nav, Symbols, Digits, System and a Tmux and windows layer.",
      path: "/keymap",
    }),
    scripts: [jsonLd(breadcrumbs([{ name: "Keymap", path: "/keymap" }]))],
  }),
  component: Keymap,
});

const pill =
  "inline-flex h-8 items-center gap-1.5 rounded-full bg-surface px-3.5 text-sm text-fg shadow-hairline-inset transition-[background-color,scale] duration-150 ease-out hover:bg-surface-hover active:scale-[0.96]";

function Keymap() {
  return (
    <article>
      <PageHeader
        title="Keymap"
        description="Every layer and combo on my 40% keyboard, an Epomaker TH40 running my own QMK firmware."
      >
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Link
            to="/projects/$slug"
            params={{ slug: "keyboard" }}
            className={pill}
          >
            <Icon icon={KeyboardIcon} size={14} className="text-muted" />
            The firmware
          </Link>
          <a href="/keymap.svg" className={pill}>
            Full size
            <Icon icon={ArrowUpRight01Icon} size={14} className="text-muted" />
          </a>
          <a href={SOURCE} className={pill}>
            <Icon icon={GithubIcon} size={14} className="text-muted" />
            Source
          </a>
        </div>
      </PageHeader>

      {/* Wider than the text column; on a phone it scrolls sideways instead of
          shrinking the keys past reading. The SVG has its own dark palette,
          which follows the page's color-scheme. */}
      <div className="full-bleed scroll-row">
        <img
          src="/keymap.svg"
          alt="TH40 keymap: Base, Spare 1, Nav, Symbols, System, Tmux Windows, Digits and Spare 7 layers, then the combos."
          width={1799}
          height={1555}
          decoding="async"
          className="mx-auto block h-auto w-full max-w-[76rem] min-w-[52rem] px-5 sm:px-6"
        />
      </div>

      <p className="mx-auto mt-10 max-w-[30rem] text-center text-sm/[1.6] text-pretty text-muted">
        Red keys are the ones held to reach a layer, and blue boxes are combos.
        Both space bars together reach System, and the apostrophe key locks any
        hold layer.
      </p>
    </article>
  );
}
