import ProgressTracker from "./ProgressTracker";
import SummaryCard from "./SummaryCard";

interface CreditStepOneProps {
  currentStep: (step: number) => void;
} 

export default function CreditStepOne({ currentStep }: CreditStepOneProps) {

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    currentStep(2);
  }  

  return (
    <div className="w-full">
      {/* ================= PROGRESS HEADER ================= */}
      <div className="mb-8">
        <ProgressTracker currentStep={1} title={"Información personal"} completion={25} />
      </div>

      {/* ================= CONTENT GRID ================= */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* ========= SUMMARY CARD ========= */}
        <SummaryCard />

        {/* ========= FORM ========= */}
        <section className="xl:col-span-8 order-1 xl:order-2">
          <div className="bg-white rounded-2xl shadow-sm border border-primary/5 p-6 sm:p-8">
            <div className="mb-8">
              <h1 className="text-2xl sm:text-3xl font-bold text-primary">
                Solicitud de crédito
              </h1>
              <p className="text-primary/60 mt-2">
                Proporciona tus datos para una evaluación de crédito inmediata.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Personal Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-primary mb-2">
                    Nombre completo
                  </label>
                  <input
                    className="w-full rounded-lg border border-primary/10 focus:border-primary focus:ring-primary py-3 px-4 transition-all"
                    placeholder="Juan Pérez"
                    type="text"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-primary mb-2">
                    Número de identificación
                  </label>
                  <input
                    className="w-full rounded-lg border border-primary/10 focus:border-primary focus:ring-primary py-3 px-4"
                    type="password"
                    placeholder="XXX-XX-XXXX"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-primary mb-2">
                    Número de teléfono
                  </label>
                  <input
                    className="w-full rounded-lg border border-primary/10 focus:border-primary focus:ring-primary py-3 px-4"
                    type="tel"
                    placeholder="+52 55 0000 0000"
                  />
                </div>
              </div>

              {/* Income Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-primary mb-2">
                    Ingreso mensual bruto
                  </label>
                  <input
                    className="w-full rounded-lg border border-primary/10 focus:border-primary focus:ring-primary py-3 px-4"
                    type="number"
                    placeholder="5000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-primary mb-2">
                    Estado laboral
                  </label>
                  <select className="w-full rounded-lg border border-primary/10 focus:border-primary focus:ring-primary py-3 px-4">
                    <option>Selecciona un estado</option>
                    <option>Tiempo completo</option>
                    <option>Medio tiempo</option>
                    <option>Trabajador independiente</option>
                    <option>Estudiante</option>
                    <option>Jubilado</option>
                  </select>
                </div>
              </div>

              {/* Consent */}
              <div className="bg-primary/5 p-4 rounded-lg flex items-start gap-3">
                <input type="checkbox" className="mt-1" />
                <p className="text-xs text-primary/70 leading-relaxed">
                  Autorizo a Phone Store a realizar una consulta de crédito.
                </p>
              </div>

              {/* Submit */}
              <div>
                <button
                  className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-[0.98] shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  type="submit"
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
