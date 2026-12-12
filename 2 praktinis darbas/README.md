# 2 uzduotis. Paruosti GIS infrastruktura, publikuoti WMS el. paslaugas ir duomenu rinkinius

QGIS Server paleistas per Docker, duomenys laikomi PostgreSQL/PostGIS bazeje (studijos_zemelapiu_narsykles).
Is bazes padarytos 3 WMS paslaugos ir vienas PMTiles failas.

## Duomenys bazeje
- savivaldybes – plotai, 60 savivaldybiu (geoBoundaries)
- objektai – taskai, mokyklos, ligonines, gaisrines, policija (OpenStreetMap, Geofabrik)
- upes – linijos, upes ir kanalai (OpenStreetMap, Geofabrik)

Visi duomenys LKS94 (EPSG:3346).

## QGIS projektai (WMS paslaugos)
- savivaldybes.qgs – savivaldybes nuspalvintos pagal objektu skaiciu (kiekybine skale, Natural Breaks, 5 klases), uzrasyti savivaldybiu pavadinimai
- objektai.qgs – kiekvienas objekto tipas savo spalva (kokybine skale), pavadinimai matosi tik priartinus. Bazeje yra 1055 objektai, bet rodomi tik 4 tipai (178 objektai), tam sluoksniui uzdetas filtras
- upes.qgs – upes tamsiai melynos, kanalai sviesiai melyni punktyru, pavadinimai eina palei upe

Visuose projektuose:
- formoje palikti tik reikalingi laukai su lietuviskais pavadinimais (alias), jie rodomi paspaudus ant objekto (GetFeatureInfo)
- uzpildyti paslaugos ir sluoksnio metaduomenys
- leidziamos koordinaciu sistemos EPSG:3346, EPSG:3857, EPSG:4326
- patikrinta per Test Configuration, projektas validus
- prie bazes jungiamasi per servisa qgis_server_docker, todel projektuose nera slaptazodziu

## Serveris
- docker-compose.yml – du konteineriai: QGIS Server ir nginx
- nginx.conf – adresa /qgisserver/objektai pavercia i projekta objektai.qgs
- pg_service.conf – serverio prisijungimas prie bazes. Naudojamas atskiras vartotojas qgisserver_app, kuris gali tik skaityti duomenis

## PMTiles
- savivaldybes.pmtiles – tos pacios savivaldybes kaip vektorines kaladeles viename faile (zoom 4–12), naudojamas 3 uzduotyje

## Paleidimas
Failai sudedami taip: docker-compose.yml, conf/nginx.conf, conf/pg_service.conf, projects/*.qgs. Tada:
```
docker compose up -d
```
Paslaugos tikrinimas narsykleje: http://localhost/qgisserver/objektai?SERVICE=WMS&REQUEST=GetCapabilities
(vietoj objektai galima rasyti savivaldybes arba upes)

Duomenys: © OpenStreetMap contributors (ODbL), geoBoundaries.
