
import { useCallback, useEffect, useState } from "react";
import SalesList from "../../components/sales/saleslist/SalesList";
import CajasPays from "../../components/sales/cajaspays/CajasPays";
import { useAuth } from "../../hooks/useAuth";

const VentasPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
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

  const handleCloseModal = useCallback(() => {
    setOpenModal(false);
    setIsIDSale([]);
    setResetChecks(true);
  }, []);

  useEffect(() => {
    if (!openModal) return;

    const handleEscClose = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleCloseModal();
      }
    };

    window.addEventListener("keydown", handleEscClose);
    return () => window.removeEventListener("keydown", handleEscClose);
  }, [openModal, handleCloseModal]);

  return (
    <div className="space-y-6">
      <header className="bg-white border border-primary/10 rounded-xl p-6">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-3xl font-black text-primary tracking-tight">
              Ventas
            </h2>
            <p className="text-primary/60 text-sm mt-1">
              Gestion y seguimiento de ventas activas y pagos.
            </p>
          </div>
        </div>
      </header>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="relative w-full md:max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary/40">
            search
          </span>
          <input
            type="text"
            placeholder="Buscar venta..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-primary/10 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none text-sm"
          />
        </div>
        {(isAdmin || isTrabajador) && (
          <button
            onClick={() => setOpenModal(true)}
            disabled={isIDSale.length !== 1}
            className={`px-4 py-2.5 rounded-lg font-semibold text-sm transition-colors ${
              isIDSale.length !== 1
                ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            Registrar Pago
          </button>
        )}
      </div>

      <SalesList onSelected={handleSelectedChange} resetChecks={resetChecks}
      onResetComplete={handleResetComplete} searchTerm={searchTerm}/>

      {openModal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50 p-4 md:p-8"
          onClick={handleCloseModal}
        >
          <div
            className="bg-background-light border border-primary/10 rounded-2xl shadow-2xl h-full max-h-[92vh] w-full max-w-6xl mx-auto overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-primary/10">
              <div>
                <h3 className="text-xl font-black text-primary">Registrar Pago</h3>
                <p className="text-xs text-primary/60 mt-1">
                  Venta #{isIDSale[0]}
                </p>
              </div>
              <button
                onClick={handleCloseModal}
                className="p-2 rounded-lg hover:bg-primary/5 text-primary/70 hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <CajasPays ID_Sale={isIDSale[0]} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}; 

export default VentasPage;
