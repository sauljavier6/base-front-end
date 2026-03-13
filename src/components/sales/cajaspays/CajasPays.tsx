import { useEffect, useState } from "react";
import ModalCustomers from "../../sales/customers/modalcustomers/ModalCustomers";
import {
  getSaleById,
  postCustomerWithSale,
  postPaymentSale,
  putCustomerSale,
} from "../../../api/Post/SaleApi/SaleApi";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { getPayments } from "../../../api/Post/PaymentApi/PaymentApi";
import { sendTicket } from "../../../api/Post/TicketApi/TicketApi";

interface SaleProduct {
  id: number;
  productId: number;
  name: string;
  quantity: number;
  price: number;
}

interface PaymentSale {
  ID_SalePayment?: number;
  ID_Payment: number;
  Description: string;
  Monto: number;
  ReferenceNumber: string;
}

interface CustomerFormData {
  ID_User?: number;
  Name: string;
  Phone: string;
  Email: string;
  razonSocial?: string;
  codigoPostal?: string;
  rfc?: string;
  regimenFiscal?: string;
}

interface CajasProps {
  ID_Sale: number;
}

export default function CajasPays({ ID_Sale }: CajasProps) {
  const [products, setProducts] = useState<SaleProduct[]>([]);
  const [customerData, setCustomerData] = useState<CustomerFormData | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<PaymentSale[]>([]);
  const [idSale, setIdSale] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [selectedProductsDelete, setSelectedProductsDelete] = useState<number[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const amountNumber = Number(amount || 0);

  const allSelected =
    products.length > 0 &&
    products.every((p) => selectedProductsDelete.includes(p.id));

  const { data: paymentsData } = useQuery({
    queryKey: ["payments"],
    queryFn: getPayments,
  });

  const { data } = useQuery({
    queryKey: ["sale", ID_Sale],
    queryFn: () => getSaleById(ID_Sale),
    enabled: ID_Sale !== null && ID_Sale !== undefined,
  });

  useEffect(() => {
    if (ID_Sale) {
      setIdSale(ID_Sale);
    }
  }, [ID_Sale]);

  useEffect(() => {
    if (!data) return;

    const mappedProducts: SaleProduct[] = data.SaleProduct.map((item: any) => ({
      id: item.ID_SaleProduct,
      productId: item.ID_Product,
      name: `${item.Product.Description} - ${item.Stock.Description}`,
      quantity: item.Quantity,
      price: item.Saleprice,
    }));
    setProducts(mappedProducts);

    const datacustomer = {
      ID_User: data.Cliente?.ID_User || "",
      Name: data.Cliente?.Name || "",
      Phone: data.Cliente?.Phone?.Description || "",
      Email: data.Cliente?.Email?.Description || "",
      razonSocial: data.Facturacion?.razonSocial || "",
      codigoPostal: data.Facturacion?.codigoPostal || "",
      rfc: data.Facturacion?.rfc || "",
      regimenFiscal: data.Facturacion?.regimenFiscal || "",
    };
    setCustomerData(datacustomer);

    const datapay = data.PaymentSale.map((pago: any) => ({
      ID_SalePayment: pago.ID_PaymentSale,
      ID_Payment: pago.Payment.ID_Payment,
      Description: pago.Payment.Description,
      Monto: pago.Monto,
      ReferenceNumber: pago.ReferenceNumber,
    }));

    setSelectedPayment(datapay);
  }, [data]);

  const queryClient = useQueryClient();

  const { mutate } = useMutation({
    mutationFn: postPaymentSale,
    onError: (error) => {
      toast.error(`${error.message}`, {
        position: "top-right",
      });
    },
    onSuccess: () => {
      toast.success("Pago registrado con exito", {
        position: "top-right",
        progressClassName: "custom-progress",
      });
      queryClient.invalidateQueries({ queryKey: ["sales"] });
      queryClient.invalidateQueries({ queryKey: ["sale"] });
    },
  });

  const { mutate: customerCreateMutate } = useMutation({
    mutationFn: postCustomerWithSale,
    onError: (error) => {
      toast.error(`${error.message}`, {
        position: "top-right",
      });
    },
    onSuccess: () => {
      toast.success("Cliente registrado con exito", {
        position: "top-right",
        progressClassName: "custom-progress",
      });
      queryClient.invalidateQueries({ queryKey: ["sale"] });
    },
  });

  const { mutate: customerUpdateMutate } = useMutation({
    mutationFn: putCustomerSale,
    onError: (error) => {
      toast.error(`${error.message}`, {
        position: "top-right",
      });
    },
    onSuccess: () => {
      toast.success("Cliente actualizado con exito", {
        position: "top-right",
        progressClassName: "custom-progress",
      });
      queryClient.invalidateQueries({ queryKey: ["sale"] });
    },
  });

  const { mutate: sendTiket } = useMutation({
    mutationFn: sendTicket,
    onError: (error) => {
      toast.error(`${error.message}`, {
        position: "top-right",
      });
    },
    onSuccess: () => {
      setIdSale(null);
      toast.success("Ticket enviado con exito", {
        position: "top-right",
        progressClassName: "custom-progress",
      });
      queryClient.invalidateQueries({ queryKey: ["sale"] });
    },
  });

  const handleCreateCustomer = () => {
    setModalOpen(true);
  };

  const handleSaveCustomer = (formData: CustomerFormData) => {
    const extendedData = {
      ...formData,
      ID_Sale,
    };

    if (formData.ID_User != null) {
      customerUpdateMutate(extendedData);
    } else {
      customerCreateMutate(extendedData);
    }
  };

  const handleAddPayment = () => {
    if (!paymentMethod || amountNumber <= 0) return;

    const selectedPaymentData = paymentsData?.data?.find(
      (p: PaymentSale) => p.ID_Payment === Number(paymentMethod),
    );

    setSelectedPayment((prev) => [
      ...prev,
      {
        ID_Payment: Number(paymentMethod),
        Description: selectedPaymentData?.Description || "",
        Monto: parseFloat(amount),
        ReferenceNumber: reference || "",
      },
    ]);

    setPaymentMethod("");
    setAmount("");
    setReference("");
  };

  useEffect(() => {
    if (!modalOpen) return;

    const handleEscClose = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscClose);
    return () => window.removeEventListener("keydown", handleEscClose);
  }, [modalOpen]);

  const handleDeletePayment = (index: number) => {
    setSelectedPayment((prev) => prev.filter((_, i) => i !== index));
  };

  const handleImpresTicket = async () => {
    try {
      window.open(`${import.meta.env.VITE_API_URL}/ticket/${idSale}`, "_blank");
      setIdSale(null);
    } catch (error) {
      console.error("Error printing ticket:", error);
    }
  };

  const handleSendTicket = () => {
    if (idSale !== null) {
      sendTiket(idSale);
    }
  };

  const handleSavePay = () => {
    const filteredPayments = selectedPayment.filter(
      (p) => p.ID_SalePayment === undefined,
    );

    const payload = {
      ID_Sale,
      Payment: filteredPayments,
    };

    mutate(payload);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-primary/10 rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-black text-primary mb-3">Productos en venta</h3>

        <table className="hidden sm:table w-full text-sm">
          <thead>
            <tr className="border-b border-primary/10 text-primary/60 uppercase text-xs">
              <th className="text-left py-2">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedProductsDelete(products.map((p) => p.id));
                    } else {
                      setSelectedProductsDelete([]);
                    }
                  }}
                />
              </th>
              <th className="text-left py-2">Producto</th>
              <th className="text-center py-2">Cantidad</th>
              <th className="text-center py-2">Precio</th>
              <th className="text-center py-2">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-primary/10 hover:bg-primary/[0.02]">
                <td>
                  <input
                    type="checkbox"
                    checked={selectedProductsDelete.includes(p.id)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setSelectedProductsDelete((prev) =>
                        checked ? [...prev, p.id] : prev.filter((id) => id !== p.id),
                      );
                    }}
                  />
                </td>
                <td className="py-2 text-primary/80">{p.name}</td>
                <td className="text-center text-primary/80">{p.quantity}</td>
                <td className="text-center text-primary/80">${p.price}</td>
                <td className="text-center text-primary font-semibold">${(p.price * p.quantity).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="sm:hidden space-y-3">
          {products.map((p) => (
            <div
              key={p.id}
              className="border border-primary/10 rounded-lg p-3 shadow-sm flex flex-col gap-2"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedProductsDelete.includes(p.id)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setSelectedProductsDelete((prev) =>
                        checked ? [...prev, p.id] : prev.filter((id) => id !== p.id),
                      );
                    }}
                  />
                  <span className="font-medium text-primary">{p.name}</span>
                </div>
                <span className="text-primary/80 font-semibold">${p.price}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-primary/60">Cantidad:</span>
                <span className="text-primary">{p.quantity}</span>
              </div>

              <div className="flex justify-between items-center border-t border-primary/10 pt-2">
                <span className="font-medium text-primary/70">Subtotal:</span>
                <span className="text-emerald-600 font-semibold">${(p.price * p.quantity).toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white border border-primary/10 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="grid grid-cols-2 gap-3 text-sm w-full md:flex-1 md:min-w-[220px]">
            <p className="text-primary/70">Subtotal: <span className="font-semibold text-primary">${data?.Subtotal}</span></p>
            <p className="text-primary/70">IVA: <span className="font-semibold text-primary">${data?.Iva}</span></p>
            <p className="text-primary/70">Total: <span className="font-semibold text-primary">${data?.Total}</span></p>
            <p className="text-primary/70">Balance: <span className="font-semibold text-primary">${data?.Balance_Total}</span></p>
          </div>
          <button
            onClick={handleCreateCustomer}
            className="px-4 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            + Agregar cliente
          </button>
        </div>
      </section>

      <section className="bg-white border border-primary/10 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-black text-primary">Registro de pagos</h3>
          <span className="text-xs font-bold uppercase tracking-wider text-primary/60 bg-primary/5 px-2 py-1 rounded">
            {selectedPayment.length} pagos
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <select
              id="metodoPago"
              name="metodoPago"
              className="border border-primary/15 rounded-lg px-3 py-2.5 w-full focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="">Selecciona un metodo de pago</option>
              {paymentsData?.data?.map((payment: any) => (
                <option key={payment.ID_Payment} value={payment.ID_Payment}>
                  {payment.Description}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label htmlFor="paymentAmount" className="block text-sm font-medium text-primary/70 mb-1">
                  Monto
                </label>
                <input
                  type="number"
                  id="paymentAmount"
                  name="paymentAmount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Ej. 500.00"
                  className="w-full border border-primary/15 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="reference" className="block text-sm font-medium text-primary/70 mb-1">
                  Referencia
                </label>
                <input
                  type="text"
                  id="reference"
                  name="reference"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Ej. #REF1234"
                  className="w-full border border-primary/15 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddPayment}
              disabled={!paymentMethod || amountNumber <= 0}
              className="bg-primary text-white px-4 py-2.5 rounded-lg hover:bg-primary/90 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Agregar pago
            </button>
          </div>

          <div className="border border-primary/10 rounded-lg p-3 bg-primary/[0.02] min-h-[180px]">
            {selectedPayment.length === 0 ? (
              <p className="text-sm text-primary/50">Todavia no agregas pagos a esta venta.</p>
            ) : (
              <div className="space-y-2">
                {selectedPayment.map((p, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-1 md:grid-cols-4 gap-2 bg-white p-3 rounded-lg border border-primary/10 text-sm items-center"
                  >
                    <span className="text-primary/80">{p.Description}</span>
                    <span className="font-semibold text-primary">${p.Monto}</span>
                    <span className="text-primary/70">{p.ReferenceNumber || "-"}</span>
                    <button
                      disabled={p.ID_SalePayment !== undefined}
                      onClick={() => handleDeletePayment(i)}
                      className={`text-left md:text-right ${
                        p.ID_SalePayment !== undefined
                          ? "text-gray-400 cursor-not-allowed"
                          : "text-red-600 hover:underline"
                      }`}
                    >
                      Eliminar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:justify-end w-full">
        <button
          onClick={handleImpresTicket}
          className="bg-emerald-600 text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-emerald-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!idSale}
        >
          Imprimir ticket
        </button>
        <button
          onClick={handleSendTicket}
          className="bg-amber-500 text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-amber-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!idSale}
        >
          Enviar por correo
        </button>
        <button
          onClick={handleSavePay}
          disabled={selectedPayment.length === 0}
          className="w-full sm:w-auto bg-primary text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Completar
        </button>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50 p-4 md:p-8"
          onClick={() => setModalOpen(false)}
        >
          <div onClick={(e) => e.stopPropagation()}>
            <ModalCustomers
              onClose={() => setModalOpen(false)}
              onSave={handleSaveCustomer}
              onEdit={customerData?.ID_User}
            />
          </div>
        </div>
      )}
    </div>
  );
}
