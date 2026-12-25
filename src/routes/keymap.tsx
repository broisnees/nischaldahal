import {
  ArrowUpRight01Icon,
  GithubIcon,
  KeyboardIcon,
} from "@hugeicons/core-free-icons";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Icon } from "~/components/icon";
import { PageHeader, pill } from "~/components/list";
import { breadcrumbs, jsonLd, seo } from "~/lib/seo";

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

function Keymap() {
  return (
    <article>
      <PageHeader
        title="Keymap"
        description="Every layer and combo on my 40% Epomaker TH40 running custom QMK firmware."
      >
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <Link
            to="/projects/$slug"
            params={{ slug: "keyboard" }}
            className={pill}
          >
            <Icon icon={KeyboardIcon} size={13} className="text-muted" />
            Firmware
          </Link>
          <a href="/keymap.svg" className={pill}>
            Full size
            <Icon icon={ArrowUpRight01Icon} size={13} className="text-muted" />
          </a>
          <a href={SOURCE} target="_blank" rel="noopener" className={pill}>
            <Icon icon={GithubIcon} size={13} className="text-muted" />
            Source
          </a>
        </div>
      </PageHeader>

      <div className="full-bleed scroll-row">
        <img
          src="/keymap.svg"
          alt="TH40 keymap: Base, Spare 1, Nav, Symbols, System, Tmux Windows, Digits and Spare 7 layers, then the combos."
          width={1799}
          height={1555}
          decoding="async"
          className="mx-auto block h-auto w-full max-w-[64rem] min-w-[50rem] px-5 sm:px-6"
        />
      </div>

      <div className="mt-8 max-w-[38rem] space-y-2 text-sm text-pretty text-muted">
        <p>
          Red keys are held to reach a layer, and blue boxes are combos. Both
          space bars together reach System, and the apostrophe key locks any
          hold layer.
        </p>
        <p>
          Six active layers cover Base typing, Nav arrows and editing, Symbols
          for programming, Digits numpad, System controls, and Tmux window
          switching on a 40% board.
        </p>
      </div>
    </article>
  );
}
