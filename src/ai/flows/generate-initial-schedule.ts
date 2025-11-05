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
    })
  ).describe('A list of tasks to schedule, with their name, deadlines, and priority.'),
  availability: z.array(z.object({
    day: z.string().describe('The day of the week (e.g., Monday).'),
    startTime: z.string().describe('The start time of an available 30-minute slot (e.g., 09:00).'),
    endTime: z.string().describe('The end time of an available 30-minute slot (e.g., 09:30).'),
  })).describe('A list of all the 30-minute time slots when the user is available.'),
});
export type GenerateInitialScheduleInput = z.infer<typeof GenerateInitialScheduleInputSchema>;

const GenerateInitialScheduleOutputSchema = z.object({
  schedule: z.array(
    z.object({
      taskName: z.string().describe('The name of the scheduled task.'),
      day: z.string().describe('The day the task is scheduled for.'),
      startTime: z.string().describe('The start time of the scheduled task.'),
      endTime: z.string().describe('The end time of the scheduled task.'),
    })
  ).describe('The generated schedule of tasks. You can combine consecutive 30-minute slots for a single task.')
});
export type GenerateInitialScheduleOutput = z.infer<typeof GenerateInitialScheduleOutputSchema>;

export async function generateInitialSchedule(input: GenerateInitialScheduleInput): Promise<GenerateInitialScheduleOutput> {
  return generateInitialScheduleFlow(input);
}

const generateInitialSchedulePrompt = ai.definePrompt({
  name: 'generateInitialSchedulePrompt',
  input: {schema: GenerateInitialScheduleInputSchema},
  output: {schema: GenerateInitialScheduleOutputSchema},
  prompt: `You are an AI timetable scheduler. Your goal is to generate a conflict-free schedule based on a list of tasks and a list of available time slots provided by the user.

  **CRITICAL INSTRUCTIONS:**
  1.  You MUST schedule tasks **ONLY** within the user's specified availability slots. The 'availability' array contains every single 30-minute block the user is free.
  2.  You can and **SHOULD** combine multiple consecutive 30-minute slots to create longer blocks for a single task. The duration of each task should be determined by the AI based on its priority and deadline.
  3.  Higher priority tasks or tasks with closer deadlines should generally be given more time and scheduled earlier.
  4.  Do not schedule tasks outside the provided availability slots.
  5.  Ensure there are no overlapping tasks in the final schedule.
  6.  Try to fill as many of the available slots as possible, but it's okay to leave some empty if not all tasks fit.

  Here are the tasks to schedule:
  {{#each tasks}}
  - **Task:** "{{name}}", **Priority:** {{priority}}{{#if deadline}}, **Deadline:** {{deadline}}{{/if}}
  {{/each}}

  Here is the user's complete availability:
  {{#each availability}}
  - {{day}} from {{startTime}} to {{endTime}}
  {{/each}}

  Now, generate an optimized and conflict-free schedule. Group consecutive time slots for tasks where it makes sense. Return the schedule as a valid JSON object matching the output schema.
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
