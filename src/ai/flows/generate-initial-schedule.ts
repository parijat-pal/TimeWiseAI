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
  availableDaysForScheduling: z.array(z.string()).describe('An explicit list of day names (e.g., ["Thursday", "Friday", "Saturday", "Sunday"]) that are valid targets for scheduling. You MUST ONLY schedule tasks on these days.'),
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
  ).describe('The generated schedule of tasks.'),
  unscheduledTasks: z.array(z.string()).describe('A list of names of tasks that could not be scheduled. If all tasks are scheduled, this should be an empty array.'),
});
export type GenerateInitialScheduleOutput = z.infer<typeof GenerateInitialScheduleOutputSchema>;

export async function generateInitialSchedule(input: GenerateInitialScheduleInput): Promise<GenerateInitialScheduleOutput> {
  return generateInitialScheduleFlow(input);
}

const generateInitialSchedulePrompt = ai.definePrompt({
  name: 'generateInitialSchedulePrompt',
  input: {schema: GenerateInitialScheduleInputSchema},
  output: {schema: GenerateInitialScheduleOutputSchema},
  prompt: `You are an AI timetable scheduler. Your goal is to generate a conflict-free weekly schedule based on a list of tasks and fixed preferences provided by the user.

  **RULE 1: YOU MUST ONLY SCHEDULE TASKS ON THE FOLLOWING DAYS: {{#each availableDaysForScheduling}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}. DO NOT schedule tasks on any other day.**
  
  **RULE 2: The current date and time is {{currentDateTime}}. You CANNOT schedule anything before this exact moment. All scheduled tasks MUST start at or after this time. For today, do not schedule tasks at times earlier than the current time.**

  **CRITICAL INSTRUCTIONS:**
  1. Adhere strictly to RULE 1 and RULE 2. No exceptions.
  2. The user has provided a list of tasks, each with a name, priority, an optional deadline, and a required duration in hours.
  3. The user has also provided a list of preferences. These are FIXED, RECURRING events (like meals or workouts). You MUST NOT schedule any tasks during these preference time slots.
  4. Schedule tasks at any time of day (00:00 to 23:59), but AVOID the times blocked by user preferences and times in the past.
  5. Higher priority tasks or tasks with closer deadlines should be scheduled first and given preference.
  6. The duration for each task is specified in hours. You must schedule a block of time equal to this duration. For example, a 2-hour task should be a single 2-hour block (e.g., 10:00 to 12:00).
  7. Ensure there are no overlapping tasks in the final schedule, and no tasks overlap with user preferences.
  8. Try to schedule all tasks. If you cannot schedule a task for any reason (e.g., no available slots), you MUST add its name to the 'unscheduledTasks' array in the output. If all tasks are scheduled, return an empty 'unscheduledTasks' array.
  9. Be logical with scheduling. Leave gaps between tasks if possible.
  10. The output must be a valid JSON object matching the output schema, including both the 'schedule' and 'unscheduledTasks' fields.

  Here are the user's fixed preferences (do not schedule tasks during these times):
  {{#each preferences}}
  - **{{name}}**: {{#each days}}{{this}}{{#unless @last}}, {{/unless}}{{/each}} from {{startTime}} to {{endTime}}
  {{/each}}

  Here are the tasks to schedule:
  {{#each tasks}}
  - **Task:** "{{name}}", **Priority:** {{priority}}, **Duration:** {{duration}} hours{{#if deadline}}, **Deadline:** {{deadline}}{{/if}}
  {{/each}}

  Now, generate an optimized and conflict-free schedule starting from today, {{currentDateTime}}, respecting all rules. Remember, you can only schedule on these days: {{#each availableDaysForScheduling}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}.
  Return the schedule and any unscheduled tasks as a valid JSON object matching the output schema.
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
