import { useEffect, useMemo, useState } from 'react';
import { fetchCategorias, fetchProductos, Categoria, Producto } from '../services/api';

interface CarritoItem {
  idProducto: number;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

const STORAGE_KEY = 'importadora-xyz-carrito';

export default function Productos({
  userRole,
  onNavigateVentas,
}: {
  userRole: string;
  onNavigateVentas?: () => void;
}) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriaFiltro, setCategoriaFiltro] = useState<number | undefined>(undefined);
  const [busqueda, setBusqueda] = useState('');
  const [favoritos, setFavoritos] = useState<number[]>([]);
  const [carrito, setCarrito] = useState<CarritoItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isCliente = userRole.toLowerCase() === 'cliente';

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchCategorias(), fetchProductos()])
      .then(([categorias, productos]) => {
        setCategorias(categorias);
        setProductos(productos);
      })
      .catch(() => setError('No se pudieron cargar los productos.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, [carrito]);

  const productosFiltrados = useMemo(() => {
    return productos
      .filter((producto) => {
        if (categoriaFiltro && producto.idCategoria !== categoriaFiltro) {
          return false;
        }
        if (!busqueda) return true;
        return (
          producto.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
          (producto.descripcion ?? '').toLowerCase().includes(busqueda.toLowerCase())
        );
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [productos, categoriaFiltro, busqueda]);

  const totalCarrito = carrito.reduce((sum, item) => sum + item.subtotal, 0);
  const totalUnidades = carrito.reduce((sum, item) => sum + item.cantidad, 0);

  function toggleFavorito(idProducto: number) {
    setFavoritos((prev) =>
      prev.includes(idProducto) ? prev.filter((id) => id !== idProducto) : [...prev, idProducto],
    );
  }

  function agregarAlCarrito(producto: Producto) {
    setCarrito((prev) => {
      const existente = prev.find((item) => item.idProducto === producto.idProducto);
      if (existente) {
        return prev.map((item) =>
          item.idProducto === producto.idProducto
            ? {
                ...item,
                cantidad: item.cantidad + 1,
                subtotal: Math.round((item.cantidad + 1) * item.precioUnitario * 100) / 100,
              }
            : item,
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
      setCarrito((prev) => prev.filter((item) => item.idProducto !== idProducto));
      return;
    }

    setCarrito((prev) =>
      prev.map((item) =>
        item.idProducto === idProducto
          ? { ...item, cantidad, subtotal: Math.round(cantidad * item.precioUnitario * 100) / 100 }
          : item,
      ),
    );
  }

  function quitarDelCarrito(idProducto: number) {
    setCarrito((prev) => prev.filter((item) => item.idProducto !== idProducto));
  }

  function vaciarCarrito() {
    setCarrito([]);
  }

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg shadow-slate-950/5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">
              {isCliente ? 'Catálogo interactivo' : 'Gestión de productos'}
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900">
              {isCliente ? 'Catálogo' : 'Productos'}
            </h1>
          </div>
          {!isCliente && (
            <button className="rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700">
              Nuevo producto
            </button>
          )}
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCategoriaFiltro(undefined)}
                className={`rounded-full px-4 py-2 text-sm transition ${categoriaFiltro === undefined ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
              >
                Todas
              </button>
              {categorias.map((categoria) => (
                <button
                  key={categoria.idCategoria}
                  type="button"
                  onClick={() => setCategoriaFiltro(categoria.idCategoria)}
                  className={`rounded-full px-4 py-2 text-sm transition ${categoriaFiltro === categoria.idCategoria ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  {categoria.nombre}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar producto..."
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          {loading && <p className="text-sm text-slate-500">Cargando productos...</p>}
          {error && <p className="text-sm text-rose-500">{error}</p>}
          {!loading && productosFiltrados.length === 0 && (
            <p className="rounded-3xl bg-slate-50 p-8 text-center text-slate-500">No se encontraron productos con esos filtros.</p>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {productosFiltrados.map((producto) => (
              <div key={producto.idProducto} className="group rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-950/5 transition hover:-translate-y-1 hover:shadow-xl">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.35em] text-slate-500">{producto.nombreCategoria}</p>
                    <h2 className="mt-3 text-xl font-semibold text-slate-900">{producto.nombre}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavorito(producto.idProducto)}
                    className={`rounded-full p-2 transition ${favoritos.includes(producto.idProducto) ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                  >
                    {favoritos.includes(producto.idProducto) ? '♥' : '♡'}
                  </button>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-600 min-h-[3rem]">{producto.descripcion ?? 'Sin descripción disponible.'}</p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">Stock: {producto.stockActual}</span>
                  <span className="rounded-full bg-cyan-50 px-3 py-1 text-sm font-semibold text-cyan-700">Bs. {producto.precioUnitario.toFixed(2)}</span>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={!isCliente || producto.stockActual <= 0}
                    onClick={() => isCliente && agregarAlCarrito(producto)}
                    className={`rounded-full px-5 py-3 text-sm font-semibold text-white transition ${isCliente ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-900 hover:bg-slate-800'} ${producto.stockActual <= 0 ? 'cursor-not-allowed opacity-50' : ''}`}
                  >
                    {producto.stockActual <= 0 ? 'Agotado' : isCliente ? 'Agregar al carrito' : 'Editar'}
                  </button>
                  <span className="text-sm text-slate-500">#{producto.idProducto}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="space-y-4">
          {isCliente && (
            <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-950/5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Tu carrito</p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-900">{totalUnidades} artículo{totalUnidades === 1 ? '' : 's'}</h2>
                </div>
                <button
                  type="button"
                  onClick={vaciarCarrito}
                  disabled={carrito.length === 0}
                  className="rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Vaciar
                </button>
              </div>

              {carrito.length === 0 ? (
                <p className="mt-6 text-sm text-slate-500">Agrega productos desde el catálogo para verlos aquí.</p>
              ) : (
                <div className="mt-6 space-y-3">
                  {carrito.map((item) => (
                    <div key={item.idProducto} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-medium text-slate-900">{item.nombre}</p>
                          <p className="text-xs text-slate-500">Bs. {item.precioUnitario.toFixed(2)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => quitarDelCarrito(item.idProducto)}
                          className="text-rose-500 hover:text-rose-400"
                        >
                          ✕
                        </button>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm text-slate-700">
                          <button
                            type="button"
                            onClick={() => cambiarCantidad(item.idProducto, item.cantidad - 1)}
                            className="rounded-full bg-slate-200 px-2 py-1 text-base font-semibold"
                          >
                            -
                          </button>
                          <span>{item.cantidad}</span>
                          <button
                            type="button"
                            onClick={() => cambiarCantidad(item.idProducto, item.cantidad + 1)}
                            className="rounded-full bg-slate-200 px-2 py-1 text-base font-semibold"
                          >
                            +
                          </button>
                        </div>
                        <p className="text-sm font-semibold text-slate-900">Bs. {item.subtotal.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 rounded-3xl bg-slate-50 p-4">
                <div className="flex items-center justify-between text-sm text-slate-500">
                  <span>Total</span>
                  <span>Bs. {totalCarrito.toFixed(2)}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onNavigateVentas
                      ? onNavigateVentas()
                      : window.alert('El carrito está guardado localmente. Puedes continuar en la sección de ventas para registrar el pedido.')
                  }
                  disabled={carrito.length === 0 || !onNavigateVentas}
                  className="mt-4 w-full rounded-3xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Continuar a ventas
                </button>
              </div>
            </div>
          )}

          <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6 shadow-lg shadow-slate-950/5">
            <h3 className="text-lg font-semibold text-slate-900">Novedades del catálogo</h3>
            <p className="mt-3 text-sm text-slate-600">
              Explora el catálogo actualizado con filtros por categoría y búsqueda en tiempo real.
            </p>
            <div className="mt-6 space-y-4">
              <div className="rounded-3xl bg-white p-4 shadow-sm">
                <p className="text-sm text-slate-500">Clientes antiguos pueden aplicar condiciones especiales de pago. Revisa la sección de ventas para más detalles.</p>
              </div>
              <div className="rounded-3xl bg-white p-4 shadow-sm">
                <p className="text-sm text-slate-500">Usa el botón de favoritos para marcar productos que quieras revisar más tarde.</p>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
