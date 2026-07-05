import { useState, useEffect, useCallback } from 'react';
import {
  fetchVentas,
  VentaListaItem,
} from '../services/api';
import CreateVenta from './ventas/Create';
import ShowVenta from './ventas/Show';
import AbonosVenta from './ventas/Abonos';

type SubView = 'lista' | 'crear' | 'ver' | 'abonos';

export default function Ventas() {
  const [subView, setSubView] = useState<SubView>('lista');
  const [ventas, setVentas] = useState<VentaListaItem[]>([]);
  const [buscar, setBuscar] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ventaSeleccionadaId, setVentaSeleccionadaId] = useState<number | null>(null);

  const cargarVentas = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchVentas(buscar);
      setVentas(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [buscar]);

  useEffect(() => {
    if (subView === 'lista') {
      cargarVentas();
    }
  }, [subView, cargarVentas]);

  function verDetalle(id: number) {
    setVentaSeleccionadaId(id);
    setSubView('ver');
  }

  function irAAbonos(id: number) {
    setVentaSeleccionadaId(id);
    setSubView('abonos');
  }

  function volverALista() {
    setSubView('lista');
    setVentaSeleccionadaId(null);
  }

  const badgeEstado = (estado: string) => {
    const map: Record<string, string> = {
      Pendiente: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
      'Pagada Parcial': 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
      Pagada: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      Cancelada: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    };
    return (
      <span className={`rounded-full border px-3 py-0.5 text-xs font-medium ${map[estado] ?? ''}`}>
        {estado}
      </span>
    );
  };

  if (subView === 'crear') {
    return (
      <div className="space-y-8">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Gestión de ventas</p>
              <h1 className="mt-3 text-3xl font-semibold text-slate-900">Nueva Venta</h1>
            </div>
            <button
              onClick={volverALista}
              className="rounded-3xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              ← Volver
            </button>
          </div>
        </section>
        <section className="rounded-[2rem] border border-slate-200 bg-slate-100 p-6 shadow-lg shadow-slate-950/5">
          <CreateVenta />
        </section>
      </div>
    );
  }

  if (subView === 'ver' && ventaSeleccionadaId) {
    return (
      <ShowVenta
        ventaId={ventaSeleccionadaId}
        onBack={volverALista}
        onAbonos={() => irAAbonos(ventaSeleccionadaId)}
      />
    );
  }

  if (subView === 'abonos' && ventaSeleccionadaId) {
    return (
      <AbonosVenta
        ventaId={ventaSeleccionadaId}
        onBack={() => { setSubView('ver'); }}
        onSuccess={volverALista}
      />
    );
  }

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Gestión de ventas</p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900">Ventas</h1>
          </div>
          <button
            onClick={() => setSubView('crear')}
            className="rounded-3xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            + Nueva Venta
          </button>
        </div>
      </section>

      <section className="rounded-[2rem] border border-slate-200 bg-slate-100 p-6 shadow-lg shadow-slate-950/5">
        <div className="mb-5">
          <input
            type="text"
            value={buscar}
            onChange={(e) => setBuscar(e.target.value)}
            placeholder="Buscar por folio (#) o nombre del cliente..."
            className="w-full rounded-3xl border border-slate-300 bg-white px-5 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 placeholder:text-slate-400"
          />
        </div>

        {error && (
          <div className="mb-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-900">
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-12 text-center text-sm text-slate-500">Cargando ventas...</p>
        ) : ventas.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">
            {buscar ? 'No se encontraron ventas con ese criterio.' : 'No hay ventas registradas.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-300 text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3 font-medium">#</th>
                  <th className="px-4 py-3 font-medium">Cliente</th>
                  <th className="px-4 py-3 font-medium">Fecha</th>
                  <th className="px-4 py-3 font-medium text-right">Total</th>
                  <th className="px-4 py-3 font-medium text-right">Pagado</th>
                  <th className="px-4 py-3 font-medium text-right">Saldo</th>
                  <th className="px-4 py-3 font-medium text-center">Estado</th>
                  <th className="px-4 py-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {ventas.map((v) => {
                  const saldo = v.total_final - v.total_pagado;
                  return (
                    <tr key={v.id_venta} className="border-b border-slate-200/80 text-slate-700 last:border-0 hover:bg-slate-100/50">
                      <td className="px-4 py-3 font-medium text-slate-900">#{v.id_venta}</td>
                      <td className="px-4 py-3">{v.nombre_razon_social}</td>
                      <td className="px-4 py-3 text-slate-500">{new Date(v.fecha_venta).toLocaleDateString('es-MX')}</td>
                      <td className="px-4 py-3 text-right font-medium text-slate-900">${v.total_final.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right text-emerald-600">${v.total_pagado.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right font-medium text-slate-900">
                        {saldo > 0 ? (
                          <span className="text-amber-600">${saldo.toFixed(2)}</span>
                        ) : (
                          <span className="text-emerald-600">$0.00</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">{badgeEstado(v.estado_venta)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => verDetalle(v.id_venta)}
                            className="rounded-2xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                          >
                            Ver
                          </button>
                          {v.estado_venta !== 'Pagada' && v.estado_venta !== 'Cancelada' && (
                            <button
                              onClick={() => irAAbonos(v.id_venta)}
                              className="rounded-2xl bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
                            >
                              Abonar
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
