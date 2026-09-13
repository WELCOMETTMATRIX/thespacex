import type { PricePoint } from "@/lib/gallery-types";

export function PriceChart({
  points,
  currency,
  height = 90,
}: {
  points: PricePoint[];
  currency: string;
  height?: number;
}) {
  if (points.length < 2) {
    return (
      <div className="rounded-lg border border-border bg-muted/50 px-3 py-6 text-center text-xs text-muted-foreground">
        No price history available
      </div>
    );
  }

  const W = 300;
  const H = height;
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || max || 1;
  const x = (i: number) => (i / (points.length - 1)) * W;
  const y = (v: number) => H - 8 - ((v - min) / span) * (H - 20);
  const line = values.map((v, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(v)}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  const rising = values[values.length - 1]! >= values[0]!;
  const stroke = rising ? "hsl(150 55% 35%)" : "hsl(0 65% 48%)";
  const change = values[0] ? ((values[values.length - 1]! - values[0]!) / values[0]!) * 100 : 0;

  return (
    <div className="rounded-lg border border-border bg-muted/40 p-3">
      <div className="flex items-baseline justify-between text-xs">
        <span className="text-muted-foreground">Price trend</span>
        <span style={{ color: stroke }} className="font-medium">
          {change >= 0 ? "+" : ""}
          {change.toFixed(1)}%
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" style={{ height }}>
        <path d={area} fill={stroke} opacity={0.12} />
        <path d={line} fill="none" stroke={stroke} strokeWidth={3} strokeLinejoin="round" />
        {values.map((v, i) => (
          <circle key={i} cx={x(i)} cy={y(v)} r={3.5} fill={stroke} />
        ))}
      </svg>
      <div className="flex justify-between text-[10px] text-muted-foreground">
        {points.map((p) => (
          <span key={p.label}>{p.label}</span>
        ))}
      </div>
      <p className="mt-1 text-[10px] text-muted-foreground">
        Range {min.toFixed(3)}–{max.toFixed(3)} {currency}
      </p>
    </div>
  );
}
