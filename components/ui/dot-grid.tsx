const SPACING = 24;
const RADIUS = 2;
const MAX = 10;

type DotGridProps = {
  cols?: number;
  rows?: number;
  /** The caller positions the grid with this. */
  className?: string;
};

const clamp = (value: number) => Math.min(MAX, Math.max(1, Math.round(value)));

export function DotGrid({ cols = 6, rows = 6, className }: DotGridProps) {
  const c = clamp(cols);
  const r = clamp(rows);
  const width = c * SPACING;
  const height = r * SPACING;
  const dots = Array.from({ length: c * r }, (_, index) => ({
    cx: (index % c) * SPACING + SPACING / 2,
    cy: Math.floor(index / c) * SPACING + SPACING / 2,
  }));
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
    >
      <g className="fill-copy-subtle/40">
        {dots.map((dot) => (
          <circle key={`${dot.cx}-${dot.cy}`} cx={dot.cx} cy={dot.cy} r={RADIUS} />
        ))}
      </g>
    </svg>
  );
}
