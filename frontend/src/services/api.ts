const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export interface Cliente {
  idCliente: number;
  nombreRazonSocial: string;
  fechaRegistro: string;
}

export interface Categoria {
  idCategoria: number;
  nombre: string;
}

export interface Producto {
  idProducto: number;
  nombre: string;
  descripcion: string | null;
  precioUnitario: number;
  stockActual: number;
  idCategoria: number;
  nombreCategoria: string;
}

export interface DetalleCarrito {
  idProducto: number;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface CrearVentaPayload {
  clienteId: number;
  usuarioId: number;
  detalles: { idProducto: number; cantidad: number; precioUnitario: number }[];
  montoPagado: number;
  metodoPago: string;
}

export interface VentaResponse {
  id: number;
  totalOriginal: number;
  porcentajeDescuento: number;
  montoDescuento: number;
  totalFinal: number;
  estadoVenta: string;
}

export interface Usuario {
  id_usuario: number;
  nombre: string;
  email: string;
  id_rol: number;
  nombre_rol: string;
}

export interface Rol {
  id_rol: number;
  nombre: string;
}

export async function fetchClientes(): Promise<Cliente[]> {
  const res = await fetch(`${API_BASE}/clientes`);
  if (!res.ok) throw new Error('Error al cargar clientes');
  return res.json();
}

export async function fetchCategorias(): Promise<Categoria[]> {
  const res = await fetch(`${API_BASE}/categorias`);
  if (!res.ok) throw new Error('Error al cargar categorías');
  return res.json();
}

export async function fetchProductos(categoriaId?: number): Promise<Producto[]> {
  const url = categoriaId
    ? `${API_BASE}/productos?categoria=${categoriaId}`
    : `${API_BASE}/productos`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Error al cargar productos');
  return res.json();
}

export interface VentaListaItem {
  id_venta: number;
  id_cliente: number;
  nombre_razon_social: string;
  fecha_venta: string;
  total_final: number;
  estado_venta: string;
  total_pagado: number;
}

export interface VentaDetalle {
  venta: {
    id_venta: number;
    id_cliente: number;
    nombre_razon_social: string;
    fecha_venta: string;
    total_original: number;
    porcentaje_descuento: number;
    monto_descuento: number;
    total_final: number;
    estado_venta: string;
  };
  detalles: {
    id_detalle: number;
    id_producto: number;
    nombre: string;
    cantidad: number;
    precio_unitario: number;
    subtotal: number;
  }[];
  pagos: {
    id_pago: number;
    fecha_pago: string;
    monto_pagado: number;
    metodo_pago: string;
    tipo_pago: string;
  }[];
}

export interface AbonoPayload {
  montoPagado: number;
  metodoPago: string;
}

export async function fetchVentas(buscar?: string): Promise<VentaListaItem[]> {
  const url = buscar
    ? `${API_BASE}/ventas?buscar=${encodeURIComponent(buscar)}`
    : `${API_BASE}/ventas`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Error al cargar ventas');
  return res.json();
}

export async function fetchVentasPendientes(): Promise<VentaListaItem[]> {
  const res = await fetch(`${API_BASE}/ventas/pendientes`);
  if (!res.ok) throw new Error('Error al cargar ventas pendientes');
  return res.json();
}

export async function fetchVenta(id: number): Promise<VentaDetalle> {
  const res = await fetch(`${API_BASE}/ventas/${id}`);
  if (!res.ok) throw new Error('Error al cargar detalle de venta');
  return res.json();
}

export async function crearVenta(
  payload: CrearVentaPayload,
): Promise<{ message: string; venta: VentaResponse }> {
  const res = await fetch(`${API_BASE}/ventas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Error al registrar la venta');
  }

  return data;
}

export async function agregarAbono(
  id: number,
  payload: AbonoPayload,
): Promise<{ message: string; ventaId: number; montoAbonado: number; totalPagado: number; totalFinal: number; nuevoEstado: string }> {
  const res = await fetch(`${API_BASE}/ventas/${id}/abonos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Error al registrar abono');
  }

  return data;
}

export async function login(
  email: string,
  password: string,
): Promise<{ message: string; usuario: Usuario }> {
  const res = await fetch(`${API_BASE}/usuarios/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Error al iniciar sesión');
  }

  return data;
}

export async function registro(
  nombre: string,
  email: string,
  password: string,
  id_rol: number,
): Promise<{ message: string; usuario: Usuario }> {
  const res = await fetch(`${API_BASE}/usuarios/registro`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, email, password, id_rol }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Error al registrar usuario');
  }

  return data;
}

export async function fetchRoles(): Promise<Rol[]> {
  const res = await fetch(`${API_BASE}/usuarios/roles`);
  if (!res.ok) throw new Error('Error al cargar roles');
  return res.json();
}
