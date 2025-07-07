
'use server';

import { generateFinancialSummary, type GenerateFinancialSummaryInput } from '@/ai/flows/generate-financial-summary';

/**
 * Llama al flujo de IA de Genkit para generar un resumen financiero.
 * @param input - Un objeto que contiene los registros, el mes y el año.
 * @returns Un objeto con el resumen o un mensaje de error.
 */
export async function getFinancialSummary(input: GenerateFinancialSummaryInput) {
  try {
    const result = await generateFinancialSummary(input);
    return { report: result, error: null };
  } catch (error) {
    console.error('Error al generar el resumen financiero:', error);
    return { report: null, error: 'Error al generar el resumen financiero. Por favor, inténtalo de nuevo más tarde.' };
  }
}
