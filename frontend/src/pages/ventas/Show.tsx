import { useState, useEffect } from 'react';
import { fetchVenta, VentaDetalle } from '../../services/api';

interface Props {
  ventaId: number;
  onBack: () => void;
  onAbonos: () => void;
}

export default function ShowVenta({ ventaId, onBack, onAbonos }: Props) {
  const [data, setData] = useState<VentaDetalle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    fetchVenta(ventaId)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [ventaId]);

  const badgeEstado = (estado: string) => {
    const map: Record<string, string> = {
      Pendiente: 'bg-amber-500/15 text-amber-700 border-amber-500/30',
      'Pagada Parcial': 'bg-cyan-500/15 text-cyan-700 border-cyan-500/30',
      Pagada: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
      Cancelada: 'bg-rose-500/15 text-rose-700 border-rose-500/30',
    };
    return (
      <span className={`rounded-full border px-3 py-0.5 text-xs font-medium ${map[estado] ?? ''}`}>
        {estado}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
        <p className="text-center text-sm text-slate-500">Cargando detalle...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
        <div className="mb-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-900">
          {error || 'Error al cargar la venta'}
        </div>
        <button onClick={onBack} className="rounded-3xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
          ← Volver
        </button>
      </div>
    );
  }

  const { venta, detalles, pagos } = data;
  const totalPagado = pagos.reduce((s, p) => s + p.monto_pagado, 0);
  const saldo = venta.total_final - totalPagado;

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Factura</p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900">Venta #{venta.id_venta}</h1>
          </div>
          <div className="flex items-center gap-3">
            {venta.estado_venta !== 'Pagada' && venta.estado_venta !== 'Cancelada' && (
              <button
                onClick={onAbonos}
                className="rounded-3xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
              >
                + Abonar
              </button>
            )}
            <button
              onClick={onBack}
              className="rounded-3xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              ← Volver
            </button>
          </div>
        </div>
      </section>

      {/* Info general */}
      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-950/5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Folio</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">#{venta.id_venta}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Cliente</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{venta.nombre_razon_social}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Fecha</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {new Date(venta.fecha_venta).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Estado</p>
            <p className="mt-1">{badgeEstado(venta.estado_venta)}</p>
          </div>
        </div>
      </section>

      {/* Productos */}
      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-950/5">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Productos</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3 font-medium">Producto</th>
                <th className="px-4 py-3 font-medium text-right">Cantidad</th>
                <th className="px-4 py-3 font-medium text-right">Precio Unitario</th>
                <th className="px-4 py-3 font-medium text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {detalles.map((d) => (
                <tr key={d.id_detalle} className="border-b border-slate-100 text-slate-700 last:border-0">
                  <td className="px-4 py-3 font-medium text-slate-900">{d.nombre}</td>
                  <td className="px-4 py-3 text-right">{d.cantidad}</td>
                  <td className="px-4 py-3 text-right">${d.precio_unitario.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right font-medium">${d.subtotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 space-y-1 border-t border-slate-200 pt-4 text-right text-sm">
          <p className="text-slate-500">
            Total bruto: <span className="font-medium text-slate-900">${venta.total_original.toFixed(2)}</span>
          </p>
          {venta.porcentaje_descuento > 0 && (
            <p className="text-emerald-600">
              Descuento ({venta.porcentaje_descuento}%): <span className="font-medium">-${venta.monto_descuento.toFixed(2)}</span>
            </p>
          )}
          <p className="text-lg font-bold text-slate-900">
            Total final: ${venta.total_final.toFixed(2)}
          </p>
        </div>
      </section>

      {/* Pagos */}
      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-950/5">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Pagos</h2>
        {pagos.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-500">No hay pagos registrados</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3 font-medium">Fecha</th>
                  <th className="px-4 py-3 font-medium">Tipo</th>
                  <th className="px-4 py-3 font-medium">Método</th>
                  <th className="px-4 py-3 font-medium text-right">Monto</th>
                </tr>
              </thead>
              <tbody>
                {pagos.map((p) => (
                  <tr key={p.id_pago} className="border-b border-slate-100 text-slate-700 last:border-0">
                    <td className="px-4 py-3">{new Date(p.fecha_pago).toLocaleDateString('es-MX')}</td>
                    <td className="px-4 py-3">{p.tipo_pago}</td>
                    <td className="px-4 py-3">{p.metodo_pago}</td>
                    <td className="px-4 py-3 text-right font-medium text-emerald-600">${p.monto_pagado.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-4 border-t border-slate-200 pt-4 text-right text-sm">
          <p className="text-slate-500">
            Total pagado: <span className="font-semibold text-emerald-600">${totalPagado.toFixed(2)}</span>
          </p>
          {saldo > 0 && (
            <p className="text-slate-500">
              Saldo pendiente: <span className="font-semibold text-amber-600">${saldo.toFixed(2)}</span>
            </p>
          )}
        </div>

        {saldo > 0 && venta.estado_venta !== 'Cancelada' && (
          <div className="mt-4">
            <button
              onClick={onAbonos}
              className="rounded-3xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
            >
              Registrar Abono
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
