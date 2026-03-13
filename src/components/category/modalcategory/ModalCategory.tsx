import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  postCategory,
  getCategoryById,
  updateCategory,
} from "../../../api/Post/CategoryApi/CategoryApi";

interface Props {
  onClose: () => void;
  onCreated?: (id: number) => void;
  onEdit?: number | null;
}

export default function ModalCategory({ onClose, onCreated, onEdit }: Props) {
  const [description, setDescription] = useState("");
  const [gama, setGama] = useState("");

  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["category", onEdit],
    queryFn: () => getCategoryById(onEdit!),
    enabled: !!onEdit,
  });

  useEffect(() => {
    if (data?.data) {
      setDescription(data.data.Description);
      setGama(data.data.Gama || data.data.Genero || "");
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: onEdit
      ? (payload: any) => updateCategory({ id: onEdit, data: payload })
      : postCategory,
    onSuccess: (res: any) => {
      toast.success(onEdit ? "Categoria actualizada" : "Categoria creada");
      queryClient.invalidateQueries({ queryKey: ["category"] });
      onCreated?.(res.ID_Category);
      onClose();
    },
    onError: () => toast.error(onEdit ? "Error al actualizar" : "Error al crear categoria"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    mutation.mutate({
      Description: description,
      Genero: gama,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl border border-primary/10 shadow-xl p-6 w-full max-w-md">
        <div className="flex justify-between items-center border-b border-primary/10 pb-3 mb-4">
          <h2 className="text-xl font-black text-primary">
            {onEdit ? "Editar Categoria" : "Nueva Categoria"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-primary/5 transition-colors"
          >
            <span className="material-symbols-outlined text-primary/70">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descripcion"
            className="w-full px-4 py-2.5 border border-primary/15 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
          />

          <select
            value={gama}
            onChange={(e) => setGama(e.target.value)}
            className="w-full px-4 py-2.5 border border-primary/15 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
          >
            <option value="" disabled>
              Selecciona una gama
            </option>
            <option value="Alta">Alta</option>
            <option value="Media">Media</option>
            <option value="Baja">Baja</option>
          </select>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-primary/20 text-primary/70 hover:bg-primary/5 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-primary text-white font-semibold hover:bg-primary/90 transition-colors"
            >
              {onEdit ? "Actualizar" : "Crear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
