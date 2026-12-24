import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "broisnees:character-pos";

const THOUGHTS = [
  "shipping stroke.click",
  "editing frames in A1Edit",
  "sketching on pentine",
  "checking tithi on Purnima",
  "tuning scroll physics in smooly",
  "double-click to send me home",
];

type SavedPos = {
  /** Normalized 0..1 ratio of available viewport width/height so resizes keep him on screen. */
  rx: number;
  ry: number;
};

type Coords = { x: number; y: number };

const PAD = 12;

function clampCoords(x: number, y: number, w: number, h: number): Coords {
  const maxX = Math.max(PAD, window.innerWidth - w - PAD);
  const maxY = Math.max(PAD, window.innerHeight - h - PAD);
  return {
    x: Math.min(Math.max(PAD, x), maxX),
    y: Math.min(Math.max(PAD, y), maxY),
  };
}

function toCoords(saved: SavedPos, w: number, h: number): Coords {
  const availX = Math.max(1, window.innerWidth - w - PAD * 2);
  const availY = Math.max(1, window.innerHeight - h - PAD * 2);
  return clampCoords(PAD + saved.rx * availX, PAD + saved.ry * availY, w, h);
}

function toSaved(x: number, y: number, w: number, h: number): SavedPos {
  const availX = Math.max(1, window.innerWidth - w - PAD * 2);
  const availY = Math.max(1, window.innerHeight - h - PAD * 2);
  return {
    rx: Math.min(1, Math.max(0, (x - PAD) / availX)),
    ry: Math.min(1, Math.max(0, (y - PAD) / availY)),
  };
}

function readSaved(): SavedPos | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedPos>;
    if (typeof parsed.rx === "number" && typeof parsed.ry === "number") {
      return { rx: parsed.rx, ry: parsed.ry };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function writeSaved(pos: SavedPos | null) {
  try {
    if (pos) localStorage.setItem(STORAGE_KEY, JSON.stringify(pos));
    else localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event("character-pos-change"));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Interactive, freely draggable character.
 * - Rests cleanly in the home hero until dragged.
 * - Drag anywhere on the page; position persists across reloads and routes.
 * - Click without dragging for a status note; double-click to return home.
 */
export function CharacterStage({
  floatingOnly = false,
}: {
  /** On non-home routes, only renders when the user has dragged him onto the page. */
  floatingOnly?: boolean;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [coords, setCoords] = useState<Coords | null>(null);
  const [dragging, setDragging] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [thoughtIndex, setThoughtIndex] = useState(-1);
  const [showThought, setShowThought] = useState(false);

  // Hydrate persisted position from localStorage and stay clamped on resize.
  useEffect(() => {
    const sync = () => {
      const saved = readSaved();
      if (!saved) {
        setCoords(null);
        return;
      }
      const rect = btnRef.current?.getBoundingClientRect();
      const w = rect?.width || 112;
      const h = rect?.height || 120;
      setCoords(toCoords(saved, w, h));
    };

    sync();
    window.addEventListener("resize", sync);
    window.addEventListener("character-pos-change", sync);
    return () => {
      window.removeEventListener("resize", sync);
      window.removeEventListener("character-pos-change", sync);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function onPointerDown(e: React.PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0) return;
    const el = btnRef.current;
    if (!el) return;
    e.preventDefault();

    const rect = el.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const originX = rect.left;
    const originY = rect.top;
    const w = rect.width;
    const h = rect.height;
    let moved = false;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 4) {
        moved = true;
        setDragging(true);
        setShowThought(false);
      }
      if (moved) {
        setCoords(clampCoords(originX + dx, originY + dy, w, h));
      }
    };

    const onUp = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      setDragging(false);

      if (moved) {
        const finalPos = clampCoords(
          originX + (ev.clientX - startX),
          originY + (ev.clientY - startY),
          w,
          h,
        );
        setCoords(finalPos);
        writeSaved(toSaved(finalPos.x, finalPos.y, w, h));
      } else {
        setThoughtIndex((prev) => (prev + 1) % THOUGHTS.length);
        setShowThought(true);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setShowThought(false), 2600);
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  function onPointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (dragging || e.pointerType !== "mouse") return;
    const rect = btnRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 10, y: ny * 10 });
  }

  function onPointerLeave() {
    if (!dragging) setTilt({ x: 0, y: 0 });
  }

  function onDoubleClick() {
    if (!coords) return;
    setCoords(null);
    setShowThought(false);
    writeSaved(null);
  }

  if (floatingOnly && !coords) return null;

  const thought = thoughtIndex >= 0 ? THOUGHTS[thoughtIndex] : null;
  const detached = coords !== null;

  // Always keep a stable DOM structure so detaching never remounts the button mid-drag.
  return (
    <div
      className={
        floatingOnly
          ? undefined
          : "relative h-24 w-24 shrink-0 select-none sm:h-30 sm:w-30"
      }
    >
      <div
        style={
          detached
            ? {
                position: "fixed",
                left: 0,
                top: 0,
                transform: `translate3d(${coords.x}px, ${coords.y}px, 0)`,
                zIndex: 40,
              }
            : undefined
        }
        className={detached ? "select-none" : "relative select-none"}
      >
        {thought && (
          <span
            aria-live="polite"
            data-open={showThought}
            className="thought-bubble pointer-events-none absolute -top-8 right-0 z-10 whitespace-nowrap rounded-full bg-surface px-2.5 py-1 font-mono text-[0.6875rem] text-fg shadow-raised"
          >
            {thought}
          </span>
        )}
        <button
          ref={btnRef}
          type="button"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
          onDoubleClick={onDoubleClick}
          aria-label="Draggable drawing of Nischal Dahal. Drag anywhere, click for a note, or double-click to reset."
          title={
            detached
              ? "Drag anywhere · Double-click to reset"
              : "Drag me anywhere on the page"
          }
          className={`group relative grid touch-none place-items-center rounded-2xl p-2 select-none ${
            dragging
              ? "cursor-grabbing scale-[1.06]"
              : "cursor-grab transition-transform duration-200 ease-out"
          }`}
        >
          <span
            aria-hidden
            className="character-glow pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
          <span
            className="drawing relative block w-20 transition-transform duration-150 ease-out sm:w-26"
            style={{
              transform: dragging
                ? "rotate(-4deg) scale(1.04)"
                : `perspective(420px) rotateY(${tilt.x}deg) rotateX(${-tilt.y}deg) translate3d(${tilt.x * 0.35}px, ${tilt.y * 0.35}px, 0)`,
            }}
          />
        </button>
      </div>
    </div>
  );
}
