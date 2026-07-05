import { pool } from '../db/mysql';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { CrearVentaDto, VentaResponseDto, AbonoDto, VentaListaRow, VentaDetalleRow, DetalleVentaRow, PagoRow } from '../dtos/venta.dto';

const DIAS_ANTIGUEDAD = 365;
const PORCENTAJE_DESCUENTO = 5;

interface ClienteRow extends RowDataPacket {
  id_cliente: number;
  fecha_registro: string;
}

export class VentaService {
  async crear(dto: CrearVentaDto): Promise<VentaResponseDto> {
    const [rows] = await pool.query<ClienteRow[]>(
      'SELECT id_cliente, fecha_registro FROM clientes WHERE id_cliente = ?',
      [dto.clienteId],
    );

    if (rows.length === 0) {
      throw { status: 404, message: 'Cliente no encontrado' };
    }

    const fechaRegistro = new Date(rows[0].fecha_registro);
    const hoy = new Date();
    const diffMs = hoy.getTime() - fechaRegistro.getTime();
    const diasAntiguedad = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const esClienteAntiguo = diasAntiguedad > DIAS_ANTIGUEDAD;

    const totalOriginal = Math.round(
      dto.detalles.reduce((sum, item) => sum + item.cantidad * item.precioUnitario, 0) * 100,
    ) / 100;

    const porcentajeDescuento = esClienteAntiguo ? PORCENTAJE_DESCUENTO : 0;
    const montoDescuento = esClienteAntiguo
      ? Math.round(totalOriginal * porcentajeDescuento * 100) / 10000
      : 0;
    const totalFinal = Math.round((totalOriginal - montoDescuento) * 100) / 100;

    if (!esClienteAntiguo && dto.montoPagado < totalFinal) {
      const falta = (totalFinal - dto.montoPagado).toFixed(2);
      throw {
        status: 400,
        message: `El cliente nuevo debe pagar el 100% ($${totalFinal.toFixed(2)}). Faltan $${falta}.`,
      };
    }

    if (esClienteAntiguo) {
      const minimoRequerido = Math.round(totalFinal * 50) / 100;
      if (dto.montoPagado < minimoRequerido) {
        const falta = (minimoRequerido - dto.montoPagado).toFixed(2);
        throw {
          status: 400,
          message: `El cliente antiguo debe pagar al menos el 50% ($${minimoRequerido.toFixed(2)}). Faltan $${falta}.`,
        };
      }
    }

    const estadoVenta = this.determinarEstadoVenta(dto.montoPagado, totalFinal);
    const tipoPago = this.determinarTipoPago(dto.montoPagado, totalFinal, esClienteAntiguo);

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [ventaResult] = await conn.query<ResultSetHeader>(
        `INSERT INTO ventas (id_cliente, id_usuario, fecha_venta, total_original, porcentaje_descuento, monto_descuento, total_final, estado_venta)
         VALUES (?, ?, NOW(), ?, ?, ?, ?, ?)`,
        [dto.clienteId, dto.usuarioId, totalOriginal, porcentajeDescuento, montoDescuento, totalFinal, estadoVenta],
      );

      const ventaId = ventaResult.insertId;

      for (const detalle of dto.detalles) {
        const subtotal = Math.round(detalle.cantidad * detalle.precioUnitario * 100) / 100;
        await conn.query<ResultSetHeader>(
          `INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario, subtotal)
           VALUES (?, ?, ?, ?, ?)`,
          [ventaId, detalle.idProducto, detalle.cantidad, detalle.precioUnitario, subtotal],
        );

        const [updateResult] = await conn.query<ResultSetHeader>(
          'UPDATE productos SET stock_actual = stock_actual - ? WHERE id_producto = ? AND stock_actual >= ?',
          [detalle.cantidad, detalle.idProducto, detalle.cantidad],
        );

        if (updateResult.affectedRows === 0) {
          throw {
            status: 400,
            message: `No hay suficiente stock para el producto con ID ${detalle.idProducto}.`,
          };
        }
      }

      await conn.query<ResultSetHeader>(
        `INSERT INTO pagos (id_venta, fecha_pago, monto_pagado, metodo_pago, tipo_pago)
         VALUES (?, NOW(), ?, ?, ?)`,
        [ventaId, dto.montoPagado, dto.metodoPago, tipoPago],
      );

      await conn.commit();

      return {
        id: ventaId,
        totalOriginal,
        porcentajeDescuento,
        montoDescuento,
        totalFinal,
        estadoVenta,
        detalles: dto.detalles,
      };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  private determinarEstadoVenta(montoPagado: number, totalFinal: number): string {
    if (montoPagado <= 0) return 'Pendiente';
    if (montoPagado >= totalFinal) return 'Pagada';
    return 'Pagada Parcial';
  }

  private determinarTipoPago(montoPagado: number, totalFinal: number, esClienteAntiguo: boolean): string {
    if (montoPagado >= totalFinal) return 'Pago Completo 100%';
    if (esClienteAntiguo) return 'Adelanto 50%';
    return 'Pago Completo 100%';
  }

  async listar(buscar?: string): Promise<VentaListaRow[]> {
    let sql = `
      SELECT
        v.id_venta,
        v.id_cliente,
        c.nombre_razon_social,
        v.fecha_venta,
        v.total_final,
        v.estado_venta,
        COALESCE(SUM(p.monto_pagado), 0) AS total_pagado
      FROM ventas v
      JOIN clientes c ON c.id_cliente = v.id_cliente
      LEFT JOIN pagos p ON p.id_venta = v.id_venta
    `;
    const params: any[] = [];

    if (buscar && buscar.trim()) {
      sql += ` WHERE (v.id_venta LIKE ? OR c.nombre_razon_social LIKE ?)`;
      const term = `%${buscar.trim()}%`;
      params.push(term, term);
    }

    sql += ` GROUP BY v.id_venta ORDER BY v.fecha_venta DESC`;

    const [rows] = await pool.query<RowDataPacket[]>(sql, params);
    return (rows as VentaListaRow[]).map((r) => ({
      ...r,
      total_final: Number(r.total_final),
      total_pagado: Number(r.total_pagado),
    }));
  }

  async obtener(id: number) {
    const [ventaRows] = await pool.query<RowDataPacket[]>(
      `SELECT
        v.id_venta, v.id_cliente, c.nombre_razon_social,
        v.fecha_venta, v.total_original, v.porcentaje_descuento,
        v.monto_descuento, v.total_final, v.estado_venta
       FROM ventas v
       JOIN clientes c ON c.id_cliente = v.id_cliente
       WHERE v.id_venta = ?`,
      [id],
    );

    if (ventaRows.length === 0) {
      throw { status: 404, message: 'Venta no encontrada' };
    }

    const venta = ventaRows[0] as VentaDetalleRow;

    const [detalleRows] = await pool.query<RowDataPacket[]>(
      `SELECT
        dv.id_detalle, dv.id_producto, p.nombre,
        dv.cantidad, dv.precio_unitario, dv.subtotal
       FROM detalle_ventas dv
       JOIN productos p ON p.id_producto = dv.id_producto
       WHERE dv.id_venta = ?`,
      [id],
    );

    const [pagoRows] = await pool.query<RowDataPacket[]>(
      `SELECT id_pago, fecha_pago, monto_pagado, metodo_pago, tipo_pago
       FROM pagos WHERE id_venta = ? ORDER BY fecha_pago ASC`,
      [id],
    );

    return {
      venta: {
        ...venta,
        total_original: Number(venta.total_original),
        monto_descuento: Number(venta.monto_descuento),
        total_final: Number(venta.total_final),
      },
      detalles: (detalleRows as DetalleVentaRow[]).map((d) => ({
        ...d,
        precio_unitario: Number(d.precio_unitario),
        subtotal: Number(d.subtotal),
      })),
      pagos: (pagoRows as PagoRow[]).map((p) => ({
        ...p,
        monto_pagado: Number(p.monto_pagado),
      })),
    };
  }

  async obtenerPendientes(): Promise<VentaListaRow[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT
        v.id_venta, v.id_cliente, c.nombre_razon_social,
        v.fecha_venta, v.total_final, v.estado_venta,
        COALESCE(SUM(p.monto_pagado), 0) AS total_pagado
       FROM ventas v
       JOIN clientes c ON c.id_cliente = v.id_cliente
       LEFT JOIN pagos p ON p.id_venta = v.id_venta
       WHERE v.estado_venta IN ('Pendiente','Pagada Parcial')
       GROUP BY v.id_venta
       ORDER BY v.fecha_venta DESC`,
    );

    return (rows as VentaListaRow[]).map((r) => ({
      ...r,
      total_final: Number(r.total_final),
      total_pagado: Number(r.total_pagado),
    }));
  }

  async agregarAbono(id: number, dto: AbonoDto) {
    const [ventaRows] = await pool.query<RowDataPacket[]>(
      'SELECT id_venta, total_final, estado_venta FROM ventas WHERE id_venta = ?',
      [id],
    );

    if (ventaRows.length === 0) {
      throw { status: 404, message: 'Venta no encontrada' };
    }

    const venta = ventaRows[0] as RowDataPacket;
    const totalFinal = Number(venta.total_final);

    if (venta.estado_venta === 'Pagada') {
      throw { status: 400, message: 'La venta ya está pagada completamente' };
    }

    if (venta.estado_venta === 'Cancelada') {
      throw { status: 400, message: 'No se pueden registrar abonos en una venta cancelada' };
    }

    if (dto.montoPagado <= 0) {
      throw { status: 400, message: 'El monto del abono debe ser mayor a 0' };
    }

    if (!['Efectivo', 'Transferencia', 'Tarjeta', 'QR'].includes(dto.metodoPago)) {
      throw { status: 400, message: 'Método de pago inválido' };
    }

    const [pagoRows] = await pool.query<RowDataPacket[]>(
      'SELECT COALESCE(SUM(monto_pagado), 0) AS total_pagado FROM pagos WHERE id_venta = ?',
      [id],
    );

    const totalPagadoActual = Number(pagoRows[0].total_pagado);
    const nuevoTotalPagado = totalPagadoActual + dto.montoPagado;

    if (nuevoTotalPagado > totalFinal) {
      const maxAbono = (totalFinal - totalPagadoActual).toFixed(2);
      throw {
        status: 400,
        message: `El abono excede el saldo pendiente. Máximo permitido: $${maxAbono}`,
      };
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      await conn.query<ResultSetHeader>(
        `INSERT INTO pagos (id_venta, fecha_pago, monto_pagado, metodo_pago, tipo_pago)
         VALUES (?, NOW(), ?, ?, 'Abono Saldo')`,
        [id, dto.montoPagado, dto.metodoPago],
      );

      const nuevoEstado = nuevoTotalPagado >= totalFinal ? 'Pagada' : 'Pagada Parcial';
      await conn.query<ResultSetHeader>(
        'UPDATE ventas SET estado_venta = ? WHERE id_venta = ?',
        [nuevoEstado, id],
      );

      await conn.commit();

      return {
        message: 'Abono registrado correctamente',
        ventaId: id,
        montoAbonado: dto.montoPagado,
        totalPagado: nuevoTotalPagado,
        totalFinal,
        nuevoEstado,
      };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
}

export const ventaService = new VentaService();
