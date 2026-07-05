import { Router, Request, Response } from 'express';
import { pool } from '../db/mysql';
import { RowDataPacket } from 'mysql2';

export const productosRouter = Router();

interface ProductoRow extends RowDataPacket {
  id_producto: number;
  nombre_producto: string;
  descripcion: string | null;
  precio_unitario: number;
  stock_actual: number;
  id_categoria: number;
  nombre_categoria: string;
}

productosRouter.get('/', async (req: Request, res: Response) => {
  try {
    const categoriaId = req.query.categoria ? Number(req.query.categoria) : null;

    let sql = `SELECT p.id_producto, p.nombre_producto, p.descripcion, p.precio_unitario, p.stock_actual, p.id_categoria, c.nombre_categoria
               FROM productos p
               JOIN categorias c ON p.id_categoria = c.id_categoria
               WHERE p.estado = TRUE`;
    const params: any[] = [];

    if (categoriaId) {
      sql += ' AND p.id_categoria = ?';
      params.push(categoriaId);
    }

    sql += ' ORDER BY c.nombre_categoria ASC, p.nombre_producto ASC';

    const [rows] = await pool.query<ProductoRow[]>(sql, params);
    res.json(
      rows.map((r) => ({
        idProducto: r.id_producto,
        nombre: r.nombre_producto,
        descripcion: r.descripcion,
        precioUnitario: Number(r.precio_unitario),
        stockActual: Number(r.stock_actual),
        idCategoria: r.id_categoria,
        nombreCategoria: r.nombre_categoria,
      })),
    );
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener productos' });
  }
});
