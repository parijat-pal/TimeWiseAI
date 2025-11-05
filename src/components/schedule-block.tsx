"use client";

import type { CSSProperties } from 'react';
import type { ScheduleItem } from '@/lib/types';

type ScheduleBlockProps = {
  item: ScheduleItem;
  style: CSSProperties;
  onClick: () => void;
};

const themeColors = [
    { bg: 'hsl(var(--chart-1) / 0.8)', text: 'hsl(var(--primary-foreground))', border: 'hsl(var(--chart-1))' },
    { bg: 'hsl(var(--chart-2) / 0.8)', text: 'hsl(var(--primary-foreground))', border: 'hsl(var(--chart-2))' },
    { bg: 'hsl(var(--chart-3) / 0.8)', text: 'hsl(var(--card-foreground))', border: 'hsl(var(--chart-3))' },
    { bg: 'hsl(var(--chart-4) / 0.8)', text: 'hsl(var(--primary-foreground))', border: 'hsl(var(--chart-4))' },
    { bg: 'hsl(var(--chart-5) / 0.8)', text: 'hsl(var(--primary-foreground))', border: 'hsl(var(--chart-5))' },
];

const stringToColorIndex = (str: string) => {
  if (str === 'Available') return -1; // Special case for availability blocks
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash % themeColors.length);
};

export function ScheduleBlock({ item, style, onClick }: ScheduleBlockProps) {
  const colorIndex = stringToColorIndex(item.taskName);
  
  if (colorIndex === -1) {
    // This is an availability block, which is handled by the background selection color
    return null;
  }

  const color = themeColors[colorIndex];
  
  const blockStyle: CSSProperties = {
    ...style,
    backgroundColor: color.bg,
    color: color.text,
    borderColor: color.border,
  };

  return (
    <div
      style={blockStyle}
      className="m-px p-2 rounded-lg border text-sm overflow-hidden cursor-pointer hover:opacity-90 transition-opacity z-10"
      title={`${item.taskName} (${item.startTime} - ${item.endTime})`}
      onClick={onClick}
    >
      <p className="font-semibold leading-tight truncate">{item.taskName}</p>
      <p className="text-xs opacity-80">{item.startTime} - {item.endTime}</p>
    </div>
  );
}
