import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProductsByDescription } from "../../../api/Ecommerce/productsApi/ProductsApi";
import { useCart } from "../../../context/CartContext";

interface SearchProduct {
  ID_Product?: number;
  id?: number;
  Description?: string;
  Stock?: Array<{ Saleprice?: number }>;
}

export default function Header() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = useNavigate();
  const {
    state: { items },
  } = useCart();

  const searchProducts = async (term: string) => {
    if (!term.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const data = await getProductsByDescription(term.trim());
      setResults(Array.isArray(data) ? data : data?.data || []);
    } catch (error) {
      console.error(error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      searchProducts(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const navigateToProduct = (product: SearchProduct) => {
    const id = product.ID_Product ?? product.id;
    if (!id) return;
    setShowResults(false);
    setMenuOpen(false);
    setQuery("");
    navigate(`/detalles/${id}`);
  };

  const handleSubmitSearch = () => {
    if (!query.trim()) return;

    if (results.length > 0) {
      navigateToProduct(results[0]);
      return;
    }

    setShowResults(false);
    setMenuOpen(false);
    navigate(`/productos?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-50 bg-primary text-white px-5 md:px-10 lg:px-16 py-4 shadow-lg">
      <div className="w-full flex items-center justify-between gap-4 md:gap-8">
        <div className="flex items-center gap-2 shrink-0">
          <span className="material-symbols-outlined text-accent-cyan text-3xl">
            account_balance_wallet
          </span>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight">
            PhoneCredit
          </h1>
        </div>

        <div className="hidden md:flex flex-1 max-w-2xl relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            search
          </span>
          <input
            className="w-full bg-white/10 border-none rounded-lg py-2 pl-10 pr-4 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-accent-cyan transition-all"
            placeholder="Buscar smartphone..."
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowResults(true);
            }}
            onFocus={() => setShowResults(true)}
            onBlur={() => setTimeout(() => setShowResults(false), 150)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSubmitSearch();
              }
            }}
          />

          {showResults && query.trim() && (
            <div className="absolute top-[110%] left-0 right-0 bg-white text-primary rounded-xl border border-primary/10 shadow-xl overflow-hidden z-50">
              {loading ? (
                <p className="px-4 py-3 text-sm text-primary/60">Buscando...</p>
              ) : results.length === 0 ? (
                <p className="px-4 py-3 text-sm text-primary/60">
                  Sin resultados
                </p>
              ) : (
                <ul className="max-h-72 overflow-y-auto">
                  {results.map((product, index) => (
                    <li
                      key={`${product.ID_Product || product.id || index}`}
                      className="px-4 py-3 hover:bg-primary/5 cursor-pointer border-b last:border-b-0 border-primary/10"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        navigateToProduct(product);
                      }}
                    >
                      <p className="text-sm font-semibold text-primary">
                        {product.Description || "Producto"}
                      </p>
                      <p className="text-xs text-primary/60">
                        ${product.Stock?.[0]?.Saleprice ?? 0}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <nav className="hidden lg:flex items-center gap-1">
          {[
            { label: "Productos", path: "/productos" },
            { label: "Nosotros", path: "/nosotros" },
          ].map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="px-3 py-2 rounded-lg text-sm font-semibold text-white/85 hover:text-white hover:bg-white/10 transition-colors"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <button
            className="relative p-2 hover:bg-white/10 rounded-full transition-colors hidden md:inline-flex"
            onClick={() => navigate("/carrito")}
          >
            <span className="material-symbols-outlined">shopping_cart</span>
            <span className="absolute top-0 right-0 bg-accent-cyan text-primary text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              {items.length}
            </span>
          </button>
          <button className="md:hidden p-2" onClick={() => setMenuOpen(true)}>
            <span className="material-symbols-outlined">menu</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/45 z-50 md:hidden"
            onClick={() => {
              setMenuOpen(false);
              setShowResults(false);
            }}
          />
          <div className="fixed top-0 right-0 h-screen w-[86vw] max-w-[360px] bg-primary shadow-2xl z-[60] p-4 md:hidden">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-black">Menu</h3>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  setShowResults(false);
                }}
                className="p-2 rounded-lg hover:bg-white/10"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-300">
                search
              </span>
              <input
                className="w-full bg-white/10 border-none rounded-lg py-2 pl-10 pr-4 text-white placeholder:text-slate-300 focus:ring-2 focus:ring-accent-cyan transition-all"
                placeholder="Buscar smartphone..."
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowResults(true);
                }}
                onFocus={() => setShowResults(true)}
                onBlur={() => setTimeout(() => setShowResults(false), 150)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSubmitSearch();
                  }
                }}
              />

              {showResults && query.trim() && (
                <div className="absolute top-[110%] left-0 right-0 bg-white text-primary rounded-xl border border-primary/10 shadow-xl overflow-hidden z-50">
                  {loading ? (
                    <p className="px-4 py-3 text-sm text-primary/60">
                      Buscando...
                    </p>
                  ) : results.length === 0 ? (
                    <p className="px-4 py-3 text-sm text-primary/60">
                      Sin resultados
                    </p>
                  ) : (
                    <ul className="max-h-72 overflow-y-auto">
                      {results.map((product, index) => (
                        <li
                          key={`m-${product.ID_Product || product.id || index}`}
                          className="px-4 py-3 hover:bg-primary/5 cursor-pointer border-b last:border-b-0 border-primary/10"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            navigateToProduct(product);
                          }}
                        >
                          <p className="text-sm font-semibold text-primary">
                            {product.Description || "Producto"}
                          </p>
                          <p className="text-xs text-primary/60">
                            ${product.Stock?.[0]?.Saleprice ?? 0}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <div className="mt-8 space-y-2">
              <button
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/productos");
                }}
              >
                Productos
              </button>
              <button
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/nosotros");
                }}
              >
                Nosotros
              </button>
              <button
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/carrito");
                }}
              >
                Carrito
              </button>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
