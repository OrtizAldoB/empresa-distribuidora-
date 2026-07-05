export default function Landing({
  onLogin,
  onViewCatalog,
  onRegister,
}: {
  onLogin: () => void;
  onViewCatalog: () => void;
  onRegister: () => void;
}) {
  return (
    <div className="space-y-16">
      <section className="rounded-[2rem] bg-blue-600/95 p-10 text-white shadow-2xl shadow-slate-950/20">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm uppercase tracking-[0.35em] text-cyan-200/80">Distribuidora XYZ</p>
            <h1 className="mt-5 text-5xl font-semibold leading-tight">Bienvenido a Distribuidora XYZ</h1>
            <p className="mt-6 max-w-2xl text-lg text-blue-100/90 leading-8">
              Soluciones en material escolar y de escritorio con una plataforma profesional para tu empresa.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={onViewCatalog}
                className="rounded-full bg-white px-8 py-3 text-sm font-semibold text-blue-700 transition hover:bg-slate-100"
              >
                Ver catálogo
              </button>
              <button
                type="button"
                onClick={onLogin}
                className="rounded-full border border-white/80 bg-white/10 px-8 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={onRegister}
                className="rounded-full border border-white/80 bg-white/10 px-8 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Registrarse
              </button>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {['Más de 500 productos', 'Atención a empresas', 'Envíos nacionales', 'Facturación electrónica'].map((feature) => (
              <div key={feature} className="rounded-3xl border border-white/15 bg-white/10 p-6 shadow-lg shadow-slate-950/10">
                <p className="font-semibold">{feature}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl rounded-[2rem] bg-white p-10 shadow-2xl shadow-slate-950/10">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-3xl font-semibold text-slate-900">¿Por qué elegirnos?</h2>
            <p className="mt-4 text-slate-600 leading-7">
              Distribuidora XYZ es tu aliado en material escolar y de oficina. Ofrecemos stock confiable, atención personalizada y herramientas profesionales para tu gestión comercial.
            </p>
          </div>
          <div className="grid gap-4">
            {[
              '✔ Más de 500 productos',
              '✔ Atención a empresas',
              '✔ Envíos nacionales',
              '✔ Facturación electrónica',
              '✔ Créditos para clientes frecuentes',
            ].map((item) => (
              <div key={item} className="rounded-3xl border border-slate-200 bg-slate-50 px-6 py-4 text-slate-700 shadow-sm">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-8">
        <div className="text-center">
          <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Productos destacados</p>
          <h2 className="mt-4 text-4xl font-semibold text-slate-900">Material escolar y de escritorio</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {['Cuadernos', 'Bolígrafos', 'Carpetas', 'Marcadores', 'Hojas Bond', 'Tintas'].map((item) => (
            <div key={item} className="rounded-[2rem] border border-slate-200 bg-slate-50 p-8 text-center shadow-sm">
              <p className="text-2xl font-semibold text-blue-700">{item}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-8 rounded-[2rem] bg-slate-950 p-10 text-white shadow-2xl shadow-slate-950/20">
        <div className="text-center">
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300/80">Nuestros clientes</p>
          <h2 className="mt-4 text-4xl font-semibold">Atendemos a empresas, librerías, colegios y universidades</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {['Empresas', 'Librerías', 'Universidades', 'Colegios'].map((item) => (
            <div key={item} className="rounded-3xl border border-white/10 bg-white/5 px-6 py-8 text-center shadow-lg shadow-slate-950/10">
              <p className="text-xl font-semibold text-white">{item}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
