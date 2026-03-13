import { useCallback, useEffect, useState } from "react";
import SalesWebList from "../../components/salesweb/salesweblist/SalesWebList";
import SalesDetails from "../../components/salesweb/salesdetails/SalesDetails";
import { useAuth } from "../../hooks/useAuth";

const VentasPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [isIDSale, setIsIDSale] = useState<number[]>([]);
  const [resetChecks, setResetChecks] = useState(false);
  const { isAdmin, isTrabajador } = useAuth();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleSelectedChange = useCallback((ids: number[]) => {
    setIsIDSale(ids);
  }, []);

  const handleResetComplete = useCallback(() => {
    setResetChecks(false);
  }, []);

  const handleOpenDetail = () => {
    setOpenModal(true);
  };

  const handleCloseDetail = useCallback(() => {
    setOpenModal(false);
    setIsIDSale([]);
    setResetChecks(true);
  }, []);

  useEffect(() => {
    if (!openModal) return;

    const handleEscClose = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleCloseDetail();
      }
    };

    window.addEventListener("keydown", handleEscClose);
    return () => window.removeEventListener("keydown", handleEscClose);
  }, [openModal, handleCloseDetail]);

  return (
    <div className="space-y-6">
      <header className="bg-white border border-primary/10 rounded-xl p-6">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-3xl font-black text-primary tracking-tight">Ventas Web</h2>
            <p className="text-primary/60 text-sm mt-1">
              Gestion y surtido de pedidos web.
            </p>
          </div>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row md:items-center md:justify-between gap-4">
        {!openModal ? (
          <>
            <div className="relative w-full md:max-w-md">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary/40">
                search
              </span>
              <input
                type="text"
                placeholder="Buscar venta web..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-primary/10 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none text-sm"
              />
            </div>
            {(isAdmin || isTrabajador) && (
              <button
                onClick={handleOpenDetail}
                disabled={isIDSale.length !== 1}
                className={`px-4 py-2.5 rounded-lg font-semibold text-sm transition-colors ${
                  isIDSale.length !== 1
                    ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                    : "bg-emerald-600 text-white hover:bg-emerald-700"
                }`}
              >
                Surtir venta
              </button>
            )}
          </>
        ) : (
          <div className="w-full">
            <button
              onClick={handleCloseDetail}
              className="flex items-center gap-2 text-primary/80 hover:text-primary font-semibold"
            >
              <span className="material-symbols-outlined">arrow_back</span>
              <span className="text-sm">Regresar</span>
            </button>
          </div>
        )}
      </div>

      {!openModal && (
        <SalesWebList
          onSelected={handleSelectedChange}
          resetChecks={resetChecks}
          onResetComplete={handleResetComplete}
          searchTerm={searchTerm}
        />
      )}
      {openModal && <SalesDetails sale={isIDSale[0]} />}
    </div>
  );
};

export default VentasPage;
