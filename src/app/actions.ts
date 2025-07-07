
'use server';

import { generateFinancialSummary } from '@/ai/flows/generate-financial-summary';
import type { TruckEntry } from '@/types';

/**
 * Calls the Genkit AI flow to generate a financial summary.
 * @param records - An array of truck entry records.
 * @returns An object with the summary or an error message.
 */
export async function getFinancialSummary(records: TruckEntry[]) {
  // Ensure records are plain objects for the AI flow
  const plainRecords = records.map(r => ({
    description: r.description,
    amount: r.amount,
    type: r.type,
    category: r.category,
    userId: r.userId,
    timestamp: r.timestamp.toMillis(), // Convert Firestore Timestamp to number
  }));

  try {
    const result = await generateFinancialSummary({ records: plainRecords });
    return { summary: result.summary, error: null };
  } catch (error) {
    console.error('Error generating financial summary:', error);
    return { summary: null, error: 'Failed to generate financial summary. Please try again later.' };
  }
}
