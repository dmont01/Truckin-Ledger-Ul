'use server';

import {
  generateFinancialSummary,
  type GenerateFinancialSummaryInput,
} from '@/ai/flows/generate-financial-summary';
import {
  suggestCategory,
  type SuggestCategoryInput,
} from '@/ai/flows/suggest-category';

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
    return {
      report: null,
      error:
        'Error al generar el resumen financiero. Por favor, inténtalo de nuevo más tarde.',
    };
  }
}

/**
 * Llama al flujo de IA de Genkit para sugerir una categoría de transacción.
 * @param input - Un objeto que contiene la descripción y las categorías disponibles.
 * @returns Un objeto con la categoría sugerida o un mensaje de error.
 */
export async function getCategorySuggestion(input: SuggestCategoryInput) {
  try {
    const result = await suggestCategory(input);
    return { category: result.category, error: null };
  } catch (error) {
    console.error('Error al sugerir la categoría:', error);
    return {
      category: null,
      error:
        'Error al sugerir la categoría. Por favor, inténtalo de nuevo más tarde.',
    };
  }
}
