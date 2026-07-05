import { Router, Request, Response } from 'express';
import { ventaService } from '../services/venta.service';
import { CrearVentaDto, AbonoDto } from '../dtos/venta.dto';

export const ventaController = Router();

ventaController.get('/', async (req: Request, res: Response) => {
  try {
    const buscar = req.query.buscar as string | undefined;
    const ventas = await ventaService.listar(buscar);
    res.json(ventas);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: 'Error al listar ventas' });
  }
});

ventaController.get('/pendientes', async (_req: Request, res: Response) => {
  try {
    const ventas = await ventaService.obtenerPendientes();
    res.json(ventas);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener ventas pendientes' });
  }
});

ventaController.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ message: 'ID inválido' });
      return;
    }
    const resultado = await ventaService.obtener(id);
    res.json(resultado);
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({ message: error.message });
    } else {
      console.error(error);
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
});

ventaController.post('/', async (req: Request, res: Response) => {
  try {
    const detalles = req.body.detalles;
    if (!Array.isArray(detalles) || detalles.length === 0) {
      res.status(400).json({ message: 'Debe incluir al menos un producto' });
      return;
    }

    const dto: CrearVentaDto = {
      clienteId: Number(req.body.clienteId),
      usuarioId: Number(req.body.usuarioId),
      detalles: detalles.map((d: any) => ({
        idProducto: Number(d.idProducto),
        cantidad: Number(d.cantidad),
        precioUnitario: Number(d.precioUnitario),
      })),
      montoPagado: Number(req.body.montoPagado),
      metodoPago: req.body.metodoPago,
    };

    if (!dto.clienteId || !dto.usuarioId || dto.montoPagado === undefined || !dto.metodoPago) {
      res.status(400).json({ message: 'Todos los campos son obligatorios' });
      return;
    }

    for (const detalle of dto.detalles) {
      if (!detalle.idProducto || !detalle.cantidad || detalle.cantidad <= 0 || !detalle.precioUnitario || detalle.precioUnitario <= 0) {
        res.status(400).json({ message: 'Cada detalle debe tener producto, cantidad y precio válido' });
        return;
      }
    }

    if (isNaN(dto.montoPagado) || dto.montoPagado < 0) {
      res.status(400).json({ message: 'El monto pagado debe ser un número válido' });
      return;
    }

    if (!['Efectivo', 'Transferencia', 'Tarjeta', 'QR'].includes(dto.metodoPago)) {
      res.status(400).json({ message: 'Método de pago inválido' });
      return;
    }

    const resultado = await ventaService.crear(dto);

    res.status(201).json({
      message: 'Venta registrada correctamente',
      venta: resultado,
    });
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({ message: error.message });
    } else {
      console.error(error);
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
});

ventaController.post('/:id/abonos', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ message: 'ID inválido' });
      return;
    }

    const dto: AbonoDto = {
      montoPagado: Number(req.body.montoPagado),
      metodoPago: req.body.metodoPago,
    };

    if (isNaN(dto.montoPagado) || dto.montoPagado <= 0) {
      res.status(400).json({ message: 'El monto del abono debe ser mayor a 0' });
      return;
    }

    if (!['Efectivo', 'Transferencia', 'Tarjeta', 'QR'].includes(dto.metodoPago)) {
      res.status(400).json({ message: 'Método de pago inválido' });
      return;
    }

    const resultado = await ventaService.agregarAbono(id, dto);
    res.status(201).json(resultado);
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({ message: error.message });
    } else {
      console.error(error);
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
});
