import * as maplibregl from "maplibre-gl";
import { MaplibreMeasureControl } from "https://unpkg.com/@watergis/maplibre-gl-terradraw@1.17.0/dist/maplibre-gl-terradraw.es.js";

/*
  Nustatymai
*/
const QGIS_SERVER = "http://localhost/qgisserver"; // 2 praktinis darbas (Docker: nginx + QGIS Server)
const STILIAI = "../1%20praktinis%20darbas/"; // 1 praktinio darbo stiliai
const PMTILES_FAILAS = new URL("../2%20praktinis%20darbas/savivaldybes.pmtiles", location.href);

// PMTiles protokolas: MapLibre supras adresus, prasidedančius "pmtiles://"
const protocol = new pmtiles.Protocol();
maplibregl.addProtocol("pmtiles", protocol.tile);

const map = new maplibregl.Map({
  container: "map",
  // pradinis fonas – tas, kuris pažymėtas skydelyje
  style: STILIAI + document.querySelector('input[name="basemap"]:checked').value + ".json",
  hash: true,
  center: [23.9, 55.2],
  zoom: 6.6,
});
window.map = map; // patogu tikrinti naršyklės konsolėje (F12)

/*
  Standartiniai MapLibre valdikliai
*/
map.addControl(new maplibregl.NavigationControl(), "top-right"); // zoom in / zoom out, kompasas
map.addControl(new maplibregl.FullscreenControl(), "top-right");
map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");

/*
  1 įskiepis: vietovardžių paieška (išorinis OpenStreetMap Nominatim API)
*/
const nominatim = {
  forwardGeocode: async (config) => {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", config.query);
    url.searchParams.set("format", "geojson");
    url.searchParams.set("countrycodes", "lt");
    url.searchParams.set("accept-language", "lt");
    url.searchParams.set("limit", "5");
    const features = [];
    try {
      const response = await fetch(url);
      const geojson = await response.json();
      for (const feature of geojson.features) {
        const [minX, minY, maxX, maxY] = feature.bbox;
        const center = [(minX + maxX) / 2, (minY + maxY) / 2];
        features.push({
          type: "Feature",
          geometry: { type: "Point", coordinates: center },
          place_name: feature.properties.display_name,
          text: feature.properties.display_name,
          place_type: ["place"],
          properties: feature.properties,
          center,
          bbox: feature.bbox,
        });
      }
    } catch (error) {
      console.error("Paieška nepavyko", error);
    }
    return { features };
  },
};

map.addControl(
  new MaplibreGeocoder(nominatim, {
    maplibregl,
    placeholder: "Ieškoti vietovės...",
    showResultsWhileTyping: false, // Nominatim taisyklės: ieškoti tik paspaudus Enter
    marker: true,
  }),
  "top-left",
);

/*
  2 įskiepis: atstumų ir plotų matavimas
*/
const matavimai = new MaplibreMeasureControl({
  modes: ["render", "linestring", "polygon", "select", "delete"],
  open: false,
});
map.addControl(matavimai, "top-right");

/*
  Teminiai sluoksniai (2 praktinis darbas)
*/
const WMS = ["savivaldybes", "upes", "objektai"]; // piešimo tvarka: apačioje → viršuje

function wmsUrl(sluoksnis) {
  return (
    `${QGIS_SERVER}/${sluoksnis}?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=${sluoksnis}` +
    "&STYLES=&FORMAT=image/png&TRANSPARENT=true&CRS=EPSG:3857&bbox={bbox-epsg-3857}&WIDTH=256&HEIGHT=256"
  );
}

function matomumas(id) {
  return document.getElementById(id).checked ? "visible" : "none";
}

function pridetiTeminiusSluoksnius() {
  for (const sluoksnis of WMS) {
    map.addSource(`wms-${sluoksnis}`, { type: "raster", tiles: [wmsUrl(sluoksnis)], tileSize: 256 });
    map.addLayer({
      id: `wms-${sluoksnis}`,
      type: "raster",
      source: `wms-${sluoksnis}`,
      layout: { visibility: matomumas(sluoksnis) },
    });
  }

  map.addSource("savivaldybes-pmtiles", { type: "vector", url: `pmtiles://${PMTILES_FAILAS}` });
  // Nematomas sluoksnis statistikai skaičiuoti (visada įjungtas)
  map.addLayer({
    id: "savivaldybes-stat",
    type: "fill",
    source: "savivaldybes-pmtiles",
    "source-layer": "savivaldybes",
    paint: { "fill-opacity": 0 },
  });
  // 3D savivaldybės: aukštis ir spalva pagal patikrintų objektų skaičių
  map.addLayer({
    id: "savivaldybes-3d",
    type: "fill-extrusion",
    source: "savivaldybes-pmtiles",
    "source-layer": "savivaldybes",
    layout: { visibility: matomumas("savivaldybes3d") },
    paint: {
      "fill-extrusion-color": [
        "step",
        ["get", "objektu_sk"],
        "#eff3ff",
        5, "#bdd7e7",
        10, "#6baed6",
        25, "#3182bd",
        100, "#08519c",
      ],
      "fill-extrusion-height": ["*", ["get", "objektu_sk"], 400],
      "fill-extrusion-opacity": 0.8,
    },
  });
}

