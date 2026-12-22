"""Build the drawn plan of Timișoara from OpenStreetMap data.

Usage:
    python3 tools/osm/fetch_osm.py        # once: downloads tools/osm/raw/osm.json
    python3 tools/osm/build_base_map.py   # writes assets/map/*

Outputs (assets/map/):
    timisoara-base.svg      the plan shown in the game, drawn like a printed 1980s city plan
    timisoara-base.geojson  the simplified features, in lon/lat, before the drawing
    map-meta.json           bbox, SVG size and the lat/lon -> x/y projection

Data © OpenStreetMap contributors, ODbL 1.0.
"""
import json
import math
import pathlib
import random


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


# The drawing. Streets are pale bands with an ink edge on tinted blocks, parks carry small trees,
# the Bega has ripples and the key buildings are small elevations. No text: the names in OSM are today's.
STYLE = """
    path, use { stroke-linecap: round; stroke-linejoin: round; }
    .line { fill: none; }
    .park { fill: #b7bd86; stroke: #6d7448; stroke-width: 1.6; }
    .square { fill: #f4ead0; stroke: #6b5842; stroke-width: 1.2; }
    .water { fill: #9db8b5; stroke: #48635f; stroke-width: 1.8; }
    .tree { fill: #8f9a60; stroke: #59613a; stroke-width: 1.1; }
    .building { fill: #f4ead0; stroke: #3a2d22; stroke-width: 1.5; }
    .roof { fill: #a4543a; stroke: #3a2d22; stroke-width: 1.5; }
    .detail { fill: none; stroke: #3a2d22; stroke-width: 1.2; }
"""
INK, PAPER, BLOCK = "#6b5842", "#f7efd9", "#e3cda2"
# class: (edge width, band width, band colour)
ROADS = {
    "road-minor": (6.4, 4.4, PAPER),
    "road-medium": (11, 8.2, PAPER),
    "road-major": (17, 13.4, "#eec67f"),
}
MIN_AREA = {"park": 900, "square": 500, "water": 500}

# Small elevations, drawn around (0, 0) at the middle of the base.
ELEVATIONS = {
    "orthodox-cathedral": """<path class="building" d="M-23,0 V-24 H23 V0 Z M-7,-24 V-46 H7 V-24 Z M-21,-24 V-36 H-12 V-24 Z M12,-24 V-36 H21 V-24 Z"/>
<path class="roof" d="M-9,-46 L0,-72 L9,-46 Z M-23,-36 L-16.5,-52 L-10,-36 Z M10,-36 L16.5,-52 L23,-36 Z"/>
<path class="detail" d="M0,-72 V-80 M-3,-77 H3 M-5,0 V-10 Q0,-17 5,-10 V0 M-16,-7 V-15 M16,-7 V-15 M0,-30 V-39"/>""",
    "opera-building": """<path class="building" d="M-28,0 V-26 H28 V0 Z M-13,0 V-38 H13 V0 Z"/>
<path class="roof" d="M-28,-26 L-24,-33 H-13 V-26 Z M28,-26 L24,-33 H13 V-26 Z M-15,-38 H15 L10,-45 H-10 Z"/>
<path class="detail" d="M-8,0 V-22 Q0,-34 8,-22 V0 M-22,-6 V-18 M-17,-6 V-18 M17,-6 V-18 M22,-6 V-18"/>""",
    "reformed-church-maria": """<path class="building" d="M-20,0 V-24 H20 V0 Z M10,0 V-40 H20 V0 Z"/>
<path class="roof" d="M-22,-24 L-17,-34 H10 V-24 Z M8,-40 L15,-60 L22,-40 Z"/>
<path class="detail" d="M-15,-6 V-16 M-8,-6 V-16 M-1,-6 V-16 M15,-26 V-32"/>""",
    "north-station": """<path class="building" d="M-36,0 V-20 H36 V0 Z M-12,0 V-29 H12 V0 Z"/>
<path class="roof" d="M-37,-20 H-12 V-25 H-34 Z M37,-20 H12 V-25 H34 Z M-14,-29 H14 L11,-34 H-11 Z"/>
<path class="detail" d="M-7,0 V-10 H7 V0 M-29,-6 V-13 M-22,-6 V-13 M22,-6 V-13 M29,-6 V-13 M-3,-21 A3,3 0 1 0 3,-21 A3,3 0 1 0 -3,-21"/>""",
}


def waver(x, y):
    """Shift a point like an unsteady hand. It depends only on the position, so streets still meet."""
    return (x + 1.7 * math.sin(y / 37 + 1.3) + 1.2 * math.sin((x + y) / 23),
            y + 1.7 * math.sin(x / 41 + 0.4) + 1.2 * math.sin((x - y) / 19))


def resample(points, step=26):
    out = [points[0]]
    for (x1, y1), (x2, y2) in zip(points, points[1:]):
        n = max(1, round(math.hypot(x2 - x1, y2 - y1) / step))
        out += [(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n) for i in range(1, n + 1)]
    return out


def pen(points, closed):
    """A path with softened corners through the shifted points."""
    pts = [waver(x, y) for x, y in resample(points + points[:1] if closed and points[0] != points[-1] else points)]
    at = lambda p: f"{p[0]:.1f},{p[1]:.1f}"
    mid = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    if closed:
        pts = pts[:-1]
        turns = [f"Q{at(p)} {at(mid(p, q))}" for p, q in zip(pts, pts[1:] + pts[:1])]
        return "M" + at(mid(pts[-1], pts[0])) + "".join(turns) + "Z"
    if len(pts) == 2:
        return f"M{at(pts[0])}L{at(pts[1])}"
    turns = [f"Q{at(p)} {at(mid(p, q))}" for p, q in zip(pts[1:-2], pts[2:-1])]
    return "M" + at(pts[0]) + "".join(turns) + f"Q{at(pts[-2])} {at(pts[-1])}"


