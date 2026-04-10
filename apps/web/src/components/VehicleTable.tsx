import {
    createColumnHelper,
    flexRender,
    getCoreRowModel,
    useReactTable,
  } from '@tanstack/react-table';
  
  const columnHelper = createColumnHelper<any>();
  
  const renderProfitFlag = (flag?: string) => {
      switch (flag) {
          case 'HIGHLY_PROFITABLE': return <span className="px-2 py-0.5 rounded text-[11px] uppercase font-bold profit-flag-high">Alta Rentabilidad</span>;
          case 'PROFITABLE': return <span className="px-2 py-0.5 rounded text-[11px] uppercase font-bold profit-flag-medium">Rentable</span>;
          case 'DOUBTFUL':  return <span className="px-2 py-0.5 rounded text-[11px] uppercase font-bold profit-flag-low">Dudoso</span>;
          case 'NOT_PROFITABLE': return <span className="px-2 py-0.5 rounded text-[11px] uppercase font-bold profit-flag-negative">No Rentable</span>;
          default: return <span className="text-gray-400 text-xs">Sin evaluar</span>;
      }
  }
  
  const columns = [
    columnHelper.accessor('brand', {
      header: 'Marca/Modelo',
      cell: info => <div className="font-medium">{info.getValue()} {info.row.original.model}</div>,
    }),
    columnHelper.accessor('year', {
      header: 'Año / KM',
      cell: info => <div className="text-sm text-gray-500">{info.getValue()} • {(info.row.original.mileage).toLocaleString()} km</div>,
    }),
    columnHelper.accessor('priceOrigin', {
      header: () => <div className="text-right">Origen (€)</div>,
      cell: info => <div className="text-right font-medium">{info.getValue()?.toLocaleString()} €</div>,
    }),
    columnHelper.accessor('estimatedCost', {
      header: () => <div className="text-right">Coste Import. (€)</div>,
      cell: info => {
          const val = info.getValue();
          if (!val) return <div className="text-right text-gray-400">-</div>;
          const missingCo2 = info.row.original.co2IsMissing;
          return (
              <div className="text-right flex items-center justify-end gap-2">
                  {missingCo2 && <span title="CO2 ausente. Se asume el tramo más alto de penalización por defecto." className="inline-flex w-2 h-2 rounded-full bg-orange-400"></span>}
                  <span className="text-gray-600 dark:text-gray-400 text-xs">+{val.toLocaleString()} €</span>
              </div>
          )
      },
    }),
    columnHelper.accessor('marketMatch.localPrice', {
      header: () => <div className="text-right">Ref. España (€)</div>,
      cell: info => <div className="text-right text-indigo-600 dark:text-indigo-400 font-semibold">{info.getValue()?.toLocaleString() || '-'} €</div>,
    }),
    columnHelper.accessor('marketMatch.netSavings', {
      header: () => <div className="text-right">Ahorro Neto (€)</div>,
      cell: info => {
          const val = info.getValue() as number | undefined;
          if (val === undefined) return <div className="text-right">-</div>;
          return <div className={`text-right font-bold ${val > 0 ? 'text-green-600 dark:text-green-500' : 'text-red-500'}`}>{val > 0 ? '+' : ''}{val.toLocaleString()} €</div>;
      },
    }),
    columnHelper.accessor('marketMatch.profitFlag', {
      header: () => <div className="text-center">Decisión</div>,
      cell: info => <div className="flex justify-center">{renderProfitFlag(info.getValue() as string)}</div>,
    }),
  ];
  
  export function VehicleTable({ data, onRowClick }: { data: any[], onRowClick: (v: any) => void }) {
    const table = useReactTable({
      data,
      columns,
      getCoreRowModel: getCoreRowModel(),
    });
  
    return (
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-gray-50 dark:bg-[#1a1c22] border-b border-[hsl(var(--border))]">
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th key={header.id} className="px-5 py-3.5 font-semibold text-xs tracking-wider text-gray-500 dark:text-gray-400 uppercase">
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-[hsl(var(--border))]">
            {table.getRowModel().rows.map(row => (
              <tr 
                key={row.id} 
                onClick={() => onRowClick(row.original)}
                className="hover:bg-gray-50 dark:hover:bg-gray-800/60 cursor-pointer transition-colors"
              >
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} className="px-5 py-3.5 align-middle">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
