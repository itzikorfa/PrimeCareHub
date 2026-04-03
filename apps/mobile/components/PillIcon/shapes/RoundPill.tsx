import Svg, { Circle, Line } from 'react-native-svg';

interface Props { color: string; size: number }

export function RoundPill({ color, size }: Props) {
  const r = size / 2 - 1;
  const c = size / 2;
  return (
    <Svg width={size} height={size}>
      <Circle cx={c} cy={c} r={r} fill={color} />
      <Line x1={c} y1={c - r * 0.5} x2={c} y2={c + r * 0.5} stroke="rgba(0,0,0,0.15)" strokeWidth={1} />
    </Svg>
  );
}
