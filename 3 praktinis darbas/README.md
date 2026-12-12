# 3 uzduotis. Sukurti zemelapiu narsykle naudojant JS, HTML ir CSS

Zemelapiu narsykle padaryta su HTML, CSS ir JavaScript, zemelapis – MapLibre GL JS, isdestymas – Bootstrap (kaip destytojo pavyzdyje).
Narsykleje sujungti visi darbai: 1 uzduoties foniniai zemelapiai, 2 uzduoties WMS paslaugos ir PMTiles.

## Failai
- index.html – puslapis: kaireje sluoksniu sarasas ir statistika, virsuje Info mygtukas
- map.js – zemelapis, sluoksniai, iskiepiai, paspaudimai ant objektu, statistika
- style.css – keli papildomi stiliai

## Kas yra narsykleje
- foniniai zemelapiai is 1 uzduoties: topografinis, gamtinis, apzvalginis. Pakeitus fona, teminiai sluoksniai lieka
- 3 WMS paslaugos is QGIS Server: objektai, savivaldybes, upes. Prie kiekvienos rodoma legenda
- PMTiles: savivaldybes 3D, kuo daugiau objektu, tuo auksciau ir tamsiau
- zemelapio valdymas: priartinimas, nutolinimas, kompasas, visas ekranas, mastelio juosta
- paspaudus ant zemelapio rodoma objekto informacija (is WMS ir PMTiles)
- 1 iskiepis: vietoviu paieska (MapLibre Geocoder), naudoja isorini OpenStreetMap Nominatim API
- 2 iskiepis: atstumu ir plotu matavimas (maplibre-gl-terradraw)
- statistika: kiek savivaldybiu ir objektu matosi ekrane, vidurkis ir 5 savivaldybes su daugiausia objektu. Pasikeicia kaskart pajudinus zemelapi
- Info langas: kam skirta narsykle, kokie duomenys ir is kur jie paimti

## Paleidimas
1. Paleisti QGIS Server is 2 uzduoties (docker compose start), kitaip WMS sluoksniai nesimatys
2. VS Code atsidaryti visa repozitorijos aplanka, nes naudojami failai is 1 ir 2 uzduoties aplanku
3. Ant 3 praktinis darbas/index.html spausti desini peles mygtuka → Open with Live Server

Tiesiai is disko (dukart spragtelejus index.html) neveiks, nes PMTiles failas skaitomas per HTTP.
