function crearRegistrador({ salida = process.stdout, errores = process.stderr } = {}) {
  return (evento, { nivel = 'info', codigo, puerto } = {}) => {
    const registro = { fecha: new Date().toISOString(), nivel, evento };
    if (codigo !== undefined) registro.codigo = codigo;
    if (puerto !== undefined) registro.puerto = puerto;
    const flujo = nivel === 'error' ? errores : salida;
    flujo.write(`${JSON.stringify(registro)}\n`);
  };
}

module.exports = crearRegistrador;
