from fastapi import APIRouter, Response
from sqlalchemy import  create_engine, text
from sqlalchemy_utils import database_exists, create_database
import geopandas as gpd

#Configuring the route (http://localhost:8000/geoms)
router = APIRouter(prefix="/geoms", 
                    responses={404: {"message":"Error in my geoms"}})

#Connecting the databse
engine = create_engine("postgresql+psycopg2://postgres:postgres@localhost:5432/postgres")
conn = engine.connect()

if not database_exists(engine.url):
    create_database(engine.url)

#Defining what happens when you request http://localhost:8000/geoms
@router.get("/fincas")
async def geoms(): 
    sql = "SELECT * FROM public.fincas"
    geodf = gpd.read_postgis(text(sql), conn, geom_col='geometry') 
    json_str = geodf.to_json() 
    return Response(content=json_str, media_type='application/json')

# ENDPOINT 2: /geoms/vacas_dentro
@router.get("/vacas_dentro")
async def vacas_dentro():
    sql = "SELECT * FROM public.vacas_dentro"
    geodf = gpd.read_postgis(text(sql), conn, geom_col='geometry')
    geodf = geodf.astype({col: "string" for col in geodf.columns if col != "geometry"})

    return Response(content=geodf.to_json(), media_type="application/json")


# ENDPOINT 3: /geoms/vacas_fuera
@router.get("/vacas_fuera")
async def vacas_dentro():
    sql = "SELECT * FROM public.vacas_fuera"
    geodf = gpd.read_postgis(text(sql), conn, geom_col='geometry')
    geodf = geodf.astype({col: "string" for col in geodf.columns if col != "geometry"})

    return Response(content=geodf.to_json(), media_type="application/json")
