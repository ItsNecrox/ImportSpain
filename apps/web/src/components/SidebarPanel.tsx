import { X, AlertTriangle, ExternalLink } from 'lucide-react';

export function SidebarPanel({ vehicle, onClose }: { vehicle: any, onClose: () => void }) {
    const mm = vehicle.marketMatch;
    const finalImportedCost = (vehicle.priceOrigin || 0) + (vehicle.estimatedCost || 0);

    return (
        <aside className="w-[420px] border-l border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-2xl overflow-y-auto flex-shrink-0 z-20 absolute right-0 top-0 h-full transform transition-transform">
            <div className="sticky top-0 bg-[hsl(var(--card))] border-b border-[hsl(var(--border))] p-5 flex items-center justify-between z-10">
                <h2 className="text-xl font-bold tracking-tight">{vehicle.brand} {vehicle.model}</h2>
                <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors text-gray-400 hover:text-gray-900 dark:hover:text-gray-100">
                    <X size={20} />
                </button>
            </div>

            <div className="p-6 space-y-8">
                {/* Warnings */}
                {vehicle.co2IsMissing && (
                    <div className="bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-900 rounded-xl p-4 flex gap-3 text-orange-800 dark:text-orange-300 text-sm">
                        <AlertTriangle size={20} className="shrink-0 mt-0.5" />
                        <div>
                            <strong className="block mb-1 font-semibold">Impacto Medioambiental Ausente</strong>
                            El anuncio original (ListingRaw) no proporcionó las emisiones CO2. Según las políticas adoptadas, el motor asume el peor escenario fiscal (IEDMT máximo 14.75%) asegurando que el cálculo de arbitraje sea conservador.
                        </div>
                    </div>
                )}

                {/* Specs */}
                <div>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Ficha Técnica Normalizada</h3>
                    <div className="grid grid-cols-2 gap-y-5 gap-x-4 text-sm bg-gray-50/50 dark:bg-gray-900/50 p-5 rounded-xl border border-[hsl(var(--border))]">
                        <div>
                            <label className="text-gray-500 text-xs block mb-1">Año de Fab.</label>
                            <span className="font-medium text-gray-900 dark:text-gray-100">{vehicle.year}</span>
                        </div>
                        <div>
                            <label className="text-gray-500 text-xs block mb-1">Kilometraje</label>
                            <span className="font-medium text-gray-900 dark:text-gray-100">{vehicle.mileage.toLocaleString()} km</span>
                        </div>
                        <div>
                            <label className="text-gray-500 text-xs block mb-1">Combustible</label>
                            <span className="font-medium text-gray-900 dark:text-gray-100">{vehicle.fuelType || 'Desconocido'}</span>
                        </div>
                        <div>
                            <label className="text-gray-500 text-xs block mb-1">Caja M/A</label>
                            <span className="font-medium text-gray-900 dark:text-gray-100">{vehicle.transmission || 'Desconocido'}</span>
                        </div>
                        <div>
                            <label className="text-gray-500 text-xs block mb-1">Potencia</label>
                            <span className="font-medium text-gray-900 dark:text-gray-100">{vehicle.powerHp ? `${vehicle.powerHp} CV` : 'N/A'}</span>
                        </div>
                    </div>
                </div>

                 {/* Economics */}
                 <div>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Unidad Económica Base</h3>
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5 space-y-4 text-sm border border-[hsl(var(--border))]">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-500 dark:text-gray-400">PVP Origen (Extranjero)</span>
                            <span className="font-medium">{vehicle.priceOrigin.toLocaleString()} €</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-[hsl(var(--border))] pb-4">
                            <span className="text-gray-500 dark:text-gray-400">Gastos + Supuestos Impos.</span>
                            <span className="text-orange-600 dark:text-orange-400 font-medium">+{vehicle.estimatedCost?.toLocaleString() || 0} €</span>
                        </div>
                        <div className="flex justify-between items-center pt-1">
                            <span className="font-semibold text-gray-900 dark:text-gray-100 text-base">Coste Aterrizado Real</span>
                            <span className="font-bold text-lg">{finalImportedCost.toLocaleString()} €</span>
                        </div>
                    </div>
                </div>

                {/* Market Arbitration */}
                {mm ? (
                    <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Módulo de Referencia (España)</h3>
                        <div className="border border-indigo-100 dark:border-indigo-900/50 rounded-xl overflow-hidden shadow-sm">
                            <div className="bg-indigo-50 dark:bg-indigo-950/40 p-5 flex justify-between items-center border-b border-indigo-100 dark:border-indigo-900/50">
                                <div>
                                    <span className="block text-xs text-indigo-600/70 dark:text-indigo-400/70 font-semibold uppercase mb-1">{mm.dataSource}</span>
                                    <span className="font-semibold text-indigo-900 dark:text-indigo-200">Ref. Equivalente</span>
                                </div>
                                <span className="font-bold text-xl text-indigo-700 dark:text-indigo-300">{mm.localPrice.toLocaleString()} €</span>
                            </div>
                            <div className="p-5 bg-[hsl(var(--card))] space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-500">Arbitraje Bruto</span>
                                    <span className="text-sm font-medium">{mm.grossSavings.toLocaleString()} €</span>
                                </div>
                                <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-900 p-3 rounded-lg border border-[hsl(var(--border))]">
                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Arbitraje Neto</span>
                                    <span className={`text-xl font-bold tracking-tight ${mm.netSavings > 0 ? 'text-green-600 dark:text-green-500' : 'text-red-600 dark:text-red-500'}`}>
                                        {mm.netSavings > 0 ? '+' : ''}{mm.netSavings.toLocaleString()} €
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-sm text-gray-500 bg-gray-50 dark:bg-gray-900 p-6 rounded-xl border border-[hsl(var(--border))] text-center">
                        La máquina de referenciación española no ha corrido sobre este vehículo todavía.
                    </div>
                )}
            </div>
        </aside>
    );
}
