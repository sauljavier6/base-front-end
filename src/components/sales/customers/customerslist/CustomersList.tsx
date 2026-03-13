import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { getClientes } from "../../../../api/Post/clientesApi/ClientesApi";

interface Cliente {
  ID_User: number;
  ID_Rol: number;
  Name: string;
  Imagen: string;
  State: boolean;
  createdAt: string;
  Email: {
    ID_Email: number;
    Description: string;
    State: boolean;
    createdAt: string;
    updatedAt: string;
  };
}

interface CustomersListProps {
  onEdit: (ids: number[]) => void;
  resetChecks: boolean;
  onResetComplete: () => void;
  searchTerm?: string;
}

const CustomersList = ({ onEdit, resetChecks, onResetComplete, searchTerm }: CustomersListProps) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data } = useQuery({
    queryKey: ["clientes", page, limit, searchTerm],
    queryFn: () => getClientes({ page, limit, searchTerm }),
    placeholderData: (prev) => prev,
  });

  const clients: Cliente[] = data?.data || [];

  useEffect(() => {
    if (resetChecks) {
      setSelectedIds([]);
      onResetComplete();
      onEdit([]);
    }
  }, [resetChecks, onResetComplete, onEdit]);

  useEffect(() => {
    onEdit(selectedIds);
  }, [selectedIds, onEdit]);

  useEffect(() => {
    setSelectedIds([]);
    onEdit([]);
  }, [page, searchTerm, onEdit]);

  const handleCheckboxChange = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleSelectAll = () => {
    if (!clients.length) return;

    if (selectedIds.length === clients.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(clients.map((c: Cliente) => c.ID_User));
    }
  };

  const activos = useMemo(() => clients.filter((c) => c.State).length, [clients]);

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
                    checked={selectedIds.length === clients.length && clients.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-primary/30 text-primary focus:ring-primary"
                  />
                </th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">ID</th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">Nombre</th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">Email</th>
                <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {clients.map((cliente: Cliente) => (
                <tr key={cliente.ID_User} className="hover:bg-primary/[0.02] transition-colors">
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(cliente.ID_User)}
                      onChange={() => handleCheckboxChange(cliente.ID_User)}
                      onClick={(e) => e.stopPropagation()}
                      className="rounded border-primary/30 text-primary focus:ring-primary"
                    />
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-primary">{cliente.ID_User}</td>
                  <td className="px-6 py-4 text-sm text-primary/70">{cliente.Name}</td>
                  <td className="px-6 py-4 text-sm text-primary/70">{cliente.Email?.Description}</td>
                  <td className="px-6 py-4 text-sm font-semibold">
                    <span className={cliente.State ? "text-emerald-600" : "text-red-600"}>
                      {cliente.State ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 bg-primary/5 border-t border-primary/10 flex items-center justify-between">
          <p className="text-xs text-primary/60">
            Mostrando {clients.length > 0 ? 1 : 0} a {clients.length} de {data?.total || clients.length} clientes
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
              <span className="material-symbols-outlined">group</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Clientes en vista</p>
              <p className="text-2xl font-black text-primary">{clients.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-primary/10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600">
              <span className="material-symbols-outlined">verified</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Activos</p>
              <p className="text-2xl font-black text-emerald-600">{activos}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-primary/10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600">
              <span className="material-symbols-outlined">check_box</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary/60 uppercase">Seleccionados</p>
              <p className="text-2xl font-black text-primary">{selectedIds.length}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CustomersList;
