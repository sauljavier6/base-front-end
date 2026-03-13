import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { NavLink, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { getProductsCatalog } from "../../../api/Ecommerce/productsApi/ProductsApi";

interface Category {
  ID_Category: number;
  Description: string;
}

interface Stock {
  ID_Stock: number;
  Amount: number;
  Description: string;
  Saleprice: number;
  Purchaseprice: number;
}

interface Imagenes {
  ID_ImagenProduct: number;
  Imagen: string;
}

interface ProductProps {
  ID_Product: number;
  Description: string;
  Code: string;
  Category: Category;
  Stock: Stock[];
  ImagenProduct: Imagenes[];
  createdAt?: string;
}

const getBrandLabel = (product: ProductProps) => {
  const category = product.Category?.Description?.trim();
  if (category) return category.toUpperCase();
  return (product.Description.split(" ")[0] || "OTROS").toUpperCase();
};

const getStockPrices = (product: ProductProps) =>
  (product.Stock || [])
    .map((stock) => Number(stock.Saleprice))
    .filter((price) => !Number.isNaN(price) && price > 0);

const getPrice = (product: ProductProps) => {
  const prices = getStockPrices(product);
  if (prices.length === 0) return 0;
  return Math.min(...prices);
};

const getPriceRange = (product: ProductProps) => {
  const prices = getStockPrices(product);
  if (prices.length === 0) return { min: 0, max: 0, hasRange: false };
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return { min, max, hasRange: min !== max };
};

export default function Catalogo() {
  const PRICE_UI_MAX = 50000;
  const MONTHLY_UI_MAX = 5000;
  const UNLIMITED_VALUE = 1000000;

  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const searchText = (searchParams.get("search") || "").trim().toLowerCase();

  const [page, setPage] = useState(1);
  const [limit] = useState(9);
  const [minPrice] = useState<number | null>(null);
  const [maxPriceUI, setMaxPriceUI] = useState(PRICE_UI_MAX);
  const [maxPrice, setMaxPrice] = useState(UNLIMITED_VALUE);
  const [maxMonthlyPayUI, setMaxMonthlyPayUI] = useState(MONTHLY_UI_MAX);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("monthlyAsc");

  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      setMaxPrice(maxPriceUI >= PRICE_UI_MAX ? UNLIMITED_VALUE : maxPriceUI);
    }, 300);
    return () => clearTimeout(timer);
  }, [maxPriceUI, PRICE_UI_MAX, UNLIMITED_VALUE]);

  const { data, isFetching } = useQuery({
    queryKey: ["catalog-products", page, limit, minPrice, maxPrice, id],
    queryFn: () =>
      getProductsCatalog({
        page,
        limit,
        category: id || null,
        minPrice,
        maxPrice,
        sortBy: null,
    }),
    placeholderData: (prev) => prev,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  const rawProducts: ProductProps[] = data?.data || [];

  const brandStats = useMemo(() => {
    const count = new Map<string, number>();
    rawProducts.forEach((product) => {
      const brand = getBrandLabel(product);
      count.set(brand, (count.get(brand) || 0) + 1);
    });
    return Array.from(count.entries())
      .map(([brand, total]) => ({ brand, total }))
      .sort((a, b) => b.total - a.total);
  }, [rawProducts]);

  useEffect(() => {
    if (brandStats.length > 0 && selectedBrands.length === 0) {
      setSelectedBrands(brandStats.map((entry) => entry.brand));
    }
  }, [brandStats, selectedBrands.length]);

  const filteredProducts = useMemo(() => {
    const products = rawProducts.filter((product) => {
      const brand = getBrandLabel(product);
      const price = getPrice(product);
      const monthly = price / 16;
      const hasBrand = selectedBrands.length === 0 || selectedBrands.includes(brand);
      const matchSearch = searchText
        ? product.Description.toLowerCase().includes(searchText)
        : true;

      return hasBrand && monthly <= maxMonthlyPayUI && matchSearch;
    });

    if (sortBy === "totalDesc") {
      products.sort((a, b) => getPrice(b) - getPrice(a));
    } else if (sortBy === "newest") {
      products.sort((a, b) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return dateB - dateA;
      });
    } else {
      products.sort((a, b) => getPrice(a) / 16 - getPrice(b) / 16);
    }

    return products;
  }, [rawProducts, selectedBrands, maxMonthlyPayUI, searchText, sortBy]);

  const totalItems = data?.totalItems || 0;
  const totalPages = data?.totalPages || 1;
  const showFrom = totalItems === 0 ? 0 : (page - 1) * limit + 1;
  const showTo = Math.min(page * limit, totalItems);
  const paginationButtons = useMemo(() => {
    if (totalPages <= 6) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: Array<number | string> = [];
    const start = Math.max(1, page - 1);
    const end = Math.min(totalPages, page + 1);

    pages.push(1);
    if (start > 2) pages.push("...");
    for (let i = start; i <= end; i++) {
      if (i !== 1 && i !== totalPages) pages.push(i);
    }
    if (end < totalPages - 1) pages.push("...");
    pages.push(totalPages);

    return pages;
  }, [page, totalPages]);

  const toggleBrand = (brand: string) => {
    setPage(1);
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((item) => item !== brand) : [...prev, brand],
    );
  };

  const handleDetailsClick = (e: React.MouseEvent, product: ProductProps) => {
    e.stopPropagation();
    navigate(`/detalles/${product.ID_Product}`);
  };

  const FiltersContent = () => (
    <>
      <section>
        <h3 className="text-primary font-bold text-lg mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">filter_list</span>
          Filtrar por marca
        </h3>
        <div className="flex flex-col gap-3">
          {brandStats.map((item) => (
            <label key={item.brand} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedBrands.includes(item.brand)}
                onChange={() => toggleBrand(item.brand)}
                className="rounded border-slate-300 text-primary focus:ring-primary h-5 w-5"
              />
              <span className="text-slate-700 group-hover:text-primary transition-colors">
                {item.brand} ({item.total})
              </span>
            </label>
          ))}
        </div>
      </section>

      <section>
        <h3 className="text-primary font-bold text-lg mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">payments</span>
          Rango de precio
        </h3>
        <div className="space-y-4">
          <input
            type="range"
            min={0}
            max={PRICE_UI_MAX}
            step={500}
            value={maxPriceUI}
            onChange={(e) => {
              setPage(1);
              setMaxPriceUI(Number(e.target.value));
            }}
            className="w-full h-2 bg-slate-200 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-sm text-slate-500 font-medium">
            <span>$0</span>
            <span>{maxPriceUI >= PRICE_UI_MAX ? "Sin limite" : `$${maxPriceUI.toLocaleString()}`}</span>
          </div>
        </div>
      </section>

      <section className="bg-primary/5 p-4 rounded-xl border border-primary/10">
        <h3 className="text-primary font-bold text-lg mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">schedule</span>
          Pago mensual
        </h3>
        <div className="space-y-4">
          <input
            type="range"
            min={50}
            max={MONTHLY_UI_MAX}
            step={50}
            value={maxMonthlyPayUI >= MONTHLY_UI_MAX ? MONTHLY_UI_MAX : maxMonthlyPayUI}
            onChange={(e) => {
              setPage(1);
              const value = Number(e.target.value);
              setMaxMonthlyPayUI(value >= MONTHLY_UI_MAX ? UNLIMITED_VALUE : value);
            }}
            className="w-full h-2 bg-slate-200 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-sm text-slate-500 font-medium">
            <span>$50/mes</span>
            <span>
              {maxMonthlyPayUI >= MONTHLY_UI_MAX
                ? "Sin limite"
                : `$${maxMonthlyPayUI.toLocaleString()}/mes`}
            </span>
          </div>
        </div>
      </section>

      <div className="bg-slate-100 p-4 rounded-xl flex items-center gap-3 mt-4">
          <span className="material-symbols-outlined text-green-600">verified_user</span>
          <div className="text-xs">
          <p className="font-bold text-slate-800 uppercase tracking-wider">Aprobacion inmediata</p>
          <p className="text-slate-500">Revision de credito en 60 segundos</p>
          </div>
      </div>
    </>
  );

  return (
    <main className="w-full px-4 sm:px-5 md:px-10 lg:px-16 py-8 flex flex-col md:flex-row gap-8">
      <aside className="w-full md:w-64 shrink-0 flex-col gap-8 hidden md:flex">
        <FiltersContent />
      </aside>

      {filtersOpen && (
        <>
          <div className="fixed inset-0 bg-black/45 z-40 md:hidden" onClick={() => setFiltersOpen(false)} />
          <div className="fixed top-0 right-0 h-screen w-[86vw] max-w-[340px] bg-white z-50 p-6 overflow-y-auto md:hidden">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-black text-primary">Filtros</h3>
              <button onClick={() => setFiltersOpen(false)} className="p-2 rounded-lg hover:bg-slate-100">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-8">
              <FiltersContent />
            </div>
          </div>
        </>
      )}

      <div className="flex-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <nav className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-500">
            <NavLink className="hover:text-primary transition-colors" to="/">
              Inicio
            </NavLink>
            <span className="material-symbols-outlined text-sm">chevron_right</span>
            <NavLink className="hover:text-primary transition-colors" to="/productos">
              Telefonos
            </NavLink>
            <span className="material-symbols-outlined text-sm">chevron_right</span>
            <span className="text-primary">Catalogo de financiamiento</span>
          </nav>

          <div className="w-full sm:w-auto flex items-center gap-2 sm:justify-end">
            <button
              onClick={() => setFiltersOpen(true)}
              className="md:hidden px-3 py-2 rounded-lg border border-slate-200 text-slate-600 shrink-0"
            >
              <span className="material-symbols-outlined align-middle text-base">filter_list</span>
            </button>
            <span className="text-sm text-slate-500 shrink-0">Ordenar por:</span>
            <select
              value={sortBy}
              onChange={(e) => {
                setPage(1);
                setSortBy(e.target.value);
              }}
              className="w-full sm:w-auto border-slate-200 rounded-lg text-sm font-medium text-primary focus:ring-primary py-2 px-3 min-w-0"
            >
              <option value="monthlyAsc">Pago mensual: menor a mayor</option>
              <option value="totalDesc">Precio total: mayor a menor</option>
              <option value="newest">Mas nuevos primero</option>
            </select>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-black text-primary mb-2">Financiamiento flexible en tecnologia reciente</h2>
          <p className="text-slate-600">
            Explora los modelos mas recientes de las mejores marcas con planes de pago semanales o mensuales.
          </p>
          {searchText && (
            <p className="text-xs text-slate-500 mt-2">
              Busqueda activa: <span className="font-semibold text-primary">{searchText}</span>
            </p>
          )}
          {isFetching && <p className="text-xs text-slate-500 mt-2 animate-pulse">Actualizando catalogo...</p>}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500">
            No se encontraron productos con los filtros actuales.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const { min, max, hasRange } = getPriceRange(product);
              const weekly = min / 65;
              const monthly = min / 16;
              const stock = product.Stock?.[0]?.Amount || 0;
              const badge = stock > 10 ? "Disponible" : stock > 0 ? "Pocas unidades" : "Sin stock";
              const badgeClass =
                stock > 10 ? "bg-green-600" : stock > 0 ? "bg-amber-500" : "bg-red-600";

              return (
                <div
                  key={product.ID_Product}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-xl transition-shadow group flex flex-col"
                >
                  <div className="relative aspect-[4/5] bg-slate-50 flex items-center justify-center p-5 sm:p-8 overflow-hidden">
                    <img
                      className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
                      src={
                        product.ImagenProduct?.[0]?.Imagen
                          ? `${import.meta.env.VITE_API_URL_IMAGES}${product.ImagenProduct[0].Imagen}`
                          : "https://via.placeholder.com/600x700?text=No+Image"
                      }
                      alt={product.Description}
                    />
                    <span className={`absolute top-4 left-4 ${badgeClass} text-white text-[10px] font-bold px-2 py-1 rounded uppercase`}>
                      {badge}
                    </span>
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="text-lg font-bold text-primary mb-1">{product.Description}</h3>
                    <p className="text-xs text-slate-500 mb-4 tracking-wide uppercase">
                      {product.Stock?.length > 1
                        ? `${product.Stock.length} variantes`
                        : product.Stock?.[0]?.Description || "Predeterminado"}{" "}
                      - {product.Code}
                    </p>
                    <div className="mt-auto space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-3">
                        <div>
                          <p className="text-3xl font-black text-primary tracking-tight">
                            ${weekly.toFixed(2)}
                            <span className="text-sm font-normal text-slate-500">/sem</span>
                          </p>
                          <p className="text-sm text-slate-400">o ${monthly.toFixed(0)}/mes</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Precio total</p>
                          <p className="font-bold text-slate-600">
                            {hasRange
                              ? `$${min.toFixed(2)} - $${max.toFixed(2)}`
                              : `$${min.toFixed(2)}`}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={(e) => handleDetailsClick(e, product)}
                        className="w-full bg-accent-cyan hover:bg-cyan-400 text-primary font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
                      >
                        Detalles
                        <span className="material-symbols-outlined text-lg">arrow_forward</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-12 flex flex-col gap-3 items-center sm:items-end">
          <p className="text-xs text-slate-500 text-center sm:text-right">
            Mostrando {showFrom} a {showTo} de {totalItems}
          </p>
          <div className="w-full sm:w-auto overflow-x-auto">
            <div className="flex justify-center sm:justify-end items-center gap-2 min-w-max">
            <button
              disabled={page === 1}
              onClick={() => setPage((old) => Math.max(old - 1, 1))}
              className="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>

            {paginationButtons.map((item, idx) =>
              item === "..." ? (
                <span key={`dots-${idx}`} className="px-2 text-slate-400">
                  ...
                </span>
              ) : (
                <button
                  key={item}
                  onClick={() => setPage(Number(item))}
                  className={`w-10 h-10 flex items-center justify-center rounded-lg font-bold ${
                    page === item
                      ? "bg-primary text-white"
                      : "border border-slate-200 text-slate-600 hover:border-primary hover:text-primary"
                  }`}
                >
                  {item}
                </button>
              ),
            )}

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((old) => old + 1)}
              className="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
            >
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}
