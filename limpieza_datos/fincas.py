import geopandas as gpd
from shapely.geometry import Polygon
from pathlib import Path
from sqlalchemy import create_engine

# Definir rutas y conexión a la base de datos (modificar esto segun la ruta al json)
BASE_DIR = Path(__file__).resolve().parent.parent
FINCAS_PATH = BASE_DIR / "datos/fincas.json"

engine = create_engine(
    "postgresql+psycopg2://postgres:postgres@localhost:5432/postgres"
)

# Leer el json de fincas 
gdf = gpd.read_file(FINCAS_PATH).to_crs("EPSG:4326")
rows = []

for _, row in gdf.iterrows():
    geom = row.geometry

    # geom es MultiPolygon
    for i, polygon in enumerate(geom.geoms):
        rows.append({
            "finca_id": f"finca_{i}",
            "geometry": polygon
        })

fincas = gpd.GeoDataFrame(rows, crs="EPSG:4326")

print("Total fincas:", len(fincas))


# Eliminar las 3 fincas mas al sur y carga a la BD
fincas["south_lat"] = fincas.geometry.apply(lambda g: g.bounds[1])
fincas = fincas.sort_values("south_lat").iloc[3:]
fincas = fincas.drop(columns=["south_lat"])

print("Fincas tras eliminar las 3 mas al sur:", len(fincas))


fincas.to_postgis(
    "fincas",
    engine,
    if_exists="replace",
    index=False
)


