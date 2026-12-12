# 2 užduotis. Paruošti GIS infrastruktūrą, publikuoti WMS el. paslaugas ir duomenų rinkinius

Lina Erlickienė, VU, „Žemėlapių naršyklės ir elektroninės paslaugos“.

## Kas čia yra

| Failas | Kas tai |
|---|---|
| `savivaldybes.qgs` | WMS „Patikrinimų statistika savivaldybėse“: plotai, **kiekybinė** skalė (Graduated, Natural Breaks, 5 klasės) + užrašai |
| `objektai.qgs` | WMS „Objektai“: taškai, rodomi 4 tipai (filtras), **kokybinė** skalė (Categorized pagal objekto tipą) + užrašai, matomi nuo 1:100 000 |
| `upes.qgs` | WMS „Lietuvos upės ir kanalai“: linijos, Categorized (upė / kanalas) + užrašai palei liniją |
| `savivaldybes.pmtiles` | Savivaldybių vektorinės kaladėlės (PMTiles, EPSG:3857, zoom 4–12; laukai `pavadinimas`, `iso`, `objektu_sk`) |
| `docker-compose.yml` | QGIS Server (`camptocamp/qgis-server`) + nginx konteineriai |
| `nginx.conf` | `/qgisserver/<projektas>` paverčia į `map=/etc/qgis/projects/<projektas>.qgs` |
| `pg_service.conf` | Serverio prisijungimas prie DB per servisą `qgis_server_docker` (vartotojas `qgisserver_app`, tik SELECT) |

## Duomenų bazė

PostgreSQL + PostGIS, DB `studijos_zemelapiu_narsykles`, EPSG:3346:
- `savivaldybes` (MultiPolygon, 60) – geoBoundaries ADM2, `objektu_sk` = rodomų objektų (4 tipų) skaičius savivaldybėje;
- `objektai` (Point, 1055) – OSM (Geofabrik) objektai; WMS paslauga filtru rodo 4 tipus (178): mokyklos, ligoninės, gaisrinės, policija;
- `upes` (MultiLineString, 3241) – OSM (Geofabrik) upės ir kanalai.

Projektuose prisijungimas nurodytas tik kaip `service='qgis_server_docker'`, todėl juose nėra slaptažodžių.

Visuose projektuose: forma riboja rodomus laukus ir nurodo jų alias reikšmes (naudojama GetFeatureInfo atsakyme),
aprašyti paslaugos ir sluoksnio metaduomenys, CRS: EPSG:3346, EPSG:3857, EPSG:4326, projektas patikrintas (`Project is valid`).

## Kaip paleisti

Failų išdėstymas paleidimui:
```
qgis-server-docker/
├── docker-compose.yml
├── conf/nginx.conf
├── conf/pg_service.conf
└── projects/savivaldybes.qgs, objektai.qgs, upes.qgs
```
```
docker compose up -d
```
Pavyzdinės užklausos:
```
http://localhost/qgisserver/objektai?SERVICE=WMS&REQUEST=GetCapabilities
http://localhost/qgisserver/objektai?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=objektai&STYLES=&CRS=EPSG:3857&BBOX=2322534,7143919,2996648,7649245&WIDTH=800&HEIGHT=600&FORMAT=image/png&TRANSPARENT=true
```
Sluoksnių vardai (`LAYERS=`): `savivaldybes`, `objektai`, `upes`.

PMTiles failą galima peržiūrėti https://pmtiles.io (nutempti failą).

Duomenys: © OpenStreetMap contributors (ODbL), geoBoundaries.
