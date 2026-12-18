const secciones_nuevasjs = {
  color: 'gray',
  weight: 1.5,
  dashArray: '0',
  fillOpacity: 0.2,
  fillColor: 'gray'
};

const colonias_urbanasjs = {
  color: '#1D4ED8',
  weight: 1.5,
  dashArray: '5, 5',
  fillOpacity: 0.16,
  fillColor: '#2563EB'
};

function obtenerPob21(pob) {
  const valor = Number(pob);
  if (isNaN(valor) || pob === null || pob === '') {
    return '#C5C4C4';
  }
  if (valor <= 41) {
    return '#FD6B5D';
  }
  if (valor <= 102) {
    return '#FC1703';
  }
  if (valor <= 251) {
    return '#CF1302';
  }
  if (valor <= 755) {
    return '#740B01';
  }
  return '#C5C4C4';
}

function cargarstylospob21(feature) {
  const props = feature.properties || {};
  return {
    fillColor: obtenerPob21(props.POB21),
    fillOpacity: 0.4,
    weight: 0.5,
    color: 'red',
    opacity: 0.4,
    dashArray: '0'
  };
}

function stylo_secciones_prioridad(feature) {
  const props = feature.properties || {};
  const texto = props.CATEGORIA || props.PRIORIDAD || props.field_26 || '';
  const nivel = texto.toString().trim().toUpperCase();

  let colorRelleno = '#9CA3AF';
  if (nivel === 'ALTA') {
    colorRelleno = '#CF1302';
  } else if (nivel === 'MEDIA') {
    colorRelleno = '#F8D925';
  } else if (nivel === 'BAJA') {
    colorRelleno = '#05CC16';
  }

  return {
    color: '#222222',
    weight: 1,
    fillColor: colorRelleno,
    fillOpacity: 0.3,
    dashArray: '1'
  };
}