def area(points):
    return abs(sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(points, points[1:] + points[:1]))) / 2


def inside(x, y, points):
    hit = False
    for (x1, y1), (x2, y2) in zip(points, points[1:] + points[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            hit = not hit
    return hit


def trees(parks, streets):
    """Loose rows of trees inside the parks, clear of their edges and of the streets."""
    rng = random.Random(1989)
    taken = {(int(x // 12), int(y // 12)) for line in streets for x, y in resample(line, 6)}
    spots = []
    for ring in parks:
        xs, ys = [p[0] for p in ring], [p[1] for p in ring]
        y = min(ys)
        while y < max(ys):
            x = min(xs) + rng.uniform(0, 24)
            while x < max(xs):
                px, py = x + rng.uniform(-6, 6), y + rng.uniform(-6, 6)
                near = any((int(px // 12) + i, int(py // 12) + j) in taken for i in (-1, 0, 1) for j in (-1, 0, 1))
                if not near and all(inside(px + i, py + j, ring) for i, j in ((-8, 0), (8, 0), (0, -9), (0, 5))):
                    spots.append((px, py))
                x += 25
            y += 21
    return sorted(spots, key=lambda p: p[1])


def draw(shapes, key_shapes):
    """The SVG of the plan, from the projected points of every class."""
    big = lambda cls: [p for p in shapes[cls] if area(p) >= MIN_AREA[cls]]
    lines = {cls: "".join(pen(p, False) for p in shapes[cls]) for cls in (*ROADS, "waterway", "tram", "rail")}
    stroke = lambda cls, width, colour, extra="": \
        f'<path class="line" d="{lines[cls]}" stroke="{colour}" stroke-width="{width}"{extra}/>'
    # A line drawn several times is written once and reused.
    shared = lambda cls: f'<path id="{cls}" d="{lines[cls]}"/>'
    again = lambda cls, width, colour, extra="": \
        f'<use href="#{cls}" class="line" stroke="{colour}" stroke-width="{width}"{extra}/>'
    streets = [p for cls in ROADS for p in shapes[cls]] + shapes["waterway"]
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH:.0f} {HEIGHT}" width="{WIDTH:.0f}" height="{HEIGHT}">',
        "<!-- Plan of Timișoara drawn for the game. Data © OpenStreetMap contributors, ODbL 1.0. -->",
        f"<style>{STYLE}</style>",
        "<defs>", *(shared(cls) for cls in (*ROADS, "waterway", "rail")),
        '<path id="tree" class="tree" d="M0,6V1M-5,1Q-8,-3 -4,-5Q-3,-10 1,-8Q6,-8 5,-4Q8,0 4,1Z"/>', "</defs>",
        f'<rect width="{WIDTH:.0f}" height="{HEIGHT}" fill="{BLOCK}"/>',
        f'<path class="park" d="{"".join(pen(p, True) for p in big("park"))}"/>',
        f'<path class="square" d="{"".join(pen(p, True) for p in big("square"))}"/>',
        f'<path class="water" d="{"".join(pen(p, True) for p in big("water"))}"/>',
        again("waterway", 24, "#48635f"), again("waterway", 20.5, "#9db8b5"),
        again("waterway", 11, "#7f9d9a", ' stroke-dasharray="26 17"'),
        again("waterway", 8.6, "#9db8b5"),
        again("waterway", 1.3, "#7f9d9a", ' stroke-dasharray="17 29"'),
        *(again(cls, edge, INK) for cls, (edge, _, _) in ROADS.items()),
        *(again(cls, band, colour) for cls, (_, band, colour) in ROADS.items()),
        stroke("tram", 2, "#a4543a"),
        again("rail", 5.4, "#3a2d22"), again("rail", 2.8, PAPER, ' stroke-dasharray="11 11" style="stroke-linecap:butt"'),
        *(f'<use href="#tree" x="{x:.0f}" y="{y:.0f}"/>' for x, y in trees(big("park"), streets)),
    ]
    for key, points in sorted(key_shapes.items(), key=lambda item: max(p[1] for p in item[1])):
        x = sum(p[0] for p in points) / len(points)
        y = sum(p[1] for p in points) / len(points)
        parts.append(f'<g id="{key}" transform="translate({x:.0f} {y + 24:.0f})">{ELEVATIONS[key]}</g>')
    return "\n".join(parts + ["</svg>"])


def main():
    data = json.loads(RAW.read_text())
    layers = {k: 0 for k in LAYER_ORDER}
    shapes, key_shapes = {k: [] for k in LAYER_ORDER}, {}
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
            name = tags.get("name", "")
            layers[cls] += 1
            # Yard and siding tracks stay in the data; the plan shows only the running lines.
            if cls != "rail" or "service" not in tags:
                shapes[cls].append(pts)
            if cls == "landmark" and el["id"] in KEY_LANDMARKS:
                key_shapes[KEY_LANDMARKS[el["id"]]] = pts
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
    (OUT / "timisoara-base.svg").write_text(draw(shapes, key_shapes), encoding="utf-8")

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
        "layers": {cls: layers[cls] for cls in LAYER_ORDER},
        "key_landmarks": {v: f"way/{k}" for k, v in KEY_LANDMARKS.items()},
    }
    (OUT / "map-meta.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
    for f in sorted(OUT.iterdir()):
        print(f.name, f.stat().st_size, "bytes")
    print(meta["layers"])


if __name__ == "__main__":
    main()
