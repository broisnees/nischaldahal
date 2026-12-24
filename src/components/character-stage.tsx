import { useEffect, useRef, useState } from "react";

const THOUGHTS = [
  "shipping stroke.click",
  "editing frames in A1Edit",
  "sketching on pentine",
  "checking tithi on Purnima",
  "tuning scroll physics in smooly",
  "40% TH40 keyboard life",
  "kathmandu, nepal",
];

/**
 * Interactive stage for the signature lightning-hair character.
 * Rests completely clean and minimal; responds to pointer tilt and reveals a
 * quiet mono thought bubble when clicked.
 */
export function CharacterStage() {
  const stageRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [thoughtIndex, setThoughtIndex] = useState(-1);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function onPointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (e.pointerType !== "mouse") return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 10, y: ny * 10 });
  }

  function onPointerLeave() {
    setTilt({ x: 0, y: 0 });
  }

  function onClick() {
    setThoughtIndex((prev) => (prev + 1) % THOUGHTS.length);
    setVisible(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setVisible(false), 2600);
  }

  const thought = thoughtIndex >= 0 ? THOUGHTS[thoughtIndex] : null;

  return (
    <div className="relative shrink-0">
      {thought && (
        <span
          aria-live="polite"
          data-open={visible}
          className="thought-bubble pointer-events-none absolute -top-8 right-0 z-10 whitespace-nowrap rounded-full bg-surface px-2.5 py-1 font-mono text-[0.6875rem] text-fg shadow-raised"
        >
          {thought}
        </span>
      )}
      <button
        ref={stageRef}
        type="button"
        onClick={onClick}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        aria-label="Interactive drawing of Nischal Dahal. Click for a status note."
        className="group relative grid cursor-pointer place-items-center rounded-2xl p-2 transition-[transform] duration-200 ease-out active:scale-[0.95]"
      >
        <span
          aria-hidden
          className="character-glow pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
        <span
          className="drawing relative block w-22 transition-transform duration-200 ease-out sm:w-28"
          style={{
            transform: `perspective(420px) rotateY(${tilt.x}deg) rotateX(${-tilt.y}deg) translate3d(${tilt.x * 0.35}px, ${tilt.y * 0.35}px, 0)`,
          }}
        />
      </button>
    </div>
  );
}
