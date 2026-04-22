import os
from pathlib import Path
from sqlalchemy import create_engine, text

# Definir rutas 
BASE_DIR = Path(__file__).resolve().parent.parent
SQL_PATH = BASE_DIR / "crear_vistas.sql"

engine = create_engine("postgresql+psycopg2://postgres:postgres@localhost:5432/postgres")

with engine.begin() as conn:
    with open(SQL_PATH, 'r', encoding='utf-8') as f:
        sql = f.read()
    conn.execute(text(sql))

print("Vistas creadas correctamente.")
