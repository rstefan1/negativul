"""Download OpenStreetMap data for the game map area (run once, dev only).

Usage: python3 tools/osm/fetch_osm.py
Writes tools/osm/raw/osm.json. Data © OpenStreetMap contributors, ODbL.
"""
import json, pathlib, time, urllib.parse, urllib.request

BBOX = (45.722, 21.192, 45.788, 21.268)  # south, west, north, east
ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://lz4.overpass-api.de/api/interpreter",
    "https://z.overpass-api.de/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]
OUT = pathlib.Path(__file__).parent / "raw" / "osm.json"

QUERY = f"""
[out:json][timeout:180];
(
  way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|pedestrian)$"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  way["railway"~"^(rail|tram)$"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  way["waterway"~"^(river|canal)$"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  way["natural"="water"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  relation["natural"="water"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  way["leisure"="park"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  relation["leisure"="park"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  way["place"="square"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  way["highway"="pedestrian"]["area"="yes"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  way["building"]["name"~"Catedral|Oper|Reformat|Teatrul|Palatul|Gara|Spital|Bastion|Dom",i]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  way["amenity"="place_of_worship"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  way["building"="train_station"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
);
out geom tags;
"""

def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    data = urllib.parse.urlencode({"data": QUERY}).encode()
    last = None
    for url in ENDPOINTS:
        try:
            req = urllib.request.Request(url, data=data, headers={"User-Agent": "educational-map-builder/1.0"})
            with urllib.request.urlopen(req, timeout=240) as r:
                body = r.read()
            json.loads(body)  # reject HTML error pages
            OUT.write_bytes(body)
            print("downloaded from", url)
            break
        except Exception as e:  # try the next public Overpass instance
            print("failed:", url, e)
            last = e
            time.sleep(5)
    else:
        raise SystemExit(f"all Overpass endpoints failed: {last}")
    d = json.loads(OUT.read_text())
    print(len(d["elements"]), "elements ->", OUT)

if __name__ == "__main__":
    main()
