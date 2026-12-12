const express = require('express');
const mysql = require('mysql2/promise');
const leerConfiguracion = require('./configuracion');
const Servicio = require('./modulos/carta-qr/servicio');
const Controlador = require('./modulos/carta-qr/controlador');
const RepositorioMysql = require('./modulos/carta-qr/repositorio-mysql');
const crearRutasCartaQr = require('./modulos/carta-qr/rutas');

function crearApp({ repositorio, vigenciaMinutos }) {
  const app = express();
  const servicio = new Servicio(repositorio, vigenciaMinutos);
  app.use(express.json());
  app.use(crearRutasCartaQr(new Controlador(servicio)));
  return app;
}

async function iniciar() {
  const { puerto, vigenciaMinutos } = leerConfiguracion();
  if (!process.env.MYSQL_URL) throw new Error('MYSQL_URL es obligatoria.');
  const pool = mysql.createPool(process.env.MYSQL_URL);
  try {
    await pool.execute('SELECT 1');
    const app = crearApp({ repositorio: new RepositorioMysql(pool), vigenciaMinutos });
    app.listen(puerto, '0.0.0.0', () => {
      console.log(`HELA API disponible en el puerto ${puerto}`);
    });
  } catch (error) {
    await pool.end();
    throw error;
  }
}

if (require.main === module) {
  iniciar().catch(() => {
    console.error('No se pudo iniciar HELA. Revise la configuración y MySQL.');
    process.exitCode = 1;
  });
}

module.exports = crearApp;
