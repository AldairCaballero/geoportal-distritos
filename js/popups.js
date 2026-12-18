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
  const nombreColonia = p.NOMBRE || p.nombre || p.NOM_LOC || p.nom_loc || p['NOM LOC'] || p.NOMGEO;
  const codigoPostal = p.CP || p.cp;
  const html =
    '<div class="popup-tarjeta">' +
      '<div class="popup-header">' +
        '<div class="popup-titulo popup-titulo-azul">' + valorTexto(nombreColonia) + '</div>' +
      '</div>' +
      '<div class="popup-cuerpo">' +
        crearFila('Código Postal', valorTexto(codigoPostal)) +
      '</div>' +
    '</div>';
  layer.bindPopup(html);
}

function popupSecciones(feature, layer) {
  const p = feature.properties || {};
  const categoria = p.CATEGORIA || p.PRIORIDAD || p.field_26;
  const ganador = p.GANADOR || p['GANADOR P'];
  const area = p['AREA HA'] !== undefined ? p['AREA HA'] : p.HECTAREAS;
  const densidad = p['DENSIDAD ELEC'] !== undefined ? p['DENSIDAD ELEC'] : p['DENSIDAD E'];

  const filaGanador = ganador ? crearFila('Ganador', valorTexto(ganador)) : '';

  const html =
    '<div class="popup-tarjeta">' +
      '<div class="popup-header">' +
        '<div class="popup-titulo">Sección ' + valorTexto(p.seccion) + '</div>' +
        crearBadgeCategoria(categoria) +
      '</div>' +
      '<div class="popup-cuerpo">' +
        crearFila('Distrito Federal', valorTexto(p.distrito_f)) +
        filaGanador +
        crearFila('Área (ha)', formatearNumero(area)) +
        crearFila('Densidad Electoral', formatearNumero(densidad)) +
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