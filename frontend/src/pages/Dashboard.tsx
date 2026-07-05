export default function Dashboard({ userName, userRole }: { userName: string; userRole: string }) {
  const isCliente = userRole.toLowerCase() === 'cliente';

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Bienvenido de nuevo</p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900">Hola, {userName}</h1>
            <p className="mt-2 text-sm text-slate-600">
              {isCliente ? 'Tu panel de cliente está listo. Revisa tu catálogo y el estado de tus pedidos.' : 'Resumen administrativo con las métricas clave de la empresa.'}
            </p>
          </div>
        </div>
      </section>

      {isCliente ? (
        <section className="grid gap-6 lg:grid-cols-3">
          {[
            { label: 'Catálogo', description: 'Navega por los productos disponibles', icon: '📦' },
            { label: 'Mis pedidos', description: 'Revisa el estado de tus compras', icon: '📝' },
            { label: 'Atención', description: 'Contacta soporte o consulta tu cuenta', icon: '💬' },
          ].map((card) => (
            <div key={card.label} className="rounded-[2rem] bg-white p-6 shadow-lg shadow-slate-950/5">
              <p className="text-sm uppercase tracking-[0.35em] text-slate-500">{card.label}</p>
              <div className="mt-5 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-blue-50 text-2xl">{card.icon}</div>
                <p className="text-slate-700">{card.description}</p>
              </div>
            </div>
          ))}
        </section>
      ) : (
        <section className="grid gap-6 lg:grid-cols-4">
          {[
            { label: 'Pedidos', value: '35' },
            { label: 'Productos', value: '1.240' },
            { label: 'Clientes', value: '250' },
            { label: 'Ingresos', value: 'Bs. 24.300' },
          ].map((card) => (
            <div key={card.label} className="rounded-[2rem] bg-white p-6 shadow-lg shadow-slate-950/5">
              <p className="text-sm uppercase tracking-[0.35em] text-slate-500">{card.label}</p>
              <p className="mt-4 text-3xl font-semibold text-slate-900">{card.value}</p>
            </div>
          ))}
        </section>
      )}

      {isCliente ? (
        <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Tus pedidos recientes</p>
                <h2 className="mt-3 text-2xl font-semibold text-slate-900">Últimos movimientos</h2>
              </div>
            </div>
            <div className="mt-8 space-y-4">
              {[
                { producto: 'Lápices de colores', estado: 'Entregado', fecha: '02/07/2026' },
                { producto: 'Resma de papel bond', estado: 'En preparación', fecha: '01/07/2026' },
                { producto: 'Cuadernos tapa dura', estado: 'Pendiente', fecha: '30/06/2026' },
              ].map((pedido) => (
                <div key={`${pedido.producto}-${pedido.fecha}`} className="rounded-3xl bg-slate-50 p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-900">{pedido.producto}</p>
                      <p className="text-sm text-slate-500">{pedido.fecha}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">{pedido.estado}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Ofertas</p>
            <div className="mt-6 space-y-4">
              {[
                { title: '10% en cuadernos escolares', details: 'Solo por esta semana' },
                { title: 'Envío gratuito', details: 'Pedidos superiores a Bs. 5.000' },
              ].map((promo) => (
                <div key={promo.title} className="rounded-3xl bg-blue-50 p-4">
                  <p className="font-semibold text-slate-900">{promo.title}</p>
                  <p className="text-sm text-slate-600">{promo.details}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Gráfico de ventas</p>
                <h2 className="mt-3 text-2xl font-semibold text-slate-900">Ventas por mes</h2>
              </div>
              <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">Últimos 30 días</span>
            </div>
            <div className="mt-8 h-72 rounded-[2rem] bg-slate-950/5 p-6 text-slate-500">
              <p className="text-sm">Aquí iría el gráfico de tendencias con ventas y proyecciones.</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
              <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Últimos pedidos</p>
              <div className="mt-6 space-y-4">
                {[
                  { cliente: 'Colegio San José', total: 'Bs. 1.200', estado: 'Enviado', fecha: '02/07/2026' },
                  { cliente: 'Librería Central', total: 'Bs. 880', estado: 'Pendiente', fecha: '01/07/2026' },
                  { cliente: 'Universidad del Norte', total: 'Bs. 3.450', estado: 'Confirmado', fecha: '30/06/2026' },
                ].map((pedido) => (
                  <div key={`${pedido.cliente}-${pedido.fecha}`} className="rounded-3xl bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-slate-900">{pedido.cliente}</p>
                        <p className="text-sm text-slate-500">{pedido.fecha}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-slate-900">{pedido.total}</p>
                        <p className="text-sm text-slate-500">{pedido.estado}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
              <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Inventario</p>
              <div className="mt-6 space-y-3">
                {[
                  { name: 'Cuadernos A4', status: '🔴 Sin stock' },
                  { name: 'Bolígrafos gel', status: '🟡 Stock bajo' },
                  { name: 'Resma de papel bond', status: '🟢 Suficiente' },
                ].map((item) => (
                  <div key={item.name} className="flex items-center justify-between rounded-3xl bg-slate-50 px-4 py-3">
                    <p className="font-medium text-slate-900">{item.name}</p>
                    <p className="text-sm text-slate-500">{item.status}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
