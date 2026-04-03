import Svg, { Ellipse, Rect, Line } from 'react-native-svg';

interface Props { color: string; size: number; shape: 'oval' | 'capsule' }

export function OvalPill({ color, size, shape }: Props) {
  const w = size * 1.7;
  const h = size;
  if (shape === 'capsule') {
    const rx = h / 2;
    return (
      <Svg width={w} height={h}>
        <Rect x={0} y={0} width={w} height={h} rx={rx} ry={rx} fill={color} />
        <Line x1={w / 2} y1={4} x2={w / 2} y2={h - 4} stroke="rgba(0,0,0,0.15)" strokeWidth={1} />
      </Svg>
    );
  }
  return (
    <Svg width={w} height={h}>
      <Ellipse cx={w / 2} cy={h / 2} rx={w / 2 - 1} ry={h / 2 - 1} fill={color} />
      <Line x1={w / 2} y1={h * 0.2} x2={w / 2} y2={h * 0.8} stroke="rgba(0,0,0,0.15)" strokeWidth={1} />
    </Svg>
  );
}
