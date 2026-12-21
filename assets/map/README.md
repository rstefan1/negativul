# Base map of Timișoara (unstyled)

> RO: Harta de bază a orașului, generată din datele OpenStreetMap. Codex o stilizează în stilul jocului; nu trebuie regenerată.

Generated from OpenStreetMap data by `tools/osm/fetch_osm.py` + `tools/osm/build_base_map.py`.
**Data © OpenStreetMap contributors, ODbL 1.0.** The game shows the attribution as plain text on the About page, not on the map:
„Hartă desenată pe baza datelor © OpenStreetMap contributors (ODbL). Rețeaua de străzi este cea de azi; unele străzi pot diferi de cele din 1989.”

> **Do not open `timisoara-base.svg` or `timisoara-base.geojson` in full** (~210 KB and ~850 KB: hundreds of thousands of tokens). This README describes their structure; inspect them with `head -c`, `grep` or a script if needed.

## Files

| File | Content |
|---|---|
| `timisoara-base.svg` | Layered SVG, neutral placeholder styling. Restyle it freely. |
| `timisoara-base.geojson` | The same simplified features in lon/lat (`properties.class`, `osm_id`, optional `osm_name`, `key`). Use it if you prefer to regenerate a styled SVG yourself. |
| `map-meta.json` | Bounding box, SVG size, projection, layer counts, key landmarks. |

## Layers (`<g id="layer-…" class="…">`, drawn in this order)

`water`, `park`, `square`, `waterway` (the Bega and canals), `road-minor`, `road-medium`, `road-major`, `tram`, `rail`, `landmark`.

- Area layers (`park`, `square`, `landmark`) keep one `<path>` per feature with `data-osm-id` and, when OSM has one, `data-osm-name`. Line layers are merged into one `<path>` per layer to keep the file small.
- **OSM names are today's names.** Never display them in the game: many streets and squares had other names in 1989. Labels come only from `content/history/places.json`.

## Key landmarks

Four buildings have an `id` and `class="key-landmark"` (checked against their OSM names):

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
