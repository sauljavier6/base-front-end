import ProgressTracker from "./ProgressTracker";
import SummaryCard from "./SummaryCard";

interface CreditStepProps {
  currentStep: (step: number) => void;
}

export default function CreditStepTwo({ currentStep }: CreditStepProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    currentStep(3);
  };

  const handleBack = (e: React.FormEvent) => {
    e.preventDefault();
    currentStep(1);
  };

  return (
    <div className="w-full">
      {/* ================= PROGRESS HEADER ================= */}
      <div className="mb-8">
        <ProgressTracker currentStep={2} title={"Domicilio"} completion={50} />
      </div>

      {/* ================= CONTENT GRID ================= */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* ========= SUMMARY CARD ========= */}
        <SummaryCard />

        {/* ========= FORM ========= */}
        <section className="xl:col-span-8 order-1 xl:order-2">
          <div className="bg-white rounded-2xl shadow-sm border border-primary/5 p-6 sm:p-8">
            <div className="mb-8">
              <h3 className="text-3xl font-bold mb-2">Solicitud de crédito</h3>
              <p className="text-slate-500">
                Proporciona tus datos para una evaluación de crédito inmediata.
              </p>
            </div>

            <form className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Calle
                </label>
                <input
                  className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  placeholder="Ingresa el nombre de la calle"
                  type="text"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Número exterior
                  </label>
                  <input
                    className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    placeholder="Numero exterior"
                    type="text"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Número interior (opcional)
                  </label>
                  <input
                    className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    placeholder="Numero interior"
                    type="text"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Colonia / Barrio
                </label>
                <input
                  className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  placeholder="Nombre de colonia o barrio"
                  type="text"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Código postal
                  </label>
                  <input
                    className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    placeholder="Codigo postal"
                    type="text"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Ciudad / Municipio
                  </label>
                  <input
                    className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    placeholder="Ciudad o municipio"
                    type="text"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Estado
                </label>
                <div className="relative">
                  <select className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 appearance-none focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all">
                    <option value="">Selecciona un estado</option>
                    <option value="cdmx">Ciudad de Mexico</option>
                    <option value="jalisco">Jalisco</option>
                    <option value="nuevo_leon">Nuevo León</option>
                    <option value="queretaro">Querétaro</option>
                    <option value="yucatan">Yucatán</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <span className="material-symbols-outlined">
                      expand_more
                    </span>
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
                  CONTINUAR
                  <span className="material-symbols-outlined">
                    arrow_forward
                  </span>
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
