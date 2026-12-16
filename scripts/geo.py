"""Regenerate the local OpenStreetMap plan and EA LiDAR sampling products. Run from the repository root."""

from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile
import csv
import json
import math
import subprocess
import numpy as np
import pyproj
import rasterio
import shapely
from shapely.geometry import Polygon
from PIL import Image, ImageDraw, ImageFont

cache = Path.home() / ".cache" / "pantiles-survey"
cache.mkdir(parents=True, exist_ok=True)
Path("data/geo").mkdir(parents=True, exist_ok=True)
Path("public/geo").mkdir(parents=True, exist_ok=True)


def download(url, name):
    path = cache / name
    if not path.exists():
        partial = path.with_suffix(".part")
        subprocess.run(
            [
                "curl",
                "--fail",
                "--location",
                "--retry",
                "2",
                url,
                "--output",
                str(partial),
            ],
            check=True,
        )
        partial.rename(path)
    return path


osm = ET.parse(
    download(
        "https://api.openstreetmap.org/api/0.6/map?bbox=0.252,51.123,0.265,51.131",
        "osm.xml",
    )
)
nodes = {
    n.get("id"): [
        round((float(n.get("lon")) - 0.257) * 70000, 2),
        round((51.126 - float(n.get("lat"))) * 111250, 2),
    ]
    for n in osm.findall("node")
}


def tags(obj):
    return {t.get("k"): t.get("v") for t in obj.findall("tag")}


ways = [
    {
        "id": int(w.get("id")),
        "points": [nodes[nd.get("ref")] for nd in w.findall("nd")],
        "tags": tags(w),
    }
    for w in osm.findall("way")
]
for relation in osm.findall("relation"):
    if "building" not in tags(relation):
        continue
    members = {
        int(m.get("ref"))
        for m in relation.findall("member")
        if m.get("role") == "outer"
    }
    for w in ways:
        if w["id"] in members and w["points"][0] == w["points"][-1]:
            w["tags"]["building"] = tags(relation)["building"]
pois = [
    {"id": int(n.get("id")), "point": nodes[n.get("id")], "tags": tags(n)}
    for n in osm.findall("node")
    if n.find("tag") is not None
]


def st(x, z):
    return [
        round((4 * (x - 53) - 5 * (z + 3)) / math.sqrt(41), 2),
        round((5 * (x - 53) + 4 * (z + 3)) / math.sqrt(41), 2),
    ]


def inside(p):
    s, t = st(*p)
    return -170 < s < 190 and -110 < t < 110


ways = [
    w
    for w in ways
    if any(inside(p) for p in w["points"])
    and any(
        k in w["tags"]
        for k in [
            "building",
            "highway",
            "barrier",
            "amenity",
            "natural",
            "landuse",
            "waterway",
            "leisure",
        ]
    )
]
pois = [
    p
    for p in pois
    if inside(p["point"])
    and any(
        k in p["tags"]
        for k in [
            "shop",
            "name",
            "natural",
            "amenity",
            "barrier",
            "leisure",
            "historic",
            "tourism",
            "highway",
            "entrance",
            "addr:housenumber",
        ]
    )
]
for d in ways + pois:
    d["tags"] = {
        k: v
        for k, v in d["tags"].items()
        if k
        in [
            "building",
            "building:levels",
            "height",
            "name",
            "shop",
            "amenity",
            "barrier",
            "surface",
            "natural",
            "waterway",
            "landuse",
            "highway",
            "leisure",
            "addr:housenumber",
            "addr:housename",
            "tourism",
            "historic",
            "entrance",
            "roof:shape",
            "width",
            "layer",
            "covered",
            "species",
        ]
    }
    d["st"] = [st(*p) for p in d["points"]] if d.get("points") else st(*d["point"])
geo = dict(
    attribution="© OpenStreetMap contributors, https://www.openstreetmap.org/copyright (ODbL 1.0)",
    origin=[51.126, 0.257],
    ways=ways,
    pois=pois,
)


def save():
    Path("public/geo/pantiles.json").write_text(
        json.dumps(geo, ensure_ascii=False, separators=(",", ":"))
    )


left, right, top, bottom = -110, 130, -45, 45


