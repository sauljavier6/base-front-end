const WePage = () => {
  return (
    <main className="w-full px-5 md:px-10 lg:px-16 py-10 space-y-10">
      <section className="bg-white border border-slate-200 rounded-2xl p-6 md:p-10">
        <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Sobre PhoneCredit</p>
        <h1 className="text-3xl md:text-4xl font-black text-primary leading-tight mb-4">
          Financiamiento simple y transparente para tu proximo celular
        </h1>
        <p className="text-slate-600 max-w-3xl leading-relaxed">
          En <span className="font-semibold text-primary">PhoneCredit</span> ayudamos a las personas a
          estrenar smartphone con planes de pago claros, aprobacion rapida y acompanamiento en cada
          paso del proceso. Nuestro objetivo es que compres con confianza, sin letras pequenas y con
          opciones que se adapten a tu presupuesto.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-primary mb-3">Nuestra mision</h2>
          <p className="text-slate-600 leading-relaxed">
            Facilitar el acceso a tecnologia movil por medio de creditos accesibles, procesos agiles y
            asesoria personalizada para cada cliente.
          </p>
        </article>
        <article className="bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-primary mb-3">Nuestra vision</h2>
          <p className="text-slate-600 leading-relaxed">
            Ser la opcion mas confiable de financiamiento para celulares, destacando por servicio,
            transparencia y soluciones reales para nuestros clientes.
          </p>
        </article>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8">
        <h2 className="text-2xl font-black text-primary mb-6">Como funciona</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl border border-slate-200 p-5">
            <p className="text-sm font-black text-primary mb-2">1. Elige tu modelo</p>
            <p className="text-sm text-slate-600">Selecciona el equipo que quieres desde nuestro catalogo.</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-5">
            <p className="text-sm font-black text-primary mb-2">2. Completa tu solicitud</p>
            <p className="text-sm text-slate-600">Captura tus datos y documentos para evaluacion de credito.</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-5">
            <p className="text-sm font-black text-primary mb-2">3. Recibe respuesta</p>
            <p className="text-sm text-slate-600">Te damos seguimiento rapido para formalizar tu compra.</p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <article className="bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-primary mb-4">Lo que nos diferencia</h2>
          <ul className="space-y-3 text-slate-600">
            <li>- Aprobacion rapida y proceso guiado.</li>
            <li>- Planes de pago semanales o mensuales.</li>
            <li>- Costos claros, sin cargos ocultos.</li>
            <li>- Atencion personalizada antes y despues de tu compra.</li>
          </ul>
        </article>

        <article className="bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-primary mb-4">Compromiso con el cliente</h2>
          <p className="text-slate-600 leading-relaxed">
            Queremos relaciones de largo plazo, no solo una venta. Por eso priorizamos claridad en las
            condiciones, soporte continuo y una experiencia de compra segura en todo momento.
          </p>
          <div className="mt-5 rounded-xl bg-primary/5 border border-primary/10 p-4">
            <p className="text-sm font-semibold text-primary">
              Si tienes dudas sobre requisitos, pagos o estatus de tu solicitud, nuestro equipo esta
              listo para ayudarte.
            </p>
          </div>
        </article>
      </section>
    </main>
  );
};

export default WePage;
