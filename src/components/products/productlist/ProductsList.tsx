import { useEffect, useState } from "react";
import { getProducts } from "../../../api/Post/ProductApi/ProductApi";
import { useQuery } from "@tanstack/react-query";

export interface StockVariant {
  ID_Stock: number;
  ID_Product: number;
  Description: string;
  Amount: number;
  Saleprice: number;
  Purchaseprice: number;
  State: boolean;
}

export interface ProductProps {
  ID_Product: number;
  Description: string;
  Code: string;
  Imagen: string;
  ID_Category: number;
  Category?: {
    ID_Category: number;
    Description: string;
  };
  Stock?: StockVariant[];
}

interface ProductsListProps {
  onDelete: (ids: number[]) => void;
  resetChecks: boolean;
  onResetComplete: () => void;
  searchTerm: string;
  brandFilter: string;
}

const ProductsList = ({
  onDelete,
  resetChecks,
  onResetComplete,
  searchTerm,
  brandFilter,
}: ProductsListProps) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data } = useQuery({
    queryKey: ["products", page, limit, searchTerm],
    queryFn: () => getProducts({ page, limit, searchTerm }),
    placeholderData: (prev) => prev,
  });

  const filteredProducts =
    data?.data?.filter((prod: ProductProps) =>
      brandFilter === "Todos"
        ? true
        : prod.Category?.Description?.toLowerCase() === brandFilter.toLowerCase(),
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
  }, [page, searchTerm, brandFilter, onDelete]);

  const handleCheckboxChange = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectAll = () => {
    if (!filteredProducts.length) return;

    if (selectedIds.length === filteredProducts.length) {
      setSelectedIds([]);
    } else {
      const allIds = filteredProducts.map((prod: ProductProps) => prod.ID_Product);
      setSelectedIds(allIds);
    }
  };

  const lowStockCount = filteredProducts.filter((prod: ProductProps) => {
    const amount = prod.Stock?.[0]?.Amount ?? 0;
    return amount > 0 && amount <= 4;
  }).length;

  const totalStockValue = filteredProducts.reduce((acc: number, prod: ProductProps) => {
    const amount = prod.Stock?.[0]?.Amount ?? 0;
    const salePrice = Number(prod.Stock?.[0]?.Saleprice ?? 0);
    return acc + amount * salePrice;
  }, 0);

  const topReference = filteredProducts[0]?.Description || "N/A";

  const getStockStatus = (amount: number) => {
    if (amount <= 0) {
      return {
        label: "Agotado",
        wrapperClass: "bg-red-100 text-red-700",
        dotClass: "bg-red-500",
      };
    }

    if (amount <= 4) {
      return {
        label: "Stock Bajo",
        wrapperClass: "bg-amber-100 text-amber-700",
        dotClass: "bg-amber-500",
      };
    }

    return {
      label: "En Stock",
      wrapperClass: "bg-emerald-100 text-emerald-700",
      dotClass: "bg-emerald-500",
    };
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
                    checked={
                      selectedIds.length === filteredProducts.length &&
                      filteredProducts.length > 0
                    }
                    onChange={handleSelectAll}
                    className="rounded border-primary/30 text-primary focus:ring-primary"
                  />
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Modelo
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Marca
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Precio Unitario
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider text-right">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {filteredProducts.map((prod: ProductProps) => {
                const amount = prod.Stock?.[0]?.Amount ?? 0;
                const status = getStockStatus(amount);

                return (
                  <tr
                    key={prod.ID_Product}
                    className="hover:bg-primary/[0.02] transition-colors"
                  >
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(prod.ID_Product)}
                        onChange={() => handleCheckboxChange(prod.ID_Product)}
                        onClick={(e) => e.stopPropagation()}
                        className="rounded border-primary/30 text-primary focus:ring-primary"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-primary">
                      {prod.Description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-primary/70">
                      {prod.Category?.Description || "Sin categoria"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-primary/70 font-medium">
                      {amount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-primary/70 font-medium">
                      ${prod.Stock?.[0]?.Saleprice ?? "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-tight ${status.wrapperClass}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${status.dotClass}`}
                        ></span>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <button className="text-primary/40 hover:text-primary transition-colors">
                        <span className="material-symbols-outlined text-[20px]">
                          more_vert
                        </span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 bg-primary/5 border-t border-primary/10 flex items-center justify-between">
          <p className="text-xs text-primary/60">
            Mostrando {filteredProducts.length > 0 ? 1 : 0} a {filteredProducts.length} de {data?.total || filteredProducts.length} productos
          </p>
          <div className="flex gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((old) => Math.max(old - 1, 1))}
              className="p-1.5 rounded-lg border border-primary/20 text-primary/60 hover:bg-white transition-colors disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[20px]">
                chevron_left
              </span>
            </button>
            <button
              disabled={page >= (data?.totalPages || 1)}
              onClick={() => setPage((old) => old + 1)}
              className="p-1.5 rounded-lg border border-primary/20 text-primary/60 hover:bg-white transition-colors disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[20px]">
                chevron_right
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-white p-6 rounded-xl border border-primary/10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined">inventory</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Valor Total Stock</p>
              <p className="text-2xl font-black text-primary">${totalStockValue.toFixed(2)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-primary/10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600">
              <span className="material-symbols-outlined">warning</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Alertas de Stock</p>
              <p className="text-2xl font-black text-amber-600">{lowStockCount} Equipos</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-primary/10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600">
              <span className="material-symbols-outlined">trending_up</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Referencia</p>
              <p className="text-2xl font-black text-primary">{topReference}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductsList;
