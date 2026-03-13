import { useEffect, useState } from "react";
import ModalCustomers from "../../../sales/customers/modalcustomers/ModalCustomers";
import { postCustomerSale, searchProducts } from "../../../../api/Post/SaleApi/SaleApi";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { getStates } from "../../../../api/Post/StateApi/StateApi";
import { getPayments } from "../../../../api/Post/PaymentApi/PaymentApi";
import { sendCotizacion } from "../../../../api/Post/TicketApi/TicketApi";
import { getQuoteById, postQuote, updateQuote } from "../../../../api/Post/QuotesApi/QuotesApi";
import { getAuthUser } from "../../../../utils/auth";

interface SaleProduct {
  id: number;
  productId: number;
  name: string;
  quantity: number;
  price: number;
  maxAmount: number;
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
  ID_Sale?: number;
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
  ID_Sale?: number;
}

export default function CajasQuotes({ ID_Sale }: CajasProps) {
  const [search, setSearch] = useState("");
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
  const [modalOpen, setModalOpen] = useState(false);

  const allSelected =
    products.length > 0 && products.every((p) => selectedProductsDelete.includes(p.id));

  const subtotal = products.reduce((sum, p) => sum + p.price * p.quantity, 0);
  const iva = products.reduce((sum, p) => sum + p.price * p.quantity * p.iva, 0);
  const total = subtotal + iva;

  const usuario = getAuthUser();
  const idusuario = usuario?.ID_User;

  useEffect(() => {
    if (!ID_Sale) return;

    const fetchSale = async () => {
      try {
        const datasale = await getQuoteById(ID_Sale);
        const quote = datasale.data;

        setCustomerData(quote?.user);

        const mappedProducts: SaleProduct[] = quote.SaleProduct.map((item: any) => ({
          id: item.Stock?.ID_Stock,
          maxAmount: item.Stock?.Amount,
          productId: item.ID_Product,
          name: `${item.Product.Description} - ${item.Stock.Description}`,
          quantity: item.Quantity,
          price: item.Saleprice,
          iva: item.Product?.Iva?.Iva || 0,
        }));
        setProducts(mappedProducts);
      } catch (error) {
        console.error("Error loading quote:", error);
      }
    };

    fetchSale();
  }, [ID_Sale]);

  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const { data: searchResults, isLoading: isSearching } = useQuery({
    queryKey: ["search", debounced],
    queryFn: () => searchProducts(debounced || ""),
    enabled: debounced.length > 0,
  });

  const { data: states } = useQuery({
    queryKey: ["states"],
    queryFn: getStates,
  });

  const { data: paymentsData } = useQuery({
    queryKey: ["payments"],
    queryFn: getPayments,
  });

  const queryClient = useQueryClient();

  const { mutate: createQuoteMutate } = useMutation({
    mutationFn: postQuote,
    onError: (error) => {
      toast.error(`${error.message}`, { position: "top-right" });
    },
    onSuccess: (res) => {
      setIdSale(res.data.ID_Sale);
      setCustomerData(null);
      setProducts([]);
      setSelectedPayment([]);
      setPaymentMethod("");
      setAmount("");
      setReference("");
      toast.success("Cotizacion registrada con exito", {
        position: "top-right",
        progressClassName: "custom-progress",
      });
      queryClient.invalidateQueries({ queryKey: ["quotes"] });
    },
  });

  const { mutate: updateQuoteMutate } = useMutation({
    mutationFn: updateQuote,
    onError: (error) => {
      toast.error(`${error.message}`, { position: "top-right" });
    },
    onSuccess: (res) => {
      setIdSale(res.data.ID_Sale);
      setCustomerData(null);
      setProducts([]);
      setSelectedPayment([]);
      setPaymentMethod("");
      setAmount("");
      setReference("");
      toast.success("Venta completada con exito", {
        position: "top-right",
        progressClassName: "custom-progress",
      });
      queryClient.invalidateQueries({ queryKey: ["quotes"] });
    },
  });

  const { mutate: customerCreateMutate } = useMutation({
    mutationFn: postCustomerSale,
    onError: (error) => {
      toast.error(`${error.message}`, { position: "top-right" });
    },
    onSuccess: (res) => {
      setCustomerData(res.data);
      toast.success("Cliente registrado con exito", {
        position: "top-right",
        progressClassName: "custom-progress",
      });
      queryClient.invalidateQueries({ queryKey: ["customersale"] });
    },
  });

  const { mutate: sendTicketMutate } = useMutation({
    mutationFn: sendCotizacion,
    onError: (error) => {
      toast.error(`${error.message}`, { position: "top-right" });
    },
    onSuccess: () => {
      toast.success("Cotizacion enviada con exito", {
        position: "top-right",
        progressClassName: "custom-progress",
      });
      queryClient.invalidateQueries({ queryKey: ["sendticket"] });
    },
  });

  const handleSaveSale = () => {
    if (products.length === 0) {
      alert("Debes seleccionar productos para completar la venta.");
      return;
    }

    const saleData: SaleData = {
      ...(ID_Sale ? { ID_Sale } : {}),
      ID_User: customerData?.ID_User ?? 0,
      Total: total,
      Balance_Total: total,
      Subtotal: subtotal,
      Iva: iva,
      ID_State: selectedState,
      ID_Operador: Number(idusuario),
      Lote: "",
      Payment: selectedPayment.map((p) => ({
        ID_Payment: p.ID_Payment,
        Description: p.Description,
        Monto: p.Monto,
        ReferenceNumber: p.ReferenceNumber,
      })),
      items: products.map((p) => ({
        productId: p.productId,
        stockId: p.id,
        quantity: p.quantity,
        price: p.price,
        subtotal: p.price * p.quantity,
      })),
    };

    if (ID_Sale) {
      updateQuoteMutate(saleData);
    } else {
      createQuoteMutate(saleData);
    }
  };

  const handleCreateCustomer = () => {
    setModalOpen(true);
  };

  const handleSaveCustomer = (data: CustomerFormData) => {
    setIdSale(null);
    if (data.ID_User != null) {
      setCustomerData(data);
    } else {
      customerCreateMutate(data);
    }
  };

  const handleAddPayment = () => {
    setIdSale(null);
    if (!paymentMethod || !amount) return;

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

  const handleDeletePayment = (index: number) => {
    setSelectedPayment((prev) => prev.filter((_, i) => i !== index));
  };

  const handleImpresTicket = () => {
    try {
      window.open(`${import.meta.env.VITE_API_URL}/ticket/Cotizacion/${idSale}`, "_blank");
    } catch (error) {
      console.error("Error printing ticket:", error);
    }
  };

  const handleSendTicket = () => {
    if (idSale !== null) {
      sendTicketMutate(idSale);
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-primary/10 rounded-xl p-6 shadow-sm relative">
        <div className="flex justify-between items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar producto..."
            className="border border-primary/15 rounded-lg px-3 py-2.5 w-full focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
          />
          <button
            onClick={() => {
              setProducts((prev) => prev.filter((p) => !selectedProductsDelete.includes(p.id)));
              setSelectedProductsDelete([]);
            }}
            className="px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors"
          >
            Quitar
          </button>
        </div>

        {searchResults?.map((product: any) => (
          <li
            key={product.ID_Product}
            className="px-4 py-2 hover:bg-primary/[0.04] cursor-pointer list-none border-x border-primary/10 bg-white"
          >
            <span>{product.Description} - {product.Code}</span>
            <ul className="pl-4">
              {product.Stock?.map((variant: any) => (
                <li
                  key={variant.ID_Stock}
                  onClick={() => {
                    setIdSale(null);
                    setProducts((prev) => {
                      const exists = prev.find((p) => p.id === variant.ID_Stock);

                      if (exists) {
                        if (exists.quantity < variant.Amount) {
                          return prev.map((p) =>
                            p.id === variant.ID_Stock ? { ...p, quantity: p.quantity + 1 } : p,
                          );
                        }

                        alert(`No puedes agregar mas. Stock disponible: ${variant.Amount}`);
                        return prev;
                      }

                      if (variant.Amount > 0) {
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
                            iva: product?.Iva?.Iva || 0,
                          },
                        ];
                      }

                      alert("Stock no disponible");
                      return prev;
                    });

                    setSearch("");
                  }}
                  className="py-1 pl-4 hover:bg-primary/10 cursor-pointer rounded"
                >
                  Variante: {variant.Description} - ${variant.Saleprice}
                </li>
              ))}
            </ul>
          </li>
        ))}

        {search.length > 0 && !isSearching && searchResults?.length === 0 && (
          <div className="absolute top-full left-0 w-full bg-white border border-primary/20 rounded-lg shadow-md z-10 px-4 py-2 text-primary/50">
            No se encontraron productos.
          </div>
        )}
      </section>

      <section className="bg-white border border-primary/10 rounded-xl p-6 shadow-sm overflow-x-auto">
        <h3 className="text-lg font-black text-primary mb-3">Productos en cotizacion</h3>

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
                        checked ? [...prev, p.id] : prev.filter((id) => id !== p.id),
                      );
                    }}
                  />
                </td>
                <td className="py-1 text-primary/80">{p.name}</td>
                <td className="text-center">
                  <input
                    type="number"
                    min={1}
                    max={p.maxAmount || 999}
                    value={p.quantity}
                    onChange={(e) => {
                      const newQuantity = parseInt(e.target.value, 10);
                      if (Number.isNaN(newQuantity)) return;
                      setProducts((prev) =>
                        prev.map((item) =>
                          item.id === p.id ? { ...item, quantity: newQuantity } : item,
                        ),
                      );
                    }}
                    className="w-16 text-center border border-primary/20 rounded px-1 py-0.5"
                  />
                </td>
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
              className="border border-primary/10 rounded-lg p-3 shadow-sm flex flex-col gap-2 divide-y divide-primary/10"
            >
              <div className="flex justify-between items-center pb-2">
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

              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-primary/60">Cantidad:</span>
                <input
                  type="number"
                  min={1}
                  max={p.maxAmount || 999}
                  value={p.quantity}
                  onChange={(e) => {
                    const newQuantity = parseInt(e.target.value, 10);
                    if (Number.isNaN(newQuantity)) return;
                    setProducts((prev) =>
                      prev.map((item) =>
                        item.id === p.id ? { ...item, quantity: newQuantity } : item,
                      ),
                    );
                  }}
                  className="w-20 text-center border border-primary/20 rounded px-1 py-0.5"
                />
              </div>

              <div className="flex justify-between items-center pt-2">
                <span className="font-medium text-primary/70">Subtotal:</span>
                <span className="text-emerald-600 font-semibold">${(p.price * p.quantity).toFixed(2)}</span>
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
          <h3 className="text-lg font-black text-primary">Pagos</h3>
          <span className="text-xs font-bold uppercase tracking-wider text-primary/60 bg-primary/5 px-2 py-1 rounded">
            {selectedPayment.length} pagos
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            {ID_Sale && (
              <select
                id="tipoPago"
                name="tipoPago"
                className="border border-primary/15 rounded-lg px-3 py-2.5 w-full focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
                value={selectedState}
                onChange={(e) => setSelectedState(Number(e.target.value))}
              >
                <option value="" disabled>
                  Selecciona un estado
                </option>
                {states?.map((state: any) => (
                  <option key={state.ID_State} value={state.ID_State}>
                    {state.Description}
                  </option>
                ))}
              </select>
            )}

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
              <input
                type="number"
                id="paymentAmount"
                name="paymentAmount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Monto"
                className="w-full border border-primary/15 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
                required
              />
              <input
                type="text"
                id="reference"
                name="reference"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Referencia"
                className="w-full border border-primary/15 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleAddPayment}
              disabled={!paymentMethod || !amount}
              className="bg-primary text-white px-4 py-2.5 rounded-lg hover:bg-primary/90 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Agregar pago
            </button>
          </div>

          <div className="border border-primary/10 rounded-lg p-3 bg-primary/[0.02] min-h-[180px]">
            {selectedPayment.length === 0 ? (
              <p className="text-sm text-primary/50">Todavia no agregas pagos a esta cotizacion.</p>
            ) : (
              <div className="space-y-2">
                {selectedPayment.map((p, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-1 md:grid-cols-4 gap-2 bg-white p-3 rounded-lg border border-primary/10 text-sm items-center"
                  >
                    <span className="text-primary/80">{p.Description}</span>
                    <span className="font-semibold text-primary">${p.Monto.toFixed(2)}</span>
                    <span className="text-primary/70">{p.ReferenceNumber || "-"}</span>
                    <button
                      onClick={() => handleDeletePayment(i)}
                      className="text-left md:text-right text-red-600 hover:underline"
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
          Imprimir Ticket
        </button>
        <button
          onClick={handleSendTicket}
          className="bg-amber-500 text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-amber-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!idSale}
        >
          Enviar por correo
        </button>
        <button
          onClick={handleSaveSale}
          className="w-full sm:w-auto bg-primary text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-primary/90 transition"
        >
          Completar
        </button>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <ModalCustomers
            onClose={() => setModalOpen(false)}
            onSave={handleSaveCustomer}
            onEdit={customerData?.ID_User}
          />
        </div>
      )}
    </div>
  );
}
