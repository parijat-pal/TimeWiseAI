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
      availability: z
        .array(z.object({
          day: z.string().describe('The day of the week (e.g., Monday).'),
          startTime: z.string().describe('The start time of availability (e.g., 9:00).'),
          endTime: z.string().describe('The end time of availability (e.g., 17:00).'),
        }))
        .describe('The days and times the user is available to work on the task.'),
    })
  ).describe('A list of tasks to schedule, with their name, deadlines, and priority.'),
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
  ).describe('The generated schedule of tasks, with their allocated days and times.')
});
export type GenerateInitialScheduleOutput = z.infer<typeof GenerateInitialScheduleOutputSchema>;

export async function generateInitialSchedule(input: GenerateInitialScheduleInput): Promise<GenerateInitialScheduleOutput> {
  return generateInitialScheduleFlow(input);
}

const generateInitialSchedulePrompt = ai.definePrompt({
  name: 'generateInitialSchedulePrompt',
  input: {schema: GenerateInitialScheduleInputSchema},
  output: {schema: GenerateInitialScheduleOutputSchema},
  prompt: `You are an AI timetable scheduler. Your goal is to generate a conflict-free schedule based on a list of tasks provided by the user.

  **CRITICAL INSTRUCTIONS:**
  1.  You MUST schedule tasks **ONLY** within the user's specified availability for that task.
  2.  The AI should determine the duration of each task. Higher priority tasks or tasks with closer deadlines should generally be given more time and scheduled earlier.
  3.  Do not schedule tasks outside the provided availability slots.
  4.  Ensure there are no overlapping tasks in the final schedule.

  Here are the tasks to schedule:
  {{#each tasks}}
  - **Task:** "{{name}}"
    - **Priority:** {{priority}}
    {{#if deadline}}
    - **Deadline:** {{deadline}}
    {{/if}}
    - **User is available for this task during these times:**
      {{#each availability}}
      - On {{day}}, from {{startTime}} to {{endTime}}.
      {{/each}}
  {{/each}}

  Now, generate an optimized and conflict-free schedule based on these constraints. Return the schedule as a valid JSON object matching the output schema.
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
