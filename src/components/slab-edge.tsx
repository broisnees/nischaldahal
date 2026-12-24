/** The lightning line a slab ends in (or starts from, with `top`). Stretches to any width. */
export function SlabEdge({ top }: { top?: boolean }) {
  return (
    <svg
      aria-hidden
      className="slab-edge"
      data-top={top || undefined}
      viewBox="0 0 1200 48"
      preserveAspectRatio="none"
      fill="currentColor"
    >
      <path d="M0 0H1200V22L1096 8 1048 40 934 16 872 34 742 6 690 46 566 20 498 38 402 10 336 44 214 14 158 32 70 8 0 30Z" />
    </svg>
  );
}
