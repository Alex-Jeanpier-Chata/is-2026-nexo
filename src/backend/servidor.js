const express = require('express');
const mysql = require('mysql2/promise');
const leerConfiguracion = require('./configuracion');
const Servicio = require('./modulos/carta-qr/servicio');
const Controlador = require('./modulos/carta-qr/controlador');
const RepositorioMysql = require('./modulos/carta-qr/repositorio-mysql');
const crearRutasCartaQr = require('./modulos/carta-qr/rutas');
const crearRegistrador = require('./eventos');
const crearManejadorErrores = require('./errores');
const configurarApagado = require('./apagado');
const registrar = crearRegistrador();

function crearApp({ repositorio, vigenciaMinutos }) {
  const app = express();
  const servicio = new Servicio(repositorio, vigenciaMinutos);
  app.use(express.json());
  app.use(crearRutasCartaQr(new Controlador(servicio)));
  app.use(crearManejadorErrores(registrar));
  return app;
}

async function iniciar() {
  const { puerto, vigenciaMinutos } = leerConfiguracion();
  if (!process.env.MYSQL_URL) throw new Error('MYSQL_URL es obligatoria.');
  const pool = mysql.createPool(process.env.MYSQL_URL);
  try {
    await pool.execute('SELECT 1');
    const app = crearApp({ repositorio: new RepositorioMysql(pool), vigenciaMinutos });
    const servidor = await new Promise((resolve, reject) => {
      const instancia = app.listen(puerto, '0.0.0.0', () => resolve(instancia));
      instancia.once('error', reject);
    });
    configurarApagado(servidor, pool, registrar);
    registrar('servidor_iniciado', { puerto, codigo: 'ENSAYO_REVERSION' });
  } catch (error) {
    await pool.end();
    throw error;
  }
}

if (require.main === module) {
  iniciar().catch(() => {
    registrar('arranque_fallido', { nivel: 'error', codigo: 'CONFIGURACION_O_MYSQL' });
    process.exitCode = 1;
  });
}

module.exports = crearApp;
