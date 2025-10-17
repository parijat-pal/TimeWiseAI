import { config } from 'dotenv';
config();

import '@/ai/flows/generate-initial-schedule.ts';
import '@/ai/flows/regenerate-schedule-block.ts';