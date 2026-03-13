// PaymentPage.tsx
import React, { useState } from "react";
import { Savesale } from "../../../api/Ecommerce/stripeApi/StripeApi";
import { useCart } from "../../../context/CartContext";
import { toast } from "react-toastify";

export default function PayProducts() {
  const { state, getSubTotal, getIva, getTotal, clearCart, getEnvio } =
    useCart();

  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<7 | 6>(6);
  

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      alert("Ingresa tu nombre completo");
      return;
    }

    if (!phone.trim()) {
      alert("Ingresa tu telefono");
      return;
    }

    if (!email.trim()) {
      alert("Ingresa tu correo");
      return;
    }

    if (!email.includes("@")) {
      alert("Correo invalido");
      return;
    }

    if (!address.trim()) {
      alert("Ingresa tu direccion");
      return;
    }

    if (!paymentMethod) {
      alert("Selecciona un metodo de pago");
      return;
    }

    setLoading(true);
    try {
      const savesale = await Savesale({
        name: name,
        email: email,
        phone: phone,
        address: address,
        paymentMethod: paymentMethod,
        items: state.items,
        total: getTotal(),
        subtotal: getSubTotal(),
        iva: getIva(),
      });

      if (!savesale) {
        toast.error("Errar al registrar compra", {
          position: "top-right",
        });
      }

      toast.success("Compra registrada", {
        position: "top-right",
        progressClassName: "custom-progress",
      });
      clearCart();
      setName("");
      setEmail("");
      setPhone("");
      setAddress("");
    } catch (err) {
      console.error(err);
      toast.error(" Error al procesar", {
        position: "top-right",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 font-display text-slate-900 min-h-screen">
      <main className="w-full px-5 md:px-10 lg:px-16 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-8 flex flex-col gap-10">
            <section>
              <div className="flex items-center gap-4 mb-6">
                <span className="size-8 bg-primary text-white rounded-full flex items-center justify-center font-bold text-sm">
                  1
                </span>
                <h2 className="text-2xl font-black uppercase tracking-tight">
                  Opciones de Entrega
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Nombre */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Nombre completo
                  </label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    placeholder="Juan Perez"
                    type="text"
                  />
                </div>

                {/* Telefono */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Telefono
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    placeholder="664-333-3433"
                    type="tel"
                  />
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Correo electronico
                  </label>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    placeholder="Ejemplo@gmail.com"
                    type="email"
                  />
                </div>

                {/* Direccion (si quieres otro estado luego) */}
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Direccion
                  </label>
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    placeholder="Av. Principal 123, Depto 4B"
                    type="text"
                  />
                </div>
              </div>
            </section>

            <hr className="border-slate-200" />
            <section>
              <div className="flex items-center gap-4 mb-6">
                <span className="size-8 bg-slate-900 text-white rounded-full flex items-center justify-center font-bold text-sm">
                  2
                </span>
                <h2 className="text-2xl font-black uppercase tracking-tight">
                  Metodo de Pago
                </h2>
              </div>

              {/* METODOS DE PAGO */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                <button
                  onClick={() => setPaymentMethod(6)}
                  className={`flex flex-col items-center justify-center gap-3 p-4 border-2 rounded-xl transition-all
      ${
        paymentMethod === 6
          ? "bg-white border-primary shadow-lg shadow-primary/10"
          : "bg-white border-slate-200 hover:border-primary"
      }
                `}
                >
                  <span className="material-symbols-outlined text-2xl">
                    account_balance
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-tighter">
                    Transferencia
                  </span>
                </button>

                <button
                  onClick={() => setPaymentMethod(7)}
                  className={`flex flex-col items-center justify-center gap-3 p-4 border-2 rounded-xl transition-all
                  ${
                    paymentMethod === 7
                      ? "bg-white border-primary shadow-lg shadow-primary/10"
                      : "bg-white border-slate-200 hover:border-primary"
                  }
                `}
                >
                  <span className="material-symbols-outlined text-2xl">
                    payments
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-tighter">
                    Deposito
                  </span>
                </button>
              </div>

              {/* TRANSFERENCIA */}
              {paymentMethod === 6 && (
                <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="material-symbols-outlined text-primary">
                      info
                    </span>
                    <h3 className="text-sm font-black uppercase">
                      Detalles de Transferencia Bancaria
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          Banco
                        </p>
                        <p className="font-bold">BBVA Bancomer</p>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          Titular
                        </p>
                        <p className="font-bold">
                          Cristian Jair Salazar Macias
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          Numero de tarjeta
                        </p>
                        <p className="font-bold font-mono tracking-tight">
                          4152 3138 9371 4084
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          Concepto
                        </p>
                        <p className="font-bold">PEDIDO #000</p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-6 text-[11px] text-slate-500 italic border-t border-slate-200 pt-4">
                    * El pedido se procesara una vez confirmado el recibo de la
                    transferencia (aprox. 24-48 hrs habiles).
                  </p>

                  <p className="mt-2 text-[11px] text-slate-500 italic">
                    Envia el comprobante por WhatsApp al:
                    <span className="font-bold"> 663 403 2690</span>
                  </p>
                </div>
              )}

              {/* DEPOSITO */}
              {paymentMethod === 7 && (
                <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="material-symbols-outlined text-primary">
                      storefront
                    </span>
                    <h3 className="text-sm font-black uppercase">
                      Deposito en tiendas
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          Banco
                        </p>
                        <p className="font-bold">BBVA Bancomer</p>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          Titular
                        </p>
                        <p className="font-bold">
                          Cristian Jair Salazar Macias
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          Numero de tarjeta
                        </p>
                        <p className="font-bold font-mono tracking-tight">
                          4152 3138 9371 4084
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-6 text-[11px] text-slate-500 italic border-t border-slate-200 pt-4">
                    * Puedes depositar en OXXO, 7-Eleven, Farmacia Guadalajara o
                    tienda afiliada.
                  </p>

                  <p className="mt-4 text-[11px] text-slate-500 italic">
                    Envia la foto del comprobante por WhatsApp para liberar tu
                    pedido.
                  </p>

                  <p className="mt-4 text-[11px] font-bold text-slate-600">
                    WhatsApp: 663 403 2690
                  </p>
                </div>
              )}
            </section>

            <hr className="border-slate-200" />
            <section>
              <div className="flex items-center gap-4 mb-6">
                <span className="size-8 border-2 border-slate-200 text-slate-400 rounded-full flex items-center justify-center font-bold text-sm">
                  3
                </span>
                <h2 className="text-2xl font-black uppercase tracking-tight text-slate-400">
                  Revision final
                </h2>
              </div>
              <p className="text-sm text-slate-500 mb-4 font-medium italic">
                Revisa los detalles de tu compra antes de confirmar.
              </p>
            </section>
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 p-8 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none">
              <h3 className="text-xl font-black uppercase tracking-tight mb-6">
                Resumen del Pedido
              </h3>
              <div className="flex flex-col gap-5 mb-8">
                {state?.items?.map((item) => (
                  <div
                    key={`${item.ID_Product}-${item.ID_Stock}`}
                    className="flex gap-4"
                  >
                    <div className="size-20 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        alt={item.Description}
                        className="w-full h-full object-cover"
                        src={item.Imagen}
                      />
                    </div>

                    <div className="flex flex-col justify-center gap-1">
                      <p className="text-sm font-bold leading-tight">
                        {item.Description}
                      </p>

                      <p className="text-xs text-[#4c739a]">
                        {item.StockDescription}
                      </p>

                      <p className="text-sm font-black mt-1">
                        ${item.Saleprice}
                      </p>

                      <p className="text-xs text-slate-500">
                        Cantidad: {item.Quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-3 py-6 border-y border-slate-200">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 font-medium">Subtotal</span>
                  <span className="font-bold">${getSubTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 font-medium">
                    Envio estandar
                  </span>
                  <span className="font-bold text-green-600">
                    ${getSubTotal() === 0 ? "0.00" : getEnvio().toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 font-medium">Impuestos</span>
                  <span className="font-bold">${getIva().toFixed(2)}</span>
                </div>
              </div>
              <div className="flex justify-between items-center py-6 mb-2">
                <span className="text-lg font-black uppercase tracking-tight">
                  Total
                </span>
                <span className="text-3xl font-black tracking-tighter">
                  ${getSubTotal() === 0 ? "0.00" : getTotal().toFixed(2)}
                </span>
              </div>
              <button
                onClick={handleSubmit}
                className="w-full bg-primary text-white py-4 rounded-xl font-black uppercase tracking-widest text-sm transition-all hover:bg-primary/90 active:scale-[0.98]"
              >
                Confirmar Pedido
              </button>

              <div className="mt-6 flex flex-col gap-4">
                <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg">
                  <span className="material-symbols-outlined text-sm text-slate-500">
                    sell
                  </span>
                  <input
                    className="bg-transparent border-none p-0 text-xs focus:ring-0 w-full placeholder:text-slate-400 font-bold uppercase tracking-wider"
                    placeholder="CODIGO PROMO"
                    type="text"
                  />
                  <button className="text-xs font-black uppercase text-slate-900">
                    Aplicar
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-dashed border-slate-300 flex items-start gap-3">
              <span className="material-symbols-outlined text-slate-400 text-lg">
                verified_user
              </span>
              <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                Al completar tu compra, aceptas que valentto mx procese tus
                datos segun nuestra Politica de Privacidad. El tiempo estimado
                de entrega es de 2-4 dias habiles.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

