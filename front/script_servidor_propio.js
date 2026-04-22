// CAPA BASE

var osmLayer = new L.TileLayer(
    'http://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
);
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

//CONTROL DE CAPAS BASE
var layerControl = new L.control.layers(baseMaps);
map.addControl(layerControl);

// CARGA DE CAPAS
async function load_vacas_fuera() {
    const response = await fetch('http://127.0.0.1:8000/geoms/vacas_fuera');
    return await response.json();
}

async function load_vacas_dentro() {
    const response = await fetch('http://127.0.0.1:8000/geoms/vacas_dentro');
    return await response.json();
}

async function load_fincas() {
    const response = await fetch('http://127.0.0.1:8000/geoms/fincas');
    return await response.json();
}

// MAIN
async function main() {
    // cargar vacas
    const vacas_fuera_geom = await load_vacas_fuera();
    const vacas_dentro_geom = await load_vacas_dentro();

    // ICONOS
    const iconoVacaA = L.icon({
        iconUrl: 'img/otis.png',
        iconSize: [50, 50],
        iconAnchor: [16, 32],
        popupAnchor: [0, -28]
    });

    const iconoVacaB = L.icon({
        iconUrl: 'img/ben.png',
        iconSize: [50, 50],
        iconAnchor: [16, 32],
        popupAnchor: [0, -28]
    });

    function iconoSegunLetra(deviceName) {
        if (!deviceName) return iconoVacaA;
        const letra = deviceName.charAt(0).toUpperCase();
        if (letra === "A") return iconoVacaA;
        if (letra === "B") return iconoVacaB;
        return iconoVacaA;
    }

    
    function crearCapaConIconos(geojson) {
        return L.geoJson(geojson, {
            pointToLayer: function (feature, latlng) {
                const devicename = feature.properties.deviceName;
                return L.marker(latlng, { icon: iconoSegunLetra(devicename) })
                         .bindPopup(`<b> Device Name : ${devicename}</b>`);
            }
        });
    }

    // CLUSTERS DE VACAS
    var vacasFuera = L.markerClusterGroup();
    var vacasDentro = L.markerClusterGroup();
    var vacasRealmenteFuera = L.markerClusterGroup();


    vacasFuera.addLayer(crearCapaConIconos(vacas_fuera_geom));
    vacasDentro.addLayer(crearCapaConIconos(vacas_dentro_geom));


    // BOTONES

    // Mostrar vacas dentro
    document.getElementById('btn1').addEventListener('click', function () {
        if (!map.hasLayer(vacasDentro)) {
            map.addLayer(vacasDentro);
        }
    });

    // Mostrar vacas fuera
    document.getElementById('btn2').addEventListener('click', function () {
        if (!map.hasLayer(vacasFuera)) {
            map.addLayer(vacasFuera);
        }
    });

    // Desmarcar ambas
    document.getElementById('btn3').addEventListener('click', function () {
        if (map.hasLayer(vacasDentro)) map.removeLayer(vacasDentro);
        if (map.hasLayer(vacasFuera)) map.removeLayer(vacasFuera);
        if (map.hasLayer(vacasRealmenteFuera)) map.removeLayer(vacasRealmenteFuera);
    });

    // Vacas realmente fuera
    document.getElementById("btn4").addEventListener("click", async function () {
        const fincasGeom = await load_fincas();
        const fincasUnion = turf.union(...fincasGeom.features);
        const fincasBuffer = turf.buffer(fincasUnion, 15, { units: "meters" });

        vacasRealmenteFuera.clearLayers();

        // función que evalúa vacas dentro/fuera del buffer
        function comprobarVacas(geojson) {
            geojson.features.forEach(f => {
                const devicename = f.properties.deviceName;
                const coords = f.geometry.coordinates;
                const point = turf.point(coords);
                const dentro = turf.booleanPointInPolygon(point, fincasBuffer);

                if (!dentro) {
                    const marker = L.marker([coords[1], coords[0]], {
                        icon: iconoSegunLetra(devicename)
                    }).bindPopup(`<b> Device Name : ${devicename}</b>`);

                    vacasRealmenteFuera.addLayer(marker);
                }
            });
        }

       
        comprobarVacas(vacas_fuera_geom);
        map.addLayer(vacasRealmenteFuera);

    });
}

main();
