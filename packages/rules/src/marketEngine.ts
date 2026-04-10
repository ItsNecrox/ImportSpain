import { ProfitFlag } from '@car-import/types';

export interface MarketReferenceResult {
    localPrice: number;
    dataSource: string;
    confidenceScore: number;
    matchedUrl?: string;
    grossSavings: number;
    netSavings: number;
    profitMarginPercent: number;
    profitFlag: ProfitFlag;
}

/**
 * MOCK HEURISTIC RULE 
 * Usada exclusivamente si el motor POC no encuentra homólogos en el mercado local español.
 */
export function estimateMockLocalPrice(priceOrigin: number): number {
    return priceOrigin * 1.25; 
}

/**
 * [POC] MINI BASE DE DATOS REAL (Hardcoded)
 * Esta es la prueba de concepto para la validación de metodología Iteración 6.
 * Contiene datos "manualmente scrapeados" que actúan como si viniesen del Scraper de España.
 * Limita el matching a Marca, Modelo y Rango de Años.
 */
const POC_REAL_SPANISH_DB = [
    { brand: 'BMW', model: '320d', yearMin: 2018, yearMax: 2021, averagePrice: 28500, url: 'https://poc.coches.net/bmw-320d-dummy-link' },
    { brand: 'Audi', model: 'A4', yearMin: 2018, yearMax: 2022, averagePrice: 32000, url: 'https://poc.coches.net/audi-a4-dummy-link' },
    { brand: 'Volkswagen', model: 'Golf', yearMin: 2020, yearMax: 2023, averagePrice: 25000, url: 'https://poc.coches.net/vw-golf-dummy-link' }
];

export interface MarketFetchResult {
    price: number;
    dataSource: string;
    confidenceScore: number;
    matchedUrl?: string;
}

/**
 * Busca de forma real local. Si no puede, cae al Mock Heurístico.
 * Limitations (POC): 
 * - Solo cruza Marca y Modelo exactamente, ignorando las versiones complejas (M-Sport, S-Line).
 * - Asigna un Confidence Score bajo (0.85) incluso si acierta, porque falta match de kilometraje exacto.
 */
export function fetchSpanishMarketReference(
    brand: string, 
    model: string, 
    year: number, 
    priceOrigin: number
): MarketFetchResult {
    const match = POC_REAL_SPANISH_DB.find(
        p => p.brand.toLowerCase() === brand.toLowerCase() &&
             p.model.toLowerCase() === model.toLowerCase() &&
             year >= p.yearMin && year <= p.yearMax
    );

    if (match) {
        return {
            price: match.averagePrice,
            dataSource: 'REAL_SOURCE_POC',
            confidenceScore: 0.85, 
            matchedUrl: match.url
        };
    }

    return {
        price: estimateMockLocalPrice(priceOrigin),
        dataSource: 'MOCK_RULES_HEURISTIC',
        confidenceScore: 0.3,
    };
}

export function calculateArbitrage(
    priceOrigin: number,
    estimatedImportCost: number, 
    localPrice: number
): { grossSavings: number, netSavings: number, profitMarginPercent: number, profitFlag: ProfitFlag } {
    
    const finalImportedCost = priceOrigin + estimatedImportCost;
    const grossSavings = localPrice - priceOrigin;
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
