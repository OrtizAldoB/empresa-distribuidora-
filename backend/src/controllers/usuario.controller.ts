import { Router, Request, Response } from 'express';
import { usuarioService } from '../services/usuario.service';
import { CrearUsuarioDto, LoginDto } from '../dtos/usuario.dto';

export const usuarioRouter = Router();

// GET /usuarios/roles - Obtener lista de roles disponibles
usuarioRouter.get('/roles', async (_req: Request, res: Response) => {
  try {
    const roles = await usuarioService.obtenerRoles();
    res.json(roles);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener roles' });
  }
});

// POST /usuarios/registro - Registrar nuevo usuario
usuarioRouter.post('/registro', async (req: Request, res: Response) => {
  try {
    const dto: CrearUsuarioDto = {
      nombre: req.body.nombre,
      email: req.body.email,
      password: req.body.password,
      id_rol: Number(req.body.id_rol),
    };

    if (!dto.nombre || !dto.email || !dto.password || !dto.id_rol) {
      res.status(400).json({ message: 'Todos los campos son obligatorios' });
      return;
    }

    const usuario = await usuarioService.registro(dto);

    res.status(201).json({
      message: 'Usuario registrado correctamente',
      usuario,
    });
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({ message: error.message });
    } else {
      console.error(error);
      res.status(500).json({ message: 'Error al registrar usuario' });
    }
  }
});

// POST /usuarios/login - Iniciar sesión
usuarioRouter.post('/login', async (req: Request, res: Response) => {
  try {
    const dto: LoginDto = {
      email: req.body.email,
      password: req.body.password,
    };

    if (!dto.email || !dto.password) {
      res.status(400).json({ message: 'Email y contraseña son obligatorios' });
      return;
    }

    const usuario = await usuarioService.login(dto);

    res.json({
      message: 'Sesión iniciada correctamente',
      usuario,
    });
  } catch (error: any) {
    if (error.status) {
      res.status(error.status).json({ message: error.message });
    } else {
      console.error(error);
      res.status(500).json({ message: 'Error al iniciar sesión' });
    }
  }
});
