import { useState, useEffect, useMemo } from 'react';
import {
  fetchClientes,
  fetchCategorias,
  fetchProductos,
  crearVenta,
  Cliente,
  Categoria,
  Producto,
  DetalleCarrito,
} from '../../services/api';

const DIAS_ANTIGUEDAD = 365;
const PORCENTAJE_DESCUENTO = 5;
const CART_STORAGE_KEY = 'importadora-xyz-carrito';

function calcularAntiguedad(fechaRegistro: string): number {
  const hoy = new Date();
  const registro = new Date(fechaRegistro);
  return Math.floor((hoy.getTime() - registro.getTime()) / (1000 * 60 * 60 * 24));
}

export default function CreateVenta() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [clienteId, setClienteId] = useState('');
  const [metodoPago, setMetodoPago] = useState('');
  const [montoPagado, setMontoPagado] = useState('');
  const [carrito, setCarrito] = useState<DetalleCarrito[]>(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [categoriaFiltro, setCategoriaFiltro] = useState<number | undefined>(undefined);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchClientes().then(setClientes).catch(() => setError('Error al cargar clientes'));
    fetchCategorias().then(setCategorias).catch(() => setError('Error al cargar categorías'));
  }, []);

  useEffect(() => {
    fetchProductos(categoriaFiltro).then(setProductos).catch(() => setError('Error al cargar productos'));
  }, [categoriaFiltro]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(carrito));
    } catch {
      // Ignorar cuando el almacenamiento no esté disponible
    }
  }, [carrito]);

  const clienteSeleccionado = clientes.find((c) => c.idCliente === Number(clienteId));
  const esClienteAntiguo = clienteSeleccionado
    ? calcularAntiguedad(clienteSeleccionado.fechaRegistro) > DIAS_ANTIGUEDAD
    : null;

  const totalOriginal = useMemo(
    () => Math.round(carrito.reduce((s, i) => s + i.subtotal, 0) * 100) / 100,
    [carrito],
  );

  const descuento = esClienteAntiguo ? Math.round(totalOriginal * PORCENTAJE_DESCUENTO * 100) / 10000 : 0;
  const totalFinal = Math.round((totalOriginal - descuento) * 100) / 100;
  const minimoRequerido = esClienteAntiguo ? Math.round(totalFinal * 50) / 100 : totalFinal;

  function agregarAlCarrito(producto: Producto) {
    setCarrito((prev) => {
      const existente = prev.find((i) => i.idProducto === producto.idProducto);
      if (existente) {
        return prev.map((i) =>
          i.idProducto === producto.idProducto
            ? {
                ...i,
                cantidad: i.cantidad + 1,
                subtotal: Math.round((i.cantidad + 1) * i.precioUnitario * 100) / 100,
              }
            : i,
        );
      }
      return [
        ...prev,
        {
          idProducto: producto.idProducto,
          nombre: producto.nombre,
          cantidad: 1,
          precioUnitario: producto.precioUnitario,
          subtotal: producto.precioUnitario,
        },
      ];
    });
  }

  function cambiarCantidad(idProducto: number, cantidad: number) {
    if (cantidad <= 0) {
      setCarrito((prev) => prev.filter((i) => i.idProducto !== idProducto));
      return;
    }
    setCarrito((prev) =>
      prev.map((i) =>
        i.idProducto === idProducto
          ? { ...i, cantidad, subtotal: Math.round(cantidad * i.precioUnitario * 100) / 100 }
          : i,
      ),
    );
  }

  function quitarDelCarrito(idProducto: number) {
    setCarrito((prev) => prev.filter((i) => i.idProducto !== idProducto));
  }

  function validar(): string | null {
    if (!clienteId) return 'Seleccione un cliente';
    if (carrito.length === 0) return 'Agregue al menos un producto';
    if (!metodoPago) return 'Seleccione un método de pago';
    if (montoPagado === '' || parseFloat(montoPagado) < 0) return 'Ingrese un monto válido';
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const err = validar();
    if (err) {
      setError(err);
      return;
    }

    setLoading(true);
    try {
      const result = await crearVenta({
        clienteId: Number(clienteId),
        usuarioId: 1,
        detalles: carrito.map((i) => ({
          idProducto: i.idProducto,
          cantidad: i.cantidad,
          precioUnitario: i.precioUnitario,
        })),
        montoPagado: parseFloat(montoPagado),
        metodoPago,
      });

      setSuccess(`Venta #${result.venta.id} registrada — Total: $${result.venta.totalFinal}`);
      setCarrito([]);
      localStorage.removeItem(CART_STORAGE_KEY);
      setClienteId('');
      setMetodoPago('');
      setMontoPagado('');
      fetchProductos(categoriaFiltro).then(setProductos).catch(() => {
        // El stock se actualizó en el servidor, pero no se pudo refrescar la lista de productos.
      });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Success / Error */}
      {success && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-200">
          <p className="font-semibold">¡Éxito!</p>
          <p>{success}</p>
        </div>
      )}
      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-100">
          <p className="font-semibold">Error</p>
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Cliente y Método de Pago */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Cliente</label>
            <select
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value)}
              className="w-full rounded-3xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20"
            >
              <option value="">Seleccione un cliente</option>
              {clientes.map((c) => (
                <option key={c.idCliente} value={c.idCliente}>
                  {c.nombreRazonSocial}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Método de Pago</label>
            <select
              value={metodoPago}
              onChange={(e) => setMetodoPago(e.target.value)}
              className="w-full rounded-3xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20"
            >
              <option value="">Seleccione un método</option>
              <option value="Efectivo">Efectivo</option>
              <option value="Transferencia">Transferencia</option>
              <option value="Tarjeta">Tarjeta</option>
              <option value="QR">QR</option>
            </select>
          </div>
        </div>

        {/* Productos y Carrito */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Catálogo de productos */}
          <div className="rounded-[2rem] border border-slate-700 bg-slate-950/60 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-200">Productos</h3>
              <select
                value={categoriaFiltro ?? ''}
                onChange={(e) => setCategoriaFiltro(e.target.value ? Number(e.target.value) : undefined)}
                className="rounded-2xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-300 outline-none"
              >
                <option value="">Todas</option>
                {categorias.map((cat) => (
                  <option key={cat.idCategoria} value={cat.idCategoria}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
              {productos.length === 0 && (
                <p className="py-8 text-center text-sm text-slate-500">No hay productos disponibles</p>
              )}
              {productos.map((p) => (
                <button
                  key={p.idProducto}
                  type="button"
                  disabled={p.stockActual <= 0}
                  onClick={() => agregarAlCarrito(p)}
                  className="flex w-full items-center justify-between rounded-2xl border border-slate-700 bg-slate-900/50 px-4 py-3 text-left transition hover:border-cyan-500/50 hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-200">{p.nombre}</p>
                    <p className="text-xs text-slate-500">{p.nombreCategoria}</p>
                  </div>
                  <div className="ml-3 text-right">
                    <p className="text-sm font-semibold text-cyan-400">${p.precioUnitario.toFixed(2)}</p>
                    <p className="text-xs text-slate-500">Stock: {p.stockActual}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Carrito */}
          <div className="rounded-[2rem] border border-slate-700 bg-slate-950/60 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-200">
                Carrito{' '}
                {carrito.length > 0 && (
                  <span className="ml-2 rounded-full bg-cyan-500 px-2 py-0.5 text-xs text-slate-950">
                    {carrito.length}
                  </span>
                )}
              </h3>
              {carrito.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCarrito([])}
                  className="text-xs text-rose-400 hover:text-rose-300"
                >
                  Vaciar
                </button>
              )}
            </div>

            {carrito.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Seleccione productos del catálogo
              </p>
            ) : (
              <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                {carrito.map((item) => (
                  <div
                    key={item.idProducto}
                    className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-900/50 px-4 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-slate-200">{item.nombre}</p>
                      <p className="text-xs text-slate-500">${item.precioUnitario.toFixed(2)} c/u</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => cambiarCantidad(item.idProducto, item.cantidad - 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-sm text-slate-300 hover:bg-slate-700"
                      >
                        -
                      </button>
                      <span className="w-6 text-center text-sm text-slate-200">{item.cantidad}</span>
                      <button
                        type="button"
                        onClick={() => cambiarCantidad(item.idProducto, item.cantidad + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-sm text-slate-300 hover:bg-slate-700"
                      >
                        +
                      </button>
                    </div>
                    <div className="w-20 text-right">
                      <p className="text-sm font-medium text-slate-200">${item.subtotal.toFixed(2)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => quitarDelCarrito(item.idProducto)}
                      className="text-rose-400 hover:text-rose-300"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Totales */}
        {carrito.length > 0 && (
          <div className="rounded-[2rem] border border-slate-700 bg-slate-950/60 p-5">
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-2xl bg-slate-900/80 px-4 py-3">
                <p className="text-xs text-slate-500">Total bruto</p>
                <p className="text-lg font-semibold text-slate-200">${totalOriginal.toFixed(2)}</p>
              </div>
              <div className="rounded-2xl bg-slate-900/80 px-4 py-3">
                <p className="text-xs text-slate-500">Descuento</p>
                <p className="text-lg font-semibold text-emerald-400">
                  {esClienteAntiguo ? `-$${descuento.toFixed(2)} (${PORCENTAJE_DESCUENTO}%)` : '$0.00'}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-900/80 px-4 py-3">
                <p className="text-xs text-slate-500">Total final</p>
                <p className="text-lg font-semibold text-cyan-400">${totalFinal.toFixed(2)}</p>
              </div>
              <div className="rounded-2xl bg-slate-900/80 px-4 py-3">
                <p className="text-xs text-slate-500">Mínimo a pagar</p>
                <p className="text-lg font-semibold text-amber-400">${minimoRequerido.toFixed(2)}</p>
              </div>
            </div>

            {clienteSeleccionado && (
              <div className="mt-3 rounded-2xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-100">
                {esClienteAntiguo
                  ? 'Cliente antiguo — puede pagar desde el 50% y el resto a crédito.'
                  : 'Cliente nuevo — debe pagar el 100%.'}
              </div>
            )}
          </div>
        )}

        {/* Monto a Pagar */}
        {carrito.length > 0 && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Monto a Pagar ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={montoPagado}
              onChange={(e) => setMontoPagado(e.target.value)}
              className="w-full rounded-3xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20"
              placeholder={`Mínimo: $${minimoRequerido.toFixed(2)}`}
            />
          </div>
        )}

        {carrito.length > 0 && (
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center rounded-3xl bg-cyan-500 px-6 py-3 text-base font-semibold text-slate-950 transition duration-200 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Registrando...' : 'Registrar Venta'}
          </button>
        )}
      </form>
    </div>
  );
}
