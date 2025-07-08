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
    category: z.string().describe('La categoría seleccionada. DEBE ser una de las cadenas exactas de la lista de categorías proporcionada.'),
});
export type SuggestCategoryOutput = z.infer<typeof SuggestCategoryOutputSchema>;

export async function suggestCategory(input: SuggestCategoryInput): Promise<SuggestCategoryOutput> {
  return suggestCategoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestCategoryPrompt',
  model: 'googleai/gemini-2.0-flash',
  input: {schema: SuggestCategoryInputSchema},
  output: {schema: SuggestCategoryOutputSchema},
  config: {
    safetySettings: [
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
    ],
  },
  prompt: `Eres un asistente de contabilidad experto. Tu única tarea es clasificar una transacción en una de las categorías proporcionadas.

**Instrucción Crítica:** Debes seleccionar la categoría más relevante de la siguiente lista para la descripción dada. Tu respuesta DEBE SER *EXACTAMENTE* una de las cadenas de la lista. No inventes nuevas categorías. No modifiques las existentes.

**Descripción de la Transacción:**
"{{description}}"

**Lista de Categorías Disponibles:**
{{#each categories}}
- {{this}}
{{/each}}

Analiza la descripción y devuelve únicamente el nombre de la categoría que mejor coincida en el formato JSON solicitado.`,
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
