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
      duration: z.number().describe('The estimated duration of the task in hours.'),
      deadline: z.string().optional().describe('The deadline for the task (ISO format).'),
      importance: z.number().describe('The importance of the task on a scale of 1-10.'),
      availability: z
        .array(z.object({
          day: z.string().describe('The day of the week (e.g., Monday).'),
          startTime: z.string().describe('The start time of availability (e.g., 9:00).'),
          endTime: z.string().describe('The end time of availability (e.g., 17:00).'),
        }))
        .describe('The days and times the user is available to work on the task.'),
    })
  ).describe('A list of tasks to schedule, with their name, duration, deadlines, and importance.'),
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
  prompt: `You are an AI timetable scheduler that generates conflict-free timetables optimized for user inputs.

  Consider the following tasks with their durations in hours, deadlines, importance, and availability:
  {{#each tasks}}
  - Task: {{name}}, Duration: {{duration}}, Deadline: {{deadline}}, Importance: {{importance}}, Availability: {{availability}}
  {{/each}}

  Generate an optimized schedule that respects deadlines, maximizes importance-weighted task completion, and adheres to availability.
  Return the schedule in JSON format.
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
