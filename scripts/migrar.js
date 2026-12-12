const mysql = require('mysql2/promise');

async function migrar() {
  if (!process.env.MYSQL_URL) throw new Error('MYSQL_URL es obligatoria.');
  const pool = mysql.createPool(process.env.MYSQL_URL);
  try {
    await pool.execute(`CREATE TABLE IF NOT EXISTS pedidos_temporales (
      referencia CHAR(36) PRIMARY KEY,
      contenido JSON NOT NULL
    )`);
    console.log('Esquema de pedidos temporales disponible.');
  } finally {
    await pool.end();
  }
}

migrar().catch(() => {
  console.error('No se pudo preparar el esquema de pedidos temporales.');
  process.exitCode = 1;
});
