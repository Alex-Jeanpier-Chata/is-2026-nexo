function seleccionarPropiedades(objeto, nombres) {
  return Object.fromEntries(nombres.filter(nombre => Object.hasOwn(objeto, nombre))
    .map(nombre => [nombre, objeto[nombre]]));
}

function normalizarItems(items) {
  return items.map(item => {
    const resultado = seleccionarPropiedades(item, ['productoId', 'cantidad', 'observacion']);
    if (item.opciones !== undefined) {
      resultado.opciones = item.opciones.map(opcion =>
        seleccionarPropiedades(opcion, ['nombre', 'valor']));
    }
    return resultado;
  });
}

module.exports = normalizarItems;
