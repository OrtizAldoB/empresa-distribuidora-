export interface DetalleVentaItem {
  idProducto: number;
  cantidad: number;
  precioUnitario: number;
}

export interface CrearVentaDto {
  clienteId: number;
  usuarioId: number;
  detalles: DetalleVentaItem[];
  montoPagado: number;
  metodoPago: string;
}

export interface VentaResponseDto {
  id: number;
  totalOriginal: number;
  porcentajeDescuento: number;
  montoDescuento: number;
  totalFinal: number;
  estadoVenta: string;
  detalles: DetalleVentaItem[];
}

export interface AbonoDto {
  montoPagado: number;
  metodoPago: string;
}

export interface VentaListaRow {
  id_venta: number;
  id_cliente: number;
  nombre_razon_social: string;
  fecha_venta: string;
  total_final: number;
  estado_venta: string;
  total_pagado: number | null;
}

export interface VentaDetalleRow {
  id_venta: number;
  id_cliente: number;
  nombre_razon_social: string;
  fecha_venta: string;
  total_original: number;
  porcentaje_descuento: number;
  monto_descuento: number;
  total_final: number;
  estado_venta: string;
}

export interface DetalleVentaRow {
  id_detalle: number;
  id_producto: number;
  nombre: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface PagoRow {
  id_pago: number;
  fecha_pago: string;
  monto_pagado: number;
  metodo_pago: string;
  tipo_pago: string;
}
