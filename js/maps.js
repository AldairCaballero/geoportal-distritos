function crearCapas(rutaSecciones, rutaColonias, rutaManzanas, rutaRurales) {
  const iconoRural = typeof logo_loc_rural !== 'undefined' ? logo_loc_rural : null;

  return [
    {
      nombre: 'Secciones Prioridad',
      ruta: rutaSecciones,
      estilo: stylo_secciones_prioridad,
      popup: popupSecciones,
      esSecciones: true,
      resaltarHover: true,
      activa: true
    },
    {
      nombre: 'Colonias Urbanas',
      ruta: rutaColonias,
      estilo: colonias_urbanasjs,
      popup: popupColonias,
      resaltarHover: true,
      activa: true
    },
    {
      nombre: 'Manzanas Urbanas +18',
      ruta: rutaManzanas,
      estilo: cargarstylospob21,
      popup: popupManzanas,
      activa: false
    },
    {
      nombre: 'Localidades Rurales +18',
      ruta: rutaRurales,
      icono: iconoRural,
      popup: popupLocRural18,
      activa: false
    },
    {
      nombre: 'Localidades Rurales +18 Cluster',
      ruta: rutaRurales,
      icono: iconoRural,
      popup: popupLocRural18,
      esCluster: true,
      activa: false
    }
  ];
}

const DISTRITOS = {
  d3_federal: {
    nombre: 'Distrito 3 Federal',
    coords: [21.185474379316585, -101.68966391353895],
    zoom: 14,
    capas: crearCapas(
      'capas/capasd3_federal/capa_distrito_federal3.geojson',
      'capas/capasd3_federal/colonia_urbana.geojson',
      'capas/capasd3_federal/manzanas_urbanas.geojson',
      'capas/capasd3_federal/localidades_rurales.geojson'
    )
  },
  d5: {
    nombre: 'Distrito 5',
    coords: [21.185474379316585, -101.68966391353895],
    zoom: 13,
    capas: crearCapas(
      'capas/capasd5/secciones.geojson',
      'capas/capasd5/colonias.geojson',
      'capas/capasd5/manzanas.geojson',
      'capas/capasd5/localidades_rurales.geojson'
    )
  },
  d5_local: {
    nombre: 'Distrito 5 Local',
    coords: [21.185474379316585, -101.68966391353895],
    zoom: 13,
    capas: crearCapas(
      'capas/capasd5_local/secciones.geojson',
      'capas/capasd5_local/colonias.geojson',
      'capas/capasd5_local/manzanas.geojson',
      'capas/capasd5_local/localidades_rurales.geojson'
    )
  }
};

const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors'
});

const googleMaps = L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
  maxZoom: 20,
  attribution: '&copy; Google Maps'
});

const googleSatelite = L.tileLayer('https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
  maxZoom: 20,
  attribution: '&copy; Google Satélite'
});

const sinMapaBase = L.layerGroup();

const mapasBase = {
  'Desactivar Capas': sinMapaBase,
  'OpenStreetMap': osm,
  'Google Maps': googleMaps,
  'Google Satélite': googleSatelite
};

const mapa = L.map('mapa', {
  center: DISTRITOS.d3_federal.coords,
  zoom: DISTRITOS.d3_federal.zoom,
  layers: [googleMaps],
  preferCanvas: true
});

L.control.locate({
  position: 'topleft',
  strings: { title: 'Mi ubicación' }
}).addTo(mapa);

L.Control.geocoder({
  position: 'topleft',
  defaultMarkGeocode: true,
  placeholder: 'Buscar ubicación...',
  errorMessage: 'No se encontraron resultados'
}).addTo(mapa);

const miniMapBase = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  minZoom: 0,
  maxZoom: 13
});

new L.Control.MiniMap(miniMapBase, {
  toggleDisplay: true,
  minimized: window.innerWidth < 768,
  position: 'bottomright'
}).addTo(mapa);

const cacheGeoJSON = {};
let capasActivas = [];
let controlCapas = null;
let solicitudActual = 0;

const avisoCargando = document.getElementById('cargando');
const avisoError = document.getElementById('aviso-error');
const botonesTab = document.querySelectorAll('.tab-btn');
const leyenda = document.getElementById('leyenda');
const btnLeyenda = document.getElementById('btn-leyenda');

// Convierte coordenadas UTM (zonas 13N y 14N) a latitud y longitud WGS84
function detectarMeridianoUTM(data) {
  const crs = data && data.crs && data.crs.properties && data.crs.properties.name;
  if (typeof crs !== 'string') {
    return null;
  }
  if (crs.includes('32613')) {
    return -105;
  }
  if (crs.includes('32614')) {
    return -99;
  }
  return null;
}

