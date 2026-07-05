const mysql = require('mysql2/promise');

async function insertarRoles() {
  try {
    console.log('🔍 Conectando a MySQL...');
    
    const pool = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'distribuidora_xyz',
    });

    const connection = await pool.getConnection();
    console.log('✅ Conexión exitosa\n');

    // Insertar roles
    const roles = ['cliente', 'gerente', 'encargado de almacén', 'vendedor', 'administrador'];
    
    console.log('📝 Insertando roles...');
    for (const role of roles) {
      await connection.query('INSERT INTO roles (nombre_rol) VALUES (?)', [role]);
      console.log(`  ✅ Insertado: ${role}`);
    }

    // Verificar que se insertaron
    const [rolesInsertados] = await connection.query('SELECT * FROM roles');
    console.log('\n✅ Total de roles en base de datos:', rolesInsertados.length);
    rolesInsertados.forEach(r => {
      console.log(`  - ${r.id_rol}: ${r.nombre_rol}`);
    });

    connection.release();
    pool.end();
    console.log('\n✅ Roles insertados correctamente');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

insertarRoles();
