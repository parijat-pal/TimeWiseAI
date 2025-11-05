'use server';

import { generateInitialSchedule, type GenerateInitialScheduleInput } from '@/ai/flows/generate-initial-schedule';
import type { ScheduleItem, Task, Availability } from '@/lib/types';
import { z } from 'zod';

const scheduleItemSchema = z.object({
  taskName: z.string(),
  day: z.string(),
  startTime: z.string(),
  endTime: z.string(),
});

const generateScheduleOutputSchema = z.object({
  schedule: z.array(scheduleItemSchema),
});

export async function generateScheduleAction(data: { tasks: Task[], availability: Availability[] }): Promise<{ success: boolean; schedule?: ScheduleItem[]; error?: string }> {
  try {
    const aiInput: GenerateInitialScheduleInput = {
      tasks: data.tasks.map(task => ({
        name: task.name,
        deadline: task.deadline,
        priority: task.priority,
      })),
      // Pass the user's selected availability slots to the AI
      availability: data.availability.map(avail => ({
        day: avail.day,
        startTime: avail.startTime,
        endTime: avail.endTime,
      })),
    };
    
    const result = await generateInitialSchedule(aiInput);

    const validation = generateScheduleOutputSchema.safeParse(result);

    if (!validation.success) {
      console.error("AI output validation error:", validation.error);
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
