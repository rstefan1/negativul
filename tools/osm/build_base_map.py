"""Build the unstyled base map of Timișoara from OpenStreetMap data.

Usage:
    python3 tools/osm/fetch_osm.py        # once: downloads tools/osm/raw/osm.json
    python3 tools/osm/build_base_map.py   # writes assets/map/*

Outputs (assets/map/):
    timisoara-base.svg      layered SVG (ids + classes), neutral styling
    timisoara-base.geojson  the same simplified features, in lon/lat
    map-meta.json           bbox, SVG size and the lat/lon -> x/y projection

Data © OpenStreetMap contributors, ODbL 1.0.
"""
import json
import math
import pathlib


ROOT = pathlib.Path(__file__).resolve().parents[2]
RAW = ROOT / "tools" / "osm" / "raw" / "osm.json"
OUT = ROOT / "assets" / "map"

WIDTH = 2400.0  # SVG width in user units; height follows the projection
# The game shows only the area around its places: the download covers more of the city.
# Keep this crop a few hundred metres around content/history/places.json.
CROP = (45.7285, 21.2005, 45.7705, 21.2660)  # (south, west, north, east)
SOUTH, WEST, NORTH, EAST = CROP
LAT0 = (SOUTH + NORTH) / 2
KX = math.cos(math.radians(LAT0))
SCALE = WIDTH / ((EAST - WEST) * KX)
HEIGHT = round((NORTH - SOUTH) * SCALE, 1)
TOLERANCE = 1.2  # simplification tolerance, in SVG units

ROAD_CLASSES = {
    "motorway": "road-major", "trunk": "road-major", "primary": "road-major",
    "secondary": "road-major", "tertiary": "road-medium",
    "unclassified": "road-minor", "residential": "road-minor",
    "living_street": "road-minor", "pedestrian": "road-minor",
}
LANDMARK_WORDS = ("catedral", "oper", "reformat", "teatrul", "palatul", "gara", "spital", "dom")


def project(lat, lon):
    return ((lon - WEST) * KX * SCALE, (NORTH - lat) * SCALE)


def simplify(points, tol):
    """Douglas-Peucker on projected points."""
    if len(points) < 3:
        return points
    (x1, y1), (x2, y2) = points[0], points[-1]
    dx, dy = x2 - x1, y2 - y1
    norm = math.hypot(dx, dy) or 1e-9
    best, idx = 0.0, 0
    for i in range(1, len(points) - 1):
        px, py = points[i]
        d = abs(dy * px - dx * py + x2 * y1 - y2 * x1) / norm
        if d > best:
            best, idx = d, i
    if best <= tol:
        return [points[0], points[-1]]
    return simplify(points[: idx + 1], tol)[:-1] + simplify(points[idx:], tol)


def simplify_ring(points, tol):
    """Simplify a closed ring: split it at the vertex farthest from the start."""
    if len(points) < 4:
        return points
    x0, y0 = points[0]
    far = max(range(len(points)), key=lambda i: (points[i][0] - x0) ** 2 + (points[i][1] - y0) ** 2)
    a = simplify(points[: far + 1], tol)
    b = simplify(points[far:], tol)
    return a[:-1] + b


def classify(tags):
    if "highway" in tags and tags.get("area") != "yes":
        return ROAD_CLASSES.get(tags["highway"])
    if tags.get("railway") == "rail":
        return "rail"
    if tags.get("railway") == "tram":
        return "tram"
    if tags.get("waterway") in ("river", "canal"):
        return "waterway"
    if tags.get("natural") == "water":
        return "water"
    if tags.get("leisure") == "park":
        return "park"
    if tags.get("place") == "square" or (tags.get("highway") == "pedestrian" and tags.get("area") == "yes"):
        return "square"
    name = (tags.get("name") or "").lower()
    if tags.get("building") or tags.get("amenity") == "place_of_worship":
        if tags.get("amenity") == "place_of_worship" or tags.get("building") == "train_station" or any(w in name for w in LANDMARK_WORDS):
            return "landmark"
    return None


# Buildings that matter in the game, by OSM way id (checked against OSM names).
KEY_LANDMARKS = {
    442996980: "reformed-church-maria",   # Biserica Reformată Timișoara Cetate, Piața Maria
    194401985: "opera-building",          # Teatrul Național Timișoara (the Opera building)
    194450516: "orthodox-cathedral",      # Catedrala Mitropolitană Ortodoxă
    97934786: "north-station",            # Gara de Nord Timișoara
}

AREA_CLASSES = {"water", "park", "square", "landmark"}
LAYER_ORDER = ["water", "park", "square", "waterway", "road-minor", "road-medium", "road-major", "tram", "rail", "landmark"]


def rings_of(el):
    if el["type"] == "way":
        return [el.get("geometry") or []]
    rings = []
    for m in el.get("members", []):
        if m.get("role") in ("outer", "") and m.get("geometry"):
            rings.append(m["geometry"])
    return rings


