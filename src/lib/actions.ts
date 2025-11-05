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

// Helper to get the names of the days from today to the end of the week
const getRemainingDaysOfWeek = () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = new Date();
    const todayIndex = today.getDay(); // Sunday is 0, Monday is 1, etc.
    // Assuming week starts on Monday, let's adjust for that if needed. 
    // For this purpose, a simple slice from today is sufficient.
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const todayName = dayNames[today.getDay()];
    
    // The AI needs the full week's context but should only be allowed to schedule from today onwards.
    // The prompt already handles the time, but let's give it an explicit list of valid days.
    const remainingDays = [];
    for (let i = todayIndex; i < dayNames.length; i++) {
        remainingDays.push(dayNames[i]);
    }
    // Loop back for the next week if we are not at the start of the week.
    // The calendar shows Monday-Sunday, so let's stick to the current week's remaining days.
    const weekDayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const todayWeekIndex = weekDayNames.indexOf(todayName);
    
    if (todayWeekIndex === -1 && todayName === 'Sunday') { // Handle Sunday case separately if week starts on Mon
      return ['Sunday'];
    }

    return weekDayNames.slice(todayWeekIndex);
};


export async function generateScheduleAction(data: { tasks: Task[], preferences: Preference[] }): Promise<{ success: boolean; schedule?: ScheduleItem[]; error?: string }> {
  try {
    const validatedData = actionInputSchema.safeParse(data);
    if (!validatedData.success) {
      return { success: false, error: "Invalid input data." };
    }

    const { tasks, preferences } = validatedData.data;

    // Get the current date and time and format it for the AI. Example: "Thursday, 2024-07-25 15:30"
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
