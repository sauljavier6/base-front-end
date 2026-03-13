import { useQuery } from "@tanstack/react-query";
import { getBatch } from "../../../api/Post/BatchApi/BatchApi";
import { useEffect, useState } from "react";

interface CajasListProps {
  openCaja: (Lote: string) => void;
  openBatch: (ID_Batch: number | undefined) => void;
  resetChecks: boolean;
  onResetComplete: () => void;
  searchTerm: string;
}

export interface User {
  ID_User: number;
  Name: string;
}

export interface Batch {
  ID_Batch: number;
  Lote: string;
  Date: Date;
  User: User;
  State: boolean;
}

const CajasList = ({ openCaja, openBatch, resetChecks, onResetComplete, searchTerm }: CajasListProps) => {
  const { data: batchsData } = useQuery({
    queryKey: ["batchs", searchTerm],
    queryFn: () => getBatch(searchTerm),
    placeholderData: (prev) => prev,
  });

  const [selectedBatchId, setSelectedBatchId] = useState<number | null>(null);

  useEffect(() => {
    if (!resetChecks) return;

    setSelectedBatchId(null);
    openBatch(undefined);
    onResetComplete();
  }, [resetChecks, openBatch, onResetComplete]);

  const handleCheckToggle = (id: number) => {
    setSelectedBatchId((prev) => {
      const next = prev === id ? null : id;
      openBatch(next ?? undefined);
      return next;
    });
  };

  return (
    <div className="bg-white rounded-xl border border-primary/10 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-primary/5 border-b border-primary/10">
              <th className="px-4 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider"></th>
              <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">ID</th>
              <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">Lote</th>
              <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">Creado por</th>
              <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">Fecha</th>
              <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-primary/10">
            {batchsData?.data?.map((batch: Batch) => (
              <tr
                key={batch.ID_Batch}
                className="hover:bg-primary/[0.02] transition-colors cursor-pointer"
                onClick={() => openCaja(batch.Lote)}
              >
                <td className="px-4 py-4">
                  <input
                    type="checkbox"
                    checked={selectedBatchId === batch.ID_Batch}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => handleCheckToggle(batch.ID_Batch)}
                    className="rounded border-primary/30 text-primary focus:ring-primary"
                  />
                </td>
                <td className="px-6 py-4 text-sm font-semibold text-primary">{batch.ID_Batch}</td>
                <td className="px-6 py-4 text-sm text-primary/70">{batch.Lote}</td>
                <td className="px-6 py-4 text-sm text-primary/70">{batch.User.Name}</td>
                <td className="px-6 py-4 text-sm text-primary/70">
                  {batch.Date
                    ? new Date(batch.Date).toLocaleDateString("es-MX", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })
                    : ""}
                </td>
                <td className="px-6 py-4 text-sm font-semibold">
                  <span
                    className={batch.State ? "text-emerald-600" : "text-red-600"}
                  >
                    {batch.State ? "Activo" : "Inactivo"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CajasList;
