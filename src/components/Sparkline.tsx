import React from 'react';

interface SparklineProps {
  values: number[];
  positive?: boolean;
  width?: number;
  height?: number;
  strokeColor?: string;
}

const Sparkline: React.FC<SparklineProps> = ({
  values,
  positive = true,
  width = 88,
  height = 24,
  strokeColor,
}) => {
  if (!values || values.length < 2) {
    return null;
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const padY = 3;
  const innerH = height - padY * 2;

  const points = values
    .map((val, index) => {
      const x = (index / (values.length - 1)) * width;
      const y = padY + innerH - ((val - min) / span) * innerH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const areaPoints = `0,${height} ${points} ${width},${height}`;
  const color = strokeColor || (positive ? 'var(--up-color)' : 'var(--down-color)');

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      style={{ display: 'block', overflow: 'visible', flexShrink: 0 }}
    >
      <polygon points={areaPoints} fill={color} fillOpacity={0.12} />
      <polyline
        fill="none"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
};

export default Sparkline;
