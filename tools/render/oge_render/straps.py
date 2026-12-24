"""Leather and canvas straps, swept along a path in the y-z plane."""

from math import cos, hypot, pi, sin

from .geometry import add_mesh
from .materials import paint
from .skins import canvas, leather

LEATHER_SECTION = [  # (share of half width, share of thickness)
    (0, 1),
    (0.35, 0.985),
    (0.6, 0.93),
    (0.74, 0.82),
    (0.79, 0.72),
    (0.815, 0.68),
    (0.84, 0.7),
    (0.9, 0.72),
    (0.955, 0.69),
    (0.985, 0.6),
    (1, 0.45),
    (1, 0.2),
    (0.985, 0.06),
    (0.95, 0),
    (0.5, 0),
]
CANVAS_SECTION = [
    (0, 1),
    (0.4, 1),
    (0.8, 0.99),
    (0.94, 0.96),
    (0.985, 0.86),
    (1, 0.65),
    (1, 0.35),
    (0.985, 0.12),
    (0.94, 0),
    (0.5, 0),
]


class Path:
    """Polyline in (y, z) sampled by distance. `side` is +1 above the case, -1 below."""

    def __init__(self, points, side=1):
        self.points = points
        self.side = side
        self.at = [0.0]
        for a, b in zip(points, points[1:]):
            self.at.append(self.at[-1] + hypot(b[0] - a[0], b[1] - a[1]))
        self.length = self.at[-1]

    def sample(self, distance):
        """Position and outward normal at a distance from the lug."""
        i = 0
        while i < len(self.at) - 2 and self.at[i + 1] < distance:
            i += 1
        a, b = self.points[i], self.points[i + 1]
        span = self.at[i + 1] - self.at[i]
        t = (distance - self.at[i]) / span
        ty, tz = self.side * (b[0] - a[0]) / span, self.side * (b[1] - a[1]) / span
        return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t), (-tz, ty)

    def flipped(self):
        """The same path turned over, for a watch lying on its dial."""
        return Path([(y, -z) for y, z in self.points], self.side)


def bezier(p0, p1, p2, p3, steps=48):
    out = []
    for i in range(steps + 1):
        t, u = i / steps, 1 - i / steps
        weights = (u**3, 3 * u * u * t, 3 * u * t * t, t**3)
        out.append(tuple(sum(w * p[axis] for w, p in zip(weights, (p0, p1, p2, p3))) for axis in (0, 1)))
    return out


def worn_path(start, reach, drop, side):
    """From the lug, out by `reach`, then round and under as if closed on a wrist."""
    y, z = start
    out = bezier(
        (y, z), (y + reach * 0.75, z - reach * 0.12), (y + reach, z - drop * 0.18), (y + reach, z - drop * 0.5)
    )
    under = bezier((y + reach, z - drop * 0.5), (y + reach, z - drop * 0.92), (y * 0.7, z - drop), (0, z - drop))
    return Path([(side * a, b) for a, b in out + under[1:]], side)


def laid_path(length, rise=5.0, steps=60):
    """A loose strap on a table, arched a little as real ones are."""
    return Path([(length * i / steps, rise * sin(pi * i / steps) ** 2) for i in range(steps + 1)])


def open_path(start, table, length, side):
    """From the lug down to the table, then straight out along it."""
    y, z = start
    drop = bezier((y, z), (y + 7, z), (y + 9, table + 1.6), (y + 20, table + 0.8), 24)
    rest = [(y + 20 + (length - 20) * i / 40, table + 0.8 * (1 - i / 40)) for i in range(1, 41)]
    return Path([(side * a, b) for a, b in drop + rest], side)


def strap(name, path, width, spec, thickness=(3.6, 2.2), taper=0.9, pointed=False):
    """Sweep the section along the path and add stitching. Width tapers to `taper`."""
    is_leather = spec["kind"] == "leather"
    half = LEATHER_SECTION if is_leather else CANVAS_SECTION
    section = half + [(-x, z) for x, z in reversed(half[1:])]
    rows = max(60, int(path.length))
    verts, uvs = [], []

    def half_width(s):
        w = width / 2 * (1 - (1 - taper) * min(1, s / (path.length * 0.8)))
        left = path.length - s
        nose = width * 0.42
        if pointed and left < nose:
            w *= max(0.02, 1 - ((nose - left) / nose) ** 2.6) ** 0.62
        return w

    def height(s):
        return thickness[1] + (thickness[0] - thickness[1]) * max(0, 1 - s / (path.length * 0.55)) ** 1.5

    distances = [path.length * i / rows for i in range(rows + 1)]
    if pointed:
        distances += [path.length - width * 0.42 * (1 - k / 24) for k in range(24)]
        distances.sort()
    for s in distances:
        (y, z), up = path.sample(s)
        for share, lift in section:
            x, h = share * half_width(s), (lift - 0.5) * height(s)
            verts.append((x, y + up[0] * h, z + up[1] * h))
            uvs.append((x, s))
    n = len(section)
    faces = [
        (r * n + i, r * n + (i + 1) % n, (r + 1) * n + (i + 1) % n, (r + 1) * n + i)
        for r in range(len(distances) - 1)
        for i in range(n)
    ]
    faces += [tuple(range(n)), tuple(range(len(verts) - n, len(verts)))]
    body = add_mesh(name, verts, faces, leather(spec) if is_leather else canvas(spec, width), uvs=uvs)
    stitching(name, path, spec, half_width, height, is_leather, path.length - (width * 0.3 if pointed else 2))
    return body


def stitching(name, path, spec, half_width, height, is_leather, end):
    """Thread stitches as short capsules sitting in the groove along each edge."""
    pitch, length, inset, depth = (3.1, 2.2, 0.815, 0.18) if is_leather else (2.6, 1.9, 0.82, 0.48)
    rings, sides = 7, 8
    verts, faces = [], []
    s = 3.0
    while s + length < end:
        for edge in (-inset, inset):
            faces += _tube_faces(len(verts), rings, sides)
            for k in range(rings):
                along = s + length * k / (rings - 1)
                bulge = sin(pi * (k + 0.35) / 6.7)
                lift = depth * height(along) + 0.16 * bulge - 0.06
                verts += _thread_ring(path, along, edge * half_width(along), lift, 0.24 * (0.45 + 0.55 * bulge), sides)
        s += pitch
    add_mesh(f"{name} stitches", verts, faces, paint(spec["stitch"], 0.75))


def _thread_ring(path, along, x, lift, radius, sides):
    (y, z), up = path.sample(along)
    ring = []
    for j in range(sides):
        angle = 2 * pi * j / sides
        h = lift + radius * sin(angle) * 0.7
        ring.append((x + radius * cos(angle), y + up[0] * h, z + up[1] * h))
    return ring


def _tube_faces(base, rings, sides):
    faces = []
    for k in range(rings - 1):
        a, b = base + k * sides, base + (k + 1) * sides
        faces += [(a + j, a + (j + 1) % sides, b + (j + 1) % sides, b + j) for j in range(sides)]
    return faces
