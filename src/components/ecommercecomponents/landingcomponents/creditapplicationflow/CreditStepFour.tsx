import { useState } from "react";
import ProgressTracker from "./ProgressTracker";
import SummaryCard from "./SummaryCard";

interface CreditStepProps {
  currentStep: (step: number) => void;
}

export default function CreditStepFour({ currentStep }: CreditStepProps) {
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
  };

  const handleBack = (e: React.FormEvent) => {
    e.preventDefault();
    currentStep(3);
  };

  return (
    <div className="w-full">
      <div className="mb-8">
        <ProgressTracker currentStep={4} title={"Contactos"} completion={100} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        <SummaryCard />

        <section className="xl:col-span-8 order-1 xl:order-2">
          <div className="bg-white rounded-2xl shadow-sm border border-primary/5 p-6 sm:p-8">
            <div className="mb-8">
              <h1 className="text-2xl sm:text-3xl font-bold text-primary">Solicitud de credito</h1>
              <p className="text-primary/60 mt-2">
                Proporciona tus datos para una evaluacion de credito inmediata.
              </p>
            </div>

            <form className="space-y-6">
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-900">Referencias personales / Avales</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Referencia 1</h4>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nombre completo</label>
                    <input
                      className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                      placeholder="Ej. Juan Perez"
                      type="text"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Parentesco</label>
                      <div className="relative">
                        <select className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 appearance-none focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all">
                          <option value="">Seleccionar</option>
                          <option value="familiar">Familiar</option>
                          <option value="amigo">Amigo</option>
                          <option value="companero">Companero</option>
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                          <span className="material-symbols-outlined">expand_more</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Telefono</label>
                      <input
                        className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                        placeholder="10 digitos"
                        type="tel"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Referencia 2</h4>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nombre completo</label>
                    <input
                      className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                      placeholder="Ej. Maria Garcia"
                      type="text"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Parentesco</label>
                      <div className="relative">
                        <select className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 appearance-none focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all">
                          <option value="">Seleccionar</option>
                          <option value="familiar">Familiar</option>
                          <option value="amigo">Amigo</option>
                          <option value="companero">Companero</option>
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                          <span className="material-symbols-outlined">expand_more</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Telefono</label>
                      <input
                        className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                        placeholder="10 digitos"
                        type="tel"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 flex gap-3">
                <button
                  onClick={handleBack}
                  className="w-1/2 bg-slate-100 hover:bg-slate-200 text-primary font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
                  type="button"
                >
                  <span className="material-symbols-outlined">arrow_back</span>
                  REGRESAR
                </button>
                <button
                  onClick={handleSubmit}
                  className="w-1/2 bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-[0.98] shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  type="button"
                >
                  {submitting ? "ENVIANDO..." : "FINALIZAR SOLICITUD"}
                  <span className="material-symbols-outlined">verified</span>
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
