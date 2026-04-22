import pandas as pd
import geopandas as gpd
from shapely.geometry import Point
from pathlib import Path
from sqlalchemy import create_engine

# Definir rutas y conexión a la base de datos (modificar esto segun la ruta al json)
BASE_DIR = Path(__file__).resolve().parent.parent
CSV_PATH = BASE_DIR / "datos/cows_pos.csv"

engine = create_engine(
    "postgresql+psycopg2://postgres:postgres@localhost:5432/postgres"
)

# Leer el csv de posiciones de vacas y establecer el rango de fechas
df = pd.read_csv(CSV_PATH)
df["time"] = pd.to_datetime(df["time"], errors="coerce", utc=True)


fecha_inicio = "2023-04-20 00:00:00+00:00"
fecha_fin = "2023-04-25 23:59:59+00:00"

df = df[
    (df["time"] >= fecha_inicio) &
    (df["time"] <= fecha_fin)
]


# Geometria
# Separar coordenadas
df[["lat", "lon"]] = df["location"].str.split("::", expand=True)
df["lat"] = df["lat"].astype(float)
df["lon"] = df["lon"].astype(float)

#Corregir coordenadas invertidas (algunos puntos aparecen en africa sino)
mask_swapped = (
    (df["lat"].between(-10, 10)) &
    (df["lon"].between(30, 45))
)

df.loc[mask_swapped, ["lat", "lon"]] = df.loc[mask_swapped, ["lon", "lat"]].values

#Eliminar valores fuera de rango global (por si acaso hay alguno mal)
mask_valid = (
    df["lat"].between(-90, 90) &
    df["lon"].between(-180, 180)
)
df = df[mask_valid]

#Recorte espacial a Lugo (descartar los puntos fuera de lugo , que aparecian algunos en asturias)
mask_lugo = (
    df["lon"].between(-7.8, -6.5) &
    df["lat"].between(42.7, 43.8)
)
df = df[mask_lugo]

# Crear y cargar
geometry = [Point(xy) for xy in zip(df["lon"], df["lat"])]

gdf = gpd.GeoDataFrame(
    df,
    geometry=geometry,
    crs="EPSG:4326"
)


gdf = gdf.drop(columns=["lat", "lon", "location"])


gdf.to_postgis(
    "vacas_abril_2023",
    engine,
    if_exists="replace",   
    index=False)

