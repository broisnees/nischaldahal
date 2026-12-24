import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { rootRouteId, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Icon } from "./icon";
import { setTheme, type Theme } from "~/lib/theme.functions";

/**
 * Swap the theme on <html> in one frame. Every color transition would
 * otherwise fire at once and smear the switch, so they're off for the swap.
 */
function applyTheme(theme: "light" | "dark") {
  const root = document.documentElement;
  const freeze = document.createElement("style");
  freeze.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.appendChild(freeze);

  root.dataset.theme = theme;

  void root.offsetHeight;
  requestAnimationFrame(() => freeze.remove());
}

/**
 * Single button in the navbar that flips between light and dark mode.
 * CSS controls which icon is visible so SSR and system-preference hydration
 * never flicker or mismatch.
 */
export function ThemeSwitch({ theme }: { theme: Theme }) {
  const router = useRouter();
  const save = useServerFn(setTheme);

  async function toggle() {
    const pinned = document.documentElement.dataset.theme;
    const isDark =
      pinned === "dark" ||
      (!pinned &&
        (theme === "dark" ||
          (theme === "system" &&
            window.matchMedia("(prefers-color-scheme: dark)").matches)));
    const next: "light" | "dark" = isDark ? "light" : "dark";
    applyTheme(next);
    await save({ data: next });
    await router.invalidate({ filter: (m) => m.routeId === rootRouteId });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle light and dark theme"
      title="Toggle theme"
      className="grid size-8 place-items-center rounded-full text-muted transition-[color,background-color,scale] duration-150 ease-out hover:bg-surface-hover hover:text-fg active:scale-[0.96]"
    >
      <Icon icon={Sun03Icon} size={16} className="theme-icon-sun" />
      <Icon icon={Moon02Icon} size={16} className="theme-icon-moon" />
    </button>
  );
}
