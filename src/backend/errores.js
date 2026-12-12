function crearManejadorErrores(registrar) {
  return (error, req, res, next) => {
    registrar('solicitud_fallida', { nivel: 'error', codigo: 'ERROR_INTERNO' });
    if (res.headersSent) return next(error);
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ codigo: 'PEDIDO_INVALIDO', mensaje: 'El cuerpo JSON no es válido.' });
    }
    return res.status(500).json({ codigo: 'ERROR_INTERNO', mensaje: 'No se pudo completar la solicitud.' });
  };
}

module.exports = crearManejadorErrores;
