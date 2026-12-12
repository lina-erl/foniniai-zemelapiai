# 3 užduotis. Sukurti žemėlapių naršyklę naudojant JS, HTML ir CSS

Lina Erlickienė, VU, 2026. HTML, CSS, JS + [MapLibre GL JS](https://maplibre.org/) 6 ir Bootstrap.

| Failas | Kas jame |
|---|---|
| `index.html` | Puslapio struktūra: skydelis su sluoksniais, statistika, „Info“ langas |
| `map.js` | Žemėlapis, sluoksniai, objektų identifikavimas, įskiepiai, statistika |
| `style.css` | Keli papildomi stiliai |

## Kas integruota

- **Foniniai žemėlapiai (1 praktinis darbas):** topografinis, gamtinis, apžvalginis (`../1 praktinis darbas/*.json`). Perjungus foną, teminiai sluoksniai ir matavimai lieka (`setStyle` + `transformStyle`).
- **Teminės WMS paslaugos (2 praktinis darbas, QGIS Server):** `objektai`, `savivaldybes`, `upes`, su legenda (`GetLegendGraphic`).
- **PMTiles (2 praktinis darbas):** `../2 praktinis darbas/savivaldybes.pmtiles`: 3D savivaldybės, aukštis ir spalva pagal patikrintų objektų skaičių.
- **Žemėlapio valdymas:** priartinimas / nutolinimas, kompasas, visas ekranas, mastelio juosta.
- **Objektų informacija:** paspaudus rodomi WMS (`GetFeatureInfo`, laukų alias iš QGIS formų) ir PMTiles atributai.
- **1 įskiepis – vietovardžių paieška:** [MapLibre Geocoder](https://github.com/maplibre/maplibre-gl-geocoder) su išoriniu [OpenStreetMap Nominatim API](https://nominatim.org/).
- **2 įskiepis – matavimai:** atstumai ir plotai, [maplibre-gl-terradraw](https://github.com/watergis/maplibre-gl-terradraw).
- **Teminis funkcionalumas:** skiltyje „Statistika matomoje teritorijoje“ iš PMTiles apskaičiuojama, kiek savivaldybių ir patikrintų objektų matoma žemėlapyje, vidurkis ir 5 savivaldybės su daugiausia objektų.

## Kaip paleisti

1. Paleisti QGIS Server (2 praktinis darbas): aplanke `qgis-server-docker` – `docker compose start`.
2. VS Code atidaryti visą repozitorijos aplanką (**File → Open Folder…**), nes naršyklė naudoja failus iš `1 praktinis darbas` ir `2 praktinis darbas`.
3. Atidaryti `3 praktinis darbas/index.html` → dešinysis pelės mygtukas → **Open with Live Server**.
   PMTiles failas skaitomas dalimis per HTTP, todėl tiesiai iš disko (`file://`) jis neveiks.
