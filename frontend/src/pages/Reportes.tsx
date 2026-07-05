export default function Reportes() {
  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
        <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Gestión de reportes</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-900">Reportes</h1>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        {[
          { title: 'Ventas por mes', color: 'bg-blue-600' },
          { title: 'Productos más vendidos', color: 'bg-emerald-500' },
          { title: 'Clientes frecuentes', color: 'bg-yellow-500' },
        ].map((report) => (
          <div key={report.title} className="rounded-[2rem] bg-white p-8 shadow-lg shadow-slate-950/5">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Reporte</p>
            <p className="mt-4 text-2xl font-semibold text-slate-900">{report.title}</p>
            <div className={`${report.color} mt-6 h-36 rounded-[1.5rem]`} />
          </div>
        ))}
      </section>

      <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
        <div className="flex items-center justify-between">
          <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Exportación</p>
          <div className="flex gap-3">
            <button className="rounded-3xl border border-slate-200 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50">PDF</button>
            <button className="rounded-3xl border border-slate-200 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50">Excel</button>
          </div>
        </div>
      </section>
    </div>
  );
}
