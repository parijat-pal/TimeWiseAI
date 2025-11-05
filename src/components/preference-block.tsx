"use client";

import type { CSSProperties } from 'react';
import type { Preference } from '@/lib/types';
import { cn } from '@/lib/utils';

type PreferenceBlockProps = {
  item: Preference;
  style: CSSProperties;
};

export function PreferenceBlock({ item, style }: PreferenceBlockProps) {
  const blockStyle: CSSProperties = {
    ...style,
    backgroundColor: 'hsl(var(--muted))',
    borderColor: 'hsl(var(--border))',
  };

  return (
    <div
      style={blockStyle}
      className={cn(
        "m-px p-2 rounded-lg border text-sm overflow-hidden z-0",
        "flex items-center justify-center" // Center content
      )}
      title={`${item.name} (${item.startTime} - ${item.endTime})`}
    >
      <p className="font-semibold leading-tight truncate text-muted-foreground text-xs">{item.name}</p>
    </div>
  );
}
