/**
 * Reglas de negocio puras (Matching, Cálculos)
 */

export * from './normalization';

export function calculateBaselineIEDMT(co2: number | null, co2IsMissing: boolean): number {
  // Si falta CO2, aplicar el escenario conservador máximo (14.75%)
  if (co2IsMissing || co2 === null || co2 > 200) {
    return 14.75;
  }
  if (co2 <= 120) return 0;
  if (co2 <= 160) return 4.75;
  if (co2 <= 200) return 9.75;
  return 14.75; // default fallback
}
