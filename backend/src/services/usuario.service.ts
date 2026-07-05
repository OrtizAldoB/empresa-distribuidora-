import { pool } from '../db/mysql';
import { CrearUsuarioDto, LoginDto, UsuarioResponseDto } from '../dtos/usuario.dto';
import { RowDataPacket } from 'mysql2';

interface UsuarioRow extends RowDataPacket {
  id_usuario: number;
  nombre: string;
  correo: string;
  contrasena: string;
  id_rol: number;
  nombre_rol: string;
}

class UsuarioService {
  async registro(dto: CrearUsuarioDto): Promise<UsuarioResponseDto> {
    const connection = await pool.getConnection();

    try {
      // Verificar si el email ya existe
      const [existente] = await connection.query<UsuarioRow[]>(
        'SELECT id_usuario FROM usuarios WHERE correo = ?',
        [dto.email],
      );

      if (existente.length > 0) {
        throw { status: 400, message: 'El email ya está registrado' };
      }

      // Insertar nuevo usuario
      const [result] = await connection.query(
        'INSERT INTO usuarios (nombre, correo, contrasena, id_rol, estado) VALUES (?, ?, ?, ?, TRUE)',
        [dto.nombre, dto.email, dto.password, dto.id_rol],
      );

      // Obtener el usuario creado
      const [rows] = await connection.query<UsuarioRow[]>(
        `SELECT u.id_usuario, u.nombre, u.correo, u.contrasena, u.id_rol, r.nombre_rol as nombre_rol 
         FROM usuarios u 
         JOIN roles r ON u.id_rol = r.id_rol 
         WHERE u.id_usuario = ?`,
        [(result as any).insertId],
      );

      if (rows.length === 0) {
        throw { status: 500, message: 'Error al crear usuario' };
      }

      return this.mapUsuarioRow(rows[0]);
    } finally {
      connection.release();
    }
  }

  async login(dto: LoginDto): Promise<UsuarioResponseDto> {
    const [rows] = await pool.query<UsuarioRow[]>(
      `SELECT u.id_usuario, u.nombre, u.correo, u.contrasena, u.id_rol, r.nombre_rol as nombre_rol 
       FROM usuarios u 
       JOIN roles r ON u.id_rol = r.id_rol 
       WHERE u.correo = ? AND u.estado = TRUE`,
      [dto.email],
    );

    if (rows.length === 0) {
      throw { status: 401, message: 'Email o contraseña incorrectos' };
    }

    const usuario = rows[0];

    // Nota: En producción usar bcrypt para comparar contraseñas
    if (usuario.contrasena !== dto.password) {
      throw { status: 401, message: 'Email o contraseña incorrectos' };
    }

    return this.mapUsuarioRow(usuario);
  }

  async obtenerRoles() {
    const [rows] = await pool.query(
      'SELECT id_rol, nombre_rol as nombre FROM roles ORDER BY nombre_rol ASC',
    );
    return rows;
  }

  private mapUsuarioRow(row: UsuarioRow): UsuarioResponseDto {
    return {
      id_usuario: row.id_usuario,
      nombre: row.nombre,
      email: row.correo,
      id_rol: row.id_rol,
      nombre_rol: row.nombre_rol,
    };
  }
}

export const usuarioService = new UsuarioService();
