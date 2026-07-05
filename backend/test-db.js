const mysql = require('mysql2/promise');

async function testConnection() {
  try {
    console.log('🔍 Conectando a MySQL...');
    
    const pool = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'distribuidora_xyz',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    console.log('✅ Pool creado exitosamente');

    // Probar conexión
    const connection = await pool.getConnection();
    console.log('✅ Conexión exitosa a la base de datos');

    // Verificar tablas
    console.log('\n📋 Verificando tablas...');
    
    const [roles] = await connection.query('SELECT * FROM roles LIMIT 5');
    console.log('✅ Tabla roles:', roles.length > 0 ? 'Contiene ' + roles.length + ' roles' : 'Vacía');
    
    const [usuarios] = await connection.query('SELECT COUNT(*) as count FROM usuarios');
    console.log('✅ Tabla usuarios:', usuarios[0].count + ' usuarios registrados');

    // Verificar estructura de roles
    console.log('\n🔧 Estructura de tabla roles:');
    const [rolesStructure] = await connection.query('DESCRIBE roles');
    rolesStructure.forEach(col => {
      console.log(`  - ${col.Field}: ${col.Type}`);
    });

    // Listar todos los roles
    console.log('\n📝 Roles disponibles:');
    const [allRoles] = await connection.query('SELECT * FROM roles');
    allRoles.forEach(role => {
      console.log(`  - ID: ${role.id_rol}, Nombre: ${role.nombre_rol}`);
    });

    connection.release();
    pool.end();
    console.log('\n✅ Test completado sin errores');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testConnection();
