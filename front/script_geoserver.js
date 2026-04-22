// CAPA BASE
var osmLayer = new L.TileLayer('http://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}');
var FontanLayer = L.tileLayer.wms(
  'https://ideg.xunta.gal/servizos/services/Raster/Fontan/MapServer/WMSServer',
  {
    layers: '0',              
    format: 'image/png',
    transparent: true,
    version: '1.3.0',
  }
);

var baseMaps = {
  'OpenStreetMap': osmLayer,
  'Mapa Fontán': FontanLayer
};

var map = L.map('map').setView([43.25, -7.34], 15);
map.addLayer(osmLayer); // por defectp


// CAPAS WMS 
var vacasDentro = L.tileLayer.wms(
  'http://localhost:8080/geoserver/RXDET/wms',
  {
    layers: 'RXDET:vacas_dentro',
    styles: 'estilo_vacas_dentro',
    format: 'image/png',
    transparent: true
  }
);


var vacasFuera = L.tileLayer.wms(
  'http://localhost:8080/geoserver/RXDET/wms',
  {
    layers: 'RXDET:vacas_fuera',
    styles: 'estilo_vacas_fuera',
    format: 'image/png',
    transparent: true
  }
);

var vacasRealmenteFuera = L.tileLayer.wms(
  'http://localhost:8080/geoserver/RXDET/wms',
  {
    layers: 'RXDET:vacas_realmente_fuera',
    format: 'image/png',
    transparent: true,
  }
);

//CONTROL DE CAPAS
var layerControl = new L.control.layers(baseMaps);
map.addControl(layerControl);

// BOTONES

// Mostrar Vacas Dentro
document.getElementById('btn1').addEventListener('click', function() {
    if (!map.hasLayer(vacasDentro)) map.addLayer(vacasDentro);
});

// Mostrar Vacas Fuera
document.getElementById('btn2').addEventListener('click', function() {
    if (!map.hasLayer(vacasFuera)) map.addLayer(vacasFuera);
});

// Desmarcar Ambas capas
document.getElementById('btn3').addEventListener('click', function() {
    if (map.hasLayer(vacasDentro)) map.removeLayer(vacasDentro);
    if (map.hasLayer(vacasFuera)) map.removeLayer(vacasFuera);
    if (map.hasLayer(vacasRealmenteFuera)) map.removeLayer(vacasRealmenteFuera);
});

// Mostrar Vacas Realmente Fuera 
document.getElementById('btn4').addEventListener('click', function() {
    if (map.hasLayer(vacasDentro)) map.removeLayer(vacasDentro);
    if (map.hasLayer(vacasFuera)) map.removeLayer(vacasFuera);
    if (!map.hasLayer(vacasRealmenteFuera)) map.addLayer(vacasRealmenteFuera);
});

