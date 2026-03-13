
import { useCallback, useState } from "react";
import { useMutation, useQueryClient  } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { useAuth } from "../../hooks/useAuth";
import ModalCategory from "../../components/category/modalcategory/ModalCategory";
import CategoryList from "../../components/category/categorylist/CategoryList";
import { deleteMultipleCategorys } from "../../api/Post/CategoryApi/CategoryApi";

const CategoryPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [gamaFilter, setGamaFilter] = useState("Todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [CategoryToEdit, setCategoryToEdit] = useState<number | null>(null);
  const [resetChecks, setResetChecks] = useState(false);

  const queryClient = useQueryClient();
  const { isAdmin, isTrabajador } = useAuth();

  const { mutate } = useMutation({
    mutationFn: deleteMultipleCategorys,
    onError: (error) => {
        toast.error(`${error.message}`, {
        position: "top-right",
        });
    },
    onSuccess: () => {
        toast.success("Categoria registrado con éxito", {
        position: "top-right",
        progressClassName: "custom-progress",
        });
        queryClient.invalidateQueries({ queryKey: ['category'] });
    },
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleCreateCategory = () => {
    setModalOpen(true);
    setSelectedIds([])
  };

  const handleDeleteCategory = () => {
    mutate(selectedIds);
    setSelectedIds([])
  };

  const handleEdit = () => {
    if (selectedIds.length === 1) {
      setCategoryToEdit(selectedIds[0]);
      setModalOpen(true);
    } else if (selectedIds.length > 1) {
      toast.warn('Solo puedes editar una categoria a la vez');
    }
  };

  const handleClose = () => {
    setModalOpen(false);
    setCategoryToEdit(null);
    setResetChecks(true);
  };

  const handleDeleteSelectionChange = useCallback((ids: number[]) => {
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
              Gestion de Categorias
            </h2>
            <p className="text-primary/60 text-sm mt-1">
              Administra categorias por gama para tu inventario.
            </p>
          </div>
          {(isAdmin || isTrabajador) && (
            <button
              onClick={handleCreateCategory}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary/90 rounded-lg transition-all shadow-sm font-bold text-sm"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              Agregar Categoria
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
            placeholder="Buscar categoria..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-primary/10 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none text-sm"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
          {["Todos", "Alta", "Media", "Baja"].map((item) => (
            <button
              key={item}
              onClick={() => setGamaFilter(item)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                gamaFilter === item
                  ? "bg-primary text-white"
                  : "bg-white border border-primary/10 text-primary/70 hover:border-primary/30"
              }`}
            >
              {item}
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
              onClick={handleDeleteCategory}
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

      <CategoryList onDelete={handleDeleteSelectionChange} resetChecks={resetChecks}
      onResetComplete={handleResetComplete} searchTerm={searchTerm} gamaFilter={gamaFilter} />

      {modalOpen && (
        <ModalCategory onClose={handleClose} onEdit={CategoryToEdit}/>
      )}
    </div>
  );
};

export default CategoryPage;
