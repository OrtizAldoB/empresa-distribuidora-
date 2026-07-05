const mysql = require('mysql2/promise');
(async () => {
  const pool = mysql.createPool({ host: 'localhost', user: 'root', password: '', database: 'distribuidora_xyz' });
  const conn = await pool.getConnection();
  for (const t of ['usuarios','clientes','roles','productos','ventas','detalle_ventas','pagos']) {
    try {
      const [rows] = await conn.query('DESCRIBE ' + t);
      console.log('TABLE', t);
      rows.forEach(r => console.log(r.Field, r.Type, r.Null, r.Key, r.Default, r.Extra));
      console.log('');
    } catch (e) {
      console.log('ERR', t, e.message, '\n');
    }
  }
  conn.release();
  pool.end();
})();
