import { useEffect, useMemo, useState,  type ReactNode } from "react";
import { NavLink, useNavigate, useParams } from "react-router-dom";
import {
  getProductByGender,
  getProductById,
} from "../../../api/Ecommerce/productsApi/ProductsApi";
import { useCart } from "../../../context/CartContext";
import { useCreditCart } from "../../../context/CreditCartContext";

interface Category {
  ID_Category: number;
  Genero: string;
  Description: string;
}

interface Iva {
  ID_Iva: number;
  Description: string;
  Iva: number;
}

interface Stock {
  ID_Stock: number;
  Amount: number;
  Description: string;
  Saleprice: number;
  Purchaseprice: number;
}

interface Imagenes {
  ID_Image: number;
  Imagen: string;
}

interface Product {
  ID_Product: number;
  Description: string;
  Code: string;
  Category: Category;
  Stock: Stock[];
  Iva: Iva;
  ImagenProduct: Imagenes[];
  createdAt?: string;
}

const money = (value: number) => `$${Number(value || 0).toFixed(2)}`;

export default function DetailsProduct() {
  const { state, addItem } = useCart();
  const { addItem: addCreditItem } = useCreditCart();
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<Stock | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedQty, setSelectedQty] = useState(1);
  const [termMonths, setTermMonths] = useState(24);
  const [downPayment, setDownPayment] = useState(0);
  const [activeTab, setActiveTab] = useState<"overview" | "specs" | "terms" | "reviews">("overview");

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!id) return;

        const productData = await getProductById(Number(id));
        setProduct(productData);
        setSelectedVariant(
          productData.Stock?.find((s: Stock) => s.Amount > 0) ||
            productData.Stock?.[0] ||
            null,
        );
        setSelectedImage(0);

        const related = await getProductByGender(productData.Category?.Genero || "");
        setRelatedProducts(
          (related?.data || []).filter(
            (p: Product) => p.ID_Product !== productData.ID_Product,
          ),
        );
      } catch (error) {
        console.error("Error fetching product detail:", error);
      }
    };

    fetchData();
  }, [id]);

  const basePrice = useMemo(() => {
    if (!product?.Stock?.length) return 0;
    return Math.min(...product.Stock.map((s) => Number(s.Saleprice || 0)));
  }, [product]);

  const cartQtyByStock = useMemo(() => {
    const map = new Map<number, number>();
    if (!product) return map;

    state.items.forEach((item) => {
      if (item.ID_Product !== product.ID_Product) return;
      map.set(item.ID_Stock, (map.get(item.ID_Stock) || 0) + item.Quantity);
    });

    return map;
  }, [product, state.items]);

  const inCartQty = useMemo(() => {
    if (!selectedVariant) return 0;
    return cartQtyByStock.get(selectedVariant.ID_Stock) || 0;
  }, [cartQtyByStock, selectedVariant]);

  const selectedPrice = Number(selectedVariant?.Saleprice || basePrice || 0);
  const totalFinanced = Math.max(selectedPrice - downPayment, 0);
  const estimatedMonthly = termMonths > 0 ? totalFinanced / termMonths : totalFinanced;
  const estimatedWeekly = estimatedMonthly / 4;

  const availableToAdd = selectedVariant
    ? Math.max((selectedVariant.Amount || 0) - inCartQty, 0)
    : 0;

  const cannotAdd =
    !selectedVariant || selectedVariant.Amount <= 0 || availableToAdd <= 0;

  useEffect(() => {
    setSelectedQty(1);
  }, [selectedVariant?.ID_Stock]);

  useEffect(() => {
    if (selectedQty > availableToAdd && availableToAdd > 0) {
      setSelectedQty(availableToAdd);
    }
  }, [availableToAdd, selectedQty]);

  const handleAddToCart = () => {
    if (!product || !selectedVariant || cannotAdd) return;

    const qtyToAdd = Math.min(selectedQty, availableToAdd);
    if (qtyToAdd <= 0) return;

    addItem({
      ID_Product: product.ID_Product,
      Description: product.Description,
      ID_Stock: selectedVariant.ID_Stock,
      StockDescription: selectedVariant.Description || "Variante",
      Saleprice: Number(selectedVariant.Saleprice || 0),
      Quantity: qtyToAdd,
      Iva: Number(product.Iva?.Iva || 0),
      Imagen: product.ImagenProduct?.[selectedImage]?.Imagen
        ? `${import.meta.env.VITE_API_URL_IMAGES}${product.ImagenProduct[selectedImage].Imagen}`
        : undefined,
    });

    setSelectedQty(1);
  };

    const handleAddToCreditCart = () => {
    if (!product || !selectedVariant || cannotAdd) return;

    const qtyToAdd = Math.min(selectedQty, availableToAdd);
    if (qtyToAdd <= 0) return;

    addCreditItem({
      ID_Product: product.ID_Product,
      Description: product.Description,
      ID_Stock: selectedVariant.ID_Stock,
      StockDescription: selectedVariant.Description || "Variante",
      Saleprice: Number(selectedVariant.Saleprice || 0),
      Quantity: qtyToAdd,
      Iva: Number(product.Iva?.Iva || 0),
      Imagen: product.ImagenProduct?.[selectedImage]?.Imagen
        ? `${import.meta.env.VITE_API_URL_IMAGES}${product.ImagenProduct[selectedImage].Imagen}`
        : undefined,
    });

    setSelectedQty(1);
  };

  if (!product) {
    return (
      <main className="w-full px-5 md:px-10 lg:px-16 py-8">
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
          Cargando producto...
        </div>
      </main>
    );
  }

  return (
    <main className="w-full px-5 md:px-10 lg:px-16 py-8">
      <nav className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-8 uppercase tracking-wider">
        <NavLink to="/" className="hover:text-primary transition-colors">
          Inicio
        </NavLink>
        <span className="material-symbols-outlined text-sm">chevron_right</span>
        <NavLink to="/productos" className="hover:text-primary transition-colors">
          {product.Category?.Description || "Catalogo"}
        </NavLink>
        <span className="material-symbols-outlined text-sm">chevron_right</span>
        <span className="text-primary font-bold">{product.Description}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <div className="lg:col-span-8 space-y-10">
          <section>
            <div className="bg-white rounded-2xl overflow-hidden aspect-[4/3] flex items-center justify-center border border-slate-200 relative group">
              <img
                alt={product.Description}
                className="w-full h-full object-contain p-8 transition-transform duration-500 group-hover:scale-105"
                src={
                  product.ImagenProduct?.[selectedImage]?.Imagen
                    ? `${import.meta.env.VITE_API_URL_IMAGES}${product.ImagenProduct[selectedImage].Imagen}`
                    : "https://via.placeholder.com/900x700?text=Sin+imagen"
                }
              />
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
                {(product.ImagenProduct || []).map((img, idx) => (
                  <button
                    key={img.ID_Image}
                    onClick={() => setSelectedImage(idx)}
                    className={`w-2.5 h-2.5 rounded-full ${idx === selectedImage ? "bg-primary" : "bg-slate-300"}`}
                  />
                ))}
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-primary">Especificaciones tecnicas</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <SpecCard
                icon="memory"
                title="Modelo y variante"
                text={`${product.Description} - ${selectedVariant?.Description || "Base"}`}
              />
              <SpecCard icon="photo_camera" title="Codigo" text={`SKU: ${product.Code}`} />
              <SpecCard
                icon="battery_charging_full"
                title="Disponibilidad"
                text={`${availableToAdd} disponibles para agregar`}
              />
            </div>
          </section>

          <section className="bg-primary text-white p-8 rounded-2xl shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
              <div>
                <h2 className="text-2xl font-bold text-accent-cyan">Simulador de credito</h2>
                <p className="text-slate-300 text-sm">Ajusta plazo y enganche para estimar tu pago ideal.</p>
              </div>
              <div className="bg-white/10 px-4 py-2 rounded-lg border border-white/10">
                <span className="text-xs text-slate-300 uppercase block">Tasa de interes</span>
                <span className="font-bold text-lg">
                  0% APR <span className="text-xs font-normal text-accent-cyan">Promo</span>
                </span>
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <div className="flex justify-between mb-3">
                  <label className="text-sm font-medium">Plazo de financiamiento</label>
                  <span className="text-accent-cyan font-bold">{termMonths} meses</span>
                </div>
                <input
                  className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-accent-cyan"
                  type="range"
                  min={12}
                  max={60}
                  step={12}
                  value={termMonths}
                  onChange={(e) => setTermMonths(Number(e.target.value))}
                />
              </div>

              <div>
                <div className="flex justify-between mb-3">
                  <label className="text-sm font-medium">Enganche</label>
                  <span className="text-accent-cyan font-bold">{money(downPayment)}</span>
                </div>
                <input
                  className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-accent-cyan"
                  type="range"
                  min={0}
                  max={Math.max(selectedPrice, 0)}
                  step={50}
                  value={Math.min(downPayment, selectedPrice)}
                  onChange={(e) => setDownPayment(Number(e.target.value))}
                />
              </div>

              <div className="pt-5 border-t border-white/10 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-300 uppercase">Pago semanal estimado</p>
                  <p className="text-4xl font-black text-accent-cyan">{money(estimatedWeekly)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-300 uppercase">Total financiado</p>
                  <p className="text-xl font-bold">{money(totalFinanced)}</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-24 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-lg">
              <div className="mb-6">
                <span className="bg-accent-cyan/10 text-primary text-[10px] font-black uppercase px-2 py-1 rounded tracking-widest mb-2 inline-block">
                  Mas vendido
                </span>
                <h1 className="text-3xl font-black text-primary">{product.Description}</h1>
                <p className="text-slate-500 text-sm mt-1">
                  {selectedVariant?.Description || "Variante predeterminada"}
                </p>
              </div>

              <div className="space-y-4 mb-7">
                <div className="flex flex-col">
                  <span className="text-sm text-slate-400">Precio total</span>
                  <span className="text-2xl font-bold text-slate-900">{money(selectedPrice)}</span>
                </div>
                <div className="p-4 bg-accent-cyan/10 rounded-xl border border-accent-cyan/20">
                  <span className="text-xs text-primary/70 font-semibold uppercase block mb-1">
                    Pago con credito
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-primary">{money(estimatedWeekly)}</span>
                    <span className="text-sm font-bold text-primary/70">/sem</span>
                  </div>
                  <p className="text-[10px] text-primary/60 mt-2 font-medium">
                    Basado en {termMonths} meses a 0% APR
                  </p>
                </div>
              </div>

              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Variante</p>
                <div className="grid grid-cols-1 gap-2">
                  {(product.Stock || []).map((variant) => {
                    const inCartForVariant = cartQtyByStock.get(variant.ID_Stock) || 0;
                    const availableVariant = Math.max((variant.Amount || 0) - inCartForVariant, 0);
                    const isSelected = selectedVariant?.ID_Stock === variant.ID_Stock;
                    const isDisabled = availableVariant <= 0;

                    return (
                      <button
                        key={variant.ID_Stock}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => setSelectedVariant(variant)}
                        className={`w-full rounded-xl border px-3 py-3 text-left transition-all ${
                          isSelected
                            ? "border-primary bg-primary/5"
                            : "border-slate-200 hover:border-primary/40"
                        } ${isDisabled ? "opacity-60 cursor-not-allowed hover:border-slate-200" : ""}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-bold text-primary">{variant.Description || "Variante"}</p>
                            <p className="text-xs text-slate-500">{money(Number(variant.Saleprice || 0))}</p>
                          </div>
                          <span
                            className={`text-[10px] font-bold px-2 py-1 rounded uppercase ${
                              availableVariant > 0
                                ? "bg-green-100 text-green-700"
                                : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {availableVariant > 0 ? `${availableVariant} disponibles` : "Sin stock"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Cantidad</p>
                <div className="inline-flex items-center rounded-xl border border-slate-200 overflow-hidden bg-white">
                  <button
                    type="button"
                    className="w-10 h-10 text-lg font-bold text-primary hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-white transition-colors"
                    disabled={selectedQty <= 1}
                    onClick={() => setSelectedQty((prev) => Math.max(prev - 1, 1))}
                  >
                    -
                  </button>
                  <div className="w-12 h-10 grid place-items-center font-bold text-primary border-x border-slate-200">
                    {selectedQty}
                  </div>
                  <button
                    type="button"
                    className="w-10 h-10 text-lg font-bold text-primary hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-white transition-colors"
                    disabled={cannotAdd || selectedQty >= availableToAdd}
                    onClick={() => setSelectedQty((prev) => Math.min(prev + 1, availableToAdd))}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={cannotAdd}
                  className="w-full h-12 bg-white border border-slate-300 hover:border-primary/40 hover:bg-slate-50 text-primary font-bold rounded-xl transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-[18px]">shopping_cart</span>
                  {cannotAdd ? "Sin stock" : "Agregar al carrito"}
                </button>
                <button
                  onClick={handleAddToCreditCart}
                  disabled={cannotAdd}
                  className={`w-full h-12 font-bold rounded-xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${
                    cannotAdd
                      ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                      : "bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20"
                  }`}
                >
                  <span className="material-symbols-outlined">credit_score</span>
                  {cannotAdd ? "Sin stock" : "Solicitar credito"}
                </button>
              </div>

              <div className="mt-7 pt-6 border-t border-slate-100 grid grid-cols-2 gap-3">
                <Trust icon="bolt" text="Aprobacion rapida" color="text-green-500" />
                <Trust icon="verified_user" text="Pago seguro" color="text-blue-500" />
                <Trust icon="workspace_premium" text="Distribuidor confiable" color="text-orange-500" />
                <Trust icon="local_shipping" text="Envio gratis" color="text-purple-500" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200">
              <h3 className="font-bold text-sm mb-4">Tu configuracion</h3>
              <div className="space-y-4 text-sm">
                <Row label="Variante" value={selectedVariant?.Description || "-"} />
                <Row label="Stock" value={`${availableToAdd} disponibles`} />
                <Row label="Categoria" value={product.Category?.Description || "-"} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="mt-16 border-t border-slate-200 pt-10">
        <div className="flex gap-8 border-b border-slate-200 mb-8 overflow-x-auto pb-px">
          <TabButton active={activeTab === "overview"} onClick={() => setActiveTab("overview")}>
            Resumen
          </TabButton>
          <TabButton active={activeTab === "specs"} onClick={() => setActiveTab("specs")}>
            Especificaciones completas
          </TabButton>
          <TabButton active={activeTab === "terms"} onClick={() => setActiveTab("terms")}>
            Terminos de credito
          </TabButton>
          <TabButton active={activeTab === "reviews"} onClick={() => setActiveTab("reviews")}>
            Resenas de clientes
          </TabButton>
        </div>

        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 text-slate-600 leading-relaxed">
            <div>
              <h3 className="text-xl font-bold text-primary mb-4">Rendimiento para todo el dia.</h3>
              <p>
                {product.Description} ofrece potencia, diseno premium y un ecosistema completo de apps
                para trabajo y entretenimiento.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold text-primary mb-4">Credito simple y claro.</h3>
              <p>
                Solicita financiamiento en minutos con planes flexibles y pagos claros. Sin cargos
                ocultos y con seguimiento personalizado.
              </p>
            </div>
          </div>
        )}

        {activeTab === "specs" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-600">
            {product.Stock.map((variant) => (
              <div key={variant.ID_Stock} className="border border-slate-200 rounded-xl p-4">
                <p className="font-bold text-primary mb-1">{variant.Description}</p>
                <p>Precio: {money(variant.Saleprice)}</p>
                <p>Stock total: {variant.Amount}</p>
                <p>Disponibles para agregar: {Math.max((variant.Amount || 0) - (cartQtyByStock.get(variant.ID_Stock) || 0), 0)}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "terms" && (
          <p className="text-slate-600 leading-relaxed">
            Sujeto a aprobacion de credito. Los montos mostrados son estimados y pueden variar segun
            plazo, enganche y politicas vigentes.
          </p>
        )}

        {activeTab === "reviews" && (
          <p className="text-slate-600 leading-relaxed">
            Proximamente podras ver resenas verificadas de clientes sobre este modelo.
          </p>
        )}
      </section>

      {relatedProducts.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-black text-primary mb-5">Productos relacionados</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {relatedProducts.slice(0, 8).map((item) => (
              <button
                key={item.ID_Product}
                className="text-left group"
                onClick={() => navigate(`/detalles/${item.ID_Product}`)}
              >
                <div className="aspect-[4/5] bg-slate-50 rounded-xl border border-slate-200 overflow-hidden mb-3">
                  <img
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    src={
                      item.ImagenProduct?.[0]?.Imagen
                        ? `${import.meta.env.VITE_API_URL_IMAGES}${item.ImagenProduct[0].Imagen}`
                        : "https://via.placeholder.com/500x600?text=Sin+imagen"
                    }
                    alt={item.Description}
                  />
                </div>
                <h3 className="font-semibold text-sm text-primary line-clamp-2">{item.Description}</h3>
                <p className="text-sm text-slate-500">{money(Number(item.Stock?.[0]?.Saleprice || 0))}</p>
              </button>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function SpecCard({
  icon,
  title,
  text,
}: {
  icon: string;
  title: string;
  text: string;
}) {
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <span className="material-symbols-outlined text-accent-cyan mb-3 text-3xl">{icon}</span>
      <h3 className="font-bold text-slate-900 mb-1">{title}</h3>
      <p className="text-sm text-slate-500">{text}</p>
    </div>
  );
}

function Trust({
  icon,
  text,
  color,
}: {
  icon: string;
  text: string;
  color: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className={`material-symbols-outlined text-lg ${color}`}>{icon}</span>
      <span className="text-[10px] font-bold text-slate-500 uppercase">{text}</span>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-slate-500">{label}</span>
      <span className="font-semibold text-slate-800">{value}</span>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`pb-4 text-sm whitespace-nowrap transition-colors border-b-2 ${
        active
          ? "border-primary font-bold text-primary"
          : "border-transparent font-medium text-slate-500 hover:text-primary"
      }`}
    >
      {children}
    </button>
  );
}
