import { calculateIEDMTRate, calculateImportCost, defaultSettings } from './costEngine';

describe('Cost Engine', () => {
    test('calculateIEDMTRate returns standard brackets', () => {
        expect(calculateIEDMTRate(100, false)).toBe(0.0);
        expect(calculateIEDMTRate(150, false)).toBe(0.0475);
        expect(calculateIEDMTRate(180, false)).toBe(0.0975);
        expect(calculateIEDMTRate(210, false)).toBe(0.1475);
    });

    test('calculateIEDMTRate assumes maximum penalization when missing', () => {
        expect(calculateIEDMTRate(null, true)).toBe(0.1475);
        expect(calculateIEDMTRate(0, true)).toBe(0.1475);
    });

    test('calculateImportCost with IEDMT 0%', () => {
        const result = calculateImportCost(20000, 110, false);
        expect(result.iedmt).toBe(0);
        expect(result.itp).toBe(0); // applyItp is false by default
        
        // Fixed costs: 800 + 150 + 99.77 + 150 + 150 = 1349.77
        expect(result.totalImportCost).toBe(1349.77);
        expect(result.finalPrice).toBe(21349.77);
    });

    test('calculateImportCost with missing CO2 estimates highest IEDMT', () => {
        const result = calculateImportCost(20000, null, true);
        const expectedIedmt = 20000 * 0.1475; // 2950
        expect(result.iedmt).toBe(2950);
        expect(result.totalImportCost).toBe(1349.77 + 2950); // 4299.77
        expect(result.finalPrice).toBe(24299.77);
    });

    test('calculateImportCost with Custom Settings (ITP active)', () => {
        const customSettings = { ...defaultSettings, applyItp: true, itpPercentage: 8 };
        const result = calculateImportCost(10000, 110, false, customSettings);
        
        expect(result.iedmt).toBe(0);
        expect(result.itp).toBe(800); // 10000 * 8%
        
        expect(result.totalImportCost).toBe(1349.77 + 800);
        expect(result.finalPrice).toBe(12149.77);
    });
});
