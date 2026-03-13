import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCategoryList } from "../../../api/Post/CategoryApi/CategoryApi";

export interface CategoryProps {
  ID_Category: number;
  Description: string;
  Genero?: string;
  Gama?: string;
}

interface CategoryListProps {
  onDelete: (ids: number[]) => void;
  resetChecks: boolean;
  onResetComplete: () => void;
  searchTerm: string;
  gamaFilter: string;
}

const CategoryList = ({
  onDelete,
  resetChecks,
  onResetComplete,
  searchTerm,
  gamaFilter,
}: CategoryListProps) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data } = useQuery({
    queryKey: ["category", page, limit, searchTerm],
    queryFn: () => getCategoryList({ page, limit, searchTerm }),
    placeholderData: (prev) => prev,
  });

  const filteredCategories =
    data?.data?.filter((item: CategoryProps) =>
      gamaFilter === "Todos"
        ? true
        : ((item.Gama || item.Genero || "").toLowerCase() === gamaFilter.toLowerCase()),
    ) || [];

  useEffect(() => {
    if (resetChecks) {
      setSelectedIds([]);
      onDelete([]);
      onResetComplete();
    }
  }, [resetChecks, onDelete, onResetComplete]);

  useEffect(() => {
    onDelete(selectedIds);
  }, [selectedIds, onDelete]);

  useEffect(() => {
    setSelectedIds([]);
    onDelete([]);
  }, [page, searchTerm, gamaFilter, onDelete]);

  const handleCheckboxChange = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectAll = () => {
    if (!filteredCategories.length) return;

    if (selectedIds.length === filteredCategories.length) {
      setSelectedIds([]);
    } else {
      const allIds = filteredCategories.map((item: CategoryProps) => item.ID_Category);
      setSelectedIds(allIds);
    }
  };

  const totalVisible = filteredCategories.length;
  const gamaCounts = filteredCategories.reduce(
    (acc: Record<string, number>, item: CategoryProps) => {
      const key = item.Gama || item.Genero || "Sin gama";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    },
    {},
  );
  const mostCommonGama =
    (Object.entries(gamaCounts) as [string, number][])
      .sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";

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
                    checked={
                      selectedIds.length === filteredCategories.length &&
                      filteredCategories.length > 0
                    }
                    onChange={handleSelectAll}
                    className="rounded border-primary/30 text-primary focus:ring-primary"
                  />
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Categoria
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Gama
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider text-right">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {filteredCategories.map((item: CategoryProps) => (
                <tr
                  key={item.ID_Category}
                  className="hover:bg-primary/[0.02] transition-colors"
                >
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.ID_Category)}
                      onChange={() => handleCheckboxChange(item.ID_Category)}
                      onClick={(e) => e.stopPropagation()}
                      className="rounded border-primary/30 text-primary focus:ring-primary"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-primary">
                    {item.Description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-primary/70">
                    {item.Gama || item.Genero || "Sin gama"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <button className="text-primary/40 hover:text-primary transition-colors">
                      <span className="material-symbols-outlined text-[20px]">more_vert</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 bg-primary/5 border-t border-primary/10 flex items-center justify-between">
          <p className="text-xs text-primary/60">
            Mostrando {totalVisible > 0 ? 1 : 0} a {totalVisible} de {data?.total || totalVisible} categorias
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
              <span className="material-symbols-outlined">category</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Categorias Visibles</p>
              <p className="text-2xl font-black text-primary">{totalVisible}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-primary/10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600">
              <span className="material-symbols-outlined">wc</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Gama Mas Comun</p>
              <p className="text-2xl font-black text-amber-600">{mostCommonGama}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-primary/10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600">
              <span className="material-symbols-outlined">check_circle</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Seleccionadas</p>
              <p className="text-2xl font-black text-primary">{selectedIds.length}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CategoryList;
