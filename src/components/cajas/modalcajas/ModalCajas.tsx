import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  getBatchbyIs,
  postBatch,
  putBatch,
} from "../../../api/Post/BatchApi/BatchApi";
import { getCorteCaja } from "../../../api/Post/InformationApi/InformationApi";
import { getAuthUser } from "../../../utils/auth";

interface ModalCajasProps {
  onClose: () => void;
  onEdit?: number;
}

const ModalCajas = ({ onClose, onEdit }: ModalCajasProps) => {
  const usuario = getAuthUser();
  const idusuario = usuario?.ID_User;

  const [formData, setFormData] = useState({
    operador: idusuario,
    lote: createBatch(),
    fecha: getTodayDate() || "",
    estado: true,
  });

  useEffect(() => {
    if (onEdit) {
      fetchBatch(onEdit);
    }
  }, [onEdit]);

  const fetchBatch = async (id: number) => {
    try {
      const res = await getBatchbyIs(id);
      const data = res.data;

      setFormData((prev) => ({
        ...prev,
        lote: data.Lote,
        estado: data.State ?? data.Estado,
        fecha: data.Date ? data.Date.slice(0, 10) : "",
        operador: idusuario,
      }));
    } catch (error) {
      console.error("Error loading batch:", error);
    }
  };

  function getTodayDate() {
    const today = new Date();
    return today.toISOString().split("T")[0];
  }

  function createBatch() {
    const now = new Date();
    const datePart = now.toISOString().split("T")[0].replace(/-/g, "");
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    return `${datePart}-${idusuario}-${randomPart}`;
  }

  const queryClient = useQueryClient();

  const { mutate } = useMutation({
    mutationFn: postBatch,
    onError: (error) => {
      toast.error(`${error.message}`, { position: "top-right" });
    },
    onSuccess: () => {
      setFormData({
        operador: idusuario,
        lote: "",
        fecha: "",
        estado: true,
      });
      onClose();
      toast.success("Lote creado con exito", {
        position: "top-right",
        progressClassName: "custom-progress",
      });
      queryClient.invalidateQueries({ queryKey: ["batchs"] });
    },
  });

  const { mutate: editMutate } = useMutation({
    mutationFn: putBatch,
    onError: (error) => {
      toast.error(`${error.message}`, { position: "top-right" });
    },
    onSuccess: () => {
      setFormData({
        operador: idusuario,
        lote: "",
        fecha: "",
        estado: true,
      });
      onClose();
      toast.success("Lote cerrado con exito", {
        position: "top-right",
        progressClassName: "custom-progress",
      });
      queryClient.invalidateQueries({ queryKey: ["batchs"] });
    },
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (onEdit) {
      const payload = {
        id_batch: onEdit,
        operador: idusuario || "",
        lote: formData.lote,
        fecha: formData.fecha,
        estado: formData.estado,
      };

      editMutate(payload);
    } else {
      mutate({
        ...formData,
        operador: idusuario || "",
      });
    }
  };

  const handleDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    await getCorteCaja(formData.lote);
  };

  return (
    <div className="bg-white rounded-xl border border-primary/10 p-4 md:p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4">
          <input
            type="text"
            name="operador"
            value={formData.operador}
            onChange={handleChange}
            placeholder="Operador"
            className="w-full px-4 py-2.5 border border-primary/15 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
          />
          <input
            type="text"
            name="lote"
            value={formData.lote}
            onChange={handleChange}
            placeholder="Lote"
            className="w-full px-4 py-2.5 border border-primary/15 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
          />
          <input
            type="date"
            name="fecha"
            value={formData.fecha}
            onChange={handleChange}
            placeholder="Fecha"
            className="w-full px-4 py-2.5 border border-primary/15 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
          />

          <select
            name="estado"
            value={String(formData.estado)}
            onChange={(e) =>
              setFormData({ ...formData, estado: e.target.value === "true" })
            }
            className="w-full px-4 py-2.5 border border-primary/15 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
          >
            <option value="true">Abierto</option>
            <option value="false">Cerrado</option>
          </select>
        </div>

        <div className="flex flex-col sm:flex-row justify-end mt-6 gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg border border-primary/20 text-primary/70 hover:bg-primary/5 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleDownload}
            className="px-4 py-2.5 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition font-semibold"
          >
            Descargar lote
          </button>
          <button
            type="submit"
            className="px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary/90 transition font-semibold"
          >
            Guardar lote
          </button>
        </div>
      </form>
    </div>
  );
};

export default ModalCajas;
