function valorTexto(valor) {
  if (valor === null || valor === undefined || valor === '') {
    return 'Sin dato';
  }
  return valor;
}

function formatearNumero(valor) {
  if (valor === null || valor === undefined || valor === '') {
    return 'Sin dato';
  }
  const numero = Number(valor);
  if (isNaN(numero)) {
    return valor;
  }
  return numero.toLocaleString('es-MX');
}

function crearFila(etiqueta, valor) {
  return (
    '<div class="popup-fila">' +
      '<span class="popup-etiqueta">' + etiqueta + '</span>' +
      '<span class="popup-valor">' + valor + '</span>' +
    '</div>'
  );
}

function crearBadgeCategoria(categoria) {
  const nivel = valorTexto(categoria).toString().trim().toUpperCase();
  let clase = 'badge-neutro';

  if (nivel === 'ALTA') {
    clase = 'badge-alta';
  } else if (nivel === 'MEDIA') {
    clase = 'badge-media';
  } else if (nivel === 'BAJA') {
    clase = 'badge-baja';
  }

  return '<span class="badge-prioridad ' + clase + '">' + nivel + '</span>';
}

function popupManzanas(feature, layer) {
  const p = feature.properties || {};
  const html =
    '<div class="popup-tarjeta">' +
      '<div class="popup-header">' +
        '<div class="popup-titulo">Manzana Urbana</div>' +
      '</div>' +
      '<div class="popup-cuerpo">' +
        crearFila('Población +18', formatearNumero(p.POB21)) +
      '</div>' +
    '</div>';
  layer.bindPopup(html);
}

function popupColonias(feature, layer) {
  const p = feature.properties || {};
  const html =
    '<div class="popup-tarjeta">' +
      '<div class="popup-header">' +
        '<div class="popup-titulo popup-titulo-azul">' + valorTexto(p.NOMBRE) + '</div>' +
      '</div>' +
      '<div class="popup-cuerpo">' +
        crearFila('Código Postal', valorTexto(p.CP)) +
        crearFila('Municipio', valorTexto(p.MUNICIPIO)) +
      '</div>' +
    '</div>';
  layer.bindPopup(html);
}

function popupSecciones(feature, layer) {
  const p = feature.properties || {};
  const categoria = p.CATEGORIA || p.PRIORIDAD;
  const html =
    '<div class="popup-tarjeta">' +
      '<div class="popup-header">' +
        '<div class="popup-titulo">Sección ' + valorTexto(p.seccion) + '</div>' +
        crearBadgeCategoria(categoria) +
      '</div>' +
      '<div class="popup-cuerpo">' +
        crearFila('Distrito Federal', valorTexto(p.distrito_f)) +
        crearFila('Ganador', valorTexto(p.GANADOR)) +
        crearFila('Área (ha)', formatearNumero(p['AREA HA'])) +
        crearFila('Densidad Electoral', formatearNumero(p['DENSIDAD ELEC'])) +
        crearFila('Lista Nominal 2026', formatearNumero(p['LN 2026'])) +
        crearFila('Votos Morena', formatearNumero(p.MORENA)) +
      '</div>' +
    '</div>';
  layer.bindPopup(html);
}

function popupLocRural18(feature, layer) {
  const p = feature.properties || {};
  const html =
    '<div class="popup-tarjeta">' +
      '<div class="popup-header">' +
        '<div class="popup-titulo">' + valorTexto(p.NOMGEO) + '</div>' +
      '</div>' +
      '<div class="popup-cuerpo">' +
        crearFila('Población +18', formatearNumero(p.POB21)) +
      '</div>' +
    '</div>';
  layer.bindPopup(html);
}
