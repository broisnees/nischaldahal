import { cn } from "~/lib/utils";

/**
 * A light bulb in the same line as my drawing. Its glass and rays read
 * --bulb-glass and --bulb-rays, so whatever holds it can switch it on.
 */
export function Bulb({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={cn("shrink-0 overflow-visible", className)}
    >
      <use href="#bulb" />
    </svg>
  );
}

/** Drawn once per page; every bulb on it is a reference to this. */
export function BulbSymbol() {
  return (
    <svg aria-hidden className="absolute size-0">
      <g
        id="bulb"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M8.7 16.3c.1-2-3-3.3-3-7C5.7 5.8 8.4 3.1 12 3.2c3.6 0 6.3 2.6 6.3 6.1 0 3.8-3 5-2.9 7z"
          style={{ fill: "var(--bulb-glass, none)" }}
        />
        <path d="M9.3 19.2l5.5-.1M10.6 21.9l2.9-.1" />
        <path d="M10 9.6l1.2 2L12 9.8l.9 1.8 1.2-2" strokeWidth="1.4" />
        <path
          d="M12-.3v-2.5M21.6 8.9l2.6-.2M2.4 8.9l-2.6-.2M18.9 2.3l1.8-1.8M5.1 2.3L3.3.5"
          style={{ opacity: "var(--bulb-rays, 0)" }}
        />
      </g>
    </svg>
  );
}
