import { Router, Request, Response } from 'express';
import { pool } from '../db/mysql';
import { RowDataPacket } from 'mysql2';

export const clientesRouter = Router();

interface ClienteRow extends RowDataPacket {
  id_cliente: number;
  nombre_razon_social: string;
  fecha_registro: string;
}

clientesRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const [rows] = await pool.query<ClienteRow[]>(
      'SELECT id_cliente, nombre_razon_social, fecha_registro FROM clientes WHERE estado = TRUE ORDER BY nombre_razon_social ASC',
    );

    const clientes = rows.map((r) => ({
      idCliente: r.id_cliente,
      nombreRazonSocial: r.nombre_razon_social,
      fechaRegistro: r.fecha_registro,
    }));

    res.json(clientes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener clientes' });
  }
});
