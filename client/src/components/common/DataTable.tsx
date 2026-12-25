import type { ReactNode } from "react";

export interface Column<T> {
  label: string;
  render: (row: T) => ReactNode;
}

interface Props<T> {
  columns: Column<T>[];
  data: T[];
  getKey: (row: T) => string;
  actions?: (row: T) => ReactNode;
}

export default function DataTable<T>({
  columns,
  data,
  getKey,
  actions,
}: Props<T>) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[650px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            {columns.map((column) => (
              <th key={column.label} className="px-5 py-4 font-semibold">
                {column.label}
              </th>
            ))}

            {actions && <th className="px-5 py-4">Actions</th>}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {data.map((row) => (
            <tr key={getKey(row)} className="hover:bg-slate-50">
              {columns.map((column) => (
                <td key={column.label} className="px-5 py-4">
                  {column.render(row)}
                </td>
              ))}

              {actions && (
                <td className="px-5 py-4">{actions(row)}</td>
              )}
            </tr>
          ))}

          {data.length === 0 && (
            <tr>
              <td
                colSpan={columns.length + (actions ? 1 : 0)}
                className="px-5 py-12 text-center text-slate-400"
              >
                No records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}