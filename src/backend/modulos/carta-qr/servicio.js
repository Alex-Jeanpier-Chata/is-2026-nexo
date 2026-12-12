
const { randomUUID } = require('node:crypto');
const calcularVencimiento = require('./calcular-vencimiento');
const normalizarItems = require('./normalizar-items');

const LIMITE_CARACTERES_OBSERVACION = 500;

class PedidoTemporalServicio {
  constructor(repositorio, vigenciaMinutos) {
    if (!Number.isInteger(vigenciaMinutos) || vigenciaMinutos <= 0) {
      throw new Error('La vigencia del pedido temporal debe configurarse en minutos.');
    }

    this.repositorio = repositorio;
    this.vigenciaMinutos = vigenciaMinutos;
  }

  generarError(mensaje) {
    const error = new Error(mensaje);
    error.codigo = 'PEDIDO_INVALIDO';
    return error;
  }

  esUuidValido(valor) {
    return typeof valor === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor);
  }

  validarObservacion(valor, campo) {
    if (valor !== undefined &&
        (typeof valor !== 'string' || Array.from(valor).length > LIMITE_CARACTERES_OBSERVACION)) {
      throw this.generarError(`${campo} debe ser texto de hasta 500 caracteres.`);
    }
  }

  validarPedido(datos) {
    if (this.#esEstructuraPedidoInvalida(datos)) {
      throw this.generarError('El pedido temporal debe contener al menos un item.');
    }

    if (datos.mesaId !== undefined &&
        datos.mesaId !== null &&
        !this.esUuidValido(datos.mesaId)) {
      throw this.generarError('mesaId debe ser un UUID válido.');
    }

    this.validarObservacion(datos.observacion, 'observacion');

    for (const item of datos.items) {
      this.#validarItem(item);
    }
  }

  #validarItem(item) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw this.generarError('Cada item debe ser un objeto válido.');
    }

    if (!this.esUuidValido(item.productoId)) {
      throw this.generarError('productoId debe ser un UUID válido.');
    }

    if (!Number.isInteger(item.cantidad) || item.cantidad < 1) {
      throw this.generarError('cantidad debe ser un entero mayor o igual a 1.');
    }

    this.validarObservacion(item.observacion, 'observacion del item');

    this.#validarOpciones(item.opciones);
  }

  #validarOpciones(opciones) {
    if (opciones === undefined) {
      return;
    }

    if (!Array.isArray(opciones)) {
      throw this.generarError('opciones debe ser un arreglo.');
    }

    for (const opcion of opciones) {
      if (this.#esOpcionInvalida(opcion)) {
        throw this.generarError('Cada opción debe cumplir el contrato OpenAPI.');
      }
    }
  }

  #esOpcionInvalida(opcion) {
    return !opcion || typeof opcion !== 'object' ||
      Array.isArray(opcion) ||
      (opcion.nombre !== undefined && typeof opcion.nombre !== 'string') ||
      (opcion.valor !== undefined && typeof opcion.valor !== 'string');
  }

  #esEstructuraPedidoInvalida(datos) {
    return !datos || typeof datos !== 'object' ||
      Array.isArray(datos) ||
      !Array.isArray(datos.items) ||
      datos.items.length === 0;
  }

  async crearPedidoTemporal(codigoQr, datos) {
    this.validarPedido(datos);

    const venceEn = calcularVencimiento(Date.now(), this.vigenciaMinutos);

    const pedidoTemporal = {
      referencia: randomUUID(),
      estado: 'PENDIENTE',
      venceEn,
      mesaId: datos.mesaId ?? null,
      items: normalizarItems(datos.items)
    };

    await this.repositorio.guardar({
      ...pedidoTemporal,
      codigoQr,
      observacion: datos.observacion ?? null
    });

    return structuredClone(pedidoTemporal);
  }
}

module.exports = PedidoTemporalServicio;
