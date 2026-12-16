"""Render engineering views of Coach and Horses Passage, using the 2018 National LiDAR Programme flight."""

import argparse
import gzip
from pathlib import Path

import contourpy
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.interpolate import LinearNDInterpolator
from scipy.ndimage import gaussian_filter

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "passage"
POINTS = DATA / "returns.csv.gz"
BOUNDS = (-85, 10, 35, 90)


# The same metric frame as scripts/geo.py. Retain the direct elevations, including
# those classified as vegetation where the flight traverses narrow walled lanes.
def export_points(raw, bounds=BOUNDS, destination=POINTS):
    import laspy
    import pyproj

    cache = Path.home() / ".cache" / "pantiles-survey"
    pyproj.datadir.append_data_dir(str(cache))
    transform = pyproj.Transformer.from_crs(4326, 27700, always_xy=True)
    e, n = transform.transform(0.258, 51.126)
    west, top, east, bottom = bounds
    frames = []
    with laspy.open(raw) as cloud:
        for p in cloud.chunk_iterator(1000000):
            q = p[(p.x > e - 200) & (p.x < e + 200) & (p.y > n - 200) & (p.y < n + 200)]
            if not len(q):
                continue
            lon, lat = transform.transform(q.x, q.y, direction="INVERSE")
            u, v = (lon - 0.257) * 70000 - 53, (51.126 - lat) * 111250 + 3
            x, z = (4 * u - 5 * v) / np.sqrt(41), (5 * u + 4 * v) / np.sqrt(41)
            keep = (x >= west - 2) & (x <= east + 2) & (z >= top - 2) & (z <= bottom + 2)
            frames.append(np.column_stack((x, z, np.asarray(q.z) - 80.6, q.classification))[keep])
    returns = np.vstack(frames)
    with gzip.open(destination, "wt", newline="") as f:
        f.write("x,z,y,class\n")
        np.savetxt(f, returns, fmt="%.2f,%.2f,%.2f,%d")


