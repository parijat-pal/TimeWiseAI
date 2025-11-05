'use server';

/**
 * @fileOverview AI-powered initial schedule generator.
 *
 * - generateInitialSchedule - A function that generates an optimized initial schedule.
 * - GenerateInitialScheduleInput - The input type for the generateInitialSchedule function.
 * - GenerateInitialScheduleOutput - The return type for the generateInitialSchedule function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInitialScheduleInputSchema = z.object({
  tasks: z.array(
    z.object({
      name: z.string().describe('The name of the task or course.'),
      deadline: z.string().optional().describe('The deadline for the task (ISO format).'),
      priority: z.enum(['Low', 'Medium', 'High']).describe('The priority of the task.'),
      duration: z.number().describe('The estimated duration in hours for the task.'),
    })
  ).describe('A list of tasks to schedule, with their name, deadlines, priority, and duration.'),
  preferences: z.array(
    z.object({
        name: z.string().describe("The name of the user's preference (e.g., Lunch, Workout)."),
        days: z.array(z.string()).describe("The days this preference occurs (e.g., ['Daily'], ['Monday', 'Wednesday'])."),
        startTime: z.string().describe("The start time for this preference (e.g., '12:00')."),
        endTime: z.string().describe("The end time for this preference (e.g., '13:00')."),
    })
  ).describe('A list of user preferences, representing fixed, recurring events that should not be scheduled over.'),
  currentDateTime: z.string().describe("The current date and time in 'Day, YYYY-MM-DD HH:mm' format (e.g., Thursday, 2024-07-25 15:30)."),
});
export type GenerateInitialScheduleInput = z.infer<typeof GenerateInitialScheduleInputSchema>;

const GenerateInitialScheduleOutputSchema = z.object({
  schedule: z.array(
    z.object({
      taskName: z.string().describe('The name of the scheduled task.'),
      day: z.string().describe('The day the task is scheduled for (e.g., Monday, Tuesday).'),
      startTime: z.string().describe('The start time of the scheduled task (e.g., 09:00).'),
      endTime: z.string().describe('The end time of the scheduled task (e.g., 11:00).'),
    })
  ).describe('The generated schedule of tasks.')
});
export type GenerateInitialScheduleOutput = z.infer<typeof GenerateInitialScheduleOutputSchema>;

export async function generateInitialSchedule(input: GenerateInitialScheduleInput): Promise<GenerateInitialScheduleOutput> {
  return generateInitialScheduleFlow(input);
}

const generateInitialSchedulePrompt = ai.definePrompt({
  name: 'generateInitialSchedulePrompt',
  input: {schema: GenerateInitialScheduleInputSchema},
  output: {schema: GenerateInitialScheduleOutputSchema},
  prompt: `You are an AI timetable scheduler. Your goal is to generate a conflict-free weekly schedule (Monday to Sunday) based on a list of tasks and fixed preferences provided by the user.

  **CRITICAL INSTRUCTIONS:**
  1. The current date and time is **{{currentDateTime}}**.
  2. You **MUST NOT** schedule any tasks on days or times that have already passed. The schedule must begin from this exact moment and continue until Sunday. For today, do not schedule tasks at times earlier than the current time.
  3. You must create a schedule for the current week, from Monday to Sunday.
  4. The user has provided a list of tasks, each with a name, priority, an optional deadline, and a required duration in hours.
  5. The user has also provided a list of preferences. These are FIXED, RECURRING events (like meals or workouts). You MUST NOT schedule any tasks during these preference time slots.
  6. Schedule tasks at any time of day (00:00 to 23:59), but AVOID the times blocked by user preferences.
  7. Higher priority tasks or tasks with closer deadlines should be scheduled first and given preference.
  8. The duration for each task is specified in hours. You must schedule a block of time equal to this duration. For example, a 2-hour task should be a single 2-hour block (e.g., 10:00 to 12:00).
  9. Ensure there are no overlapping tasks in the final schedule, and no tasks overlap with user preferences.
  10. Try to schedule all tasks, but it's okay to leave some unscheduled if they don't fit.
  11. Be logical with scheduling. Leave gaps between tasks and don't schedule tasks back-to-back unless it makes sense.
  12. The output should be a list of scheduled blocks, each with the task name, day, start time, and end time.

  Here are the user's fixed preferences (do not schedule tasks during these times):
  {{#each preferences}}
  - **{{name}}**: {{#each days}}{{this}}{{#unless @last}}, {{/unless}}{{/each}} from {{startTime}} to {{endTime}}
  {{/each}}

  Here are the tasks to schedule:
  {{#each tasks}}
  - **Task:** "{{name}}", **Priority:** {{priority}}, **Duration:** {{duration}} hours{{#if deadline}}, **Deadline:** {{deadline}}{{/if}}
  {{/each}}

  Now, generate an optimized and conflict-free schedule starting from today, {{currentDateTime}}, respecting all preferences. Return the schedule as a valid JSON object matching the output schema.
  `,
});

const generateInitialScheduleFlow = ai.defineFlow(
  {
    name: 'generateInitialScheduleFlow',
    inputSchema: GenerateInitialScheduleInputSchema,
    outputSchema: GenerateInitialScheduleOutputSchema,
  },
  async input => {
    const {output} = await generateInitialSchedulePrompt(input);
    return output!;
  }
);
