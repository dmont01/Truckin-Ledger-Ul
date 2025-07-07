
'use server';

import { generateFinancialSummary } from '@/ai/flows/generate-financial-summary';
import type { TruckEntry } from '@/types';

/**
 * Llama al flujo de IA de Genkit para generar un resumen financiero.
 * @param records - Un arreglo de registros de transacciones.
 * @returns Un objeto con el resumen o un mensaje de error.
 */
export async function getFinancialSummary(records: TruckEntry[]) {
  // Asegúrate de que los registros sean objetos planos para el flujo de IA
  const plainRecords = records.map(r => ({
    description: r.description,
    amount: r.amount,
    type: r.type,
    category: r.category,
    userId: r.userId,
    timestamp: r.timestamp.toMillis(), // Convierte el Timestamp de Firestore a número
  }));

  try {
    const result = await generateFinancialSummary({ records: plainRecords });
    return { summary: result.summary, error: null };
  } catch (error) {
    console.error('Error al generar el resumen financiero:', error);
    return { summary: null, error: 'Error al generar el resumen financiero. Por favor, inténtalo de nuevo más tarde.' };
  }
}
