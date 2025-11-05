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
  prompt: `You are an AI timetable scheduler. Your goal is to generate a conflict-free weekly schedule (Monday to Sunday) based on a list of tasks provided by the user.

  **CRITICAL INSTRUCTIONS:**
  1. You must create a schedule for a standard week, from Monday to Sunday.
  2. The user has provided a list of tasks, each with a name, priority, an optional deadline, and a required duration in hours.
  3. Schedule tasks between 8:00 AM and 10:00 PM.
  4. Higher priority tasks or tasks with closer deadlines should be scheduled first and given preference.
  5. The duration for each task is specified in hours. You must schedule a block of time equal to this duration. For example, a 2-hour task should be a single 2-hour block (e.g., 10:00 to 12:00).
  6. Ensure there are no overlapping tasks in the final schedule.
  7. Try to schedule all tasks, but it's okay to leave some unscheduled if they don't fit.
  8. Be logical with scheduling. Leave gaps between tasks and don't schedule tasks back-to-back unless it makes sense.
  9. The output should be a list of scheduled blocks, each with the task name, day, start time, and end time.

  Here are the tasks to schedule:
  {{#each tasks}}
  - **Task:** "{{name}}", **Priority:** {{priority}}, **Duration:** {{duration}} hours{{#if deadline}}, **Deadline:** {{deadline}}{{/if}}
  {{/each}}

  Now, generate an optimized and conflict-free schedule. Return the schedule as a valid JSON object matching the output schema.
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
