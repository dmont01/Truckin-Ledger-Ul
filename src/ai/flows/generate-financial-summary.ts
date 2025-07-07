'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a financial summary from transaction records.
 *
 * - generateFinancialSummary - A function that takes a list of transaction records and returns a financial summary.
 * - GenerateFinancialSummaryInput - The input type for the generateFinancialSummary function.
 * - GenerateFinancialSummaryOutput - The return type for the generateFinancialSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TransactionRecordSchema = z.object({
  description: z.string().describe('Description of the transaction.'),
  amount: z.number().describe('The amount of the transaction.'),
  type: z.enum(['ingreso', 'gasto']).describe('Type of transaction: ingreso (income) or gasto (expense).'),
  category: z.string().describe('Category of the transaction.'),
  userId: z.string().describe('ID of the user who created the record.'),
  timestamp: z.number().describe('Timestamp of the transaction.'),
});

const GenerateFinancialSummaryInputSchema = z.object({
  records: z.array(TransactionRecordSchema).describe('An array of transaction records.'),
});
export type GenerateFinancialSummaryInput = z.infer<typeof GenerateFinancialSummaryInputSchema>;

const GenerateFinancialSummaryOutputSchema = z.object({
  summary: z.string().describe('A summary of the financial records.'),
});
export type GenerateFinancialSummaryOutput = z.infer<typeof GenerateFinancialSummaryOutputSchema>;

export async function generateFinancialSummary(input: GenerateFinancialSummaryInput): Promise<GenerateFinancialSummaryOutput> {
  return generateFinancialSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFinancialSummaryPrompt',
  input: {schema: GenerateFinancialSummaryInputSchema},
  output: {schema: GenerateFinancialSummaryOutputSchema},
  prompt: `You are a financial analyst. Generate a concise financial summary based on the following transaction records. Be specific and use the amounts provided.

Transaction Records:
{{#each records}}
  - Description: {{description}}, Amount: {{amount}}, Type: {{type}}, Category: {{category}}
{{/each}}

Summary: `,
});

const generateFinancialSummaryFlow = ai.defineFlow(
  {
    name: 'generateFinancialSummaryFlow',
    inputSchema: GenerateFinancialSummaryInputSchema,
    outputSchema: GenerateFinancialSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