# Interpret wall lines using returned heights and photographs. These are modelling
# guides, including portions of the mews missing from the original footprint map.
lots = {
    "hotel": [
        (-47, 21),
        (-18, 24),
        (-18.8, 36),
        (-31, 36),
        (-37.5, 35),
        (-38, 40),
        (-42, 40),
        (-42, 35),
        (-48.5, 34),
    ],
    "terrace": [(-68.5, 17.5), (-47, 21), (-48.5, 34), (-51, 33), (-69.7, 28.5)],
    "exchange": [(-18, 24), (-4.2, 23.5), (-3.4, 34.5), (-18.8, 36)],
    "bella": [(-4.2, 23.5), (5.35, 23.5), (5.65, 33.8), (-3.4, 34.5)],
    "carpets": [(9.3, 23.4), (18.6, 23.3), (19, 33.1), (9.8, 33.1)],
    "front": [(18.6, 23.3), (38, 24), (38, 33.7), (19, 33.1)],
    "tap": [(-3.8, 11), (25.2, 11), (25.2, 18.6), (9.6, 18.7), (9.6, 16.0), (-3.5, 15.5)],
    "rear": [(-31, 36), (-18.8, 36), (-14.6, 35.4), (-14.5, 50), (-31.4, 50), (-32, 47), (-32, 38)],
    "hall": [(-14.6, 35.4), (5.65, 33.8), (7.9, 36), (8.55, 46.6), (6.6, 48.1), (-14.5, 48.6)],
    "north": [
        (9.8, 33.1),
        (24, 33.2),
        (23.4, 47.3),
        (21.5, 47.4),
        (12.4, 48.1),
        (12.4, 36.2),
        (10.2, 35.7),
    ],
    "octagon": [
        (-35.5, 53.3),
        (-31.4, 49),
        (-14.5, 48.6),
        (-8.8, 49),
        (-8.8, 61.6),
        (-12.6, 63),
        (-30.8, 62.8),
        (-35.5, 59.4),
    ],
    "east": [(-8.8, 49), (6.6, 48.1), (7, 50.7), (6.5, 61.5), (-8.8, 61.6)],
    "corner": [
        (10.9, 49.5),
        (12.4, 48.1),
        (21.5, 47.4),
        (21.6, 71.8),
        (19.5, 74.4),
        (11.2, 74.3),
        (11.1, 65),
        (10.2, 62),
    ],
    "pub": [(-30.6, 62.8), (-18.4, 62.9), (-18.4, 70.8), (-30.6, 70.6)],
    "porch": [(-33.6, 62.1), (-30.6, 62.1), (-30.6, 68.6), (-33.6, 68.6)],
    "canopy": [(-18.4, 63.6), (-12, 63.6), (-11.9, 69.9), (-18.4, 69.9)],
    "clock": [(-9, 74.6), (0.6, 74.75), (0.45, 85.9), (-9.5, 85.4)],
    "stable": [(-32, 74.5), (-9, 75.6), (-9, 80.5), (-32, 79.7)],
    "shop": [(0.6, 75.2), (12.6, 75.9), (12.4, 81.6), (0.45, 81.1)],
    "parking": [
        (-50.05, 55.47),
        (-50.30, 63.01),
        (-55.52, 67.97),
        (-63.1, 67.71),
        (-68.08, 62.38),
        (-68.34, 54.71),
        (-63.19, 50.13),
        (-54.77, 50.41),
    ],
    "store": [(-52.5, 31.0), (-48.7, 31.8), (-48.9, 37.8), (-52.4, 37.8)],
}
covered = [
    [(5.35, 23.5), (9.3, 23.4), (9.8, 33.1), (5.65, 33.8)],
    [(7, 50.7), (10.9, 49.5), (10.2, 62), (6.5, 61.5)],
]
walk = [
    (7.35, 20),
    (7.45, 24),
    (7.8, 33),
    (9.65, 36.5),
    (10.15, 42),
    (10.2, 46),
    (8.95, 50.5),
    (8.55, 57),
    (8.3, 61.7),
    (7.6, 66.7),
    (2, 67.4),
    (-6, 67.5),
    (-10, 68.35),
    (-12, 71.65),
    (-18, 73),
    (-27, 72.9),
    (-32, 72.2),
    (-37.2, 69),
    (-41, 68),
    (-41.4, 59.2),
    (-41, 45),
    (-77.9, 43.3),
    (-80, 39.2),
    (-80.7, 29.4),
    (-78, 12.3),
]
spur = [(7.6, 66.7), (7.8, 71.4), (8.6, 74.7), (13.2, 75.7), (17.2, 75.6), (21.3, 75.7), (26.4, 76.0)]
labels = [
    (-61, 24, "57 onwards"),
    (-31, 28, "Royal Victoria House"),
    (-31, 29.3, "51–55"),
    (-11, 28, "Corn Exchange"),
    (-11, 29.3, "49"),
    (0.7, 27.8, "Bella Vou"),
    (0.7, 29.1, "45–47"),
    (13.8, 27.8, "Carpets"),
    (13.8, 29.1, "3627"),
    (26, 27.9, "Lower Walk"),
    (4.7, 13.5, "Pantiles Tap"),
    (-23.4, 41.7, "Rear entrance"),
    (-23.4, 43, "Corn Exchange"),
    (-3.5, 39.8, "Market hall"),
    (-3.5, 41.1, "3624"),
    (17.8, 39.7, "Offices"),
    (17.8, 41, "3625"),
    (-22, 55.6, "Corn Exchange"),
    (-22, 56.9, "3622"),
    (-0.85, 54.5, "Dowding and Frant"),
    (-0.85, 55.8, "3623"),
    (16, 60, "Eridge House"),
    (16, 61.3, "3623"),
    (-24.5, 66.3, "Sussex Arms"),
    (-15.2, 66.8, "Glass"),
    (-20.3, 77.7, "Brick workshops"),
    (-4.2, 79.2, "Clock gable"),
    (6.4, 78.3, "Shops"),
    (-59.5, 58.7, "Old Auction House"),
    (-59.5, 60, "4047"),
]
notes = [
    (-62, 41.6, "Sussex Mews to Linden Park Road"),
    (-38.5, 62.5, "Rear"),
    (-36.4, 45.1, "Steps"),
    (-61, 71.4, "Linden Park Road car park"),
    (-22, 72.75, "Sussex Mews"),
    (0.2, 65.3, "Courtyard"),
    (28.4, 69.9, "Frant Road"),
    (-36.5, 15.3, "Lower Walk"),
]
spots = [
    (-80, 15),
    (-80, 25),
    (-80, 32),
    (-78, 43),
    (-68, 44),
    (-57, 44),
    (-48, 44),
    (-41, 45),
    (-41, 51),
    (-41, 59),
    (-41, 68),
    (-36, 66),
    (-34, 72),
    (-28, 73),
    (-22, 74),
    (-17, 73),
    (-13, 72.5),
    (-10, 71),
    (-8, 66),
    (-4, 71),
    (0.3, 68),
    (2.8, 74),
    (6, 63),
    (8.3, 68),
    (8.5, 71),
    (9.2, 74.8),
    (14.1, 76),
    (19.75, 76),
    (26, 76.3),
    (27, 65),
    (29, 58),
    (29, 49),
    (28, 38),
    (10.4, 47.5),
    (10.5, 42),
    (10.3, 37.2),
    (7.9, 33.2),
    (7.3, 22),
    (1.5, 20),
    (-10, 20),
    (-24, 20),
    (-48, 17),
    (-60, 14.5),
]


