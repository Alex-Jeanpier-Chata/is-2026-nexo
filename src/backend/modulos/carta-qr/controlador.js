class PedidoTemporalControlador {
  constructor(servicio) {
    this.servicio = servicio;
    this.crearPedidoTemporal = this.crearPedidoTemporal.bind(this);
  }

  async crearPedidoTemporal(req, res, next) {
    try {
      const pedidoTemporal = await this.servicio.crearPedidoTemporal(
        req.params.codigoQr,
        req.body
      );

      return res.status(201).json({ ...pedidoTemporal, interno: true });
    } catch (error) {
      if (error.codigo === 'PEDIDO_INVALIDO') {
        return res.status(400).json({
          codigo: error.codigo,
          mensaje: error.message
        });
      }

      return next(error);
    }
  }
}

module.exports = PedidoTemporalControlador;
