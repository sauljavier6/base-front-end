import { useCallback, useEffect, useState } from "react";
import CajasList from "../../components/cajas/cajaslist/CajasList";
import ModalCajas from "../../components/cajas/modalcajas/ModalCajas";
import Cajas from "../../components/cajas/cajas/Cajas";
import DetallesCaja from "../../components/cajas/detallescajas/DetallesCajas";
import SalesByBatchList from "../../components/cajas/salesbybatchlist/SalesByBatchList";
import { useAuth } from "../../hooks/useAuth";

const CajasPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [openCajas, setOpenCajas] = useState(false);
  const [openCajasDetalles, setOpenCajasDetalles] = useState(false);
  const [loteSelected, setLoteSelected] = useState<string>("");
  const [edit, setEdit] = useState<number>();
  const [resetChecks, setResetChecks] = useState(false);
  const { isAdmin, isTrabajador } = useAuth();

  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleOpen = () => {
    setEdit(undefined);
    setModalOpen(true);
  };
  
  const handleOpenEdit = () => {
    setModalOpen(true);
  };

  const handleCloseBatchModal = useCallback(() => {
    setModalOpen(false);
    setEdit(undefined);
    setResetChecks(true);
  }, []);
  

  const handleOpenCaja = (Lote: string) => {
    setLoteSelected(Lote);
    setOpenCajas(true);
  };

  const handleOpenBatch = (ID_Batch: number | undefined) => {
    setEdit(ID_Batch);
  };

  const handleResetComplete = useCallback(() => {
    setResetChecks(false);
    setEdit(undefined);
  }, []);

  useEffect(() => {
    if (!modalOpen) return;

    const handleEscClose = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleCloseBatchModal();
      }
    };

    window.addEventListener("keydown", handleEscClose);
    return () => window.removeEventListener("keydown", handleEscClose);
  }, [modalOpen, handleCloseBatchModal]);

  return (
    <div className="space-y-6">
      {!openCajas && (
        <>
          <header className="bg-white border border-primary/10 rounded-xl p-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
              <div>
                <h2 className="text-3xl font-black text-primary tracking-tight">Cajas</h2>
                <p className="text-primary/60 text-sm mt-1">
                  Gestion de lotes, cortes y movimientos por caja.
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
                placeholder="Buscar lote..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-primary/10 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none text-sm"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {(isAdmin || isTrabajador) && (
              <button
                onClick={handleOpen}
                className="px-4 py-2.5 rounded-lg font-semibold text-sm transition-colors bg-primary text-white hover:bg-primary/90"
              >
                Crear Lote
              </button>
              )}
              {(isAdmin || isTrabajador) && (
              <button
                onClick={handleOpenEdit}
                disabled={!edit}
                className={`px-4 py-2.5 rounded-lg font-semibold text-sm transition-colors
                  ${!edit
                    ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                    : "bg-emerald-600 text-white hover:bg-emerald-700"}
                `}
              >
                Corte
              </button>
              )}
            </div>
          </div>

          <CajasList openCaja={handleOpenCaja} openBatch={handleOpenBatch} resetChecks={resetChecks} 
          onResetComplete={handleResetComplete}
          searchTerm={searchTerm}
          />

          {modalOpen && (
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50 p-4 md:p-8"
              onClick={handleCloseBatchModal}
            >
              <div
                className="bg-background-light border border-primary/10 rounded-2xl shadow-2xl w-full max-w-2xl mx-auto overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-primary/10">
                  <div>
                    <h3 className="text-xl font-black text-primary">
                      {edit ? "Corte de Lote" : "Nuevo Lote"}
                    </h3>
                  </div>
                  <button
                    onClick={handleCloseBatchModal}
                    className="p-2 rounded-lg hover:bg-primary/5 text-primary/70 hover:text-primary transition-colors"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
                <div className="p-6">
                  <ModalCajas
                    onClose={handleCloseBatchModal}
                    onEdit={edit}
                  />
                </div>
              </div>
            </div>
          )}
        </>
      )}
      {openCajas && (
        <div className="bg-white border border-primary/10 rounded-xl p-4 shadow-sm">
          <div className="p-1 flex items-center justify-between mb-4">
            <button
              onClick={() => setOpenCajas(false)}
              className="flex items-center gap-2 text-primary/80 hover:text-primary font-semibold"
            >
              <span className="material-symbols-outlined">arrow_back</span>
              <span className="text-sm">Regresar</span>
            </button>
            <h2
              onClick={() => setOpenCajasDetalles(!openCajasDetalles)}
              className="text-sm font-bold text-primary cursor-pointer bg-primary/5 px-3 py-2 rounded-lg"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-base">
                  {openCajasDetalles ? "inventory_2" : "summarize"}
                </span>
                {openCajasDetalles ? (
                  <span className="text-sm">Caja</span>
                ) : (
                  <span className="text-sm">Detalles</span>
                )}
              </div>
            </h2>
          </div>

          {!openCajasDetalles && <Cajas Lote={loteSelected} />}

          {openCajasDetalles && (
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="md:w-full">
                <DetallesCaja Lote={loteSelected} />
              </div>

              <div className="md:w-full">
                <SalesByBatchList Lote={loteSelected} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CajasPage;
