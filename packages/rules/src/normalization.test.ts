import { 
    normalizeMileage, 
    normalizePrice, 
    normalizeFuel, 
    normalizeTransmission, 
    normalizeListing 
} from './normalization';
import { FuelType, Transmission } from '@car-import/types';

describe('Normalization Rules', () => {
    
    test('normalizeMileage parses strings and numbers correctly', () => {
        expect(normalizeMileage(120000)).toBe(120000);
        expect(normalizeMileage("120.000 km")).toBe(120000);
        expect(normalizeMileage("120,000")).toBe(120000);
        expect(normalizeMileage(null)).toBe(0);
        expect(normalizeMileage("Desconocido")).toBe(0);
    });

    test('normalizePrice handles currency and formats', () => {
        expect(normalizePrice(25500)).toBe(25500);
        expect(normalizePrice("€ 25.500")).toBe(25500);
        expect(normalizePrice("25,500 EUR")).toBe(25500);
    });

    test('normalizeFuel detection', () => {
        expect(normalizeFuel("Diesel (Particulate Filter)")).toBe(FuelType.DIESEL);
        expect(normalizeFuel("Benzin")).toBe(FuelType.GASOLINE);
        expect(normalizeFuel("Gasolina")).toBe(FuelType.GASOLINE);
        expect(normalizeFuel("Plug-in Hybrid")).toBe(FuelType.HYBRID);
        expect(normalizeFuel("Electro")).toBe(FuelType.ELECTRIC);
        expect(normalizeFuel("Uknown")).toBeNull();
    });

    test('normalizeTransmission detection', () => {
        expect(normalizeTransmission("Schaltgetriebe")).toBe(Transmission.MANUAL);
        expect(normalizeTransmission("Automatic")).toBe(Transmission.AUTOMATIC);
        expect(normalizeTransmission("Manual gearbox")).toBe(Transmission.MANUAL);
    });

    test('normalizeListing complete object and missing CO2 flag', () => {
        const raw = {
            title: "BMW 320d M-Sport",
            price: "€ 22.000",
            mileage: "115.000 km",
            year: 2020,
            co2: null, // missing scenario
            fuel: "Diesel",
            transmission: "Automatic",
            powerHp: "190 PS"
        };

        const result = normalizeListing(raw);
        
        expect(result.brand).toBe("BMW");
        expect(result.model).toBe("320d");
        expect(result.version).toBe("M-Sport");
        expect(result.year).toBe(2020);
        expect(result.priceOrigin).toBe(22000);
        expect(result.mileage).toBe(115000);
        expect(result.fuelType).toBe(FuelType.DIESEL);
        expect(result.transmission).toBe(Transmission.AUTOMATIC);
        expect(result.powerHp).toBe(190);
        expect(result.co2Emissions).toBeNull();
        expect(result.co2IsMissing).toBe(true);
    });

    test('normalizeListing with valid CO2', () => {
        const raw = {
            title: "Audi A4",
            co2: "125 g/km",
        };
        const result = normalizeListing(raw);
        expect(result.co2Emissions).toBe(125);
        expect(result.co2IsMissing).toBe(false);
    });
});
