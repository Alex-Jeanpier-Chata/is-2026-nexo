function configurarApagado(servidor, pool, registrar) {
  let cerrando = false;
  const cerrar = async () => {
    if (cerrando) return;
    cerrando = true;
    registrar('apagado_iniciado');
    const limite = setTimeout(() => servidor.closeAllConnections(), 10000);
    limite.unref();
    try {
      await new Promise((resolve, reject) => {
        servidor.close((error) => error ? reject(error) : resolve());
      });
      await pool.end();
      registrar('apagado_completado');
    } catch {
      registrar('apagado_fallido', { nivel: 'error' });
      process.exitCode = 1;
    } finally {
      clearTimeout(limite);
    }
  };
  process.once('SIGTERM', cerrar);
  process.once('SIGINT', cerrar);
}

module.exports = configurarApagado;
