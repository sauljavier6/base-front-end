
import { useCallback, useEffect, useState } from "react";
import QuotesList from "../../components/sales/quotes/quoteslist/QuotesList";
import CajasQuotes from "../../components/sales/quotes/cajaquotes/CajaQuotes";
import { useAuth } from "../../hooks/useAuth";

const QuotesPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [cajaOpen, setCajaOpen] = useState(false);
  const [isIDSale, setIsIDSale] = useState<number[]>([]);
  const [resetChecks, setResetChecks] = useState(false);
  const { isAdmin, isTrabajador } = useAuth();

const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleCreateQuote = () => {
    setIsIDSale([])
    setCajaOpen(true);
  };

  const handleUpdateQuote = () => {
    setCajaOpen(true);
  };

  const handleSelectedChange = useCallback((ids: number[]) => {
    setIsIDSale(ids);
  }, []);

  const handleResetComplete = useCallback(() => {
    setResetChecks(false);
  }, []);

  useEffect(() => {
    if (!cajaOpen) return;

    const handleEscClose = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCajaOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscClose);
    return () => window.removeEventListener("keydown", handleEscClose);
  }, [cajaOpen]);

  return (
    <div className="space-y-6">
      <header className="bg-white border border-primary/10 rounded-xl p-6">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-3xl font-black text-primary tracking-tight">
              Cotizaciones
            </h2>
            <p className="text-primary/60 text-sm mt-1">
              Gestion y seguimiento de cotizaciones de clientes.
            </p>
          </div>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row md:items-center md:justify-between gap-4">
        <div className="relative w-full md:max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary/40">
            search
          </span>
          <input
            type="text"
            placeholder="Buscar cotizaciones..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-primary/10 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none text-sm"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {(isAdmin || isTrabajador) && (
          <button
            onClick={handleCreateQuote}
            className="px-4 py-2.5 rounded-lg font-semibold text-sm transition-colors bg-primary text-white hover:bg-primary/90"
          >
            Crear
          </button>
          )}
          {(isAdmin || isTrabajador) && (
          <button
            onClick={handleUpdateQuote}
            disabled={isIDSale.length !== 1}
            className={`px-4 py-2.5 rounded-lg font-semibold text-sm transition-colors 
              ${isIDSale.length !== 1 
                ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                : "bg-emerald-600 text-white hover:bg-emerald-700"}`}
          >
            Editar
          </button>
          )}
        </div>
      </div>
      <QuotesList onSelected={handleSelectedChange} resetChecks={resetChecks}
      onResetComplete={handleResetComplete} searchTerm={searchTerm}/>

      {cajaOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50 p-4 md:p-8"
          onClick={() => setCajaOpen(false)}
        >
          <div
            className="bg-background-light border border-primary/10 rounded-2xl shadow-2xl h-full max-h-[92vh] w-full max-w-6xl mx-auto overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-primary/10">
              <div>
                <h3 className="text-xl font-black text-primary">Cotizacion</h3>
                <p className="text-xs text-primary/60 mt-1">
                  {isIDSale[0] ? `Edicion #${isIDSale[0]}` : "Nueva cotizacion"}
                </p>
              </div>
              <button
                onClick={() => setCajaOpen(false)}
                className="p-2 rounded-lg hover:bg-primary/5 text-primary/70 hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <CajasQuotes ID_Sale={isIDSale[0]} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuotesPage;


