import ProgressTracker from "./ProgressTracker";
import SummaryCard from "./SummaryCard";

interface CreditStepProps {
  currentStep: (step: number) => void;
}

export default function CreditStepThree({ currentStep }: CreditStepProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    currentStep(4);
  };

  const handleBack = (e: React.FormEvent) => {
    e.preventDefault();
    currentStep(2);
  };

  return (
    <div className="w-full">
      <div className="mb-8">
        <ProgressTracker currentStep={3} title={"Empleo e ingresos"} completion={75} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        <SummaryCard />

        <section className="xl:col-span-8 order-1 xl:order-2">
          <div className="bg-white rounded-2xl shadow-sm border border-primary/5 p-6 sm:p-8">
            <div className="mb-8">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Solicitud de credito - Empleo e ingresos
              </h1>
              <p className="text-slate-500 mt-2">
                Proporciona tus datos laborales actuales para la evaluacion de credito.
              </p>
            </div>

            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700">Ocupacion / Puesto</label>
                  <input
                    className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    placeholder="Ej. Ingeniero de software"
                    type="text"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700">Nombre de la empresa</label>
                  <input
                    className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    placeholder="Ej. Acme Corporation"
                    type="text"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700">
                    Ingreso mensual bruto (antes de impuestos)
                  </label>
                  <input
                    className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    placeholder="5,500"
                    type="number"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700">Estado laboral</label>
                  <div className="relative">
                    <select className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 appearance-none focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all">
                      <option value="">Selecciona un estado</option>
                      <option value="full-time">Empleado de tiempo completo</option>
                      <option value="part-time">Empleado de medio tiempo</option>
                      <option value="self-employed">Trabajador independiente</option>
                      <option value="freelance">Freelance / Contratista</option>
                      <option value="retired">Jubilado</option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                      <span className="material-symbols-outlined">expand_more</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-700">Tiempo en el empleo actual</label>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    min={0}
                    placeholder="Anos"
                    type="number"
                  />
                  <input
                    className="w-full bg-white border border-slate-300 shadow-sm rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    max={11}
                    min={0}
                    placeholder="Meses"
                    type="number"
                  />
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg">
                <div className="mt-0.5">
                  <input
                    className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary"
                    id="consent-employment"
                    type="checkbox"
                  />
                </div>
                <label className="text-sm text-slate-600 leading-relaxed" htmlFor="consent-employment">
                  Confirmo que la informacion laboral y de ingresos proporcionada es correcta y veridica.
                </label>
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
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
