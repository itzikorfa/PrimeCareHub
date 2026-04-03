import Svg, { Rect, Line } from 'react-native-svg';

interface Props { color: string; size: number }

export function TabletPill({ color, size }: Props) {
  const rx = size * 0.12;
  return (
    <Svg width={size} height={size * 0.6}>
      <Rect x={1} y={1} width={size - 2} height={size * 0.6 - 2} rx={rx} ry={rx} fill={color} />
      <Line
        x1={size / 2} y1={2}
        x2={size / 2} y2={size * 0.6 - 2}
        stroke="rgba(0,0,0,0.2)" strokeWidth={1.5}
      />
    </Svg>
  );
}
