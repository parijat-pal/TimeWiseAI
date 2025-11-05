"use client";

import type { CSSProperties } from 'react';
import type { ScheduleItem } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Pencil, Wand2 } from 'lucide-react';

type ScheduleBlockProps = {
  item: ScheduleItem;
  style: CSSProperties;
  onRegenerate: () => void;
  onEdit: () => void;
};

const themeColors = [
    { bg: 'hsl(var(--chart-1) / 0.7)', border: 'hsl(var(--chart-1))' },
    { bg: 'hsl(var(--chart-2) / 0.7)', border: 'hsl(var(--chart-2))' },
    { bg: 'hsl(var(--chart-3) / 0.7)', border: 'hsl(var(--chart-3))' },
    { bg: 'hsl(var(--chart-4) / 0.7)', border: 'hsl(var(--chart-4))' },
    { bg: 'hsl(var(--chart-5) / 0.7)', border: 'hsl(var(--chart-5))' },
];

const stringToColorIndex = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash % themeColors.length);
};

export function ScheduleBlock({ item, style, onRegenerate, onEdit }: ScheduleBlockProps) {
  const color = themeColors[stringToColorIndex(item.taskName)];
  
  const blockStyle: CSSProperties = {
    ...style,
    backgroundColor: color.bg,
    borderColor: color.border,
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <div
          style={blockStyle}
          className="m-px p-2 rounded-lg border text-sm overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
        >
          <p className="font-semibold text-primary-foreground leading-tight">{item.taskName}</p>
          <p className="text-xs text-primary-foreground/80">{item.startTime} - {item.endTime}</p>
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">{item.taskName}</h4>
            <p className="text-sm text-muted-foreground">
              Scheduled on {item.day} from {item.startTime} to {item.endTime}.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={onEdit} variant="outline">
              <Pencil className="mr-2 h-4 w-4" /> Edit Task
            </Button>
            <Button onClick={onRegenerate} variant="outline">
              <Wand2 className="mr-2 h-4 w-4" /> Regenerate
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
