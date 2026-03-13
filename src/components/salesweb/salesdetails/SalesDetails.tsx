import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { getSaleById, pathStateWebSale, printRemision } from "../../../api/Post/SaleApi/SaleApi";

export interface ClienteInfo {
  ID_User: number;
  Name: string;
  Email?: {
    ID_Email: number;
    Description: string;
  };
  Phone?: {
    ID_Phone: number;
    Description: string;
  };
}

export interface ProductInfo {
  ID_Product: number;
  Description: string;
  ID_Category: number;
  Code: string;
  ID_Iva: number;
  SalePrice: string;
  PurchasePrice: string;
}

export interface StockInfo {
  ID_Stock: number;
  Description: string;
  Amount: number;
  Saleprice: string;
  Purchaseprice: string;
}

export interface SaleProduct {
  ID_SaleProduct: number;
  ID_Sale: number;
  ID_Product: number;
  ID_Stock: number;
  Quantity: number;
  Product: ProductInfo;
  Stock: StockInfo;
  State: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Venta {
  ID_Sale: number;
  ID_User: number;
  ID_Operador: number;
  ID_State: number;
  Cliente: ClienteInfo;
  Facturacion: null;
  Address?: {
    Description?: string;
  };
  SaleProduct: SaleProduct[];
  Subtotal: string;
  Iva: string;
  Total: string;
  Balance_Total: string;
  StateWeb: boolean;
  Batch: string;
  createdAt: string;
  updatedAt: string;
}

interface Props {
  sale: number | null;
}

const formatDate = (date: string) => {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const SalesDetailComponent = ({ sale }: Props) => {
  const queryClient = useQueryClient();

  const { data, error, isLoading } = useQuery<Venta>({
    queryKey: ["salewebbyid", sale],
    queryFn: () => getSaleById(sale!),
    placeholderData: (prev) => prev,
    enabled: sale !== null && sale !== undefined,
  });

  const { mutate: completeSaleMutate, isPending } = useMutation({
    mutationFn: () => pathStateWebSale(sale!),
    onSuccess: (resp: { success?: boolean; message?: string }) => {
      if (resp?.success) {
        toast.success("Venta web completada con exito");
        queryClient.invalidateQueries({ queryKey: ["salesweb"] });
        queryClient.invalidateQueries({ queryKey: ["salewebbyid", sale] });
      } else {
        toast.error(resp?.message || "No se pudo completar la venta");
      }
    },
    onError: (mutationError: Error) => {
      toast.error(mutationError.message || "No se pudo completar la venta");
    },
  });

  const handlePrintRemision = () => {
    printRemision(sale!);
  };

  const handleCompletar = () => {
    completeSaleMutate();
  };

  if (isLoading) {
    return (
      <div className="bg-white border border-primary/10 rounded-xl p-8 text-center text-primary/60">
        Cargando venta...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-white border border-primary/10 rounded-xl p-8 text-center text-primary/60">
        No hay informacion de la venta.
      </div>
    );
  }

  const isPendingWebSale = Boolean(data.StateWeb);

  return (
    <div className="space-y-6">
      <section className="bg-white border border-primary/10 rounded-xl p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-black text-primary">Atender venta #{data.ID_Sale}</h3>
            <p className="text-sm text-primary/60 mt-1">
              Fecha: {formatDate(data.createdAt)} | Estado:{" "}
              <span className={isPendingWebSale ? "text-amber-600 font-semibold" : "text-emerald-600 font-semibold"}>
                {isPendingWebSale ? "Pendiente" : "Completada"}
              </span>
            </p>
          </div>
          <div className="text-sm text-primary/70">
            <p>Total: <span className="font-bold text-primary">${data.Total}</span></p>
            <p>Subtotal: <span className="font-bold text-primary">${data.Subtotal}</span></p>
          </div>
        </div>
      </section>

      <section className="bg-white border border-primary/10 rounded-xl p-6 shadow-sm">
        <h4 className="text-lg font-black text-primary mb-3">Datos del cliente</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
          <p className="text-primary/70">
            <span className="font-semibold text-primary">Nombre:</span> {data.Cliente?.Name || "-"}
          </p>
          <p className="text-primary/70">
            <span className="font-semibold text-primary">Email:</span> {data.Cliente?.Email?.Description || "-"}
          </p>
          <p className="text-primary/70">
            <span className="font-semibold text-primary">Telefono:</span> {data.Cliente?.Phone?.Description || "-"}
          </p>
        </div>
        <div className="mt-2 text-sm text-primary/70">
          <span className="font-semibold text-primary">Direccion:</span> {data.Address?.Description || "-"}
        </div>
      </section>

      <section className="bg-white border border-primary/10 rounded-xl p-6 shadow-sm">
        <h4 className="text-lg font-black text-primary mb-3">Productos</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-primary/5 border-b border-primary/10">
                <th className="px-4 py-3 text-xs font-bold text-primary/60 uppercase tracking-wider">Producto</th>
                <th className="px-4 py-3 text-xs font-bold text-primary/60 uppercase tracking-wider text-center">Cantidad</th>
                <th className="px-4 py-3 text-xs font-bold text-primary/60 uppercase tracking-wider text-center">Precio</th>
                <th className="px-4 py-3 text-xs font-bold text-primary/60 uppercase tracking-wider text-right">Importe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {data.SaleProduct?.map((item) => (
                <tr key={item.ID_SaleProduct} className="hover:bg-primary/[0.02] transition-colors">
                  <td className="px-4 py-3 text-sm text-primary/80">
                    {item.Product.Description} - {item.Stock.Description}
                  </td>
                  <td className="px-4 py-3 text-sm text-center text-primary/80">{item.Quantity}</td>
                  <td className="px-4 py-3 text-sm text-center text-primary/80">${item.Stock.Saleprice}</td>
                  <td className="px-4 py-3 text-sm text-right font-semibold text-primary">
                    ${(item.Quantity * Number(item.Stock.Saleprice)).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex flex-col sm:flex-row sm:justify-end gap-2">
        <button
          onClick={handlePrintRemision}
          className="px-4 py-2.5 rounded-lg font-semibold text-sm text-white bg-primary hover:bg-primary/90 transition-colors"
        >
          Remision
        </button>
        <button
          onClick={handleCompletar}
          disabled={!isPendingWebSale || isPending}
          className={`px-4 py-2.5 rounded-lg font-semibold text-sm text-white transition-colors ${
            !isPendingWebSale || isPending
              ? "bg-slate-300 cursor-not-allowed"
              : "bg-emerald-600 hover:bg-emerald-700"
          }`}
        >
          Completar
        </button>
      </div>
    </div>
  );
};

export default SalesDetailComponent;