function utmToLatLng(coords, meridianoCentral) {
  const x = coords[0] - 500000;
  const y = coords[1];
  const a = 6378137.0;
  const e = 0.08181919084262149;
  const e1sq = 0.006739496742276434;
  const k0 = 0.9996;

  const M = y / k0;
  const mu = M / (a * (1 - (e * e) / 4 - (3 * Math.pow(e, 4)) / 64 - (5 * Math.pow(e, 6)) / 256));
  const e1 = (1 - Math.sqrt(1 - e * e)) / (1 + Math.sqrt(1 - e * e));

  const phi1 =
    mu +
    ((3 * e1) / 2 - (27 * Math.pow(e1, 3)) / 32) * Math.sin(2 * mu) +
    ((21 * e1 * e1) / 16 - (55 * Math.pow(e1, 4)) / 32) * Math.sin(4 * mu) +
    ((151 * Math.pow(e1, 3)) / 96) * Math.sin(6 * mu) +
    ((1097 * Math.pow(e1, 4)) / 512) * Math.sin(8 * mu);

  const sinPhi1 = Math.sin(phi1);
  const cosPhi1 = Math.cos(phi1);
  const tanPhi1 = Math.tan(phi1);

  const N1 = a / Math.sqrt(1 - e * e * sinPhi1 * sinPhi1);
  const T1 = tanPhi1 * tanPhi1;
  const C1 = e1sq * cosPhi1 * cosPhi1;
  const R1 = (a * (1 - e * e)) / Math.pow(1 - e * e * sinPhi1 * sinPhi1, 1.5);
  const D = x / (N1 * k0);

  const lat =
    phi1 -
    ((N1 * tanPhi1) / R1) *
      ((D * D) / 2 -
        ((5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * e1sq) * Math.pow(D, 4)) / 24 +
        ((61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * e1sq - 3 * C1 * C1) * Math.pow(D, 6)) / 720);

  const lon =
    (meridianoCentral * Math.PI) / 180 +
    (D -
      ((1 + 2 * T1 + C1) * Math.pow(D, 3)) / 6 +
      ((5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * e1sq + 24 * T1 * T1) * Math.pow(D, 5)) / 120) /
      cosPhi1;

  return L.latLng((lat * 180) / Math.PI, (lon * 180) / Math.PI);
}

async function obtenerGeoJSON(ruta) {
  if (cacheGeoJSON[ruta]) {
    return cacheGeoJSON[ruta];
  }

  const respuesta = await fetch(ruta);
  if (!respuesta.ok) {
    throw new Error('Error al cargar ' + ruta);
  }

  const datos = await respuesta.json();
  cacheGeoJSON[ruta] = datos;
  return datos;
}

function limpiarCapas() {
  for (let i = 0; i < capasActivas.length; i++) {
    if (mapa.hasLayer(capasActivas[i])) {
      mapa.removeLayer(capasActivas[i]);
    }
  }
  capasActivas = [];

  if (controlCapas) {
    mapa.removeControl(controlCapas);
    controlCapas = null;
  }
}

function mostrarCargando(visible) {
  if (avisoCargando) {
    avisoCargando.classList.toggle('oculto', !visible);
  }
}

function mostrarError(mensaje) {
  if (avisoError) {
    avisoError.textContent = mensaje;
    avisoError.classList.remove('oculto');
  }
}

function ocultarError() {
  if (avisoError) {
    avisoError.textContent = '';
    avisoError.classList.add('oculto');
  }
}

function crearCapaLeaflet(cfg, datos) {
  let capaGeoJSON = null;

  const opciones = {
    onEachFeature: function (feature, layer) {
      if (cfg.popup) {
        cfg.popup(feature, layer);
      }

      if (cfg.resaltarHover) {
        layer.on('mouseover', function (e) {
          e.target.setStyle({
            weight: 3,
            fillOpacity: 0.45
          });
        });
        layer.on('mouseout', function (e) {
          if (capaGeoJSON) {
            capaGeoJSON.resetStyle(e.target);
          }
        });
      }
    }
  };

  if (cfg.estilo) {
    opciones.style = cfg.estilo;
  }

  if (cfg.icono) {
    opciones.pointToLayer = function (feature, latlng) {
      return L.marker(latlng, { icon: cfg.icono });
    };
  }

  const meridiano = detectarMeridianoUTM(datos);
  if (meridiano !== null) {
    opciones.coordsToLatLng = function (coords) {
      return utmToLatLng(coords, meridiano);
    };
  }

  capaGeoJSON = L.geoJSON(datos, opciones);

  if (cfg.esCluster && typeof L.markerClusterGroup === 'function') {
    const cluster = L.markerClusterGroup();
    cluster.addLayer(capaGeoJSON);
    return cluster;
  }

  return capaGeoJSON;
}

