'use server';

/**
 * @fileOverview Este archivo define un flujo de Genkit para generar un resumen financiero a partir de registros de transacciones.
 *
 * - generateFinancialSummary - Una función que toma una lista de registros de transacciones y devuelve un resumen financiero.
 * - GenerateFinancialSummaryInput - El tipo de entrada para la función generateFinancialSummary.
 * - GenerateFinancialSummaryOutput - El tipo de retorno para la función generateFinancialSummary.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TransactionRecordSchema = z.object({
  description: z.string().describe('Descripción de la transacción.'),
  amount: z.number().describe('El monto de la transacción.'),
  type: z.enum(['ingreso', 'gasto']).describe('Tipo de transacción: ingreso o gasto.'),
  category: z.string().describe('Categoría de la transacción.'),
  userId: z.string().describe('ID del usuario que creó el registro.'),
  timestamp: z.number().describe('Fecha y hora de la transacción.'),
});

const GenerateFinancialSummaryInputSchema = z.object({
  records: z.array(TransactionRecordSchema).describe('Un arreglo de registros de transacciones.'),
});
export type GenerateFinancialSummaryInput = z.infer<typeof GenerateFinancialSummaryInputSchema>;

const GenerateFinancialSummaryOutputSchema = z.object({
  summary: z.string().describe('Un resumen de los registros financieros.'),
});
export type GenerateFinancialSummaryOutput = z.infer<typeof GenerateFinancialSummaryOutputSchema>;

export async function generateFinancialSummary(input: GenerateFinancialSummaryInput): Promise<GenerateFinancialSummaryOutput> {
  return generateFinancialSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFinancialSummaryPrompt',
  input: {schema: GenerateFinancialSummaryInputSchema},
  output: {schema: GenerateFinancialSummaryOutputSchema},
  prompt: `Eres un analista financiero. Genera un resumen financiero conciso basado en los siguientes registros de transacciones. Sé específico y utiliza los montos proporcionados.

Registros de Transacciones:
{{#each records}}
  - Descripción: {{description}}, Monto: {{amount}}, Tipo: {{type}}, Categoría: {{category}}
{{/each}}

Resumen: `,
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
