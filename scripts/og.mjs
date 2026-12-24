// Builds the 1200x630 social cards in public/og with headless Chromium:
// one default card, one per published post, one per project write-up.
// Run after adding or retitling a post: `bun run og`. Set CHROMIUM to the browser
// binary when it isn't `chromium` on the PATH.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const out = join(root, "public/og");
const work = join(tmpdir(), `og-${process.pid}`);
const display = join(root, "src/assets/shantell-sans-display.woff2");
const text = join(root, "node_modules/@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2");

/** The section colors from src/styles.css. */
const WIRE = { projects: "#ff7a4d", writing: "#ffd02e", home: "#000000" };

/** The character, from the same traced paths the home page uses. */
const paths = readFileSync(join(root, "src/components/character-paths.ts"), "utf8");
const character = `<svg class="me" viewBox="${paths.match(/VIEW_BOX = "([^"]+)"/)[1]}" fill="currentColor" fill-rule="evenodd">${[...paths.matchAll(/"(M[^"]+)"/g)].map(([, d]) => `<path d="${d}"/>`).join("")}</svg>`;

/** Frontmatter `key: value` pairs, one line each (all my files use that shape). */
function frontmatter(file) {
  const block = readFileSync(file, "utf8").match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
  return Object.fromEntries(
    block
      .split("\n")
      .map((line) => line.match(/^(\w+):\s*(.*)$/))
      .filter(Boolean)
      .map(([, k, v]) => [k, v.replace(/^["']|["']$/g, "").trim()]),
  );
}

const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function card({ zone, title, kicker, date, icon, subtitle }) {
  const home = zone === "home";
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Display; src: url("file://${display}") format("woff2"); }
@font-face { font-family: Text; src: url("file://${text}") format("woff2"); font-weight: 200 800; }
* { margin: 0; box-sizing: border-box; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body {
  font-family: Text, sans-serif; background: ${WIRE[zone]}; color: ${home ? "#fff" : "#000"};
  padding: 60px 64px; display: flex; flex-direction: column; justify-content: space-between;
}
.me { position: absolute; right: ${home ? 48 : 32}px; bottom: ${home ? 60 : -52}px; width: ${home ? 440 : 330}px; }
.top { display: flex; align-items: center; gap: 14px; font-size: 28px; font-weight: 600; }
.dot { width: 9px; height: 9px; border-radius: 50%; background: currentColor; }
h1 { font-family: Display; font-weight: 700; font-size: ${home ? 128 : title.length > 40 ? 70 : title.length > 16 ? 84 : 112}px; line-height: 1.02; letter-spacing: -0.03em;
     max-width: ${home ? 640 : 800}px; text-wrap: balance; padding-bottom: 0.12em;
     display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
.icon { width: 104px; height: 104px; border-radius: 24px; overflow: hidden; margin-bottom: 24px; display: grid; place-items: center; background: #000; color: #fff; }
.icon img { width: 100%; height: 100%; object-fit: cover; }
.icon svg { width: 54px; height: 54px; }
.sub { margin-top: 8px; font-size: 33px; line-height: 1.3; max-width: ${home ? 600 : 740}px; text-wrap: pretty;
       display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
</style></head><body>${character}
<div class="top">${[kicker, date].filter(Boolean).map((t) => `<span>${escape(t)}</span>`).join('<span class="dot"></span>')}</div>
<div>${icon ? `<div class="icon">${icon}</div>` : ""}<h1>${escape(title)}</h1>${subtitle ? `<p class="sub">${escape(subtitle)}</p>` : ""}</div>
<div class="top"><span>${home ? "" : "Nischal Dahal</span><span class=\"dot\"></span><span>"}nischal-dahal.com.np</span></div>
</body></html>`;
}

const run = promisify(execFile);
const jobs = [];
const render = (key, data) => jobs.push({ key, data });

/** One card. Each worker keeps its own browser profile so they can overlap. */
async function draw({ key, data }, worker) {
  const html = join(work, `${key.replace(/\//g, "_")}.html`);
  const png = join(out, `${key}.png`);
  mkdirSync(join(png, ".."), { recursive: true });
  writeFileSync(html, card(data));
  await run(process.env.CHROMIUM ?? "chromium", [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
    `--user-data-dir=${join(work, `profile-${worker}`)}`, "--window-size=1200,630",
    "--virtual-time-budget=2000", `--screenshot=${png}`, `file://${html}`,
  ]);
  console.log(`og: ${key}`);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(work, { recursive: true });

render("default", {
  zone: "home",
  title: "Nischal Dahal",
  subtitle: "System architect and AI engineer in Kathmandu, Nepal.",
});

const manifest = [];
const longDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" });

for (const slug of readdirSync(join(root, "src/content"))) {
  const fm = frontmatter(join(root, "src/content", slug, "route.mdx"));
  if (!fm.published || !fm.title) continue; // drafts get the default card
  render(`writing/${slug}`, { zone: "writing", title: fm.title, kicker: "Writing", date: longDate(fm.published) });
  manifest.push(`writing/${slug}`);
}

// Projects come from src/lib/site.ts and their icons from project-icon.tsx:
// the real logo file when there is one, else the Hugeicon drawn inline.
const site = readFileSync(join(root, "src/lib/site.ts"), "utf8");
const field = (block, key) => block.match(new RegExp(`\\b${key}:\\s*"((?:[^"\\\\]|\\\\.)*)"`))?.[1];
const projects = [...site.matchAll(/\{\s*\n\s*name: "[^"]+",[\s\S]*?\n\s*\}/g)].map(([block]) => ({
  name: field(block, "name"),
  slug: field(block, "slug") ?? field(block, "name"),
  description: field(block, "description"),
  category: field(block, "category"),
}));
const categoryTitles = Object.fromEntries([...site.matchAll(/id: "(\w+)",\s*title: "([^"]+)"/g)].map(([, id, t]) => [id, t]));

const iconSource = readFileSync(join(root, "src/components/project-icon.tsx"), "utf8");
const mapOf = (name, value) => {
  const body = iconSource.match(new RegExp(`const ${name}[^=]*= \\{([\\s\\S]*?)\\n\\};`))?.[1] ?? "";
  return Object.fromEntries([...body.matchAll(new RegExp(`^\\s*"?([\\w-]+)"?: ${value},`, "gm"))].map(([, k, v]) => [k, v]));
};
const logos = mapOf("LOGOS", `"([^"]+)"`);
const hugeicons = mapOf("ICONS", "(\\w+)");
const icons = await import("@hugeicons/core-free-icons");
const kebab = (k) => k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
function svgOf(name) {
  const nodes = icons[name];
  if (!nodes) return "";
  const body = nodes
    .map(([tag, attrs]) =>
      `<${tag} ${Object.entries(attrs)
        .filter(([k]) => k !== "key")
        .map(([k, v]) => `${kebab(k)}="${k === "strokeWidth" ? 1.75 : v}"`)
        .join(" ")}/>`)
    .join("");
  return `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}

for (const file of readdirSync(join(root, "src/projects"))) {
  if (file.startsWith("_") || !file.endsWith(".mdx")) continue;
  const slug = file.replace(/\.mdx$/, "");
  const project = projects.find((p) => p.slug === slug);
  if (!project) continue;
  const icon = logos[slug]
    ? `<img src="file://${join(root, "public", logos[slug])}">`
    : svgOf(hugeicons[slug]);
  render(`projects/${slug}`, {
    zone: "projects",
    title: project.name,
    subtitle: project.description,
    kicker: categoryTitles[project.category] ?? "Project",
    icon,
  });
  manifest.push(`projects/${slug}`);
}

// Three at a time: quick, without starving the machine.
await Promise.all(
  [0, 1, 2].map(async (worker) => {
    for (let job; (job = jobs.shift()); ) await draw(job, worker);
  }),
);

writeFileSync(join(root, "src/lib/og-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
rmSync(work, { recursive: true, force: true });
console.log(`og: ${manifest.length + 1} cards in public/og`);