map.on("load", () => {
  pridetiTeminiusSluoksnius();
  rodytiLegendas();
});

// Sluoksnių įjungimas / išjungimas
for (const sluoksnis of WMS) {
  document.getElementById(sluoksnis).onchange = () => {
    map.setLayoutProperty(`wms-${sluoksnis}`, "visibility", matomumas(sluoksnis));
    rodytiLegendas();
  };
}
document.getElementById("savivaldybes3d").onchange = () => {
  map.setLayoutProperty("savivaldybes-3d", "visibility", matomumas("savivaldybes3d"));
  if (matomumas("savivaldybes3d") === "visible" && map.getPitch() < 30) {
    map.easeTo({ pitch: 50 });
  }
};

// Legenda iš QGIS Server (GetLegendGraphic) rodoma po įjungtu sluoksniu
function rodytiLegendas() {
  for (const sluoksnis of WMS) {
    const img = document.getElementById(sluoksnis).closest(".form-field").querySelector(".legend");
    const ijungtas = document.getElementById(sluoksnis).checked;
    if (ijungtas && !img.src) {
      img.src =
        `${QGIS_SERVER}/${sluoksnis}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetLegendGraphic` +
        `&LAYER=${sluoksnis}&FORMAT=image/png&LAYERTITLE=FALSE&TRANSPARENT=TRUE`;
    }
    img.classList.toggle("visible", ijungtas);
  }
}

/*
  Foninio žemėlapio keitimas (1 praktinis darbas).
  setStyle pakeičia visą stilių, todėl teminius ir matavimų sluoksnius perkeliame į naują stilių.
*/
function keistiFonini(event) {
  map.setStyle(STILIAI + event.target.value + ".json", {
    transformStyle: (ankstesnis, naujas) => {
      if (!ankstesnis) return naujas;
      const saltiniai = { ...ankstesnis.sources };
      delete saltiniai.openmaptiles; // foninio žemėlapio šaltinis
      return {
        ...naujas,
        sources: { ...naujas.sources, ...saltiniai },
        layers: [...naujas.layers, ...ankstesnis.layers.filter((l) => l.source && l.source !== "openmaptiles")],
      };
    },
  });
}
for (const input of document.querySelectorAll('input[name="basemap"]')) {
  input.onchange = keistiFonini;
}

/*
  Objektų identifikavimas: paspaudus rodoma informacija iš WMS (GetFeatureInfo) ir PMTiles
*/
const VERTIMAI = {
  school: "Mokykla",
  kindergarten: "Darželis",
  hospital: "Ligoninė",
  doctors: "Gydytojų kabinetas",
  pharmacy: "Vaistinė",
  fire_station: "Gaisrinė",
  police: "Policija",
  river: "Upė",
  canal: "Kanalas",
};
const PMTILES_LAUKAI = { pavadinimas: "Savivaldybė", objektu_sk: "Patikrintų objektų skaičius", iso: "ISO kodas" };

