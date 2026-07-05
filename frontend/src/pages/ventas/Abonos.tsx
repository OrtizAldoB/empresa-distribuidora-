import { useState, useEffect } from 'react';
import { fetchVenta, agregarAbono, VentaDetalle } from '../../services/api';

interface Props {
  ventaId: number;
  onBack: () => void;
  onSuccess: () => void;
}

export default function AbonosVenta({ ventaId, onBack, onSuccess }: Props) {
  const [data, setData] = useState<VentaDetalle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [monto, setMonto] = useState('');
  const [metodo, setMetodo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    setLoading(true);
    fetchVenta(ventaId)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [ventaId]);

  if (loading) {
    return (
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
        <p className="text-center text-sm text-slate-500">Cargando información de la venta...</p>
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

  const { venta, pagos } = data;
  const totalPagado = pagos.reduce((s, p) => s + p.monto_pagado, 0);
  const saldo = venta.total_final - totalPagado;
  const maxAbono = Math.max(0, saldo);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!monto || parseFloat(monto) <= 0) {
      setError('Ingrese un monto válido mayor a 0');
      return;
    }

    if (parseFloat(monto) > maxAbono) {
      setError(`El abono no puede exceder el saldo pendiente de $${maxAbono.toFixed(2)}`);
      return;
    }

    if (!metodo) {
      setError('Seleccione un método de pago');
      return;
    }

    setSubmitting(true);
    try {
      const result = await agregarAbono(ventaId, {
        montoPagado: parseFloat(monto),
        metodoPago: metodo,
      });
      setSuccessMsg(`Abono de $${result.montoAbonado.toFixed(2)} registrado. Estado actual: ${result.nuevoEstado}`);
      setMonto('');
      setMetodo('');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Abonos</p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900">Registrar Abono — Venta #{ventaId}</h1>
          </div>
          <button
            onClick={onBack}
            className="rounded-3xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            ← Volver
          </button>
        </div>
      </section>

      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-950/5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Total</p>
            <p className="text-xl font-bold text-slate-900">${venta.total_final.toFixed(2)}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Pagado</p>
            <p className="text-xl font-bold text-emerald-600">${totalPagado.toFixed(2)}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Saldo pendiente</p>
            <p className="text-xl font-bold text-amber-600">${saldo.toFixed(2)}</p>
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-950/5">
        {successMsg && (
          <div className="mb-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-800">
            <p className="font-semibold">¡Éxito!</p>
            <p>{successMsg}</p>
            <button
              onClick={onSuccess}
              className="mt-3 rounded-3xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-400"
            >
              Volver al listado
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-900">
            <p className="font-semibold">Error</p>
            <p>{error}</p>
          </div>
        )}

        {!successMsg && (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Monto a abonar ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={maxAbono}
                  value={monto}
                  onChange={(e) => setMonto(e.target.value)}
                  placeholder={`Máximo: $${maxAbono.toFixed(2)}`}
                  className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 placeholder:text-slate-400"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Método de pago</label>
                <select
                  value={metodo}
                  onChange={(e) => setMetodo(e.target.value)}
                  className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20"
                >
                  <option value="">Seleccione un método</option>
                  <option value="Efectivo">Efectivo</option>
                  <option value="Transferencia">Transferencia</option>
                  <option value="Tarjeta">Tarjeta</option>
                  <option value="QR">QR</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center rounded-3xl bg-cyan-500 px-6 py-3 text-base font-semibold text-slate-950 transition duration-200 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Registrando...' : 'Registrar Abono'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
