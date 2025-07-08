'use server';

/**
 * @fileOverview Este archivo define un flujo de Genkit para generar un informe financiero detallado a partir de registros de transacciones.
 *
 * - generateFinancialSummary - Una función que toma una lista de registros de transacciones y devuelve un informe estructurado.
 * - GenerateFinancialSummaryInput - El tipo de entrada para la función generateFinancialSummary.
 * - GenerateFinancialSummaryOutput - El tipo de retorno para la función generateFinancialSummary.
 */

import { ai } from '@/ai/genkit';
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
  month: z.string().describe('El mes para el cual se está generando el informe (ej: "Julio").'),
  year: z.number().describe('El año para el cual se está generando el informe (ej: 2025).'),
});
export type GenerateFinancialSummaryInput = z.infer<typeof GenerateFinancialSummaryInputSchema>;

const CategoryBreakdownSchema = z.object({
    category: z.string().describe('El nombre de la categoría.'),
    total: z.number().describe('El monto total para esta categoría.'),
    type: z.enum(['ingreso', 'gasto']).describe('El tipo de transacción para esta categoría.'),
});

const GenerateFinancialSummaryOutputSchema = z.object({
  overallSummary: z.string().describe('Un resumen general de la situación financiera, mencionando el saldo neto.'),
  incomeAnalysis: z.string().describe('Un análisis detallado de las fuentes de ingresos.'),
  expenseAnalysis: z.string().describe('Un análisis detallado de las principales categorías de gastos.'),
  savingsPotential: z.string().describe('Recomendaciones y áreas potenciales para ahorrar dinero.'),
  categoryBreakdown: z.array(CategoryBreakdownSchema).describe('Un desglose de los montos totales por cada categoría y tipo.'),
});
export type GenerateFinancialSummaryOutput = z.infer<typeof GenerateFinancialSummaryOutputSchema>;

export async function generateFinancialSummary(input: GenerateFinancialSummaryInput): Promise<GenerateFinancialSummaryOutput> {
  return generateFinancialSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFinancialSummaryPrompt',
  model: 'googleai/gemini-2.0-flash',
  input: {schema: GenerateFinancialSummaryInputSchema},
  output: {schema: GenerateFinancialSummaryOutputSchema},
  config: {
    safetySettings: [
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
    ],
  },
  prompt: `Eres un experto analista financiero especializado en la industria del transporte por carretera en Colombia. Tu tarea es analizar los siguientes registros de transacciones para **{{month}} de {{year}}** y generar un informe financiero detallado y estructurado.

**Instrucciones:**
1.  **overallSummary:** Escribe un resumen ejecutivo claro y conciso. Comienza con el saldo neto (ingresos totales - gastos totales). Luego, resume los puntos más importantes del período.
2.  **incomeAnalysis:** Analiza las fuentes de ingresos. Si hay múltiples categorías de ingresos, compáralas. Si solo hay una, describe su importancia.
3.  **expenseAnalysis:** Identifica las 2-3 principales categorías de gastos. Describe el impacto de estos gastos en la salud financiera general.
4.  **savingsPotential:** Ofrece 1 o 2 recomendaciones prácticas y específicas para reducir costos o mejorar la rentabilidad, basándote en los gastos presentados.
5.  **categoryBreakdown:** Proporciona un desglose numérico exacto del total de ingresos y gastos para CADA categoría. No omitas ninguna.

**Registros de Transacciones:**
{{#if records}}
{{#each records}}
  - Descripción: {{description}}, Monto: {{amount}}, Tipo: {{type}}, Categoría: {{category}}
{{/each}}
{{else}}
No se proporcionaron registros de transacciones para este período.
{{/if}}

Analiza los datos y proporciona la salida en el formato JSON solicitado.`,
});

const generateFinancialSummaryFlow = ai.defineFlow(
  {
    name: 'generateFinancialSummaryFlow',
    inputSchema: GenerateFinancialSummaryInputSchema,
    outputSchema: GenerateFinancialSummaryOutputSchema,
  },
  async (input) => {
    if (!input.records || input.records.length === 0) {
      return {
        overallSummary: `No hay datos de transacciones para ${input.month} de ${input.year}. Por favor, añade algunos registros para generar un informe.`,
        incomeAnalysis: 'No hay ingresos registrados para este mes.',
        expenseAnalysis: 'No hay gastos registrados para este mes.',
        savingsPotential: 'No se pueden generar recomendaciones sin datos de gastos.',
        categoryBreakdown: [],
      };
    }
    const {output} = await prompt(input);
    return output!;
  }
);
