"use client";

import React, { useState, useMemo, useCallback } from 'react';
import type { ScheduleItem, Availability } from "@/lib/types";
import { ScheduleBlock } from "./schedule-block";
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

type ScheduleViewProps = {
  schedule: ScheduleItem[];
  availability: Availability[];
  setAvailability: (availability: Availability[]) => void;
  isLoading: boolean;
};

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const timeSlots = Array.from({ length: 17 * 2 }, (_, i) => {
  const hour = 7 + Math.floor(i / 2);
  const minute = i % 2 === 0 ? '00' : '30';
  return `${hour.toString().padStart(2, '0')}:${minute}`;
}); // 7am to 11:30pm in 30-min intervals

const slotToGridRow = (time: string): number => {
  const [hour, minute] = time.split(':').map(Number);
  return (hour - 7) * 2 + (minute / 30) + 1;
};

const gridRowToSlot = (row: number): { day: string, time: string } | null => {
  const dayIndex = Math.floor((row - 1) / (timeSlots.length + 1)) -1;
  const timeIndex = (row - 1) % (timeSlots.length + 1) -1;

  if (dayIndex < 0 || timeIndex < 0 || dayIndex >= days.length || timeIndex >= timeSlots.length) {
    return null;
  }
  return { day: days[dayIndex], time: timeSlots[timeIndex] };
}

const getNextSlot = (time: string) => {
  const [hour, minute] = time.split(':').map(Number);
  if (minute === 30) {
    return `${(hour + 1).toString().padStart(2, '0')}:00`;
  }
  return `${hour.toString().padStart(2, '0')}:30`;
};

export function ScheduleView({ schedule, availability, setAvailability, isLoading }: ScheduleViewProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selection, setSelection] = useState<Set<string>>(new Set());

  const gridStyle = useMemo(() => ({
    gridTemplateRows: `auto repeat(${timeSlots.length}, 35px)`,
    gridTemplateColumns: '60px repeat(7, 1fr)',
  }), []);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    if ((e.target as HTMLElement).dataset.slot) {
      setIsDragging(true);
      setSelection(new Set([(e.target as HTMLElement).dataset.slot]));
    }
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging && (e.target as HTMLElement).dataset.slot) {
      const newSelection = new Set(selection);
      newSelection.add((e.target as HTMLElement).dataset.slot as string);
      setSelection(newSelection);
    }
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);

    const newAvailabilities: Availability[] = Array.from(selection).map(slotId => {
      const [day, time] = slotId.split('_');
      return {
        id: slotId,
        day,
        startTime: time,
        endTime: getNextSlot(time),
      };
    });
    
    // Merge with existing and remove duplicates
    const combined = [...availability, ...newAvailabilities];
    const unique = Array.from(new Set(combined.map(a => a.id)))
      .map(id => combined.find(a => a.id === id)!);

    setAvailability(unique);
    setSelection(new Set());
  };
  
  const availabilitySet = useMemo(() => new Set(availability.map(a => a.id)), [availability]);

  const displayedSchedule = useMemo(() => {
    return [...schedule, ...availability.filter(a => !schedule.find(s => s.id.startsWith(a.id))).map(a => ({
        id: a.id,
        taskName: 'Available',
        day: a.day,
        startTime: a.startTime,
        endTime: a.endTime,
    }))]
  }, [schedule, availability]);

  return (
    <div className="flex-grow p-4 md:p-6 overflow-hidden relative" onMouseUp={handleMouseUp}>
      {isLoading && (
        <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-20 rounded-lg">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      )}
      <div className='overflow-auto h-full' onMouseDown={handleMouseDown} onMouseEnter={handleMouseEnter} >
        <div className="grid relative" style={gridStyle}>
          {/* Top-left empty corner */}
          <div className="col-start-1 row-start-1 sticky top-0 bg-background z-10"></div>
          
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
          {days.map((day, index) => (
            <div
              key={day}
              className="col-start-2 text-center font-semibold py-2 sticky top-0 bg-background z-10 border-b"
              style={{ gridColumnStart: index + 2 }}
            >
              <span className="hidden md:inline">{day}</span>
              <span className="md:hidden">{day.substring(0,3)}</span>
            </div>
          ))}
          
          {/* Grid cells */}
          {days.map((day, dayIndex) => 
            timeSlots.map((time, timeIndex) => {
              const slotId = `${day}_${time}`;
              const isSelected = selection.has(slotId) || availabilitySet.has(slotId);
              return (
                <div
                  key={slotId}
                  data-slot={slotId}
                  className={cn(
                    "border-r border-b border-border/50",
                    timeIndex % 2 !== 0 && "border-dashed",
                    isSelected && "bg-primary/20"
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
            const dayIndex = days.indexOf(item.day);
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
