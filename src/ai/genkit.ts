'use server';
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {next} from '@genkit-ai/next/plugin';

export const ai = genkit({
  plugins: [googleAI(), next()],
  model: 'googleai/gemini-2.0-flash',
});
