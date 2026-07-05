import { useState, useEffect } from 'react';
import { fetchClientes, Cliente } from '../../services/api';

export default function ClientesIndex() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchClientes()
      .then(setClientes)
      .catch(() => setError('Error al cargar clientes'));
  }, []);

  return (
    <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
      <div className="mb-6 flex flex-col gap-4 rounded-[1.5rem] bg-slate-50 p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Clientes</h1>
          <p className="mt-2 text-slate-600 max-w-2xl">
            Revisa la lista de clientes registrados con una vista limpia y útil para la gestión comercial.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-700 ring-1 ring-cyan-500/20">
          {clientes.length} cliente{clientes.length === 1 ? '' : 's'}
        </span>
      </div>

      <div>
          {error && (
            <div className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-100 mb-6">
              {error}
            </div>
          )}

          <div className="overflow-x-auto rounded-3xl border border-slate-800 bg-slate-950/90">
            <table className="min-w-full divide-y divide-slate-700 text-sm">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="px-5 py-4 text-left font-semibold uppercase tracking-wide">ID</th>
                  <th className="px-5 py-4 text-left font-semibold uppercase tracking-wide">Nombre</th>
                  <th className="px-5 py-4 text-left font-semibold uppercase tracking-wide">Fecha Registro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {clientes.map((c) => (
                  <tr key={c.idCliente} className="transition hover:bg-slate-900/80">
                    <td className="px-5 py-4 text-slate-200">{c.idCliente}</td>
                    <td className="px-5 py-4 text-slate-100">{c.nombreRazonSocial}</td>
                    <td className="px-5 py-4 text-slate-400">
                      {new Date(c.fechaRegistro).toLocaleDateString('es-ES')}
                    </td>
                  </tr>
                ))}
                {clientes.length === 0 && !error && (
                  <tr>
                    <td colSpan={3} className="px-5 py-8 text-center text-slate-500">
                      No hay clientes registrados
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
    </div>
  );
}