function esc(tekstas) {
  return String(tekstas).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function getFeatureInfoUrl(sluoksnis, point) {
  // Mažas 11x11 pikselių kvadratas aplink paspaustą tašką
  const pietvakariai = map.unproject([point.x - 5, point.y + 5]);
  const siaures_rytai = map.unproject([point.x + 5, point.y - 5]);
  const url = new URL(`${QGIS_SERVER}/${sluoksnis}`);
  url.search = new URLSearchParams({
    SERVICE: "WMS",
    VERSION: "1.3.0",
    REQUEST: "GetFeatureInfo",
    LAYERS: sluoksnis,
    QUERY_LAYERS: sluoksnis,
    STYLES: "",
    INFO_FORMAT: "application/json",
    FEATURE_COUNT: "5",
    CRS: "EPSG:4326",
    BBOX: `${pietvakariai.lat},${pietvakariai.lng},${siaures_rytai.lat},${siaures_rytai.lng}`,
    WIDTH: "11",
    HEIGHT: "11",
    I: "5",
    J: "5",
    FI_POINT_TOLERANCE: "5",
    FI_LINE_TOLERANCE: "4",
  });
  return url;
}

async function identifikuotiWms(point) {
  const rezultatai = [];
  for (const sluoksnis of WMS.slice().reverse()) {
    if (map.getLayoutProperty(`wms-${sluoksnis}`, "visibility") !== "visible") continue;
    try {
      const response = await fetch(getFeatureInfoUrl(sluoksnis, point));
      const data = await response.json();
      for (const feature of data.features) {
        rezultatai.push({
          pavadinimas: document.getElementById(sluoksnis).labels[0].textContent,
          atributai: feature.properties,
        });
      }
    } catch (error) {
      console.error(`Nepavyko identifikuoti sluoksnio ${sluoksnis}`, error);
    }
  }
  return rezultatai;
}

function identifikuotiPmtiles(point) {
  if (map.getLayoutProperty("savivaldybes-3d", "visibility") !== "visible") return [];
  return map.queryRenderedFeatures(point, { layers: ["savivaldybes-3d"] }).map((feature) => {
    const atributai = {};
    for (const [laukas, alias] of Object.entries(PMTILES_LAUKAI)) atributai[alias] = feature.properties[laukas];
    return { pavadinimas: "Savivaldybės 3D (PMTiles)", atributai };
  });
}

function popupHtml(rezultatai) {
  if (rezultatai.length === 0) return `<p class="mb-0">Šioje vietoje objektų nerasta.</p>`;
  let html = `<div class="popup-content overflow-y-auto">`;
  for (const r of rezultatai) {
    html += `<h3 class="text-sm fw-semibold mt-2 mb-1">${esc(r.pavadinimas)}</h3>`;
    html += `<table class="table table-sm table-striped text-xs">`;
    for (const [laukas, reiksme] of Object.entries(r.atributai)) {
      if (reiksme === null || reiksme === "") continue;
      html += `<tr><th>${esc(laukas)}</th><td>${esc(VERTIMAI[reiksme] ?? reiksme)}</td></tr>`;
    }
    html += `</table>`;
  }
  return html + `</div>`;
}

map.on("click", async (e) => {
  // Kol matuojama, objektų informacijos nerodome
  const rezimas = matavimai.getTerraDrawInstance?.()?.getMode?.();
  if (rezimas && !["static", "render"].includes(rezimas)) return;

  const rezultatai = identifikuotiPmtiles(e.point).concat(await identifikuotiWms(e.point));
  new maplibregl.Popup().setLngLat(e.lngLat).setHTML(popupHtml(rezultatai)).setMaxWidth("400px").addTo(map);
});

/*
  Teminis funkcionalumas: statistika apie savivaldybes, matomas žemėlapyje (skaičiuojama iš PMTiles)
*/
function skaiciuotiStatistika() {
  if (!map.getLayer("savivaldybes-stat")) return;
  const savivaldybes = new Map();
  for (const f of map.queryRenderedFeatures({ layers: ["savivaldybes-stat"] })) {
    savivaldybes.set(f.properties.iso, f.properties); // ta pati savivaldybė gali būti keliose kaladėlėse
  }
  const sarasas = [...savivaldybes.values()].sort((a, b) => b.objektu_sk - a.objektu_sk);
  const viso = sarasas.reduce((suma, s) => suma + s.objektu_sk, 0);
  const vidurkis = sarasas.length ? (viso / sarasas.length).toFixed(1) : 0;

  let html =
    `<table class="table table-sm text-sm mb-2">` +
    `<tr><th>Savivaldybių</th><td>${sarasas.length}</td></tr>` +
    `<tr><th>Patikrintų objektų</th><td>${viso}</td></tr>` +
    `<tr><th>Vidutiniškai savivaldybėje</th><td>${vidurkis}</td></tr></table>`;
  if (sarasas.length) {
    html += `<div class="fg-3 text-xs mb-1">Daugiausia objektų:</div><ol class="text-xs ps-4 mb-0">`;
    for (const s of sarasas.slice(0, 5)) html += `<li>${esc(s.pavadinimas)} – ${s.objektu_sk}</li>`;
    html += `</ol>`;
  }
  document.getElementById("statistika").innerHTML = html;
}
map.on("idle", skaiciuotiStatistika);
