export interface CostSettings {
    transportFee: number;
    platesFee: number;
    dgtFee: number;
    itvFee: number;
    agencyFee: number;
    applyItp: boolean;
    itpPercentage: number;
}

export const defaultSettings: CostSettings = {
    transportFee: 800.0,
    platesFee: 150.0,
    dgtFee: 99.77,
    itvFee: 150.0,
    agencyFee: 150.0,
    applyItp: false,
    itpPercentage: 4.0
};

export interface CostBreakdown {
    basePrice: number;
    transport: number;
    plates: number;
    dgt: number;
    itv: number;
    agency: number;
    iedmt: number;
    itp: number;
    totalImportCost: number;
    finalPrice: number;
}

export function calculateIEDMTRate(co2: number | null, co2IsMissing: boolean): number {
    if (co2IsMissing || co2 === null || co2 >= 200) return 0.1475;
    if (co2 <= 120) return 0.0;
    if (co2 < 160) return 0.0475;
    if (co2 < 200) return 0.0975;
    return 0.1475;
}

export function calculateImportCost(
    priceOrigin: number, 
    co2: number | null, 
    co2IsMissing: boolean,
    settings: CostSettings = defaultSettings
): CostBreakdown {
    const rate = calculateIEDMTRate(co2, co2IsMissing);
    // Supuesto temporal: El IEDMT se aplica sobre el precio de origen porque aún carecemos de tablas fiscales.
    const iedmtAmount = priceOrigin * rate;
    
    // Supuesto temporal: Si hay ITP (venta entre particulares), se asume sobre precio de origen.
    const itpAmount = settings.applyItp ? (priceOrigin * (settings.itpPercentage / 100)) : 0;

    const totalImportCost = 
        settings.transportFee + 
        settings.platesFee + 
        settings.dgtFee + 
        settings.itvFee + 
        settings.agencyFee + 
        iedmtAmount + 
        itpAmount;

    return {
        basePrice: priceOrigin,
        transport: settings.transportFee,
        plates: settings.platesFee,
        dgt: settings.dgtFee,
        itv: settings.itvFee,
        agency: settings.agencyFee,
        iedmt: Number(iedmtAmount.toFixed(2)),
        itp: Number(itpAmount.toFixed(2)),
        totalImportCost: Number(totalImportCost.toFixed(2)),
        finalPrice: Number((priceOrigin + totalImportCost).toFixed(2))
    };
}
