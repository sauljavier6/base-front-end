import { useQuery } from "@tanstack/react-query";
import { getDatos } from "../../../api/Post/InformationApi/InformationApi";

interface CajasProps {
  Lote: string;
}

const DetallesCaja = ({ Lote }: CajasProps) => {
  const { data: information } = useQuery({
    queryKey: ["information", Lote],
    queryFn: () => getDatos(Lote),
    enabled: !!Lote,
  });

  const ventas = information?.totales?.ventas || 0;
  const salidas = information?.totales?.salidas || 0;

  return (
    <div className="bg-white p-6 rounded-xl border border-primary/10 shadow-sm w-full">
      <h2 className="text-lg font-black text-primary mb-4">Detalle del Lote</h2>

      <div className="space-y-3">
        <div className="flex justify-between items-center border-b border-primary/10 pb-2">
          <span className="text-primary/70">Efectivo</span>
          <span className="font-semibold text-primary">${information?.totales?.efectivo}</span>
        </div>

        <div className="flex justify-between items-center border-b border-primary/10 pb-2">
          <span className="text-primary/70">Tarjetas</span>
          <span className="font-semibold text-primary">${information?.totales?.tarjetas}</span>
        </div>

        <div className="flex justify-between items-center border-b border-primary/10 pb-2">
          <span className="text-primary/70">Cheques</span>
          <span className="font-semibold text-primary">${information?.totales?.cheques}</span>
        </div>

        <div className="flex justify-between items-center border-b border-primary/10 pb-2 mt-4">
          <span className="text-primary font-medium">Ventas</span>
          <span className="text-emerald-600 font-semibold">${ventas}</span>
        </div>

        <div className="flex justify-between items-center border-b border-primary/10 pb-2">
          <span className="text-primary font-medium">Salidas</span>
          <span className="text-red-600 font-semibold">-${salidas}</span>
        </div>

        <div className="flex justify-between items-center mt-4 pt-2 border-t border-primary/20">
          <span className="text-primary font-bold">Total Ingresos</span>
          <span className="text-primary font-bold">${ventas - salidas}</span>
        </div>
      </div>
    </div>
  );
};

export default DetallesCaja;
