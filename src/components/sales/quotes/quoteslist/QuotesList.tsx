import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getQuotes } from "../../../../api/Post/QuotesApi/QuotesApi";

interface PersonRef {
  ID_Sale?: number;
  Name: string;
}

export interface IQuote {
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

interface QuoteListProps {
  onSelected: (ids: number[]) => void;
  resetChecks: boolean;
  onResetComplete: () => void;
  searchTerm: string;
}

const QuotesList = ({
  onSelected,
  resetChecks,
  onResetComplete,
  searchTerm,
}: QuoteListProps) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data } = useQuery({
    queryKey: ["quotes", page, limit, searchTerm],
    queryFn: () => getQuotes({ page, limit, searchTerm }),
    placeholderData: (prev) => prev,
  });

  const quotes: IQuote[] = data?.data || [];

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
    if (!quotes.length) return;

    if (selectedIds.length === quotes.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(quotes.map((q) => q.ID_Sale));
    }
  };

  const totalQuotes = quotes.reduce((acc, q) => acc + Number(q.Total || 0), 0);
  const totalDebt = quotes.reduce((acc, q) => acc + Number(q.Balance_Total || 0), 0);
  const pendingQuotes = useMemo(
    () => quotes.filter((q) => Number(q.Balance_Total || 0) > 0).length,
    [quotes],
  );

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
                    checked={selectedIds.length === quotes.length && quotes.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-primary/30 text-primary focus:ring-primary"
                  />
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Num Cotizacion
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
              {quotes.map((q) => (
                <tr key={q.ID_Sale} className="hover:bg-primary/[0.02] transition-colors">
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(q.ID_Sale)}
                      onChange={() => handleCheckboxChange(q.ID_Sale)}
                      onClick={(e) => e.stopPropagation()}
                      className="rounded border-primary/30 text-primary focus:ring-primary"
                    />
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-primary">{q.ID_Sale}</td>
                  <td className="px-6 py-4 text-sm text-primary/70">
                    {q.ID_User ? q.user?.Name : "Cliente no asignado"}
                  </td>
                  <td className="px-6 py-4 text-sm text-primary/70 font-semibold">${q.Total}</td>
                  <td className="px-6 py-4 text-sm font-semibold">
                    <span
                      className={
                        Number(q.Balance_Total || 0) > 0 ? "text-amber-600" : "text-emerald-600"
                      }
                    >
                      ${q.Balance_Total}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-primary/70">{q.operator?.Name || "-"}</td>
                  <td className="px-6 py-4 text-sm text-primary/70">{q.Batch || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 bg-primary/5 border-t border-primary/10 flex items-center justify-between">
          <p className="text-xs text-primary/60">
            Mostrando {quotes.length > 0 ? 1 : 0} a {quotes.length} de {data?.total || quotes.length} cotizaciones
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
              <span className="material-symbols-outlined">request_quote</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Monto Cotizado</p>
              <p className="text-2xl font-black text-primary">${totalQuotes.toFixed(2)}</p>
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
              <p className="text-2xl font-black text-amber-600">${totalDebt.toFixed(2)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-primary/10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600">
              <span className="material-symbols-outlined">task_alt</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Cotizaciones con Deuda</p>
              <p className="text-2xl font-black text-primary">{pendingQuotes}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default QuotesList;
