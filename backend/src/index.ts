import express from 'express';
import cors from 'cors';
import { ventaController } from './controllers/venta.controller';
import { clientesRouter } from './controllers/clientes.controller';
import { usuarioRouter } from './controllers/usuario.controller';
import { categoriasRouter } from './controllers/categorias.controller';
import { productosRouter } from './controllers/productos.controller';

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(cors());
app.use(express.json());

app.use('/usuarios', usuarioRouter);
app.use('/ventas', ventaController);
app.use('/clientes', clientesRouter);
app.use('/categorias', categoriasRouter);
app.use('/productos', productosRouter);

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
