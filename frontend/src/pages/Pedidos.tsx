const pedidos = [
  { cliente: 'Librería Central', fecha: '02/07/2026', total: 'Bs. 1.200', estado: 'Pendiente' },
  { cliente: 'Colegio San José', fecha: '01/07/2026', total: 'Bs. 2.450', estado: 'Confirmado' },
  { cliente: 'Universidad del Norte', fecha: '30/06/2026', total: 'Bs. 3.120', estado: 'Entregado' },
  { cliente: 'Cliente Antiguo', fecha: '01/05/2026', total: 'Bs. 980', estado: 'En camino' },
  { cliente: 'Cliente Nuevo', fecha: '28/06/2026', total: 'Bs. 640', estado: 'Pendiente' },
];

export default function Pedidos({
  userRole,
  userName,
}: {
  userRole: string;
  userName: string;
}) {
  const isCliente = userRole.toLowerCase() === 'cliente';
  const pedidosFiltrados = isCliente
    ? pedidos.filter((pedido) => pedido.cliente.toLowerCase() === userName.toLowerCase())
    : pedidos;

  const hasPedidos = pedidosFiltrados.length > 0;

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">
              {isCliente ? 'Tus pedidos' : 'Gestión de pedidos'}
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900">
              {isCliente ? 'Mis pedidos' : 'Pedidos'}
            </h1>
          </div>
          {!isCliente && (
            <button className="rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700">
              Nuevo pedido
            </button>
          )}
        </div>
      </section>

      <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5 overflow-x-auto">
        <table className="min-w-full text-left text-sm text-slate-700">
          <thead>
            <tr className="border-b border-slate-200 text-slate-900">
              <th className="px-5 py-4">Cliente</th>
              <th className="px-5 py-4">Fecha</th>
              <th className="px-5 py-4">Total</th>
              <th className="px-5 py-4">Estado</th>
              <th className="px-5 py-4">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {hasPedidos ? (
              pedidosFiltrados.map((pedido) => (
                <tr key={`${pedido.cliente}-${pedido.fecha}`} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-5 py-4 font-medium text-slate-900">{pedido.cliente}</td>
                  <td className="px-5 py-4">{pedido.fecha}</td>
                  <td className="px-5 py-4">{pedido.total}</td>
                  <td className="px-5 py-4">{pedido.estado}</td>
                  <td className="px-5 py-4">
                    <button className="rounded-2xl bg-slate-900 px-4 py-2 text-sm text-white transition hover:bg-slate-700">
                      Ver
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr className="border-b border-slate-100">
                <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                  {isCliente
                    ? 'Aún no tienes pedidos registrados.'
                    : 'No hay pedidos disponibles.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
