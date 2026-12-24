import {
  Delete02Icon,
  PencilEdit02Icon,
  UndoIcon,
} from "@hugeicons/core-free-icons";
import {
  type PointerEvent,
  type Ref,
  useEffect,
  useRef,
  useState,
} from "react";
import { ZONES, type ZoneId } from "~/lib/zones";
import { SPARK } from "./character-paths";
import { Icon } from "./icon";

type Stroke = { color: string; d: string };

/** Drawings by path, kept until a reload. Only event handlers write to it. */
const saved = new Map<string, Stroke[]>();
const MAX_STROKES = 300;
/** Shorter moves are dropped; the curve between points hides the gap. */
const MIN_STEP = 3;
const wire = (id: ZoneId) => `var(--wire-${id})`;

/**
 * Draw on the page: a marker in the site's five colors, each line edged in
 * black like the drawing so it shows on any background. Strokes are vectors in
 * page coordinates, measured from the center, so they scroll with the content.
 * Render with a `key` per path.
 */
export function Doodle({
  path,
  on,
  onClose: close,
}: {
  path: string;
  on: boolean;
  onClose: () => void;
}) {
  const [color, setColor] = useState<ZoneId>("writing");
  const [strokes, setStrokes] = useState<Stroke[]>(() => saved.get(path) ?? []);
  const live = useRef<SVGGElement>(null);
  const spark = useRef<SVGGElement>(null);
  const line = useRef<{ id: number; x: number; y: number; d: string }>(null);
  const frame = useRef(0);

  const keep = (next: Stroke[]) => {
    const list = next.slice(-MAX_STROKES);
    saved.set(path, list);
    setStrokes(list);
  };
  const undo = () => keep(strokes.slice(0, -1));

  useEffect(() => {
    if (!on) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if ((event.metaKey || event.ctrlKey) && event.key === "z") {
        event.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const at = (event: { pageX: number; pageY: number }) => ({
    x: Math.round(event.pageX - document.documentElement.clientWidth / 2),
    y: Math.round(event.pageY),
  });

  // The line being drawn skips React: one attribute write per frame.
  const paint = () => {
    frame.current = 0;
    const d = line.current?.d ?? "";
    for (const el of live.current?.children ?? []) el.setAttribute("d", d);
  };

  const down = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const { x, y } = at(event);
    line.current = { id: event.pointerId, x, y, d: `M${x} ${y}L${x} ${y}` };
    paint();
  };

  const move = (event: PointerEvent) => {
    const l = line.current;
    if (!l || event.pointerId !== l.id) return;
    const batch = event.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const point of batch.length ? batch : [event]) {
      const { x, y } = at(point);
      if (Math.hypot(x - l.x, y - l.y) < MIN_STEP) continue;
      l.d += `Q${l.x} ${l.y} ${(l.x + x) / 2} ${(l.y + y) / 2}`;
      l.x = x;
      l.y = y;
    }
    frame.current ||= requestAnimationFrame(paint);
  };

  const up = (event: PointerEvent) => {
    const l = line.current;
    if (!l || event.pointerId !== l.id) return;
    keep([...strokes, { color: wire(color), d: `${l.d}L${l.x} ${l.y}` }]);
    line.current = null;
    paint();
    pop(l.x, l.y);
  };

  /** The spark from the drawing, at the tip of the finished line. */
  const pop = (x: number, y: number) => {
    const el = spark.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.setAttribute("transform", `translate(${x} ${y})`);
    el.firstElementChild?.animate(
      [
        { opacity: 1, transform: "scale(0.3)" },
        { opacity: 1, transform: "scale(1)", offset: 0.5 },
        { opacity: 0, transform: "scale(1.25)" },
      ],
      { duration: 380, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
  };

  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-30 overflow-clip print:hidden"
      >
        <svg className="doodle absolute top-0 left-1/2 size-px overflow-visible">
          {strokes.map((stroke, i) => (
            <g key={i}>
              <path d={stroke.d} stroke="#000" strokeWidth={11} />
              <path d={stroke.d} stroke={stroke.color} strokeWidth={7} />
            </g>
          ))}
          <g ref={live}>
            <path stroke="#000" strokeWidth={11} />
            <path stroke={wire(color)} strokeWidth={7} />
          </g>
          <g ref={spark}>
            <g opacity={0}>
              <path
                d={SPARK}
                transform="scale(0.8) translate(-1121 -188)"
                fill={wire(color)}
                stroke="#000"
                strokeWidth={5}
                paintOrder="stroke"
              />
            </g>
          </g>
        </svg>
      </div>

      {on && (
        <>
          <div
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            className="fixed inset-0 z-30 cursor-crosshair touch-none select-none"
          />
          <div
            role="group"
            aria-label="Drawing tools"
            className="doodle-bar left-1/2 -translate-x-1/2 gap-1 p-1.5"
          >
            <fieldset className="flex">
              <legend className="sr-only">Color</legend>
              {ZONES.map(({ id }) => (
                <label
                  key={id}
                  className="grid h-10 w-[8.5vw] max-w-10 cursor-pointer place-items-center rounded-full has-focus-visible:outline-2 has-focus-visible:outline-white"
                >
                  <input
                    type="radio"
                    name="doodle-color"
                    checked={color === id}
                    onChange={() => setColor(id)}
                    aria-label={COLOR_NAMES[id]}
                    className="peer sr-only"
                  />
                  <span
                    style={{ background: wire(id) }}
                    className="size-5 rounded-full outline-white peer-checked:outline-2 peer-checked:outline-offset-3"
                  />
                </label>
              ))}
            </fieldset>
            <Tool
              label="Undo"
              icon={UndoIcon}
              off={!strokes.length}
              onClick={undo}
            />
            <Tool
              label="Clear the drawing"
              icon={Delete02Icon}
              off={!strokes.length}
              onClick={() => keep([])}
            />
            <button
              type="button"
              autoFocus
              onClick={close}
              className="h-10 rounded-full bg-white px-3 font-[650] text-black sm:px-4 active:scale-[0.97]"
            >
              Done
            </button>
          </div>
        </>
      )}
    </>
  );
}

/** Turns drawing on; sits in the header, next to Say hi. */
export function DrawButton({
  ref,
  onClick,
}: {
  ref: Ref<HTMLButtonElement>;
  onClick: () => void;
}) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className="flex h-10 min-w-10 items-center justify-center gap-2 rounded-full border-2 border-current px-2.5 font-[650] transition-[scale] duration-120 ease-out active:scale-[0.97] lg:px-4"
    >
      <Icon icon={PencilEdit02Icon} size={18} />
      <span className="max-[27rem]:sr-only md:max-lg:sr-only">Draw</span>
    </button>
  );
}

const COLOR_NAMES: Record<ZoneId, string> = {
  projects: "Orange",
  writing: "Yellow",
  ask: "Green",
  links: "Blue",
  gallery: "Pink",
};

function Tool({
  label,
  icon,
  off,
  onClick,
}: {
  label: string;
  icon: typeof UndoIcon;
  off: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-disabled={off}
      onClick={() => !off && onClick()}
      className="grid size-10 place-items-center rounded-full aria-disabled:opacity-40"
    >
      <Icon icon={icon} size={18} />
    </button>
  );
}
