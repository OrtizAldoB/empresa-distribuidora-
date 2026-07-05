export interface CrearUsuarioDto {
  nombre: string;
  email: string;
  password: string;
  id_rol: number;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface UsuarioResponseDto {
  id_usuario: number;
  nombre: string;
  email: string;
  id_rol: number;
  nombre_rol: string;
}
