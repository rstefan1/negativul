# Plan of Timișoara

> RO: Planul orașului, desenat în stilul unui plan tipărit în anii ’80, pe baza datelor OpenStreetMap. Desenul se schimbă în `tools/osm/build_base_map.py`, nu direct în SVG.

Generated from OpenStreetMap data by `tools/osm/fetch_osm.py` + `tools/osm/build_base_map.py`.
**Data © OpenStreetMap contributors, ODbL 1.0.** The attribution is kept here and in the main README; the game does not show it:
„Hartă desenată pe baza datelor © OpenStreetMap contributors (ODbL). Rețeaua de străzi este cea de azi; unele străzi pot diferi de cele din 1989.”

> **Do not open `timisoara-base.svg` or `timisoara-base.geojson` in full** (~250 KB and ~670 KB: hundreds of thousands of tokens). This README describes their structure; inspect them with `head -c`, `grep` or a script if needed.

## Files

| File | Content |
|---|---|
| `timisoara-base.svg` | The drawn plan shown in the game. Generated: change the drawing in the script, not here. |
| `timisoara-base.geojson` | The same simplified features in lon/lat (`properties.class`, `osm_id`, optional `osm_name`, `key`). It keeps the surveyed shapes, before the drawing. |
| `map-meta.json` | Bounding box, SVG size, projection, layer counts, key landmarks. |

## Drawing

The script draws parks with trees, squares, water, streets by class, tram lines, running rail lines and four small elevations, in that order.

- Points are shifted by up to 3 units (about 6 m) and corners are softened, so the lines look hand-drawn. The shift depends only on the position, so streets still meet and the pins stay in place.
- Small parks, squares and ponds, rail yards and ordinary buildings are left out. They remain in the GeoJSON, where each feature has a `class`.
- **OSM names are today's names.** Never display them in the game: many streets and squares had other names in 1989. Labels come only from `content/history/places.json`.

## Key landmarks

Four buildings are drawn as small elevations, each in a group with an `id` (checked against their OSM names):

| id | OSM feature |
|---|---|
| `reformed-church-maria` | way 442996980 — reformed church in Piața Maria |
| `opera-building` | way 194401985 — the Opera / National Theatre building |
| `orthodox-cathedral` | way 194450516 — Orthodox Metropolitan Cathedral |
| `north-station` | way 97934786 — North railway station |

## Coverage and projection

- Download box: south 45.722, west 21.192, north 45.788, east 21.268 (`tools/osm/fetch_osm.py`).
- Map crop: south 45.7285, west 21.2005, north 45.7705, east 21.266 (`CROP` in `tools/osm/build_base_map.py`), a few hundred metres around every place in `content/history/places.json`. Widen it if a new place falls outside.
- SVG size: 2400 × 2205.4 user units.
- Projection (scaled equirectangular), values in `map-meta.json`:

```js
// meta = await (await fetch('assets/map/map-meta.json')).json();
function project(lat, lon, meta) {
  const { west, north } = meta.bbox;
  const { kx, scale } = meta.projection;
  return { x: (lon - west) * kx * scale, y: (north - lat) * scale };
}
```

## Notes

- The street network is **today's**. In the centre it is very close to 1989, but some roads were built or changed later; the attribution text says so.
- The raw OSM download (`tools/osm/raw/osm.json`) is not in the repository (git-ignored); everything the game needs is in this folder. Do not download map data again unless asked. To rebuild the base map: `python3 tools/osm/fetch_osm.py` then `python3 tools/osm/build_base_map.py`.
