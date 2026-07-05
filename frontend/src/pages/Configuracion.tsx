export default function Configuracion() {
  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
        <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Ajustes del sistema</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-900">Configuración</h1>
      </section>

      <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
        <div className="grid gap-6 lg:grid-cols-2">
          {[
            { label: 'Nombre de la empresa', value: 'Distribuidora XYZ' },
            { label: 'Dirección', value: 'Av. Principal 123, Ciudad' },
            { label: 'Teléfono', value: '+51 987 654 321' },
            { label: 'Correo', value: 'contacto@distribuidoraxyz.com' },
            { label: 'NIT', value: '123456789' },
            { label: 'Moneda', value: 'PEN' },
            { label: 'IVA', value: '18%' },
          ].map((field) => (
            <div key={field.label}>
              <label className="block text-sm font-medium text-slate-600">{field.label}</label>
              <input
                type="text"
                value={field.value}
                readOnly
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
