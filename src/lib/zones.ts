/** The five sections. Each owns a color (--wire-<id>) and a strand of hair on the home page. */
export const ZONES = [
  { id: "projects", to: "/projects", label: "Projects" },
  { id: "writing", to: "/writing", label: "Writing" },
  { id: "ask", to: "/ask", label: "Ask" },
  { id: "links", to: "/links", label: "Links" },
  { id: "gallery", to: "/gallery", label: "Gallery" },
] as const;

export type ZoneId = (typeof ZONES)[number]["id"];

/** Which section a path belongs to; it colors the whole page. */
export function zoneOf(pathname: string): ZoneId | "home" {
  // My keymap is part of my setup, which lives under projects.
  if (pathname.startsWith("/keymap")) return "projects";
  return ZONES.find((zone) => pathname.startsWith(zone.to))?.id ?? "home";
}
