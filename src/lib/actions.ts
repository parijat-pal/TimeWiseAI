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
});

const actionInputSchema = z.object({
  tasks: z.array(z.any()), // Keep lightweight for server action
  preferences: z.array(z.any()),
});

export async function generateScheduleAction(data: { tasks: Task[], preferences: Preference[] }): Promise<{ success: boolean; schedule?: ScheduleItem[]; error?: string }> {
  try {
    const validatedData = actionInputSchema.safeParse(data);
    if (!validatedData.success) {
      return { success: false, error: "Invalid input data." };
    }

    const { tasks, preferences } = validatedData.data;

    // Get the current date and time and format it for the AI. Example: "Thursday, 2024-07-25 15:30"
    const currentDateTime = format(new Date(), "eeee, yyyy-MM-dd HH:mm");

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
    };
    
    const result = await generateInitialSchedule(aiInput);

    const validation = generateScheduleOutputSchema.safeParse(result);

    if (!validation.success) {
      console.error("AI output validation error:", validation.error.flatten());
      throw new Error("The AI returned an unexpected schedule format.");
    }
    
    // The ID can be a combination of task, day, and time to be unique
    const scheduleWithIds = validation.data.schedule.map(item => ({
      ...item,
      id: `${item.taskName}_${item.day}_${item.startTime}`,
    }));

    return { success: true, schedule: scheduleWithIds };
  } catch (error) {
    console.error(error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred while generating the schedule.';
    return { success: false, error: errorMessage };
  }
}
