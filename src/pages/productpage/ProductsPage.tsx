
import { useCallback, useState } from "react";
import ProductsList from "../../components/products/productlist/ProductsList";
import ModalProduct from "../../components/products/modalproduct/ModalProduct";
import { useMutation, useQueryClient  } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { deleteMultipleProducts } from "../../api/Post/ProductApi/ProductApi";
import { useAuth } from "../../hooks/useAuth";

const ProductsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [brandFilter, setBrandFilter] = useState("Todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [productToEdit, setProductToEdit] = useState<number | null>(null);
  const [resetChecks, setResetChecks] = useState(false);

  const queryClient = useQueryClient();
  const { isAdmin, isTrabajador } = useAuth();

  const { mutate } = useMutation({
    mutationFn: deleteMultipleProducts,
    onError: (error) => {
        toast.error(`${error.message}`, {
        position: "top-right",
        });
    },
    onSuccess: () => {
        toast.success("Producto registrado con éxito", {
        position: "top-right",
        progressClassName: "custom-progress",
        });
        queryClient.invalidateQueries({ queryKey: ['products'] });
        queryClient.invalidateQueries({ queryKey: ['catalog-products'] });
    },
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleCreateProduct = () => {
    setModalOpen(true);
    setSelectedIds([])
  };

  const handleDeleteProduct = () => {
    mutate(selectedIds);
    setSelectedIds([])
  };

  const handleEdit = () => {
    if (selectedIds.length === 1) {
      setProductToEdit(selectedIds[0]);
      setModalOpen(true);
    } else if (selectedIds.length > 1) {
      toast.warn('Solo puedes editar un producto a la vez');
    }
  };

  const handleClose = () => {
    setModalOpen(false);
    setProductToEdit(null);
    setResetChecks(true);
  };

  const handleSelectionChange = useCallback((ids: number[]) => {
    setSelectedIds(ids);
  }, []);

  const handleResetComplete = useCallback(() => {
    setResetChecks(false);
  }, []);

  return (
    <div className="space-y-6">
      <header className="bg-white border border-primary/10 rounded-xl p-6">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-3xl font-black text-primary tracking-tight">
              Inventario de Equipos
            </h2>
            <p className="text-primary/60 text-sm mt-1">
              Gestion centralizada de stock y precios de dispositivos moviles.
            </p>
          </div>
          {(isAdmin || isTrabajador) && (
            <button
              onClick={handleCreateProduct}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary/90 rounded-lg transition-all shadow-sm font-bold text-sm"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              Agregar Producto
            </button>
          )}
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[300px] relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary/40">
            search
          </span>
          <input
            type="text"
            placeholder="Buscar por modelo o marca..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-primary/10 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none text-sm"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
          {["Todos", "Apple", "Samsung", "Xiaomi", "Google"].map((brand) => (
            <button
              key={brand}
              onClick={() => setBrandFilter(brand)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                brandFilter === brand
                  ? "bg-primary text-white"
                  : "bg-white border border-primary/10 text-primary/70 hover:border-primary/30"
              }`}
            >
              {brand}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(isAdmin || isTrabajador) && (
            <button
              onClick={handleEdit}
              disabled={selectedIds.length !== 1}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${
                selectedIds.length !== 1
                  ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                  : "bg-emerald-600 text-white hover:bg-emerald-700"
              }`}
            >
              Editar
            </button>
          )}
          {isAdmin && (
            <button
              onClick={handleDeleteProduct}
              disabled={selectedIds.length === 0}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${
                selectedIds.length === 0
                  ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                  : "bg-red-600 text-white hover:bg-red-700"
              }`}
            >
              Eliminar
            </button>
          )}
        </div>
      </div>

      <ProductsList
        onDelete={handleSelectionChange}
        resetChecks={resetChecks}
        onResetComplete={handleResetComplete}
        searchTerm={searchTerm}
        brandFilter={brandFilter}
      />

      {modalOpen && (
        <ModalProduct onClose={handleClose}  onEdit={productToEdit} />
      )}
    </div>
  );
};

export default ProductsPage;

