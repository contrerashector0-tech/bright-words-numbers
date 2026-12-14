import Svg, { Circle, Ellipse, Path, Polygon, Rect } from 'react-native-svg';

export function ShapePicture({ shape, size = 150, color = '#2474A6', filled = true }: { shape: string; size?: number; color?: string; filled?: boolean }) {
  const paint = { fill: filled ? '#D8EEFB' : 'none', stroke: color, strokeWidth: 4, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 160 160" accessible={false} aria-hidden>
      {shape === 'square' && <Rect x="25" y="25" width="110" height="110" {...paint} />}
      {shape === 'triangle' && <Polygon points="80,18 145,136 15,136" {...paint} />}
      {shape === 'circle' && <Circle cx="80" cy="80" r="59" {...paint} />}
      {shape === 'rectangle' && <Rect x="12" y="40" width="136" height="80" {...paint} />}
      {shape === 'oval' && <Ellipse cx="80" cy="80" rx="68" ry="43" {...paint} />}
      {shape === 'heart' && <Path d="M80 139 C58 120 15 89 15 53 C15 15 63 13 80 46 C97 13 145 15 145 53 C145 89 102 120 80 139 Z" {...paint} />}
      {shape === 'star' && <Polygon points="80,13 99,57 147,61 111,93 122,141 80,116 38,141 49,93 13,61 61,57" {...paint} />}
    </Svg>
  );
}
