import Svg, { G, Rect, Line } from 'react-native-svg';

interface Props { color: string; size: number }

export function Syringe({ color, size }: Props) {
  const s = size;
  // barrel
  const bw = s * 0.35, bh = s * 0.6, bx = s * 0.2, by = s * 0.15;
  // plunger rod
  const pw = s * 0.08, ph = s * 0.55, px = bx + (bw - pw) / 2, py = by;
  // needle
  const nw = s * 0.06, nh = s * 0.28, nx = bx + (bw - nw) / 2, ny = by + bh;

  return (
    <Svg width={s} height={s * 1.1}>
      {/* barrel */}
      <Rect x={bx} y={by} width={bw} height={bh} rx={3} fill={color} />
      {/* plunger */}
      <Rect x={px} y={py - s * 0.12} width={pw} height={ph * 0.2} rx={1} fill="rgba(0,0,0,0.3)" />
      {/* needle */}
      <Rect x={nx} y={ny} width={nw} height={nh} fill="#9ca3af" />
      {/* graduation lines */}
      {[0.3, 0.5, 0.7].map((f) => (
        <Line
          key={f}
          x1={bx} y1={by + bh * f}
          x2={bx + bw} y2={by + bh * f}
          stroke="rgba(255,255,255,0.5)" strokeWidth={1}
        />
      ))}
    </Svg>
  );
}
