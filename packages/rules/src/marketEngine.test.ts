import { calculateArbitrage, estimateMockLocalPrice } from './marketEngine';
import { ProfitFlag } from '@car-import/types';

describe('Market Engine', () => {
    test('estimateMockLocalPrice gives 25% markup', () => {
        expect(estimateMockLocalPrice(20000)).toBe(25000);
    });

    test('calculateArbitrage correctly evaluates highly profitable vehicles (>15%)', () => {
        // Origen: 20,000 | Gastos: 2,000 | Total Importado: 22,000 | Precio España: 26,000
        const result = calculateArbitrage(20000, 2000, 26000);
        
        expect(result.grossSavings).toBe(6000); 
        expect(result.netSavings).toBe(4000);   
        // 4000 / 22000 * 100 = 18.18%
        expect(result.profitMarginPercent).toBeCloseTo(18.18);
        expect(result.profitFlag).toBe(ProfitFlag.HIGHLY_PROFITABLE);
    });

    test('calculateArbitrage evaluates doubtful (0-5%)', () => {
        // Origen: 20000 | Gastos: 3000 | Total Importado: 23000 | España: 23500
        const result = calculateArbitrage(20000, 3000, 23500);
        
        expect(result.netSavings).toBe(500); // Only 500 euros margin roughly 2.17%
        expect(result.profitFlag).toBe(ProfitFlag.DOUBTFUL);
    });

    test('calculateArbitrage marks not profitable when netSavings <= 0', () => {
        // Origen: 20000 | Gastos: 5000 | Total Importado: 25000 | España: 23000
        const result = calculateArbitrage(20000, 5000, 23000);
        
        expect(result.netSavings).toBe(-2000);
        expect(result.profitFlag).toBe(ProfitFlag.NOT_PROFITABLE);
    });
});