def draw_map(base=None, lidar=False, k=10):
    W = (right - left) * k
    H = (bottom - top) * k
    img = (
        Image.new("RGB", (W, H), "#f8f6f1")
        if base is None
        else base.resize((W, H), Image.Resampling.NEAREST)
    )
    draw = ImageDraw.Draw(img, "RGBA")

    def point(s, t):
        return (round((s - left) * k), round((t - top) * k))

    occupied = []

    def label(s, t, txt, sz=14, fill="#2d4149", anchor="mm", avoid=False):
        path = "/System/Library/Fonts/Supplemental/Arial.ttf"
        if not Path(path).exists():
            path = "DejaVuSans.ttf"
        font = ImageFont.truetype(path, sz)
        x, y = point(s, t)
        bounds = draw.textbbox((x, y), txt, font=font, anchor=anchor, stroke_width=3)
        if avoid:
            for dy in [0, -18, 18, -36, 36, -54, 54, -72, 72, -90, 90]:
                a, b, c, d = bounds
                b += dy
                d += dy
                if a < 0 or b < 0 or c > W or d > H - 22:
                    continue
                if any(
                    a < xx and c > u and b < yy and d > v for u, v, xx, yy in occupied
                ):
                    continue
                bounds = (a, b, c, d)
                if dy:
                    draw.line([(x, y + 12), (x, y + dy)], fill=fill, width=1)
                y += dy
                break
            else:
                return
        occupied.append(bounds)
        draw.text(
            (x, y),
            txt,
            font=font,
            anchor=anchor,
            fill=fill,
            stroke_width=2,
            stroke_fill="#ffffffd9",
        )

    for w in ways:
        tag = w["tags"]
        P = [point(*p) for p in w["st"]]
        if "building" in tag:
            draw.polygon(
                P,
                fill="#e5d2b1" if not lidar else None,
                outline="#8c7458" if not lidar else "#ffae48",
                width=2,
            )
        if "highway" in tag and not lidar:
            street = tag["highway"] not in ["pedestrian", "steps", "footway", "path"]
            draw.line(
                P,
                fill="#dedfdc" if street else "#a4d7e7",
                width=k * (5 if street else 1),
                joint="curve",
            )
            draw.line(P, fill="#809aab", width=2)
        if "barrier" in tag and not lidar:
            draw.line(P, fill="#718270", width=2)
    for s in range(left, right + 1, 5):
        for t in range(top, bottom + 1, 5):
            if t == top:
                draw.line(
                    [point(s, top), point(s, bottom)],
                    fill=(31, 79, 120, 52 if s % 10 else 90),
                    width=2 if not s else 1,
                )
            if s == left:
                draw.line(
                    [point(left, t), point(right, t)],
                    fill=(31, 79, 120, 52 if t % 10 else 90),
                    width=2 if not t else 1,
                )
            if s % 10 == 0 and left < s < right and (t in (top, 0)):
                label(
                    s,
                    t + (1 if t == top else -1 if t == bottom else 0),
                    str(s),
                    14,
                    "#194f85",
                )
            if t % 5 == 0 and s in (left, right, 0) and t and top < t < bottom:
                label(
                    s + (1.5 if s == left else -1.5 if s == right else 0),
                    t,
                    str(t),
                    13,
                    "#194f85",
                )
    if not lidar:
        for w in ways:
            if "building" not in w["tags"]:
                continue
            s, t = [sum(a) / len(a) for a in zip(*w["st"][:-1])]
            if -108 < s < 128 and -44 < t < 44:
                label(s, t, str(w["id"])[-4:], 12, "#72583d")
        for p in pois:
            s, t = p["st"]
            if s < left or s > right or t < top or t > bottom:
                continue
            name = p["tags"].get("name", "")
            c = "#b83d22"
            if p["tags"].get("natural") == "tree":
                c = "#237522"
            if not name and c != "#237522":
                continue
            x, y = point(s, t)
            draw.ellipse([x - 4, y - 4, x + 4, y + 4], fill=c)
            if name and top + 1 < t < bottom - 1:
                label(s, t - 1.25, name, 13, c, avoid=True)
    draw.rectangle((0, H - 22, W, H), fill="#ffffffec")
    credits = "© OpenStreetMap contributors  ·  ODbL 1.0"
    if lidar:
        credits += "   /   © Environment Agency copyright and/or database right 2022   ·   OGL v3"
    label(left + 2, bottom - 1, credits, 13, anchor="lm")
    label(
        right - 2,
        bottom - 1,
        "The Pantiles   /   grid 5 m   /   s → NE   /   t ↓ SE",
        13,
        anchor="rm",
    )
    return img


