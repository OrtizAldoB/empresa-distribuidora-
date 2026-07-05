const movimientos = [
  { producto: 'Cuaderno A4', cantidad: 50, ubicacion: 'Almacén 1', estado: '🟢 Suficiente' },
  { producto: 'Bolígrafo Twin', cantidad: 12, ubicacion: 'Almacén 2', estado: '🟡 Stock bajo' },
  { producto: 'Carpeta con broche', cantidad: 0, ubicacion: 'Almacén 1', estado: '🔴 Sin stock' },
  { producto: 'Hojas Bond 500', cantidad: 220, ubicacion: 'Almacén 1', estado: '🟢 Suficiente' },
];

export default function Inventario() {
  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
        <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Gestión de inventario</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-900">Movimientos de stock</h1>
      </section>

      <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5 overflow-x-auto">
        <table className="min-w-full text-left text-sm text-slate-700">
          <thead>
            <tr className="border-b border-slate-200 text-slate-900">
              <th className="px-5 py-4">Producto</th>
              <th className="px-5 py-4">Cantidad</th>
              <th className="px-5 py-4">Ubicación</th>
              <th className="px-5 py-4">Estado</th>
            </tr>
          </thead>
          <tbody>
            {movimientos.map((item) => (
              <tr key={item.producto} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="px-5 py-4 font-medium text-slate-900">{item.producto}</td>
                <td className="px-5 py-4">{item.cantidad}</td>
                <td className="px-5 py-4">{item.ubicacion}</td>
                <td className="px-5 py-4">{item.estado}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
