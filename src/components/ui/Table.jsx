import React from 'react';
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { cn } from '../../utils/cn';

export default function Table({ data, columns, onRowClick, className }) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className={cn("w-full overflow-x-auto rounded-xl border border-border bg-white shadow-sm w-full", className)}>
      <table className="min-w-full text-left text-sm whitespace-nowrap">
        <thead className="bg-[#f8fafc] text-muted uppercase text-[11px] font-bold tracking-wider border-b border-border">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id} className="px-6 py-4 font-bold">
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.length > 0 ? (
            table.getRowModel().rows.map((row) => (
              <tr 
                key={row.id} 
                className={`border-b border-border last:border-0 hover:bg-[#f1f5f9] transition-colors duration-150 ${onRowClick ? 'cursor-pointer' : ''}`}
                onClick={() => onRowClick && onRowClick(row.original)}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-6 py-4 text-text font-medium relative">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="px-6 py-10 text-center text-muted font-medium bg-white">
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
