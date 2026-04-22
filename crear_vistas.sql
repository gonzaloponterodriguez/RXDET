BEGIN;

-- Vacas dentro de fincas
CREATE OR REPLACE VIEW vacas_dentro AS
SELECT
  row_number() OVER () AS gid,
  v.*
FROM vacas_abril_2023 v
JOIN fincas f
  ON ST_Within(v.geometry, f.geometry);

-- Vacas fuera de fincas
CREATE OR REPLACE VIEW vacas_fuera AS
SELECT
  row_number() OVER () AS gid,
  v.*
FROM vacas_abril_2023 v
WHERE NOT EXISTS (
    SELECT 1
    FROM fincas f
    WHERE ST_Within(v.geometry, f.geometry)
);

-- Union de las fincas con un buffer de 15 m , se cambia el sistema de referencia porque sino serian 15 grados y es un monton.
CREATE OR REPLACE VIEW union_fincas AS
SELECT
    ST_Transform(
        ST_Buffer(
            ST_UnaryUnion(
                ST_Transform(geometry, 25829)
            ),
            15
        ),
        4326
    ) AS geometry
FROM fincas;


-- Vacas que de verdad estan fuera:
CREATE OR REPLACE VIEW vacas_realmente_fuera AS
SELECT v.*
FROM vacas_fuera v
WHERE NOT ST_Intersects(
    v.geometry,
    (
        SELECT ST_Union(geometry)
        FROM union_fincas
    )
);

COMMIT;
