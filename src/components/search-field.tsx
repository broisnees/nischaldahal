import { Search01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useRef } from "react";
import { Icon } from "./icon";

/**
 * Quiet filter input: sleek surface without heavy borders.
 * "/" jumps to it from anywhere on the page; Escape clears it.
 */
export function SearchField({
  label,
  defaultValue,
  onChange,
}: {
  label: string;
  defaultValue?: string;
  onChange: (value: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (
        target.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
      )
        return;
      e.preventDefault();
      input.current?.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <label className="group flex h-9 cursor-text items-center gap-2 rounded-lg bg-surface px-3 transition-[background-color,box-shadow] duration-150 ease-out focus-within:bg-surface-hover focus-within:ring-1 focus-within:ring-faint">
      <Icon
        icon={Search01Icon}
        size={14}
        className="shrink-0 text-muted transition-[color] duration-150 ease-out group-focus-within:text-fg"
      />
      <input
        ref={input}
        type="search"
        aria-label={label}
        placeholder={label}
        defaultValue={defaultValue}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.currentTarget.value = "";
          onChange("");
          e.currentTarget.blur();
        }}
        className="min-w-0 flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:appearance-none"
      />
      <kbd className="hidden font-mono text-[0.6875rem] text-faint transition-[opacity] duration-150 ease-out group-focus-within:opacity-0 sm:inline">
        /
      </kbd>
    </label>
  );
}
