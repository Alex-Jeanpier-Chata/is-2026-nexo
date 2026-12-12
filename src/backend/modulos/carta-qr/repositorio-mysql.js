class PedidoTemporalRepositorioMysql {
  constructor(pool) {
    this.pool = pool;
  }

  async guardar(pedido) {
    try {
      await this.pool.execute(
        'INSERT INTO pedidos_temporales (referencia, contenido) VALUES (?, ?)',
        [pedido.referencia, JSON.stringify(pedido)]
      );
      return structuredClone(pedido);
    } catch (cause) {
      throw new Error('No se pudo guardar el pedido temporal.', { cause });
    }
  }

  async buscarPorReferencia(referencia) {
    const [filas] = await this.pool.execute(
      'SELECT contenido FROM pedidos_temporales WHERE referencia = ?',
      [referencia]
    );
    return filas.length ? structuredClone(filas[0].contenido) : null;
  }
}

module.exports = PedidoTemporalRepositorioMysql;
