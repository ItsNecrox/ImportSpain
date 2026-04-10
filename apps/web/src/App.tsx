import { useState, useEffect } from 'react';
import { VehicleTable } from './components/VehicleTable';
import { SidebarPanel } from './components/SidebarPanel';
import { Moon, Sun, RefreshCw, Car } from 'lucide-react';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState<any | null>(null);

  const [brandFilter, setBrandFilter] = useState('');
  const [onlyProfitable, setOnlyProfitable] = useState(false);

  useEffect(() => {
    document.documentElement.className = theme;
  }, [theme]);

  const fetchVehicles = async () => {
    setLoading(true);
    setError('');
    setSelectedVehicle(null);
    try {
      const res = await fetch('http://localhost:3001/api/vehicles');
      if (!res.ok) throw new Error('Error de Servidor');
      const data = await res.json();
      setVehicles(data);
    } catch (err: any) {
      setError(err.message || 'Error de conexión con la API de Backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const filteredVehicles = vehicles.filter(v => {
    if (brandFilter && v.brand.toLowerCase() !== brandFilter.toLowerCase()) return false;
    if (onlyProfitable) {
      if (!v.marketMatch) return false;
      const f = v.marketMatch.profitFlag;
      if (f !== 'HIGHLY_PROFITABLE' && f !== 'PROFITABLE') return false;
    }
    return true;
  });

  const brands = Array.from(new Set(vehicles.map(v => v.brand)));

  return (
    <div className="flex h-screen overflow-hidden bg-[hsl(var(--background))] text-[hsl(var(--foreground))]">
      {/* Sidebar Panel Overlay - rendered conditionally */}
      {selectedVehicle && (
        <>
            <div className="fixed inset-0 bg-black/20 dark:bg-black/40 z-10 backdrop-blur-sm transition-opacity" onClick={() => setSelectedVehicle(null)} />
            <SidebarPanel vehicle={selectedVehicle} onClose={() => setSelectedVehicle(null)} />
        </>
      )}

      {/* Main View */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Header */}
        <header className="flex-shrink-0 z-10 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))] px-8 py-4 flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white p-2 rounded-lg">
                <Car size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">System Arbitrage</h1>
              <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold mt-0.5">Analítica Import España</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-full border border-[hsl(var(--border))] hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={fetchVehicles}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 shadow-sm"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              Refrescar Datos
            </button>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 p-8 overflow-y-auto">
          {/* Action Bar */}
          <div className="mb-6 flex flex-wrap items-center gap-4 bg-[hsl(var(--card))] border border-[hsl(var(--border))] p-4 rounded-xl shadow-sm">
             <select 
                value={brandFilter} 
                onChange={e => setBrandFilter(e.target.value)}
                className="bg-gray-50 dark:bg-gray-900 border border-[hsl(var(--border))] rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
             >
                <option value="">Todas las Marcas</option>
                {brands.map(b => (
                   <option key={b} value={b}>{b}</option>
                ))}
             </select>
             
             <label className="flex items-center gap-2 text-sm font-medium select-none cursor-pointer bg-gray-50 dark:bg-gray-900 border border-[hsl(var(--border))] rounded-lg px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition">
                <input 
                   type="checkbox" 
                   checked={onlyProfitable} 
                   onChange={e => setOnlyProfitable(e.target.checked)}
                   className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4 bg-transparent border-gray-300 dark:border-gray-600"
                />
                Solo operaciones rentables
             </label>
             <div className="ml-auto text-xs text-gray-500 font-medium">
                 {filteredVehicles.length} resultados iterados
             </div>
          </div>

          {/* Table Container */}
          <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl shadow-sm overflow-hidden min-h-[400px]">
            {loading ? (
                <div className="flex items-center justify-center h-64 text-sm font-medium text-gray-500 animate-pulse">Consultando a los extractores...</div>
            ) : error ? (
                <div className="flex items-center justify-center p-12 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 font-medium h-64">
                  {error}
                </div>
            ) : filteredVehicles.length === 0 ? (
                <div className="flex items-center justify-center p-12 text-sm text-gray-500 h-64 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-xl m-8">
                  El sistema no encontró listados que cumplan los filtros exigidos.
                </div>
            ) : (
                <VehicleTable data={filteredVehicles} onRowClick={setSelectedVehicle} />
            )}
           </div>
        </div>
      </main>
    </div>
  );
}
