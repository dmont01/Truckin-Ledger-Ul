
'use server';

import { generateFinancialSummary, type GenerateFinancialSummaryInput } from '@/ai/flows/generate-financial-summary';
import { suggestCategory, type SuggestCategoryInput } from '@/ai/flows/suggest-category';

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

/**
 * Llama al flujo de IA de Genkit para sugerir una categoría.
 * @param input - Un objeto que contiene la descripción y las categorías.
 * @returns Un objeto con la categoría sugerida o un mensaje de error.
 */
export async function getCategorySuggestion(input: SuggestCategoryInput) {
  try {
    const result = await suggestCategory(input);
    return { suggestion: result, error: null };
  } catch (error) {
    console.error('Error al obtener la sugerencia de categoría:', error);
    // No molestamos al usuario con este error, simplemente fallamos silenciosamente.
    return { suggestion: null, error: 'Error al obtener la sugerencia.' };
  }
}
