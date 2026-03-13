import React from "react";
import { getDatos } from "../../../api/Post/InformationApi/InformationApi";
import { useQuery } from "@tanstack/react-query";

interface CajasProps {
  Lote: string;
}

const SalesByBatchList = ({ Lote }: CajasProps) => {
  const { data: information } = useQuery({
    queryKey: ["information", Lote],
    queryFn: () => getDatos(Lote),
    enabled: !!Lote,
  });

  const combinedData = React.useMemo(() => {
    if (!information?.data) return [];

    return information.data
      .map((item: any) => {
        if ("ID_Sale" in item) {
          return {
            tipoRegistro: "Venta",
            total: item.Total,
            balance: item.Balance_Total,
            fechaHora: item.createdAt,
          };
        }

        if ("ID_Retiro" in item) {
          return {
            tipoRegistro: "Retiro",
            total: item.Amount,
            balance: "-",
            fechaHora: item.createdAt,
          };
        }

        return null;
      })
      .filter(Boolean)
      .sort(
        (a: any, b: any) =>
          new Date(b.fechaHora).getTime() - new Date(a.fechaHora).getTime(),
      );
  }, [information]);

  return (
    <div className="bg-white rounded-xl border border-primary/10 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-primary/5 border-b border-primary/10">
              <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">Tipo</th>
              <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">Total</th>
              <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">Balance</th>
              <th className="px-6 py-4 text-xs font-bold text-primary/60 uppercase tracking-wider">Fecha y hora</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-primary/10">
            {combinedData?.map((row: any, index: any) => (
              <tr key={index} className="hover:bg-primary/[0.02] transition-colors">
                <td className="px-6 py-4 text-sm font-semibold text-primary">{row.tipoRegistro}</td>
                <td className="px-6 py-4 text-sm text-primary/70">${row.total}</td>
                <td className="px-6 py-4 text-sm text-primary/70">{row.balance}</td>
                <td className="px-6 py-4 text-sm text-primary/70">
                  {new Date(row.fechaHora).toLocaleString("es-MX", {
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: false,
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SalesByBatchList;
