"""Strap buckle, holes and keeper, and the steel bracelet."""

from math import atan2, pi

from mathutils import Matrix

from .geometry import extrude, frame, lathe, rectangle
from .materials import brushed, paint, polished

LINK_PITCH = 4.6


def buckle(y, z, width, metal):
    """Pin buckle lying flat with its hinge at y."""
    steel = polished(metal)
    outer = [(x, y + v + 4.2) for x, v in rectangle(width + 4.6, 10.2, 2.2)]
    inner = [(x, y + v + 3.8) for x, v in rectangle(width + 0.6, 6.6, 0.9)]
    pin = [(x, y + v + 3.6) for x, v in rectangle(1.7, 11.2, 0.8)]
    frame("buckle", outer, inner, z - 0.9, z + 1.1, steel, bevel=0.35)
    extrude("buckle pin", pin, z + 0.7, z + 1.7, steel, bevel=0.3)


def holes(path, distances, lift):
    dark, edge = paint("#0b0908", 0.9), paint("#1a1310", 0.8)
    for distance in distances:
        (y, z), (uy, uz) = path.sample(distance)
        rim = [(0.72, -0.03), (0.98, 0.05), (1.12, -0.06)]
        for part in (lathe("hole", [(0, -0.03), (0.72, -0.03)], dark, 48), lathe("hole edge", rim, edge, 48)):
            part.location = (0, y + uy * lift, z + uz * lift)
            part.rotation_euler.x = atan2(-uy, uz)


def keeper(path, distance, width, height, skin):
    outer = rectangle(width + 2.2, height + 2.0, 1.0)
    inner = rectangle(width + 0.4, height + 0.2, 0.5)
    loop = frame("keeper", outer, inner, -2.6, 2.6, skin, bevel=0.4)
    (y, z), (uy, uz) = path.sample(distance)
    loop.location = (0, y, z)
    loop.rotation_euler.x = pi / 2 + atan2(-uy, uz)


def bracelet(path, width, taper=0.8, end=None):
    """Three-piece links: brushed outers, polished centres set half a pitch on."""
    satin, bright = brushed("steel"), polished("steel")
    end = end or path.length
    s = LINK_PITCH * 0.5
    while s < end:
        full = width * (1 - (1 - taper) * min(1, s / (path.length * 0.75)))
        middle = full * 0.36
        side = (full - middle) / 2 - 0.08
        for x in (-(middle + side) / 2 - 0.08, (middle + side) / 2 + 0.08):
            _link(path, s, x, side, satin)
        if s + LINK_PITCH / 2 < path.length:
            _link(path, s + LINK_PITCH / 2, 0, middle, bright, lift=0.12)
        s += LINK_PITCH


def _link(path, s, x, width, material, lift=0.0):
    """Rounded side profile, extruded across the bracelet and seated on the path."""
    thickness = 2.9
    profile = rectangle(LINK_PITCH * 0.98, thickness, thickness * 0.42)
    link = extrude("link", profile, -width / 2, width / 2, material, bevel=0.3)
    (y, z), (uy, uz) = path.sample(s)
    link.matrix_world = Matrix(
        (
            (0, 0, 1, x),
            (uz, uy, 0, y + uy * lift),
            (-uy, uz, 0, z + uz * lift),
            (0, 0, 0, 1),
        )
    )
