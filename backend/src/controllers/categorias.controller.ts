import { Router, Request, Response } from 'express';
import { pool } from '../db/mysql';
import { RowDataPacket } from 'mysql2';

export const categoriasRouter = Router();

categoriasRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id_categoria, nombre_categoria FROM categorias ORDER BY nombre_categoria ASC',
    );
    res.json(rows.map((r) => ({ idCategoria: r.id_categoria, nombre: r.nombre_categoria })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener categorías' });
  }
});
