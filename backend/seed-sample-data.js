const mysql = require('mysql2/promise');

async function seed() {
  const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'distribuidora_xyz',
    waitForConnections: true,
    connectionLimit: 10,
  });

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const roles = ['cliente', 'gerente', 'encargado de almacén', 'vendedor', 'administrador'];
    const roleIds = {};

    for (const nombre of roles) {
      const [existing] = await connection.query('SELECT id_rol FROM roles WHERE nombre_rol = ?', [nombre]);
      if (existing.length > 0) {
        roleIds[nombre] = existing[0].id_rol;
        console.log(`Role exists: ${nombre}`);
      } else {
        const [result] = await connection.query('INSERT INTO roles (nombre_rol) VALUES (?)', [nombre]);
        roleIds[nombre] = result.insertId;
        console.log(`Created role: ${nombre}`);
      }
    }

    const usuarios = [
      { nombre: 'Administrador General', correo: 'admin@xyz.com', contrasena: 'admin123', rol: 'administrador' },
      { nombre: 'Gerente Comercial', correo: 'gerente@xyz.com', contrasena: 'gerente123', rol: 'gerente' },
      { nombre: 'Encargado de Almacén', correo: 'almacen@xyz.com', contrasena: 'almacen123', rol: 'encargado de almacén' },
      { nombre: 'Vendedor Principal', correo: 'vendedor@xyz.com', contrasena: 'vendedor123', rol: 'vendedor' },
      { nombre: 'Cliente Nuevo', correo: 'cliente@xyz.com', contrasena: 'cliente123', rol: 'cliente' },
    ];

    for (const user of usuarios) {
      const [existing] = await connection.query('SELECT id_usuario FROM usuarios WHERE correo = ?', [user.correo]);
      if (existing.length > 0) {
        console.log(`Usuario existe: ${user.correo}`);
      } else {
        await connection.query(
          'INSERT INTO usuarios (nombre, correo, contrasena, id_rol, estado) VALUES (?, ?, ?, ?, TRUE)',
          [user.nombre, user.correo, user.contrasena, roleIds[user.rol]],
        );
        console.log(`Creado usuario: ${user.correo} (${user.rol})`);
      }
    }

    const categories = ['Cuadernos', 'Bolígrafos', 'Carpetas', 'Hojas Bond', 'Marcadores', 'Escritorio'];
    const categoryIds = {};

    for (const nombre of categories) {
      const [existing] = await connection.query('SELECT id_categoria FROM categorias WHERE nombre_categoria = ?', [nombre]);
      if (existing.length > 0) {
        categoryIds[nombre] = existing[0].id_categoria;
        console.log(`Categoría existe: ${nombre}`);
      } else {
        const [result] = await connection.query('INSERT INTO categorias (nombre_categoria) VALUES (?)', [nombre]);
        categoryIds[nombre] = result.insertId;
        console.log(`Creada categoría: ${nombre}`);
      }
    }

    const productos = [
      { nombre: 'Cuaderno A4', descripcion: 'Cuaderno tamaño carta para notas escolares.', precio: 42.5, stock: 120, categoria: 'Cuadernos' },
      { nombre: 'Bolígrafo Twin', descripcion: 'Bolígrafo de tinta suave para escritura diaria.', precio: 18.0, stock: 80, categoria: 'Bolígrafos' },
      { nombre: 'Carpeta con broche', descripcion: 'Carpeta resistente con broche para guardar documentos.', precio: 38.0, stock: 45, categoria: 'Carpetas' },
      { nombre: 'Hojas Bond 500', descripcion: 'Resma de papel bond de alta calidad.', precio: 84.5, stock: 210, categoria: 'Hojas Bond' },
      { nombre: 'Marcador permanente', descripcion: 'Marcador de tinta permanente para superficies múltiples.', precio: 26.0, stock: 30, categoria: 'Marcadores' },
      { nombre: 'Resma de papel A4', descripcion: 'Resma con 500 hojas blancas de alta calidad.', precio: 95.0, stock: 520, categoria: 'Hojas Bond' },
      { nombre: 'Pack de bolígrafos económicos', descripcion: 'Juego de 50 bolígrafos con tinta azul.', precio: 450.0, stock: 560, categoria: 'Bolígrafos' },
      { nombre: 'Paquete de etiquetas adhesivas', descripcion: 'Etiquetas en blanco para identificación y organización.', precio: 32.0, stock: 680, categoria: 'Carpetas' },
      { nombre: 'Organizador de escritorio modular', descripcion: 'Organizador con compartimentos para bolígrafos, notas y clips.', precio: 35.0, stock: 520, categoria: 'Escritorio' },
      { nombre: 'Porta lápices metálico', descripcion: 'Porta lápices resistente con acabado metálico.', precio: 42.0, stock: 540, categoria: 'Escritorio' },
      { nombre: 'Soporte para monitor', descripcion: 'Elevador de monitor para una postura más ergonómica.', precio: 280.0, stock: 510, categoria: 'Escritorio' },
      { nombre: 'Alfombrilla de ratón grande', descripcion: 'Alfombrilla amplia con superficie suave.', precio: 55.0, stock: 560, categoria: 'Escritorio' },
      { nombre: 'Archivador de sobremesa', descripcion: 'Archivador compacto para documentos y facturas.', precio: 120.0, stock: 530, categoria: 'Escritorio' },
      { nombre: 'Lámpara LED de escritorio', descripcion: 'Lámpara regulable con luz blanca y cálida.', precio: 145.0, stock: 580, categoria: 'Escritorio' },
      { nombre: 'Porta notas adhesivas', descripcion: 'Soporte para blocs de notas adhesivas y tarjetas.', precio: 28.0, stock: 520, categoria: 'Escritorio' },
      { nombre: 'Rollo de cinta adhesiva', descripcion: 'Cinta transparente multiuso para oficina.', precio: 12.0, stock: 650, categoria: 'Escritorio' },
      { nombre: 'Sacapuntas doble', descripcion: 'Sacapuntas con depósito para lápices gruesos y finos.', precio: 18.0, stock: 540, categoria: 'Escritorio' },
      { nombre: 'Tijeras de oficina', descripcion: 'Tijeras con mango ergonómico y cuchilla afilada.', precio: 22.0, stock: 580, categoria: 'Escritorio' },
      { nombre: 'Cinta de embalaje', descripcion: 'Rollo de cinta resistente para empaques y envíos.', precio: 38.0, stock: 620, categoria: 'Escritorio' },
      { nombre: 'Grapadora estándar', descripcion: 'Grapadora para uso diario con 100 grapas incluidas.', precio: 48.0, stock: 540, categoria: 'Escritorio' },
      { nombre: 'Grapas para grapadora', descripcion: 'Paquete con 500 grapas cromadas.', precio: 15.0, stock: 640, categoria: 'Escritorio' },
      { nombre: 'Cargador USB de escritorio', descripcion: 'Cargador rápido con 4 puertos USB.', precio: 150.0, stock: 510, categoria: 'Escritorio' },
      { nombre: 'Base para teléfono', descripcion: 'Soporte ajustable para celular o tablet.', precio: 52.0, stock: 575, categoria: 'Escritorio' },
      { nombre: 'Organizador para cables', descripcion: 'Bandeja para ocultar cables y mantener orden.', precio: 65.0, stock: 505, categoria: 'Escritorio' },
      { nombre: 'Porta documentos', descripcion: 'Portadocumentos transparente para escritorio.', precio: 34.0, stock: 530, categoria: 'Escritorio' },
      { nombre: 'Pizarra blanca pequeña', descripcion: 'Pizarra blanca para notas rápidas y recordatorios.', precio: 98.0, stock: 560, categoria: 'Escritorio' },
      { nombre: 'Bandeja para correspondencia', descripcion: 'Bandeja apilable para cartas y papeles.', precio: 82.0, stock: 580, categoria: 'Escritorio' },
      { nombre: 'Soporte para libros', descripcion: 'Sujeta libros y manuales en posición vertical.', precio: 73.0, stock: 520, categoria: 'Escritorio' },
      { nombre: 'Soporte para teclado', descripcion: 'Base para teclado con altura ajustable.', precio: 180.0, stock: 525, categoria: 'Escritorio' },
      { nombre: 'Kit de etiquetas para cables', descripcion: 'Etiquetas plásticas para identificar cables.', precio: 29.0, stock: 600, categoria: 'Escritorio' },
      { nombre: 'Base para auriculares', descripcion: 'Soporte para mantener auriculares ordenados.', precio: 48.0, stock: 540, categoria: 'Escritorio' },
      { nombre: 'Dispensador de notas', descripcion: 'Dispensador para notas adhesivas con soporte.', precio: 33.0, stock: 565, categoria: 'Escritorio' },
      { nombre: 'Porta clips', descripcion: 'Pequeño organizador para clips y sujetapapeles.', precio: 19.0, stock: 590, categoria: 'Escritorio' },
      { nombre: 'Set de marcadores para pizarra', descripcion: 'Juego de 4 marcadores para pizarras blancas.', precio: 42.0, stock: 610, categoria: 'Escritorio' },
      { nombre: 'Porta cartas de visita', descripcion: 'Soporte para tarjetas de presentación.', precio: 28.0, stock: 520, categoria: 'Escritorio' },
      { nombre: 'Soporte para tablet', descripcion: 'Base stable para tablets en escritorio.', precio: 95.0, stock: 525, categoria: 'Escritorio' },
      { nombre: 'Reloj de escritorio', descripcion: 'Reloj analógico compacto para escritorio.', precio: 130.0, stock: 545, categoria: 'Escritorio' },
      { nombre: 'Set de reglas y escuadras', descripcion: 'Kit con regla, escuadra y cartabón.', precio: 27.0, stock: 570, categoria: 'Escritorio' },
      { nombre: 'Bolsa organizadora de escritorio', descripcion: 'Bolsa de tela para lápices y accesorios.', precio: 36.0, stock: 560, categoria: 'Escritorio' },
      { nombre: 'Porta tarjetas de visita', descripcion: 'Estuche para tarjetas de presentación.', precio: 30.0, stock: 540, categoria: 'Escritorio' },
      { nombre: 'Soporte para libretas', descripcion: 'Organizador vertical para libretas y carpetas.', precio: 68.0, stock: 515, categoria: 'Escritorio' },
      { nombre: 'Tapete antideslizante', descripcion: 'Tapete para objetos de escritorio sin deslizarse.', precio: 39.0, stock: 580, categoria: 'Escritorio' },
      { nombre: 'Lupa de escritorio', descripcion: 'Lupa con luz LED para detalles finos.', precio: 112.0, stock: 520, categoria: 'Escritorio' },
      { nombre: 'Set de marcadores fluorescentes', descripcion: '6 marcadores resaltadores de colores brillantes.', precio: 46.0, stock: 600, categoria: 'Escritorio' },
      { nombre: 'Organizador de mobiliario', descripcion: 'Cajonera pequeña para escritorio.', precio: 220.0, stock: 505, categoria: 'Escritorio' },
      { nombre: 'Separador de papeles', descripcion: 'Organizador de documentos con 5 divisores.', precio: 59.0, stock: 525, categoria: 'Escritorio' },
      { nombre: 'Base para escáner', descripcion: 'Plataforma para colocar escáner y ahorrar espacio.', precio: 145.0, stock: 510, categoria: 'Escritorio' },
      { nombre: 'Set de gomas de borrar', descripcion: 'Pack de 10 gomas para lápiz.', precio: 24.0, stock: 620, categoria: 'Escritorio' },
      { nombre: 'Cinta decorativa de oficina', descripcion: 'Washitape para decorar cuadernos y agendas.', precio: 22.0, stock: 590, categoria: 'Escritorio' },
      { nombre: 'Porta tarjetas flex', descripcion: 'Porta tarjetas flexible de escritorio.', precio: 35.0, stock: 530, categoria: 'Escritorio' },
      { nombre: 'Portalápices giratorio', descripcion: 'Portalápices que gira 360° para fácil acceso.', precio: 79.0, stock: 520, categoria: 'Escritorio' },
      { nombre: 'Mini archivador vertical', descripcion: 'Archivador vertical para hojas sueltas.', precio: 88.0, stock: 510, categoria: 'Escritorio' },
      { nombre: 'Cinta de doble cara', descripcion: 'Cinta adhesiva de doble cara para montaje.', precio: 34.0, stock: 600, categoria: 'Escritorio' },
      { nombre: 'Montura para papeles', descripcion: 'Soporte ajustable para hojas y agendas.', precio: 72.0, stock: 540, categoria: 'Escritorio' },
    ];

    for (const product of productos) {
      const [existing] = await connection.query('SELECT id_producto FROM productos WHERE nombre_producto = ?', [product.nombre]);
      if (existing.length > 0) {
        console.log(`Producto existe: ${product.nombre}`);
      } else {
        await connection.query(
          'INSERT INTO productos (id_categoria, nombre_producto, descripcion, precio_unitario, stock_actual, estado) VALUES (?, ?, ?, ?, ?, TRUE)',
          [categoryIds[product.categoria], product.nombre, product.descripcion, product.precio, product.stock],
        );
        console.log(`Creado producto: ${product.nombre}`);
      }
    }

    const clientes = [
      { nombre: 'Cliente Antiguo S.A.', telefono: '71234567', direccion: 'Av. Siempre Viva 123', tipo: 'Mayorista', fecha: '2023-06-01' },
      { nombre: 'Cliente Nuevo SRL', telefono: '71234568', direccion: 'Calle Falsa 456', tipo: 'Minorista', fecha: '2026-01-15' },
    ];

    for (const cliente of clientes) {
      const [existing] = await connection.query('SELECT id_cliente FROM clientes WHERE nombre_razon_social = ?', [cliente.nombre]);
      if (existing.length > 0) {
        console.log(`Cliente existe: ${cliente.nombre}`);
      } else {
        await connection.query(
          'INSERT INTO clientes (nombre_razon_social, telefono, direccion, tipo_cliente, fecha_registro, estado) VALUES (?, ?, ?, ?, ?, TRUE)',
          [cliente.nombre, cliente.telefono, cliente.direccion, cliente.tipo, cliente.fecha],
        );
        console.log(`Creado cliente: ${cliente.nombre} (${cliente.fecha})`);
      }
    }

    await connection.commit();
    console.log('\n✅ Seed completado. Ahora hay usuarios de roles distintos, productos, categorías y clientes antiguos y nuevos.');
  } catch (err) {
    await connection.rollback();
    console.error('Error al ejecutar seed:', err);
  } finally {
    connection.release();
    pool.end();
  }
}

seed();
