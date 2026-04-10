import { FuelType, Transmission } from '@car-import/types';

export interface RawPayload {
    title?: string;
    price?: number | string;
    mileage?: number | string;
    year?: number | string;
    co2?: number | string | null;
    fuel?: string;
    transmission?: string;
    powerHp?: number | string;
    [key: string]: any;
}

export interface NormalizedData {
    brand: string;
    model: string;
    version: string | null;
    year: number;
    mileage: number;
    priceOrigin: number;
    powerHp: number | null;
    fuelType: FuelType | null;
    transmission: Transmission | null;
    co2Emissions: number | null;
    co2IsMissing: boolean;
}

export function normalizeMileage(mileageRaw: any): number {
    if (mileageRaw === undefined || mileageRaw === null) return 0;
    if (typeof mileageRaw === 'number') return mileageRaw;
    const cleaned = mileageRaw.toString().replace(/[^0-9]/g, '');
    return cleaned ? parseInt(cleaned, 10) : 0;
}

export function normalizePrice(priceRaw: any): number {
    if (priceRaw === undefined || priceRaw === null) return 0;
    if (typeof priceRaw === 'number') return priceRaw;
    const cleaned = priceRaw.toString().replace(/[^0-9]/g, '');
    return cleaned ? parseInt(cleaned, 10) : 0;
}

export function normalizeFuel(fuelRaw: any): FuelType | null {
    if (!fuelRaw) return null;
    const str = fuelRaw.toString().toLowerCase();
    if (str.includes('diesel')) return FuelType.DIESEL;
    if (str.includes('petrol') || str.includes('gasoline') || str.includes('benzin') || str.includes('gasolina')) return FuelType.GASOLINE;
    if (str.includes('hybrid')) return FuelType.HYBRID;
    if (str.includes('electric') || str.includes('electro') || str.includes('eléctrico')) return FuelType.ELECTRIC;
    return null;
}

export function normalizeTransmission(transRaw: any): Transmission | null {
    if (!transRaw) return null;
    const str = transRaw.toString().toLowerCase();
    if (str.includes('manual') || str.includes('schalt')) return Transmission.MANUAL;
    if (str.includes('auto')) return Transmission.AUTOMATIC;
    return null;
}

export function normalizeListing(payload: RawPayload): NormalizedData {
    // Supuesto Temporal: El title suele venir como "Marca Modelo Versión"
    // Esto es frágil sin una API determinista, pero servirá para este MVP.
    const title = payload.title?.trim() || '';
    const parts = title.split(' ');
    const brand = parts[0] || 'Unknown';
    const model = parts[1] || 'Unknown';
    const version = parts.slice(2).join(' ') || null;

    const parsedCo2 = payload.co2 !== undefined && payload.co2 !== null && payload.co2 !== '' 
        ? parseInt(payload.co2.toString().replace(/[^0-9]/g, ''), 10) 
        : NaN;
    const co2IsMissing = isNaN(parsedCo2) || parsedCo2 === null;

    return {
        brand,
        model,
        version,
        year: parseInt(payload.year?.toString() || '0', 10) || new Date().getFullYear(),
        mileage: normalizeMileage(payload.mileage),
        priceOrigin: normalizePrice(payload.price),
        powerHp: payload.powerHp ? parseInt(payload.powerHp.toString().replace(/[^0-9]/g, ''), 10) : null,
        fuelType: normalizeFuel(payload.fuel),
        transmission: normalizeTransmission(payload.transmission),
        co2Emissions: co2IsMissing ? null : parsedCo2,
        co2IsMissing
    };
}
