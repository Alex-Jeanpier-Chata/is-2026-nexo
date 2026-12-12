const mysql = require('mysql2/promise');
const registrar = require('../src/backend/eventos')();

async function migrar() {
  if (!process.env.MYSQL_URL) throw new Error('MYSQL_URL es obligatoria.');
  const pool = mysql.createPool(process.env.MYSQL_URL);
  try {
    await pool.execute(`CREATE TABLE IF NOT EXISTS pedidos_temporales (
      referencia CHAR(36) PRIMARY KEY,
      contenido JSON NOT NULL
    )`);
    registrar('esquema_disponible');
  } finally {
    await pool.end();
  }
}

migrar().catch(() => {
  registrar('migracion_fallida', { nivel: 'error' });
  process.exitCode = 1;
});