function crearCapaBajoDemanda(cfg, idSolicitud) {
  const grupo = L.layerGroup();
  let cargada = false;
  let cargando = false;

  grupo.on('add', async function () {
    if (cargada || cargando) {
      return;
    }

    cargando = true;
    ocultarError();
    mostrarCargando(true);

    try {
      const datos = await obtenerGeoJSON(cfg.ruta);
      if (idSolicitud !== solicitudActual) {
        return;
      }

      const capaReal = crearCapaLeaflet(cfg, datos);
      grupo.addLayer(capaReal);
      cargada = true;
    } catch (error) {
      mostrarError('No se pudo cargar la capa ' + cfg.nombre + '.');
    } finally {
      cargando = false;
      if (idSolicitud === solicitudActual) {
        mostrarCargando(false);
      }
    }
  });

  return grupo;
}

async function cargarDistrito(clave) {
  const distrito = DISTRITOS[clave];
  if (!distrito) {
    return;
  }

  const idSolicitud = ++solicitudActual;

  for (let i = 0; i < botonesTab.length; i++) {
    const esActivo = botonesTab[i].dataset.distrito === clave;
    botonesTab[i].classList.toggle('active', esActivo);
  }

  ocultarError();
  mostrarCargando(true);
  limpiarCapas();

  const capasSuperpuestas = {};
  let capaSecciones = null;
  let huboError = false;

  const capasIniciales = distrito.capas.filter(function (cfg) {
    return cfg.activa;
  });

  const promesas = capasIniciales.map(function (cfg) {
    return obtenerGeoJSON(cfg.ruta)
      .then(function (datos) {
        return { cfg: cfg, datos: datos };
      })
      .catch(function () {
        huboError = true;
        return { cfg: cfg, datos: null };
      });
  });

  const resultados = await Promise.all(promesas);

  if (idSolicitud !== solicitudActual) {
    return;
  }

  const datosPorNombre = {};
  for (let i = 0; i < resultados.length; i++) {
    datosPorNombre[resultados[i].cfg.nombre] = resultados[i].datos;
  }

  for (let i = 0; i < distrito.capas.length; i++) {
    const cfg = distrito.capas[i];

    if (cfg.activa) {
      const datos = datosPorNombre[cfg.nombre];
      if (!datos) {
        continue;
      }

      const capaLeaflet = crearCapaLeaflet(cfg, datos);
      capasSuperpuestas[cfg.nombre] = capaLeaflet;
      capasActivas.push(capaLeaflet);
      capaLeaflet.addTo(mapa);

      if (cfg.esSecciones) {
        capaSecciones = capaLeaflet;
      }
    } else {
      const capaPendiente = crearCapaBajoDemanda(cfg, idSolicitud);
      capasSuperpuestas[cfg.nombre] = capaPendiente;
      capasActivas.push(capaPendiente);
    }
  }

  if (capaSecciones && capaSecciones.getBounds && capaSecciones.getBounds().isValid()) {
    mapa.fitBounds(capaSecciones.getBounds(), { padding: [20, 20] });
  } else {
    mapa.setView(distrito.coords, distrito.zoom);
  }

  controlCapas = L.control.layers(mapasBase, capasSuperpuestas, {
    collapsed: window.innerWidth < 768
  }).addTo(mapa);

  mostrarCargando(false);

  if (huboError) {
    if (capasActivas.length === 0) {
      mostrarError('No se pudieron cargar las capas de ' + distrito.nombre + '.');
    } else {
      mostrarError('Algunas capas de ' + distrito.nombre + ' no pudieron cargarse.');
    }
  }
}

function configurarLeyenda() {
  if (!leyenda || !btnLeyenda) {
    return;
  }

  L.DomEvent.disableClickPropagation(leyenda);
  L.DomEvent.disableScrollPropagation(leyenda);

  function aplicarEstado(minimizada) {
    leyenda.classList.toggle('minimizada', minimizada);
    btnLeyenda.textContent = minimizada ? '+' : '\u2212';
    btnLeyenda.setAttribute('aria-expanded', minimizada ? 'false' : 'true');
    btnLeyenda.title = minimizada ? 'Mostrar leyenda' : 'Minimizar leyenda';
  }

  aplicarEstado(window.innerWidth < 768);

  btnLeyenda.addEventListener('click', function () {
    const estaMinimizada = leyenda.classList.contains('minimizada');
    aplicarEstado(!estaMinimizada);
  });
}

for (let i = 0; i < botonesTab.length; i++) {
  botonesTab[i].addEventListener('click', function () {
    cargarDistrito(this.dataset.distrito);
  });
}

configurarLeyenda();
cargarDistrito('d3_federal');
