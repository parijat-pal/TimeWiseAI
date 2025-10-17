'use server';

/**
 * @fileOverview This file defines a Genkit flow for regenerating a specific block in a user's schedule.
 *
 * regenerateScheduleBlock - A function that regenerates a specific schedule block using AI.
 * RegenerateScheduleBlockInput - The input type for the regenerateScheduleBlock function.
 * RegenerateScheduleBlockOutput - The return type for the regenerateScheduleBlock function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RegenerateScheduleBlockInputSchema = z.object({
  scheduleBlockDetails: z
    .string()
    .describe(
      'Details of the schedule block to regenerate, including task, duration, and current time slot.'
    ),
  userAvailability: z
    .string()
    .describe('The user available time slots for schedule regeneration'),
  newTaskDetails: z
    .string()
    .optional()
    .describe('Details about the new task, its duration and deadline.'),
});
export type RegenerateScheduleBlockInput = z.infer<
  typeof RegenerateScheduleBlockInputSchema
>;

const RegenerateScheduleBlockOutputSchema = z.object({
  regeneratedScheduleBlock: z.string().describe('The AI-optimized schedule block.'),
  reasoning: z
    .string()
    .describe('Reasoning behind schedule block change (e.g., deadline proximity'),
});
export type RegenerateScheduleBlockOutput = z.infer<
  typeof RegenerateScheduleBlockOutputSchema
>;

export async function regenerateScheduleBlock(
  input: RegenerateScheduleBlockInput
): Promise<RegenerateScheduleBlockOutput> {
  return regenerateScheduleBlockFlow(input);
}

const regenerateScheduleBlockPrompt = ai.definePrompt({
  name: 'regenerateScheduleBlockPrompt',
  input: {schema: RegenerateScheduleBlockInputSchema},
  output: {schema: RegenerateScheduleBlockOutputSchema},
  prompt: `You are an AI schedule optimizer.

  The user is requesting you to regenerate a specific block of their schedule.
  Consider their availability, any new tasks, and existing schedule block details to optimize the schedule block provided. Optimize for task completion, deadline proximity and user availability.

  User Availability: {{{userAvailability}}}
  Schedule Block Details: {{{scheduleBlockDetails}}}
  New Task Details: {{#if newTaskDetails}}{{{newTaskDetails}}}{{else}}None{{/if}}
  \n`,
});

const regenerateScheduleBlockFlow = ai.defineFlow(
  {
    name: 'regenerateScheduleBlockFlow',
    inputSchema: RegenerateScheduleBlockInputSchema,
    outputSchema: RegenerateScheduleBlockOutputSchema,
  },
  async input => {
    const {output} = await regenerateScheduleBlockPrompt(input);
    return output!;
  }
);
