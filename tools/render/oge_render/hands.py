"""Watch hands. Every hand points to 12 until it is turned to its time."""

from math import radians

from .geometry import add_mesh, extrude, lathe, rounded
from .materials import paint, polished

HOUR, MINUTE, SECOND = 10, 8, 36


def angles():
    minute = MINUTE + SECOND / 60
    return {
        "hour": radians((HOUR + minute / 60) * 30),
        "minute": radians(minute * 6),
        "second": radians(SECOND * 6),
        "gmt": radians((HOUR - 1 + minute / 60) * 15),
    }


def turn(parts, angle, z):
    for part in parts:
        part.rotation_euler.z = -angle
        part.location.z = z


def ridged(name, stations, material, height=0.13):
    """Two polished facets meeting on a centre ridge. Stations are (y, half width)."""
    verts, faces = [], []
    for y, w in stations:
        verts += [(-w, y, 0), (0, y, height * min(1, w / 0.3)), (w, y, 0)]
    for i in range(len(stations) - 1):
        a, b = i * 3, i * 3 + 3
        faces += [(a, a + 1, b + 1, b), (a + 1, a + 2, b + 2, b + 1)]
    return add_mesh(name, verts, faces, material)


def flat(name, outline, material, lume=None, window=None):
    """Bevelled plate, with a lume strip laid on top."""
    parts = [extrude(name, outline, 0, 0.2, material, bevel=0.05)]
    if lume:
        parts.append(extrude(f"{name} lume", window, 0.17, 0.235, lume))
    return parts


def needle(length, tail, material, width=0.11, counter=0.32):
    outline = [
        (-counter, -tail),
        (counter, -tail),
        (counter * 0.7, -tail * 0.45),
        (width * 1.6, -1),
        (width * 0.55, length),
    ]
    outline += [(-width * 0.55, length), (-width * 1.6, -1), (-counter * 0.7, -tail * 0.45)]
    return [extrude("second hand", outline, 0, 0.1, material, bevel=0.02)]


def cap(radius, bottom, top, material):
    profile = [(radius, bottom), (radius, top), (0, top + 0.05)]
    lathe("hand cap", rounded(profile, 0.12), material, 64)


def sword(length, width, tail=2.4):
    """Straight-sided hand with a short point."""
    w = width / 2
    return [(-w * 0.8, -tail), (w * 0.8, -tail), (w, length - width * 0.9), (0, length), (-w, length - width * 0.9)]


def window(length, width, start):
    w = width / 2 - 0.26
    return [(-w, start), (w, start), (w, length - width * 0.98), (0, length - 0.62), (-w, length - width * 0.98)]


def slim(spec, radius):
    metal, at = polished(spec["hands"]), angles()
    hour = [(-2.6, 0.34), (0, 0.42), (radius * 0.52, 0.36), (radius * 0.58, 0.02)]
    minute = [(-3.0, 0.3), (0, 0.38), (radius * 0.84, 0.27), (radius * 0.89, 0.02)]
    turn([ridged("hour hand", hour, metal)], at["hour"], 0.75)
    turn([ridged("minute hand", minute, metal)], at["minute"], 1.1)
    turn(
        needle(radius * 0.93, 4.2, polished(spec["hands"]) if spec["second"] is None else paint(spec["second"], 0.35), 0.18),
        at["second"],
        1.45,
    )
    cap(0.75, 0.6, 1.65, metal)


def lumed(spec, radius):
    metal, lume, at = polished(spec["hands"]), paint(spec["lume"], 0.7), angles()
    hour, minute = radius * 0.55, radius * 0.88
    turn(flat("hour hand", sword(hour, 1.9), metal, lume, window(hour, 1.9, 2.6)), at["hour"], 0.75)
    turn(flat("minute hand", sword(minute, 1.45), metal, lume, window(minute, 1.45, 2.6)), at["minute"], 1.2)
    turn(needle(radius * 0.93, 4.6, paint(spec["second"], 0.35), 0.13), at["second"], 1.6)
    cap(0.95, 0.5, 1.8, metal)


def gmt(spec, radius):
    """Fourth hand, once round in 24 hours, tipped with a triangle."""
    colour, reach = paint(spec["accent"], 0.35), radius * 0.93
    stem = [(-0.2, -3.4), (0.2, -3.4), (0.16, reach - 2.2), (-0.16, reach - 2.2)]
    head = rounded([(-1.15, reach - 2.5), (1.15, reach - 2.5), (0, reach)], 0.12, closed=True)
    parts = [extrude("gmt stem", stem, 0, 0.12, colour), extrude("gmt head", head, 0, 0.16, colour, bevel=0.03)]
    turn(parts, angles()["gmt"], 0.5)


def tank(spec, height):
    metal, at = polished(spec["hands"]), angles()
    turn([ridged("hour hand", _leaf(height * 0.25, 0.62), metal)], at["hour"], 0.6)
    turn([ridged("minute hand", _leaf(height * 0.39, 0.5), metal)], at["minute"], 0.95)
    cap(0.62, 0.45, 1.3, metal)


def _leaf(length, width):
    return [
        (-1.8, 0.2),
        (0, 0.3),
        (length * 0.35, width),
        (length * 0.6, width * 0.82),
        (length * 0.85, width * 0.36),
        (length, 0.03),
    ]