def main():
    data = json.loads(RAW.read_text())
    layers = {k: [] for k in LAYER_ORDER}
    features = []
    seen = set()
    for el in data["elements"]:
        key = (el["type"], el["id"])
        if key in seen:
            continue
        seen.add(key)
        tags = el.get("tags", {})
        cls = classify(tags)
        if not cls:
            continue
        for ring in rings_of(el):
            pts = [project(p["lat"], p["lon"]) for p in ring]
            if len(pts) < 2 or not any(-50 <= x <= WIDTH + 50 and -50 <= y <= HEIGHT + 50 for x, y in pts):
                continue
            tol = TOLERANCE if cls not in ("landmark", "square") else 0.4
            pts = simplify_ring(pts, tol) if cls in AREA_CLASSES else simplify(pts, tol)
            if len(pts) < (3 if cls in AREA_CLASSES else 2):
                continue
            closed = cls in AREA_CLASSES
            d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts) + (" Z" if closed else "")
            name = tags.get("name", "")
            layers[cls].append((d, name, el["id"]))
            coords = [[round(WEST + x / (KX * SCALE), 6), round(NORTH - y / SCALE, 6)] for x, y in pts]
            geom = {"type": "Polygon", "coordinates": [coords + ([coords[0]] if coords[0] != coords[-1] else [])]} if closed \
                else {"type": "LineString", "coordinates": coords}
            props = {"class": cls, "osm_id": f"{el['type']}/{el['id']}"}
            if name and cls in ("landmark", "square", "park"):
                props["osm_name"] = name
            if cls == "landmark" and el["id"] in KEY_LANDMARKS:
                props["key"] = KEY_LANDMARKS[el["id"]]
            features.append({"type": "Feature", "properties": props, "geometry": geom})

    OUT.mkdir(parents=True, exist_ok=True)
    style = """
    .water, .park, .square, .landmark { stroke: none; }
    .water { fill: #7fa6c2; } .park { fill: #b9cc9c; } .square { fill: #e8dcc0; }
    .landmark { fill: #b9ab92; } .landmark .key-landmark { fill: #4a3a2c; }
    .waterway { fill: none; stroke: #6f99b8; stroke-width: 9; stroke-linecap: round; stroke-linejoin: round; }
    .road-minor { fill: none; stroke: #a89f8e; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
    .road-medium { fill: none; stroke: #7d7466; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
    .road-major { fill: none; stroke: #4f473c; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; }
    .tram { fill: none; stroke: #8a4b2e; stroke-width: 1.6; stroke-dasharray: 5 3; }
    .rail { fill: none; stroke: #2e2a26; stroke-width: 3; stroke-dasharray: 12 6; }
    """
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH:.0f} {HEIGHT}" width="{WIDTH:.0f}" height="{HEIGHT}">',
        "<!-- Base map of Timișoara. Data © OpenStreetMap contributors, ODbL 1.0. Unstyled base for the game: restyle freely. -->",
        f"<style>{style}</style>",
        f'<rect id="background" width="{WIDTH:.0f}" height="{HEIGHT}" fill="#f3efe4"/>',
    ]
    for cls in LAYER_ORDER:
        items = layers[cls]
        if not items:
            continue
        parts.append(f'<g id="layer-{cls}" class="{cls}">')
        if cls in ("landmark", "square", "park"):
            for d, name, osm_id in items:
                label = f' data-osm-name="{name.replace(chr(34), "")}"' if name else ""
                key = KEY_LANDMARKS.get(osm_id) if cls == "landmark" else None
                extra = f' id="{key}" class="key-landmark"' if key else ""
                parts.append(f'<path d="{d}" data-osm-id="{osm_id}"{label}{extra}/>')
        else:
            parts.append(f'<path d="{" ".join(d for d, _, _ in items)}"/>')
        parts.append("</g>")
    parts.append("</svg>")
    (OUT / "timisoara-base.svg").write_text("\n".join(parts), encoding="utf-8")

    geo = {"type": "FeatureCollection",
           "attribution": "© OpenStreetMap contributors, ODbL 1.0",
           "features": features}
    (OUT / "timisoara-base.geojson").write_text(json.dumps(geo, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    meta = {
        "attribution": "© OpenStreetMap contributors, ODbL 1.0 (https://www.openstreetmap.org/copyright)",
        "bbox": {"south": SOUTH, "west": WEST, "north": NORTH, "east": EAST},
        "svg": {"width": WIDTH, "height": HEIGHT},
        "projection": {
            "type": "equirectangular, scaled",
            "lat0": LAT0,
            "kx": KX,
            "scale": SCALE,
            "x": "(lon - west) * kx * scale",
            "y": "(north - lat) * scale",
        },
        "layers": {cls: len(layers[cls]) for cls in LAYER_ORDER},
        "key_landmarks": {v: f"way/{k}" for k, v in KEY_LANDMARKS.items()},
    }
    (OUT / "map-meta.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
    for f in sorted(OUT.iterdir()):
        print(f.name, f.stat().st_size, "bytes")
    print(meta["layers"])


if __name__ == "__main__":
    main()
