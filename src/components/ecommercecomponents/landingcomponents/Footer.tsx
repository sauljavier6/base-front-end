import { useNavigate } from "react-router-dom";

export default function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="bg-white border-t border-slate-200 mt-16 py-12 px-5 md:px-10 lg:px-16">
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-primary text-2xl">
              account_balance_wallet
            </span>
            <h2 className="text-xl font-extrabold text-primary tracking-tight">PhoneCredit</h2>
          </div>
          <p className="text-slate-500 text-sm leading-relaxed">
            Financiamiento flexible para celulares. Aprobacion rapida, pagos claros y sin letras
            pequeñas.
          </p>
          <div className="mt-4 text-xs font-semibold text-slate-500">
            Horario: Lunes a Sabado, 9:00 AM - 7:00 PM
          </div>
        </div>

        <FooterCol
          title="Catalogo"
          items={[
            { label: "Apple iPhone", action: () => navigate("/productos/APPLE") },
            { label: "Samsung Galaxy", action: () => navigate("/productos/SAMSUNG") },
            { label: "Xiaomi", action: () => navigate("/productos/XIAOMI") },
            { label: "Todos los modelos", action: () => navigate("/productos") },
          ]}
        />

        <FooterCol
          title="Financiamiento"
          items={[
            { label: "Como funciona", action: () => navigate("/nosotros") },
            { label: "Opciones de pago", action: () => navigate("/nosotros") },
            { label: "Requisitos", action: () => navigate("/nosotros") },
            { label: "Preguntas frecuentes", action: () => navigate("/nosotros") },
          ]}
        />

        <FooterCol
          title="Soporte"
          items={[
            { label: "Contacto", action: () => navigate("/nosotros") },
            { label: "Politica de privacidad", action: () => navigate("/nosotros") },
            { label: "Terminos y condiciones", action: () => navigate("/nosotros") },
            { label: "Seguimiento", action: () => navigate("/cotizaciones") },
          ]}
        />
      </div>

      <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
        <p>© {new Date().getFullYear()} PhoneCredit. Todos los derechos reservados.</p>
        <div className="flex gap-6">
          <span>Pagos seguros</span>
          <span>Atencion personalizada</span>
          <span>Sin cargos ocultos</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  items,
}: {
  title: string;
  items: Array<{ label: string; action: () => void }>;
}) {
  return (
    <div>
      <h4 className="font-bold text-primary mb-4">{title}</h4>
      <ul className="space-y-3 text-sm text-slate-500 font-medium">
        {items.map((item) => (
          <li key={item.label}>
            <button
              type="button"
              onClick={item.action}
              className="text-left hover:text-primary transition-colors"
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
