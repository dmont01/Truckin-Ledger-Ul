'use server';
/**
 * @fileOverview Este archivo define un flujo de Genkit para sugerir una categoría de transacción basada en su descripción.
 *
 * - suggestCategory - Una función que toma una descripción y una lista de categorías, y devuelve la categoría más probable.
 * - SuggestCategoryInput - El tipo de entrada para la función suggestCategory.
 * - SuggestCategoryOutput - El tipo de retorno para la función suggestCategory.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestCategoryInputSchema = z.object({
  description: z.string().describe('La descripción de la transacción.'),
  categories: z.array(z.string()).describe('Una lista de las categorías disponibles.'),
});
export type SuggestCategoryInput = z.infer<typeof SuggestCategoryInputSchema>;

const SuggestCategoryOutputSchema = z.object({
    category: z.string().describe('El nombre de la categoría sugerida de la lista proporcionada. Si ninguna categoría coincide, devuelve una cadena vacía.'),
});
export type SuggestCategoryOutput = z.infer<typeof SuggestCategoryOutputSchema>;

export async function suggestCategory(input: SuggestCategoryInput): Promise<SuggestCategoryOutput> {
  return suggestCategoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestCategoryPrompt',
  input: {schema: SuggestCategoryInputSchema},
  output: {schema: SuggestCategoryOutputSchema},
  prompt: `Eres un asistente de contabilidad inteligente para camioneros. Tu tarea es categorizar una transacción basada en su descripción.

Dada la siguiente descripción de la transacción y una lista de categorías existentes, elige la categoría más apropiada de la lista.

Descripción: "{{description}}"

Categorías Disponibles:
{{#each categories}}
- {{this}}
{{/each}}

Analiza la descripción y selecciona la *mejor* categoría de la lista proporcionada. Tu objetivo es siempre encontrar la coincidencia más cercana. Si ninguna categoría es remotamente relevante, y solo en ese caso, devuelve una cadena vacía en el campo 'category'. Solo devuelve el nombre de una de las categorías proporcionadas.`,
});

const suggestCategoryFlow = ai.defineFlow(
  {
    name: 'suggestCategoryFlow',
    inputSchema: SuggestCategoryInputSchema,
    outputSchema: SuggestCategoryOutputSchema,
  },
  async (input) => {
    if (!input.description || input.categories.length === 0) {
      return { category: '' };
    }
    const {output} = await prompt(input);
    return output!;
  }
);
