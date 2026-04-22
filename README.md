# Sistema de Monitoreo de Vacas y Fincas

Este proyecto es el **Trabajo Tutelado** de la asignatura **Representación y Gestión de Datos Espacio Temporales**.

## Descripción del Proyecto

El proyecto consiste en una aplicación web con componente geoespacial (GIS) diseñada para monitorear la ubicación de vacas en relación a una serie de fincas. A partir de datos raw (coordenadas de vacas y perímetros de fincas), el sistema limpia la información, la almacena en una base de datos espacial y la presenta en un mapa interactivo.

La aplicación permite visualizar:
- Las fincas.
- Las vacas que se encuentran **dentro** de las fincas.
- Las vacas que se encuentran **fuera** de las fincas.
- Las vacas que están **realmente fuera** (a más de 15 metros del perímetro consolidado de las fincas).

## Arquitectura

El sistema está dividido en las siguientes capas:

1. **Base de Datos Espacial (PostgreSQL + PostGIS)**: Almacena las geometrías de las fincas y los puntos de las vacas. Además, a través de vistas SQL (`crear_vistas.sql`) se realizan las operaciones espaciales pesadas (`ST_Within`, `ST_Intersects`, `ST_Buffer`), optimizando el rendimiento.
2. **Procesamiento de Datos (`limpieza_datos/`)**: Scripts de Python (pandas, geopandas, shapely) encargados de parsear, limpiar, corregir y cargar los datos desde los archivos estáticos hacia PostGIS.
3. **Backend (`back/`)**: Servidor API REST desarrollado en **FastAPI**. Se conecta a la base de datos (con SQLAlchemy y GeoPandas) y expone endpoints (`/geoms/vacas_dentro`, `/geoms/vacas_fuera`, etc.) que retornan los datos espaciales en formato GeoJSON.
4. **Frontend (`front/`)**: Interfaz web sencilla construida con **HTML**, **Bootstrap**, y **Leaflet.js**. Consume la API REST del backend para dibujar las capas en el mapa con marcadores interactivos (usando `Leaflet.markercluster` y `Turf.js` para cálculos en cliente).

---

## Cómo ejecutar el proyecto

### Prerrequisitos

- **Python 3.10** o superior.
- **PostgreSQL** con la extensión **PostGIS** instalada. 
  *(Opcional: Si se desea usar otra base de datos, configurar el string de conexión en los archivos de python correspondientes)*.

### 1. Configuración del entorno

1. Clona este repositorio y navega al directorio del proyecto.
2. Crea un entorno virtual e instala las dependencias:
   ```bash
   python -m venv venv
   source venv/bin/activate  # En Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

### 2. Base de Datos
El proyecto asume una base de datos local en postgres asique asegúrate de tener PostgreSQL ejecutándose y con las credenciales por defecto (`postgres`/`postgres`) en `localhost:5432`. El backend o los scripts crearán las tablas pero asegúrate de que exista una base de datos inicial llamada `postgres`. Si tus credenciales son diferentes, cámbialas en el archivo `main.py` (dentro de `routers/geometrias.py`) y en los scripts de la carpeta `limpieza_datos`.

### 3. Limpieza de datos y Carga 
Los archivos de datos crudos deben encontrarse en la carpeta local `datos/` (`datos/fincas.json` y `datos/cows_pos.csv`).

Ejecuta los scripts que limpian los datos y los introducen a PostGIS:
```bash
python limpieza_datos/fincas.py
python limpieza_datos/vacas.py
```

### 4. Crear las Vistas Espaciales
Para crear las vistas espaciales dependientes (`vacas_dentro`, `vacas_fuera`, etc.) dispones de un conveniente script en Python que puedes lanzar directamente:
```bash
python limpieza_datos/ejecutar_vistas.py
```
*(Alternativamente, puedes ejecutar manualmente el fichero `crear_vistas.sql` en tu gestor SQL favorito como pgAdmin o DBeaver).*

### 5. Iniciar el Servidor Backend
Navega a la carpeta del backend y arranca el servidor usando `uvicorn`:
```bash
cd back
uvicorn main:app --reload
```
A partir de este momento, el backend estará disponible en `http://localhost:8000`.

### 6. Ejecutar el Frontend
Como el frontend está compuesto por archivos estáticos, simplemente abre el archivo `index.html` que se encuentra dentro de la carpeta `front` en tu navegador de preferencia. Utilizará los endpoints de la API (`http://127.0.0.1:8000`) para poblar el mapa iterativo.

> **Nota Adicional:** El frontend también incluye un script (`script_geoserver.js`) pensado para integrar mapas si se levanta un servidor GeoServer en el puerto 8080.
