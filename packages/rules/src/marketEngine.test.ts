import { calculateArbitrage, fetchSpanishMarketReference } from './marketEngine';
import { ProfitFlag } from '@car-import/types';

describe('Market Engine (POC Real Match)', () => {
    test('fetchSpanishMarketReference returns REAL data for known car', () => {
        const ref = fetchSpanishMarketReference('Audi', 'A4', 2020, 20000);
        expect(ref.dataSource).toBe('REAL_SOURCE_POC');
        expect(ref.confidenceScore).toBe(0.85);
        expect(ref.price).toBe(32000);
        expect(ref.matchedUrl).toBeDefined();
    });

    test('fetchSpanishMarketReference falls back to MOCK for unknown car', () => {
        const ref = fetchSpanishMarketReference('Lada', 'Niva', 2010, 5000);
        expect(ref.dataSource).toBe('MOCK_RULES_HEURISTIC');
        expect(ref.confidenceScore).toBe(0.3);
        expect(ref.price).toBe(6250); // 5000 * 1.25
        expect(ref.matchedUrl).toBeUndefined();
    });

    test('calculateArbitrage correctly evaluates math', () => {
        const result = calculateArbitrage(20000, 2000, 26000);
        expect(result.grossSavings).toBe(6000); 
        expect(result.netSavings).toBe(4000);   
        expect(result.profitFlag).toBe(ProfitFlag.HIGHLY_PROFITABLE);
    });
});
