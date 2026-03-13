import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { getSaleWeb } from "../../../api/Post/SaleApi/SaleApi";

interface PersonRef {
  ID_Sale?: number;
  Name: string;
}

export interface ISaleWeb {
  operator?: PersonRef;
  user?: PersonRef;
  ID_Sale: number;
  ID_User?: number;
  Total: number;
  Balance_Total: number;
  ID_State: number;
  State?: boolean;
  StateWeb?: boolean;
  ID_Operador: number;
  Batch: string;
  createdAt: string;
}

interface SaleListProps {
  onSelected: (ids: number[]) => void;
  resetChecks: boolean;
  onResetComplete: () => void;
  searchTerm: string;
}

const SalesWebList = ({ onSelected, resetChecks, onResetComplete, searchTerm }: SaleListProps) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data } = useQuery({
    queryKey: ["salesweb", page, limit, searchTerm],
    queryFn: () => getSaleWeb({ page, limit, searchTerm }),
    placeholderData: (prev) => prev,
  });

  const sales: ISaleWeb[] = data?.data || [];
  const totalItems = data?.total || 0;
  const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalItems);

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
      setSelectedIds(sales.map((sale) => sale.ID_Sale));
    }
  };

  const pendientes = useMemo(() => sales.filter((sale) => sale.StateWeb).length, [sales]);
  const completadas = useMemo(() => sales.filter((sale) => !sale.StateWeb).length, [sales]);
  const montoVista = useMemo(
    () => sales.reduce((sum, sale) => sum + Number(sale.Total || 0), 0),
    [sales],
  );

  const formatDate = (date: string) => {
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "-";
    return parsed.toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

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
                  Numero venta
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Fecha
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Estado
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {sales.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-primary/60">
                    No se encontraron ventas web para esta busqueda.
                  </td>
                </tr>
              ) : (
                sales.map((sale) => (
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
                    <td className="px-6 py-4 text-sm text-primary/70">{formatDate(sale.createdAt)}</td>
                    <td className="px-6 py-4 text-sm font-semibold">
                      <span className={sale.StateWeb ? "text-amber-600" : "text-emerald-600"}>
                        {sale.StateWeb ? "Pendiente" : "Completada"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 bg-primary/5 border-t border-primary/10 flex items-center justify-between">
          <p className="text-xs text-primary/60">
            Mostrando {startItem} a {endItem} de {totalItems} ventas web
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
              <span className="material-symbols-outlined">shopping_bag</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Monto en vista</p>
              <p className="text-2xl font-black text-primary">${montoVista.toFixed(2)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-primary/10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600">
              <span className="material-symbols-outlined">schedule</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Pendientes</p>
              <p className="text-2xl font-black text-amber-600">{pendientes}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-primary/10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600">
              <span className="material-symbols-outlined">task_alt</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Completadas</p>
              <p className="text-2xl font-black text-primary">{completadas}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SalesWebList;
