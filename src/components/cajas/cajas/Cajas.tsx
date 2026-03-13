import { useEffect, useState } from "react";
import ModalCustomers from "../../sales/customers/modalcustomers/ModalCustomers";
import { postCustomerSale, postSale, searchProducts } from "../../../api/Post/SaleApi/SaleApi";
import { useQuery } from "@tanstack/react-query";
import { useMutation, useQueryClient  } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { getStates } from "../../../api/Post/StateApi/StateApi";
import { getPayments } from "../../../api/Post/PaymentApi/PaymentApi";
import { sendTicket } from "../../../api/Post/TicketApi/TicketApi";
import { createRetiro } from "../../../api/Post/RetiroApi/RetiroApi";
import { getAuthUser } from "../../../utils/auth";

interface SaleProduct {
  id: number;
  productId: number;
  name: string;
  quantity: number;
  price: number;
  maxAmount?: number;
  stockVariant?: string;
  iva: number;
}

interface SaleItem {
  productId: number;
  stockId: number;
  quantity: number;
  price: number;
  subtotal: number;
}

interface PaymentSale {
  ID_Payment: number;
  Description: string;
  Monto: number;
  ReferenceNumber: string;
}

interface SaleData {
  ID_User: number;
  Total: number;
  Balance_Total: number;
  Subtotal: number;
  Iva: number;
  ID_State: number;
  Payment: PaymentSale[];
  ID_Operador: number;
  Lote: string;
  items: SaleItem[];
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
  Lote: string;
}

  export default function Cajas({ Lote }: CajasProps) {
    const [search, setSearch] = useState('');
    const [debounced, setDebounced] = useState(search);
    const [products, setProducts] = useState<SaleProduct[]>([]);
    const [customerData, setCustomerData] = useState<CustomerFormData | null>(null);
    const [selectedState, setSelectedState] = useState(2);
    const [selectedPayment, setSelectedPayment] = useState<PaymentSale[]>([]);
    const [idSale, setIdSale] = useState<number | null>(null);
    const [paymentMethod, setPaymentMethod] = useState("");
    const [amount, setAmount] = useState("");
    const [reference, setReference] = useState("");


    const [selectedProductsDelete, setSelectedProductsDelete] = useState<number[]>([]);
    const allSelected = products.length > 0 && products.every((p) => selectedProductsDelete.includes(p.id));
    const [modalOpen, setModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<"caja" | "retiro">("caja");

    const subtotal = products.reduce((sum, p) => sum + p.price * p.quantity, 0);
    const iva = products.reduce((sum, p) => sum + (p.price * p.quantity * p.iva), 0);
    const total = subtotal + iva;

    const usuario = getAuthUser();
    const idusuario = usuario?.ID_User;

    useEffect(() => {
      const timeout = setTimeout(() => setDebounced(search), 300);
      return () => clearTimeout(timeout);
    }, [search]);

    const { data, isLoading } = useQuery({
      queryKey: ['search', debounced],
      queryFn: () => searchProducts(debounced || ''),
      enabled: debounced.length > 0,
    });

    const { data: states } = useQuery({
      queryKey: ['states'],
      queryFn: getStates,
    });

    const { data: paymentsData } = useQuery({
      queryKey: ['payments'],
      queryFn: getPayments,
    });

    const queryClient = useQueryClient();

    const { mutate } = useMutation({
      mutationFn: postSale,
      onError: (error) => {
          toast.error(`${error.message}`, {
          position: "top-right",
          });
      },
      onSuccess: (data) => {
          setIdSale(data.data.ID_Sale)
          setCustomerData(null);
          setProducts([]);
          setSelectedPayment([])
          setPaymentMethod("");
          setAmount("");
          setReference("");
          toast.success("Venta registrada con exito", {
          position: "top-right",
          progressClassName: "custom-progress",
          });
          queryClient.invalidateQueries({ queryKey: ['sale'] });
      },
    });

    const { mutate: customerCreateMutate } = useMutation({
      mutationFn: postCustomerSale,
      onError: (error) => {
          toast.error(`${error.message}`, {
          position: "top-right",
          });
      },
      onSuccess: (data) => {
          setCustomerData(data.data);
          toast.success("Cliente registrado con exito", {
          position: "top-right",
          progressClassName: "custom-progress",
          });
          queryClient.invalidateQueries({ queryKey: ['customersale'] });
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
          toast.success("Ticket enviado con exito", {
          position: "top-right",
          progressClassName: "custom-progress",
          });
          queryClient.invalidateQueries({ queryKey: ['sendticket'] });
      },
    });

    const handleSaveSale = async () => {
      if (products.length === 0) {
        alert("Debes seleccionar productos para completar la venta.");
        return;
      }

      const saleData: SaleData = {
        ID_User: customerData?.ID_User ?? 0,
        Total: total,
        Balance_Total: total,
        Subtotal: subtotal,
        Iva: iva,
        ID_State: selectedState,
        ID_Operador: Number(idusuario),
        Lote: Lote,
        Payment: selectedPayment.map(p => ({
          ID_Payment: p.ID_Payment,
          Description: p.Description,
          Monto: p.Monto,
          ReferenceNumber: p.ReferenceNumber,
        })),
        items: products.map(p => ({
          productId: p.productId,
          stockId: p.id,
          quantity: p.quantity,
          price: p.price,
          subtotal: p.price * p.quantity,
        })),
      };

      mutate(saleData);
    };


    const handleCreateCustomer = () => {
      setModalOpen(true);
    };

    const handleSaveCustomer = (data: CustomerFormData) => {
      if (data.ID_User != null) {
        setCustomerData(data);
      } else {
        customerCreateMutate(data);
      }
    };

    const handleAddPayment = () => {
      if (!paymentMethod || Number(amount || 0) <= 0) return;

      const selectedPaymentData = paymentsData?.data?.find(
        (p: PaymentSale) => p.ID_Payment === Number(paymentMethod)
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

      // Limpiar campos
      setPaymentMethod("");
      setAmount("");
      setReference("");
    };

    const handleDeletePayment = (index: number) => {
      setSelectedPayment((prev) => prev.filter((_, i) => i !== index));
    };

    const handleImpresTicket = async () => {
      try {
        window.open(`${import.meta.env.VITE_API_URL}/ticket/${idSale}`, "_blank");
      } catch (error) {
        console.error("Error al imprimir el ticket:", error);
      }
    };

    const handleSendTicket = () => {
      if (idSale !== null) {
        sendTiket(idSale);
      }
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

    // Funcion para manejar el retiro de dinero
    const [idRetiro, setIdRetiro] = useState<number | null>(null);
    const [dataRetiro, setdataRetiro] = useState({
      Amount: "",
      Description: "",
      Payment: "",
      Batch: Lote,
      ID_Operador: idusuario,
    });

    const handleSaveRetiro = () => {
      console.log("Datos del formulario:", dataRetiro);

      createRetiromutate({
        ...dataRetiro,
        ID_Operador: String(idusuario),
      })
    };


    const { mutate: createRetiromutate } = useMutation({
      mutationFn: createRetiro,
      onError: (error) => {
          toast.error(`${error.message}`, {
          position: "top-right",
          });
      },
      onSuccess: (data) => {
              setIdRetiro(data.data.ID_Sale)
              setdataRetiro({
                Amount: "",
                Description: "",
                Payment: "",
                Batch: Lote,
                ID_Operador: idusuario,
              });
          toast.success(data.message , {
          position: "top-right",
          progressClassName: "custom-progress",
          });
          queryClient.invalidateQueries({ queryKey: ['sale'] });
      },
    });

    const isFormValid = Number(dataRetiro.Amount) > 0 && dataRetiro.Description.trim() !== "" && dataRetiro.Payment !== "";

    return (
      <div className="space-y-6">
        
        {/* Encabezado */}
        <div className="flex justify-start gap-1 mb-2 bg-primary/5 p-1 rounded-full text-sm w-48">
          <button
            type="button"
            onClick={() => setActiveTab("caja")}
            className={`px-4 py-2 rounded ${
              activeTab === "caja" ? "bg-primary text-white" : "bg-white text-primary/70 hover:bg-primary/10"
            }`}
          >
            Caja
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("retiro")}
            className={`px-4 py-2 rounded ${
              activeTab === "retiro" ? "bg-primary text-white" : "bg-white text-primary/70 hover:bg-primary/10"
            }`}
          >
            Retiro
          </button>
        </div>

        {activeTab === "caja" && (  
        <>
        <section className="bg-white border border-primary/10 rounded-xl p-6 shadow-sm relative">
          <div className="flex justify-between items-center">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar producto..."
              className="border border-primary/15 rounded-lg px-3 py-2.5 w-full mr-2 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
            />
            <button
              onClick={() => {
                setProducts((prev) =>
                  prev.filter((p) => !selectedProductsDelete.includes(p.id))
                );
                setSelectedProductsDelete([]);
              }}
              className="px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors"
            >
              Quitar
            </button>
          </div>

          {data?.map((product:any) => (
            <li
              key={product.ID_Product}
              className="px-4 py-2 hover:bg-primary/[0.04] cursor-pointer list-none border-x border-primary/10 bg-white"
            >
              <span>{product.Description} - {product.Code}</span>
              <ul className="pl-4">
                {product.Stock?.map((variant:any) => (
                  <li
                    key={variant.ID_Stock}
                    onClick={() => {
                      setProducts((prev) => {
                        setIdSale(null)
                        const exists = prev.find(p => p.id === variant.ID_Stock);
                        if (exists) {
                          return prev.map(p =>
                            p.id === variant.ID_Stock
                              ? { ...p, quantity: p.quantity + 1 }
                              : p
                          );
                        } else {
                          setIdSale(null);
                          return [
                            ...prev,
                            {
                              id: variant.ID_Stock,
                              productId: product.ID_Product,
                              name: `${product.Description} - ${variant.Description}`,
                              quantity: 1,
                              price: variant.Saleprice,
                              maxAmount: variant.Amount,
                              stockVariant: variant.Description,
                              iva: product.Iva.Iva,
                            }
                          ];
                        }
                      });
                      setSearch('');
                    }}

                    className="py-1 pl-4 hover:bg-primary/10 cursor-pointer rounded"
                  >
                    Variante: {variant.Description} - ${variant.Saleprice}
                  </li>
                ))}
              </ul>
            </li>
          ))}

          {search.length > 0 && !isLoading && data?.length === 0 && (
            <div className="absolute top-full left-0 w-full bg-white border border-primary/20 rounded-lg shadow-md z-10 px-4 py-2 text-primary/50">
              No se encontraron productos.
            </div>
          )}
        </section>

        <section className="bg-white border border-primary/10 rounded-xl p-6 shadow-sm overflow-x-auto">
          <h3 className="text-lg font-black text-primary mb-3">Productos en venta</h3>

          {/* Vista tabla en pantallas medianas y grandes */}
          <table className="hidden sm:table w-full text-sm">
            <thead>
              <tr className="border-b border-primary/10 text-primary/60 uppercase text-xs">
                <th className="text-left">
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
                <th className="text-left">Producto</th>
                <th className="text-center">Cantidad</th>
                <th className="text-center">Precio</th>
                <th className="text-center">Subtotal</th>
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
                          checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)
                        );
                      }}
                    />
                  </td>
                  <td className="py-1">{p.name}</td>
                  <td className="text-center">
                    <input
                      type="number"
                      min={1}
                      max={p.maxAmount || 999}
                      value={p.quantity}
                      onChange={(e) => {
                        const newQuantity = parseInt(e.target.value);
                        setProducts((prev) =>
                          prev.map((item) =>
                            item.id === p.id
                              ? { ...item, quantity: newQuantity }
                              : item
                          )
                        );
                      }}
                      className="w-16 text-center border border-primary/20 rounded px-1 py-0.5"
                      required
                    />
                  </td>
                  <td className="text-center text-primary/80">${p.price}</td>
                  <td className="text-center text-primary font-semibold">${(p.price * p.quantity).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Vista tipo cards en moviles */}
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
                          checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)
                        );
                      }}
                    />
                    <span className="font-medium">{p.name}</span>
                  </div>
                  <span className="text-primary/80 font-semibold">${p.price}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-primary/60">Cantidad:</span>
                  <input
                    type="number"
                    min={1}
                    max={p.maxAmount || 999}
                    value={p.quantity}
                    onChange={(e) => {
                      const newQuantity = parseInt(e.target.value);
                      setProducts((prev) =>
                        prev.map((item) =>
                          item.id === p.id
                            ? { ...item, quantity: newQuantity }
                            : item
                        )
                      );
                    }}
                    className="w-20 text-center border border-primary/20 rounded px-1 py-0.5"
                    required
                  />
                </div>

                <div className="flex justify-between items-center border-t border-primary/10 pt-2">
                  <span className="font-medium text-primary/70">Subtotal:</span>
                  <span className="text-green-600 font-semibold">
                    ${(p.price * p.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-primary/10 rounded-xl p-6 shadow-sm">
          <div className="flex flex-col md:flex-wrap md:flex-row justify-between items-start md:items-center gap-4">
          <div className="grid grid-cols-2 gap-3 text-sm w-full md:flex-1 md:min-w-[220px]">
            <p className="text-primary/70">Subtotal: <span className="font-semibold text-primary">${subtotal.toFixed(2)}</span></p>
            <p className="text-primary/70">IVA: <span className="font-semibold text-primary">${iva.toFixed(2)}</span></p>
            <p className="text-primary/70">Total: <span className="font-semibold text-primary">${total.toFixed(2)}</span></p>
          </div>
          <button onClick={handleCreateCustomer} className="px-4 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
            + Agregar cliente
          </button>
        </div>
        </section>

        <section className="bg-white border border-primary/10 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-wrap md:flex-row justify-between items-start md:items-center gap-4">
          <div className="text-sm w-full md:flex-1 md:min-w-[200px]">
            <select
              id="tipoPago"
              name="tipoPago"
              className="border border-primary/15 rounded-lg px-3 py-2.5 w-full focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
              value={selectedState}
              onChange={(e) => setSelectedState(Number(e.target.value))}
            >
              <option value="" disabled>Selecciona un estado</option>
              {isLoading && <option>Cargando...</option>}
              {states?.map((state: any) => (
                <option key={state.ID_State} value={state.ID_State}>
                  {state.Description}
                </option>
              ))}
            </select>
          </div>

          <div className="text-sm w-full md:flex-1 md:min-w-[200px]">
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
          </div>
        </div>

        {paymentMethod && (
          <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 gap-4">
            <div className="w-full">
              <label htmlFor="paymentAmount" className="block text-sm font-medium text-primary/70 mb-1">
                Monto del pago
              </label>
              <input
                type="number"
                id="paymentAmount"
                name="paymentAmount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Ej. 500.00"
                className="w-full max-w-full border border-primary/15 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
                required
              />
            </div>

            <div className="w-full">
              <label htmlFor="reference" className="block text-sm font-medium text-primary/70 mb-1">
                Numero de referencia/Notas
              </label>
              <input
                type="text"
                id="reference"
                name="reference"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Ej. #REF1234"
                className="w-full max-w-full border border-primary/15 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
              />
            </div>

            <div className="col-span-full">
              <button
                type="button"
                onClick={handleAddPayment}
                disabled={Number(amount || 0) <= 0}
                className="w-full sm:w-auto bg-primary text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Agregar pago
              </button>
            </div>
          </div>
        )}

        {selectedPayment.length > 0 && (
          <div className="mt-6">
            <h3 className="text-lg font-black text-primary mb-3">Pagos agregados</h3>

            <div className="hidden md:grid grid-cols-4 gap-4 font-semibold text-primary/60 border-b border-primary/10 pb-1 mb-2 uppercase text-xs">
              <span>Metodo</span>
              <span>Monto</span>
              <span>Referencia</span>
              <span>Accion</span>
            </div>

            <div className="space-y-2">
              {selectedPayment.map((p, i) => (
                <div
                  key={i}
                  className="grid md:grid-cols-4 gap-4 bg-primary/[0.03] p-2 rounded border border-primary/10 text-sm items-center"
                >
                  <div className="flex md:block justify-between">
                    <span className="font-medium md:hidden">Metodo: </span>
                    <span>{p.Description}</span>
                  </div>

                  <div className="flex md:block justify-between">
                    <span className="font-medium md:hidden">Monto: </span>
                    <span>${p.Monto.toFixed(2)}</span>
                  </div>

                  <div className="flex md:block justify-between">
                    <span className="font-medium md:hidden">Referencia: </span>
                    <span>{p.ReferenceNumber || "-"}</span>
                  </div>

                  <div className="flex md:block justify-between">
                    <span className="font-medium md:hidden">Accion: </span>
                    <button
                      onClick={() => handleDeletePayment(i)}
                      className="text-red-600 hover:underline"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}


        <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:justify-end w-full">
          <button
            onClick={handleImpresTicket}
            className="w-full sm:w-auto bg-emerald-600 text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-emerald-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!idSale}
          >
            Imprimir ticket
          </button>
          <button
            onClick={handleSendTicket}
            className="w-full sm:w-auto bg-amber-500 text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-amber-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!idSale}
          >
            Enviar por correo
          </button>
          <button
            onClick={handleSaveSale}
            disabled={products.length === 0}
            className="w-full sm:w-auto bg-primary text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Completar
          </button>
        </div>
        </section>
        </>
        )}

        {activeTab === "retiro" && (
          <section className="bg-white border border-primary/10 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-black text-primary mb-4">Retiro de dinero</h3>

            <div className="mb-4">
              <label className="block text-sm font-medium text-primary/70 mb-1" htmlFor="monto">
                Monto a retirar
              </label>
              <input
                type="number"
                name="Amount"
                value={dataRetiro.Amount}
                onChange={(e) =>
                  setdataRetiro({ ...dataRetiro, Amount: e.target.value })
                }
                placeholder="Ingrese el monto..."
                className="w-full border border-primary/15 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
                required
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-primary/70 mb-1">Lote</label>
              <input
                type="text"
                name="Batch"
                value={`Lote: #${dataRetiro.Batch}`}
                disabled
                className="w-full border border-primary/15 rounded-lg px-3 py-2.5 text-sm bg-primary/[0.03]"
                required
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-primary/70 mb-1" htmlFor="descripcion">
                Motivo del retiro
              </label>
              <textarea
                name="Description"
                value={dataRetiro.Description}
                onChange={(e) =>
                  setdataRetiro({ ...dataRetiro, Description: e.target.value })
                }
                placeholder="Motivo del retiro..."
                rows={3}
                className="w-full border border-primary/15 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
                required
              ></textarea>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-primary/70 mb-1" htmlFor="tipoPago">
                Tipo de retiro
              </label>
              <select
                id="Payment"
                name="Payment"
                className="w-full border border-primary/15 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
                value={dataRetiro.Payment}
                onChange={(e) =>
                  setdataRetiro({ ...dataRetiro, Payment: e.target.value })
                }
                required
              >
                <option value="" disabled>
                  Selecciona un metodo de pago
                </option>
                {paymentsData?.data?.map((payment: any) => (
                  <option key={payment.ID_Payment} value={payment.ID_Payment}>
                    {payment.Description}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-center gap-4">
              <button
                onClick={handleSaveRetiro}
                className={`px-4 py-2.5 rounded-lg bg-primary text-white font-semibold hover:bg-primary/90 transition ${
                  !isFormValid ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                disabled={!isFormValid}
              >
                Confirmar retiro
              </button>
              <button
                className={`px-4 py-2.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition ${
                  idRetiro === null ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                disabled={idRetiro === null}
              >
                Imprimir ticket
              </button>
            </div>
          </section>
        )}


        {modalOpen && (
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50 p-4 md:p-8"
            onClick={() => setModalOpen(false)}
          >
            <div onClick={(e) => e.stopPropagation()}>
              <ModalCustomers onClose={() => setModalOpen(false)} onSave={handleSaveCustomer} />
            </div>
          </div>
        )}
      </div>
    );
  };




