'use server';

import { generateInitialSchedule, type GenerateInitialScheduleInput } from '@/ai/flows/generate-initial-schedule';
import type { ScheduleItem, Task, Preference } from '@/lib/types';
import { z } from 'zod';
import { format } from 'date-fns';

const scheduleItemSchema = z.object({
  taskName: z.string(),
  day: z.string(),
  startTime: z.string(),
  endTime: z.string(),
});

const generateScheduleOutputSchema = z.object({
  schedule: z.array(scheduleItemSchema),
  unscheduledTasks: z.array(z.string()).optional(),
});

const actionInputSchema = z.object({
  tasks: z.array(z.any()), // Keep lightweight for server action
  preferences: z.array(z.any()),
});

// Helper to get the names of the days from today to the end of the week
const getRemainingDaysOfWeek = () => {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = new Date();
    const todayIndex = today.getDay();
    
    const remainingDays = [];
    for (let i = 0; i < 7; i++) {
        const nextDayIndex = (todayIndex + i) % 7;
        remainingDays.push(dayNames[nextDayIndex]);
    }
    return remainingDays;
};


export async function generateScheduleAction(data: { tasks: Task[], preferences: Preference[] }): Promise<{ success: boolean; schedule?: ScheduleItem[]; unscheduledTasks?: string[]; error?: string }> {
  try {
    const validatedData = actionInputSchema.safeParse(data);
    if (!validatedData.success) {
      return { success: false, error: "Invalid input data." };
    }

    const { tasks, preferences } = validatedData.data;

    const currentDateTime = format(new Date(), "eeee, yyyy-MM-dd HH:mm");
    const availableDays = getRemainingDaysOfWeek();

    const aiInput: GenerateInitialScheduleInput = {
      tasks: tasks.map(task => ({
        name: task.name,
        deadline: task.deadline,
        priority: task.priority,
        duration: task.duration,
      })),
      preferences: preferences.map(p => ({
        name: p.name,
        days: p.days,
        startTime: p.startTime,
        endTime: p.endTime,
      })),
      currentDateTime: currentDateTime,
      availableDaysForScheduling: availableDays,
    };
    
    const result = await generateInitialSchedule(aiInput);

    const validation = generateScheduleOutputSchema.safeParse(result);

    if (!validation.success) {
      console.error("AI output validation error:", validation.error.flatten());
      throw new Error("The AI returned an unexpected schedule format.");
    }
    
    const scheduleWithIds = validation.data.schedule.map(item => ({
      ...item,
      id: `${item.taskName}_${item.day}_${item.startTime}`,
    }));

    return { 
      success: true, 
      schedule: scheduleWithIds,
      unscheduledTasks: validation.data.unscheduledTasks,
    };
  } catch (error) {
    console.error(error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred while generating the schedule.';
    return { success: false, error: errorMessage };
  }
}
