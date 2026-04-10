import { ProfitFlag } from '@car-import/types';

export interface MarketReferenceResult {
    localPrice: number;
    dataSource: string;
    grossSavings: number;
    netSavings: number;
    profitMarginPercent: number;
    profitFlag: ProfitFlag;
}

/**
 * MOCK: Algoritmo heurístico temporal para estimar el precio en España de un vehículo importado.
 * Como aún no tenemos datos reales de Coches.net scrapeados, simulamos un valor de mercado
 * aproximado asumiendo que en España el coche similar es un 25% más caro de media que en origen.
 * Este supuesto se sustituirá por reglas de matching complejas más adelante.
 */
export function estimateMockLocalPrice(priceOrigin: number): number {
    return priceOrigin * 1.25; 
}

/**
 * Calcula el ahorro neto, bruto y categoriza la oportunidad de importación.
 * @param priceOrigin Precio en origen.
 * @param estimatedImportCost GASTOS puros de importación (transporte, impuestos...).
 * @param localPrice Precio de referencia en España.
 */
export function calculateArbitrage(
    priceOrigin: number,
    estimatedImportCost: number, 
    localPrice: number
): Omit<MarketReferenceResult, 'localPrice' | 'dataSource'> {
    
    const finalImportedCost = priceOrigin + estimatedImportCost;
    
    // Ahorro Bruto = Precio España - Precio Origen Aleman (engañoso)
    const grossSavings = localPrice - priceOrigin;
    
    // Ahorro Neto = Precio España - Coste Total Importado (real)
    const netSavings = localPrice - finalImportedCost;
    
    const profitMarginPercent = finalImportedCost > 0 ? (netSavings / finalImportedCost) * 100 : 0;
    
    let profitFlag = ProfitFlag.NOT_PROFITABLE;
    if (profitMarginPercent >= 15) {
        profitFlag = ProfitFlag.HIGHLY_PROFITABLE;
    } else if (profitMarginPercent >= 5) {
        profitFlag = ProfitFlag.PROFITABLE;
    } else if (profitMarginPercent > 0) {
        profitFlag = ProfitFlag.DOUBTFUL;
    }

    return {
        grossSavings: Number(grossSavings.toFixed(2)),
        netSavings: Number(netSavings.toFixed(2)),
        profitMarginPercent: Number(profitMarginPercent.toFixed(2)),
        profitFlag
    };
}
