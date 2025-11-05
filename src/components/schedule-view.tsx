"use client";

import { useMemo } from 'react';
import type { ScheduleItem, Task } from "@/lib/types";
import { ScheduleBlock } from "./schedule-block";
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

type ScheduleViewProps = {
  schedule: ScheduleItem[];
  onRegenerateBlock: (block: ScheduleItem) => void;
  onEditBlock: (block: ScheduleItem) => void;
  isLoading: boolean;
};

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const timeSlots = Array.from({ length: 17 }, (_, i) => {
  const hour = i + 7;
  return `${hour.toString().padStart(2, '0')}:00`;
}); // 7am to 11pm

const timeToGridRow = (time: string): number => {
  const [hour, minute] = time.split(':').map(Number);
  const startHour = 7;
  const row = (hour - startHour) * 2 + (minute / 30) + 1;
  return row;
};

export function ScheduleView({ schedule, onRegenerateBlock, onEditBlock, isLoading }: ScheduleViewProps) {
  const gridStyle = useMemo(() => ({
    gridTemplateRows: `repeat(${timeSlots.length * 2 - 1}, minmax(25px, 1fr))`,
    gridTemplateColumns: '50px repeat(7, 1fr)',
  }), []);

  return (
    <div className="bg-card p-4 rounded-lg shadow-lg relative h-[calc(100vh-12rem)] flex flex-col">
        {isLoading && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-20 rounded-lg">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        )}
      <div className='overflow-auto'>
        <div className="grid gap-x-2 relative" style={gridStyle}>
          {/* Time column */}
          <div className="col-start-1 row-start-1 sticky top-0 bg-card z-10"></div>
          {timeSlots.map((time, index) => (
            <div
              key={time}
              className="col-start-1 text-right text-xs text-muted-foreground pr-2"
              style={{ gridRow: index * 2 + 1 }}
            >
              {time}
            </div>
          ))}

          {/* Day columns headers */}
          {days.map((day, index) => (
            <div
              key={day}
              className="col-start-2 text-center font-semibold py-2 sticky top-0 bg-card z-10 border-b"
              style={{ gridColumnStart: index + 2 }}
            >
              <span className="hidden md:inline">{day}</span>
              <span className="md:hidden">{day.substring(0,3)}</span>
            </div>
          ))}
          
          {/* Grid lines */}
          {Array.from({ length: days.length * (timeSlots.length * 2) }).map((_, i) => (
              <div key={i} className={cn("border-r border-b", (i+1) % 2 !== 0 && "border-dashed")}></div>
          ))}


          {/* Schedule Blocks */}
          {schedule.map((item) => {
            const dayIndex = days.indexOf(item.day);
            if (dayIndex === -1) return null;

            const startRow = timeToGridRow(item.startTime);
            const endRow = timeToGridRow(item.endTime);

            return (
              <ScheduleBlock
                key={item.id}
                item={item}
                style={{
                  gridColumnStart: dayIndex + 2,
                  gridRowStart: startRow,
                  gridRowEnd: endRow,
                }}
                onRegenerate={() => onRegenerateBlock(item)}
                onEdit={() => onEditBlock(item)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
