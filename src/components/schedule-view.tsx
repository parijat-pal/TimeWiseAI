
"use client";

import React, { useMemo, useState, useEffect } from 'react';
import { startOfWeek, addDays, format, isToday } from 'date-fns';
import type { ScheduleItem } from "@/lib/types";
import { ScheduleBlock } from "./schedule-block";
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

type ScheduleViewProps = {
  schedule: ScheduleItem[];
  isLoading: boolean;
};

const timeSlots = Array.from({ length: 17 * 2 }, (_, i) => {
  const hour = 7 + Math.floor(i / 2);
  const minute = i % 2 === 0 ? '00' : '30';
  return `${hour.toString().padStart(2, '0')}:${minute}`;
}); // 7am to 11:30pm in 30-min intervals

const slotToGridRow = (time: string): number => {
  const [hour, minute] = time.split(':').map(Number);
  // Handle times outside the 7am-11:30pm range gracefully
  if (hour < 7) return 1;
  return (hour - 7) * 2 + (minute / 30) + 1;
};

export function ScheduleView({ schedule, isLoading }: ScheduleViewProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const { weekDates, dayNames } = useMemo(() => {
    // This will only run on the client, so `new Date()` is safe.
    const today = new Date();
    const startOfTheWeek = startOfWeek(today, { weekStartsOn: 1 }); // weekStartsOn: 1 for Monday
    const dates = Array.from({ length: 7 }).map((_, i) => addDays(startOfTheWeek, i));
    return {
      weekDates: dates,
      dayNames: dates.map(date => format(date, 'EEEE')),
    };
  }, []);

  const gridStyle = useMemo(() => ({
    gridTemplateRows: `auto repeat(${timeSlots.length}, 35px)`,
    gridTemplateColumns: '60px repeat(7, 1fr)',
  }), []);

  if (!isClient) {
    // Render a loading state or nothing on the server to prevent hydration mismatch
    return (
      <div className="flex-grow p-4 md:p-6 overflow-hidden relative">
        <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-20 rounded-lg">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-grow p-4 md:p-6 overflow-hidden relative">
      {isLoading && (
        <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-20 rounded-lg">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      )}
      <div className='overflow-auto h-full'>
        <div className="grid relative" style={gridStyle}>
          {/* Top-left empty corner */}
          <div className="col-start-1 row-start-1 sticky top-0 bg-background z-20"></div>
          
          {/* Time column */}
          {timeSlots.map((time, index) => (
             (index % 2 === 0) && <div
              key={time}
              className="row-start-2 text-right text-xs text-muted-foreground pr-2 relative -top-2"
              style={{ gridRow: index + 2 }}
            >
              {time.split(':')[0]}:00
            </div>
          ))}

          {/* Day columns headers */}
          {weekDates.map((date, index) => {
            const dayName = dayNames[index];
            return (
              <div
                key={dayName}
                className="col-start-2 text-center py-2 sticky top-0 bg-background z-20 border-b"
                style={{ gridColumnStart: index + 2 }}
              >
                <span className="text-sm text-muted-foreground md:hidden">{format(date, 'EEE')}</span>
                <span className="text-sm text-muted-foreground hidden md:inline">{dayName}</span>
                <p className={cn(
                  "text-lg md:text-xl font-bold",
                  isToday(date) && "text-primary"
                )}>
                  {format(date, 'd')}
                </p>
              </div>
            );
          })}
          
          {/* Grid cells */}
          {dayNames.map((day, dayIndex) => 
            timeSlots.map((time, timeIndex) => {
              const slotId = `${day}_${time}`;
              return (
                <div
                  key={slotId}
                  data-slot={slotId}
                  className={cn(
                    "border-r border-b border-border/50",
                    timeIndex % 2 !== 0 && "border-dashed",
                  )}
                  style={{
                    gridColumn: dayIndex + 2,
                    gridRow: timeIndex + 2
                  }}
                ></div>
              );
            })
          )}

          {/* Schedule Blocks */}
          {schedule.map((item) => {
            const dayIndex = dayNames.indexOf(item.day);
            if (dayIndex === -1) return null;

            const startRow = slotToGridRow(item.startTime);
            const endRow = slotToGridRow(item.endTime);

            return (
              <ScheduleBlock
                key={item.id}
                item={item}
                style={{
                  gridColumnStart: dayIndex + 2,
                  gridRowStart: startRow + 1,
                  gridRowEnd: endRow + 1,
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