draw_map().save("data/geo/plan.png")

# The OSTN15 grid ensures metre-scale agreement with British National Grid rasters.
download(
    "https://cdn.proj.org/uk_os_OSTN15_NTv2_OSGBtoETRS.tif",
    "uk_os_OSTN15_NTv2_OSGBtoETRS.tif",
)
pyproj.datadir.append_data_dir(str(cache))
trans = pyproj.Transformer.from_crs("EPSG:4326", "EPSG:27700", always_xy=True)


def coords(s, t):
    x = 53 + (4 * s + 5 * t) / math.sqrt(41)
    z = -3 + (4 * t - 5 * s) / math.sqrt(41)
    return trans.transform(0.257 + x / 70000, 51.126 - z / 111250)


def load(tile):
    path = cache / ("geo_" + tile + ".tif")
    if not path.exists():
        url = (
            "https://environment.data.gov.uk/tiles/collections/survey/lidar_composite_"
            + tile
            + "/2022/1/TQ5535"
        )
        with ZipFile(download(url, tile + ".zip")) as archive:
            path.write_bytes(
                archive.read(
                    next(name for name in archive.namelist() if name.endswith(".tif"))
                )
            )
    with rasterio.open(path) as ds:
        assert (
            ds.shape == (5000, 5000)
            and ds.bounds.left == 555000
            and ds.bounds.top == 140000
        )
        raster = ds.read(1)

        def sample(s, t):
            e, n = coords(s, t)
            row = (140000 - n).astype(int)
            col = (e - 555000).astype(int)
            return raster[row, col]

        return sample


dtm = load("dtm")
dsm = load("first_return_dsm")
S, T = np.meshgrid(
    np.arange(left, right, 0.25) + 0.125, np.arange(top, bottom, 0.25) + 0.125
)
base = dtm(S, T)
height = dsm(S, T) - base


def image(values, limits):
    norm = np.clip((values - limits[0]) / (limits[1] - limits[0]), 0, 1)
    return Image.fromarray((norm * 255).astype("uint8")).convert("RGB")


draw_map(image(height, (-1, 19)), True).save("data/geo/surface.png")
draw_map(image(base, (79, 85)), True).save("data/geo/ground.png")
with open("data/geo/ground.csv", "w", newline="") as out:
    writer = csv.writer(out)
    axis = np.arange(left, right + 1)
    writer.writerow(["t / s", *axis])
    for t in range(top, bottom + 1):
        writer.writerow(
            [t, *[round(float(v), 2) for v in dtm(axis, np.full_like(axis, t))]]
        )

for w in ways:
    if "building" not in w["tags"]:
        continue
    poly = Polygon(w["st"])
    if poly.is_empty or poly.area < 1:
        continue
    b = poly.buffer(-1)
    if b.is_empty:
        b = poly
    x0, y0, x1, y1 = b.bounds
    s, t = np.meshgrid(np.arange(x0, x1, 0.7), np.arange(y0, y1, 0.7))
    mask = shapely.contains_xy(b, s, t)
    s, t = s[mask], t[mask]
    if not len(s):
        continue
    surfaces = dsm(s, t)
    ground = np.median(dtm(s, t))
    h10, h50, h90 = np.percentile(surfaces, [10, 50, 90])
    w["lidar"] = [round(float(v), 1) for v in [ground, h10, h50, h90]]
geo["lidarAttribution"] = (
    "© Environment Agency copyright and/or database right 2022 (Open Government Licence v3.0)"
)
save()

# Only the surroundings are auto-extruded. Promenade buildings have their own meshes.
precinct = {129493532, 1306540530, 1553631893, 1553631894, 1553631895}
precinct.update(1168303600 + i for i in [4, *range(9, 16), 17, *range(26, 52)])
context = []
for w in ways:
    if not w.get("lidar") or w["id"] in precinct:
        continue
    ring = w["st"][:-1]
    # Use clockwise winding viewed in scene coordinates (+t down).
    if not Polygon(ring).exterior.is_ccw:
        ring.reverse()
    context.append(
        dict(id=w["id"], points=ring, lidar=w["lidar"], name=w["tags"].get("name", ""))
    )
Path("data/geo/context.json").write_text(json.dumps(context, separators=(",", ":")))
