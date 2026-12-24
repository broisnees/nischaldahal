import { Link } from "@tanstack/react-router";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { ZONES, type ZoneId } from "~/lib/zones";
import { BODY, EYES, MOUTH, SPARK, VIEW_BOX } from "./character-paths";

/**
 * Where each hair is in the drawing. `area` cuts it out of the traced outline,
 * `root` is the point it bends from, and `pin` places the link to its tip.
 */
const HAIR: Record<ZoneId, { area: string; root: string; pin: CSSProperties }> =
  {
    links: {
      area: "205,375 290,365 402,478 364,506 270,480 205,425",
      root: "383px 495px",
      pin: { right: "97%", top: "23.5%" },
    },
    gallery: {
      area: "325,200 390,200 470,300 506,418 474,434 405,400 325,310",
      root: "488px 425px",
      pin: { right: "80%", top: "0%" },
    },
    projects: {
      area: "535,100 655,100 660,270 609,403 577,406 545,330",
      root: "593px 405px",
      pin: { left: "43.6%", bottom: "100%", translate: "-50% 0" },
    },
    writing: {
      area: "745,290 850,250 868,290 800,388 724,436 694,422",
      root: "709px 428px",
      pin: { left: "57%", bottom: "85.5%" },
    },
    ask: {
      area: "772,464 840,420 890,340 970,350 985,260 1075,195 1110,230 1010,300 1000,390 900,400 868,460 794,490",
      root: "785px 476px",
      pin: { left: "100%", top: "3.5%" },
    },
  };

const HAIRS = ZONES.map((zone) => ({ ...zone, ...HAIR[zone.id] }));
const color = (id: ZoneId) =>
  ({ "--hair": `var(--wire-${id})` }) as CSSProperties;

/** Everything except the hair: a big rectangle with the five areas cut out. */
const REST = `M0 0H1254V1254H0Z${HAIRS.map((h) => `M${h.area.replaceAll(" ", "L")}Z`).join("")}`;

/**
 * My character. The five hairs are the site's navigation, the eyes follow the
 * pointer, and pressing the head opens a random project.
 */
export function Character({ onPoke }: { onPoke: () => void }) {
  const [live, setLive] = useState<ZoneId>();
  const [shocked, setShocked] = useState(false);
  const eyes = useRef<SVGGElement>(null);
  const root = useRef<HTMLDivElement>(null);

  // One transform write per frame at most, and only while the pointer moves.
  useEffect(() => {
    if (
      !matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)")
        .matches
    )
      return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const look = () => {
      frame = 0;
      const box = root.current?.getBoundingClientRect();
      if (!box || box.bottom < 0 || !eyes.current) return;
      // Center of the face, as a share of the drawing's box.
      const dx = x - (box.left + box.width * 0.4);
      const dy = y - (box.top + box.height * 0.5);
      const reach = 34 * Math.min(1, Math.hypot(dx, dy) / 260);
      const angle = Math.atan2(dy, dx);
      eyes.current.style.translate = `${Math.cos(angle) * reach}px ${Math.sin(angle) * reach}px`;
    };
    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      frame ||= requestAnimationFrame(look);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  const on = (id: ZoneId) => shocked || live === id;

  return (
    <div ref={root} className="zap">
      <svg viewBox={VIEW_BOX} aria-hidden>
        <defs>
          {/* The long outline, drawn once and reused by every part. */}
          <path id="zap-body" d={BODY} fillRule="evenodd" />
          <clipPath id="zap-rest">
            <path d={REST} clipRule="evenodd" />
          </clipPath>
          {HAIRS.map((hair) => (
            <clipPath key={hair.id} id={`zap-${hair.id}`}>
              <polygon points={hair.area} />
            </clipPath>
          ))}
        </defs>
        <g clipPath="url(#zap-rest)" fill="#fff">
          <use href="#zap-body" />
        </g>
        {HAIRS.map((hair) => (
          <g
            key={hair.id}
            className="zap-hair"
            data-live={on(hair.id)}
            style={{ ...color(hair.id), transformOrigin: hair.root }}
          >
            <g clipPath={`url(#zap-${hair.id})`}>
              <use href="#zap-body" />
            </g>
            {hair.id === "ask" && <path d={SPARK} />}
          </g>
        ))}
        <g ref={eyes} className="zap-eyes" fill="#fff">
          {EYES.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        {shocked ? (
          <circle cx="590" cy="765" r="30" fill="#fff" />
        ) : (
          <path d={MOUTH} fill="#fff" />
        )}
      </svg>

      {/* The face is a button; the hair and labels sit outside it. */}
      <button
        type="button"
        aria-label="Open a random project"
        title="Open a random project"
        onPointerEnter={(e) => e.pointerType === "mouse" && setShocked(true)}
        onPointerLeave={() => setShocked(false)}
        onFocus={(e) => e.target.matches(":focus-visible") && setShocked(true)}
        onBlur={() => setShocked(false)}
        onClick={onPoke}
        className="absolute top-[29%] left-[12%] h-[43%] w-[53%] cursor-pointer rounded-[50%]"
      />

      {/* On a phone there's no room at the tips; the same links sit below. */}
      <nav aria-label="Sections" className="hidden sm:block">
        {HAIRS.map((hair) => (
          <Link
            key={hair.id}
            to={hair.to}
            className="zap-label"
            data-live={live === hair.id}
            style={{ ...color(hair.id), ...hair.pin }}
            onPointerEnter={() => setLive(hair.id)}
            onPointerLeave={() => setLive(undefined)}
            onFocus={() => setLive(hair.id)}
            onBlur={() => setLive(undefined)}
          >
            {hair.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