def paving(points):
    x, z, y, cls = points.T
    # Class 2 spans most of the yards. Other misclassified, near-horizontal
    # returns on the lower walk and in the first lane are retained explicitly.
    use = ((cls == 2) & (y > -2.8) & (y < 3.5)) | (
        (y > -0.2)
        & (y < 0.5)
        & (((z < 24.2) & (x > -70)) | ((z >= 32) & (z < 51) & (x >= 6) & (x < 12.5)))
    )
    return points[use, :3]


def font(size, bold=False):
    name = "Arial Bold.ttf" if bold else "Arial.ttf"
    choices = [
        Path("/System/Library/Fonts/Supplemental") / name,
        Path("/usr/share/fonts/truetype/dejavu")
        / ("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"),
    ]
    return ImageFont.truetype(next(f for f in choices if f.exists()), size)


def plan(points, detail=False):
    unit = 29 if not detail else 49
    x0, z0, x1, z1 = (-85, 10, 35, 90) if not detail else (-40, 17, 26, 83)
    width, height = (x1 - x0) * unit, (z1 - z0) * unit
    left, top = 85, 144
    out = Image.new("RGB", (width + 2 * left, height + top + 145), "#f8f6f0")
    d = ImageDraw.Draw(out)

    def pt(x, z):
        return int(left + (x - x0) * unit + 0.5), int(top + (z - z0) * unit + 0.5)

    def poly(coords, fill, outline=None, w=1):
        d.polygon([pt(*p) for p in coords], fill=fill, outline=outline, width=w)

    def line(coords, fill, w):
        d.line([pt(*p) for p in coords], fill=fill, width=w, joint="curve")

    def txt(x, z, s, size=23, color="#1e3941", bold=False, halo=0):
        d.text(
            pt(x, z),
            s,
            font=font(size, bold),
            anchor="mm",
            fill=color,
            stroke_width=halo,
            stroke_fill="#f8f6f0",
        )

    def on(x, z):
        return x0 < x < x1 and z0 < z < z1

    d.rectangle((left, top, left + width, top + height), fill="#f1efe6")
    pavement = paving(points)
    data = LinearNDInterpolator(pavement[:, :2], pavement[:, 2], fill_value=0)
    xi, zi = np.linspace(x0, x1, width // 4 + 1), np.linspace(z0, z1, height // 4 + 1)
    grid = gaussian_filter(data(*np.meshgrid(xi, zi)), 0.54 * unit / 4)
    contour = contourpy.contour_generator(x=xi, y=zi, z=grid)
    for k in range(-14, 20):
        for l in contour.lines(k * 0.2):
            line(l, "#a4bfb6" if k % 5 else "#799e98", 1 if k % 5 else 2)
    for name, ring in lots.items():
        if name in ["porch", "pub", "canopy"]:
            color = "#ddaf82" if name == "pub" else "#eecfa8"
        elif name in ["stable", "shop", "clock"]:
            color = "#acc2b7"
        else:
            color = "#d5d9d9"
        poly(ring, color, "#52646b", 3)
    for path in covered:
        poly(path, "#f3e4cc", "#a77849", 2)
        for a in np.arange(0.04, 1, 0.08):
            patharr = np.array(path)
            p = (1 - a) * patharr[:2] + a * patharr[[3, 2]]
            line(p, "#caa77c", 2)
    for x in range(x0, x1 + 1):
        line([(x, z0), (x, z1)], "#babbb5" if x % 5 == 0 else "#ddded6", 2 if x % 5 == 0 else 1)
    for z in range(z0, z1 + 1):
        line([(x0, z), (x1, z)], "#babbb5" if z % 5 == 0 else "#ddded6", 2 if z % 5 == 0 else 1)
    # Raw points clarify where a clear view of pavement continues under the eaves.
    for x, z, y in pavement:
        if on(x, z):
            px, py = pt(x, z)
            d.ellipse((px - 2, py - 2, px + 2, py + 2), fill="#72998c")
    for path in (walk, spur):
        line(path, "white", 12)
        line(path, "#076c79", 6)
        for x, z in path:
            px, py = pt(x, z)
            d.ellipse((px - 6, py - 6, px + 6, py + 6), fill="#076c79", outline="white", width=2)
    for x, z, s in labels:
        if x0 + 2 < x < x1 - 3 and on(x, z):
            txt(x, z, s, 25 if not detail else 32, bold=True)
    for x, z, s in notes:
        if x0 + 3 < x < x1 - 3 and on(x, z):
            txt(x, z, s, 22 if not detail else 28, "#304348", True, 3)
    for j, (x, z) in enumerate(((7.55, 28.8), (8.7, 55.0))):
        if on(x, z):
            txt(x, z, "A" if j == 0 else "B", 32 if not detail else 44, "#9c4b21", True, 4)
    for x, z in spots:
        if not on(x, z):
            continue
        a = pavement[(pavement[:, 0] - x) ** 2 + (pavement[:, 1] - z) ** 2 < 1.25**2]
        if len(a):
            txt(x, z, f"{np.median(a[:,2]):+.2f}", 22 if not detail else 27, "#8c3634", True, 3)
    for r in [
        (0, 0, out.width, top),
        (0, 0, left, out.height),
        (left + width, 0, out.width, out.height),
        (0, top + height, out.width, out.height),
    ]:
        d.rectangle(r, fill="#f8f6f0")
    d.rectangle((left, top, left + width, top + height), outline="#2d454a", width=2)
    for v in range(x0, x1 + 1):
        if v % 5 == 0:
            for h in [top - 23, top + height + 25]:
                d.text((pt(v, 0)[0], h), str(v), font=font(24, True), anchor="mm", fill="#273e46")
    for v in range(z0, z1 + 1):
        if v % 5 == 0:
            for w in [left - 32, left + width + 32]:
                d.text((w, pt(0, v)[1]), str(v), font=font(24, True), anchor="mm", fill="#273e46")
    d.text(
        (left, 22), "Coach and Horses Passage   /   Sussex Mews", font=font(43, True), fill="#243f49"
    )
    d.text(
        (left, 79),
        "A   Market House passage       B   Sussex Mews passage       •   laser returns on paving      —   inferred walk       +0.00   world height at lane level",
        font=font(23),
        fill="#374d51",
    )
    d.text(
        (left + width, 51),
        "2018 LiDAR      /      x → NE        z ↓ SE      /      1 m grid      /      0.2 m contours",
        font=font(26, True),
        anchor="rm",
        fill="#28595d",
    )
    d.text(
        (left, top + height + 57),
        "All coordinates in scene metres. Spot levels are local medians above 80.60 m OD. Roof hatching indicates the two sheltered stretches.",
        font=font(22),
        fill="#3e535b",
    )
    d.text(
        (left, top + height + 92),
        "Approximate outlines from field photographs and LiDAR. © Environment Agency 2018, OGL v3.0. Map context © OpenStreetMap contributors, ODbL 1.0.",
        font=font(22),
        fill="#3e535b",
    )
    out.save(DATA / ("detail.png" if detail else "plan.png"))


if __name__ == "__main__":
    arg = argparse.ArgumentParser(description=__doc__)
    arg.add_argument("--raw", type=Path, help="Path to the TQ5535 2018 .laz flight for re-extraction")
    arg.add_argument("--east", action="store_true", help="Extract Pink Alley and Market Street instead of the mews")
    opt = arg.parse_args()
    if opt.east:
        if not opt.raw:
            arg.error("--east requires the --raw TQ5535 file")
        export_points(opt.raw, (37, 4, 111, 51), ROOT / "data" / "geo" / "east.csv.gz")
        raise SystemExit
    DATA.mkdir(exist_ok=True, parents=True)
    if opt.raw:
        export_points(opt.raw)
    points = np.loadtxt(POINTS, delimiter=",", skiprows=1)
    plan(points)
    plan(points, True)
