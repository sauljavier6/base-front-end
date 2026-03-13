import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSale } from "../../../api/Post/SaleApi/SaleApi";

interface PersonRef {
  ID_Sale?: number;
  Name: string;
}

export interface ISale {
  operator?: PersonRef;
  user?: PersonRef;
  ID_Sale: number;
  ID_User?: number;
  Total: number;
  Balance_Total: number;
  ID_State: number;
  State?: boolean;
  ID_Operador: number;
  Batch: string;
}

interface SaleListProps {
  onSelected: (ids: number[]) => void;
  resetChecks: boolean;
  onResetComplete: () => void;
  searchTerm: string;
}

const SalesList = ({
  onSelected,
  resetChecks,
  onResetComplete,
  searchTerm,
}: SaleListProps) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data } = useQuery({
    queryKey: ["sales", page, limit, searchTerm],
    queryFn: () => getSale({ page, limit, searchTerm }),
    placeholderData: (prev) => prev,
  });

  const sales: ISale[] = data?.data || [];

  useEffect(() => {
    if (resetChecks) {
      setSelectedIds([]);
      onSelected([]);
      onResetComplete();
    }
  }, [resetChecks, onSelected, onResetComplete]);

  useEffect(() => {
    onSelected(selectedIds);
  }, [selectedIds, onSelected]);

  useEffect(() => {
    setSelectedIds([]);
    onSelected([]);
  }, [page, searchTerm, onSelected]);

  const handleCheckboxChange = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectAll = () => {
    if (!sales.length) return;

    if (selectedIds.length === sales.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(sales.map((sale: ISale) => sale.ID_Sale));
    }
  };

  const totalVentas = sales.reduce((acc, sale) => acc + Number(sale.Total || 0), 0);
  const totalDeuda = sales.reduce((acc, sale) => acc + Number(sale.Balance_Total || 0), 0);
  const pendientes = useMemo(
    () => sales.filter((sale) => Number(sale.Balance_Total || 0) > 0).length,
    [sales],
  );
  const totalItems = data?.total || 0;
  const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalItems);

  return (
    <>
      <div className="bg-white rounded-xl border border-primary/10 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-primary/5 border-b border-primary/10">
                <th className="px-4 py-4">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === sales.length && sales.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-primary/30 text-primary focus:ring-primary"
                  />
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Numero Venta
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Deuda
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Cajero
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Lote
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {sales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-sm text-primary/60">
                    No se encontraron ventas para esta busqueda.
                  </td>
                </tr>
              ) : (
                sales.map((sale: ISale) => (
                  <tr key={sale.ID_Sale} className="hover:bg-primary/[0.02] transition-colors">
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(sale.ID_Sale)}
                        onChange={() => handleCheckboxChange(sale.ID_Sale)}
                        onClick={(e) => e.stopPropagation()}
                        className="rounded border-primary/30 text-primary focus:ring-primary"
                      />
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-primary">{sale.ID_Sale}</td>
                    <td className="px-6 py-4 text-sm text-primary/70">
                      {sale.ID_User ? sale.user?.Name : "Cliente no asignado"}
                    </td>
                    <td className="px-6 py-4 text-sm text-primary/70 font-semibold">${sale.Total}</td>
                    <td className="px-6 py-4 text-sm font-semibold">
                      <span
                        className={
                          Number(sale.Balance_Total || 0) > 0 ? "text-amber-600" : "text-emerald-600"
                        }
                      >
                        ${sale.Balance_Total}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-primary/70">{sale.operator?.Name || "-"}</td>
                    <td className="px-6 py-4 text-sm text-primary/70">{sale.Batch || "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 bg-primary/5 border-t border-primary/10 flex items-center justify-between">
          <p className="text-xs text-primary/60">
            Mostrando {startItem} a {endItem} de {totalItems} ventas
          </p>
          <div className="flex gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((old) => Math.max(old - 1, 1))}
              className="p-1.5 rounded-lg border border-primary/20 text-primary/60 hover:bg-white transition-colors disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[20px]">chevron_left</span>
            </button>
            <button
              disabled={page >= (data?.totalPages || 1)}
              onClick={() => setPage((old) => old + 1)}
              className="p-1.5 rounded-lg border border-primary/20 text-primary/60 hover:bg-white transition-colors disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[20px]">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-white p-6 rounded-xl border border-primary/10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined">point_of_sale</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Monto Ventas</p>
              <p className="text-2xl font-black text-primary">${totalVentas.toFixed(2)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-primary/10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600">
              <span className="material-symbols-outlined">warning</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Deuda Pendiente</p>
              <p className="text-2xl font-black text-amber-600">${totalDeuda.toFixed(2)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-primary/10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600">
              <span className="material-symbols-outlined">task_alt</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Ventas con Deuda</p>
              <p className="text-2xl font-black text-primary">{pendientes}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SalesList;
