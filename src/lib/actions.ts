'use server';

import { generateInitialSchedule, type GenerateInitialScheduleInput } from '@/ai/flows/generate-initial-schedule';
import { regenerateScheduleBlock } from '@/ai/flows/regenerate-schedule-block';
import type { ScheduleItem, Task } from '@/lib/types';
import { z } from 'zod';
import { doc, setDoc, getFirestore } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';


const scheduleItemSchema = z.object({
  taskName: z.string(),
  day: z.string(),
  startTime: z.string(),
  endTime: z.string(),
});

const generateScheduleOutputSchema = z.object({
  schedule: z.array(scheduleItemSchema),
});

export async function generateScheduleAction(tasks: Task[]): Promise<{ success: boolean; schedule?: ScheduleItem[]; error?: string }> {
  try {
    const aiInput: GenerateInitialScheduleInput = {
      tasks: tasks.map(task => ({
        name: task.name,
        duration: task.duration,
        deadline: task.deadline,
        importance: task.importance,
        availability: task.availability.map(avail => ({
          day: avail.day,
          startTime: avail.startTime,
          endTime: avail.endTime,
        })),
      })),
    };
    
    const result = await generateInitialSchedule(aiInput);

    const validation = generateScheduleOutputSchema.safeParse(result);

    if (!validation.success) {
      console.error("AI output validation error:", validation.error);
      throw new Error("The AI returned an unexpected schedule format.");
    }
    
    const scheduleWithIds = validation.data.schedule.map(item => ({
      ...item,
      id: crypto.randomUUID(),
    }));

    return { success: true, schedule: scheduleWithIds };
  } catch (error) {
    console.error(error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred while generating the schedule.';
    return { success: false, error: errorMessage };
  }
}

export async function regenerateBlockAction(
  block: ScheduleItem,
  allTasks: Task[],
): Promise<{ success: boolean; newBlock?: ScheduleItem; error?: string }> {
  try {
    const userAvailability = allTasks.flatMap(task => task.availability)
      .reduce((acc, avail) => {
        const key = `${avail.day}: ${avail.startTime}-${avail.endTime}`;
        if (!acc.includes(key)) {
          acc.push(key);
        }
        return acc;
      }, [] as string[]).join('; ');

    const scheduleBlockDetails = `Task: "${block.taskName}", currently scheduled on ${block.day} from ${block.startTime} to ${block.endTime}.`;

    const result = await regenerateScheduleBlock({
      scheduleBlockDetails,
      userAvailability,
    });
    
    // The AI output is a string, which is brittle. Let's try to parse it.
    // E.g., "Day: Tuesday, StartTime: 14:00, EndTime: 16:00" or "Tuesday from 14:00 to 16:00"
    const dayMatch = result.regeneratedScheduleBlock.match(/(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/i);
    const timeMatches = result.regeneratedScheduleBlock.match(/(\d{2}:\d{2})/g);

    if (dayMatch && timeMatches && timeMatches.length >= 2) {
      const newBlock: ScheduleItem = {
        ...block,
        day: dayMatch[0].charAt(0).toUpperCase() + dayMatch[0].slice(1).toLowerCase(),
        startTime: timeMatches[0],
        endTime: timeMatches[1],
      };
      
      const { firestore } = initializeFirebase();
      const docRef = doc(firestore, `users/${block.userId}/scheduleBlocks/${block.id}`);
      await setDoc(docRef, newBlock, { merge: true });

      return { success: true, newBlock };
    }

    throw new Error(`Could not parse the regenerated schedule: "${result.regeneratedScheduleBlock}"`);

  } catch (error) {
    console.error(error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred while regenerating the block.';
    return { success: false, error: errorMessage };
  }
}
