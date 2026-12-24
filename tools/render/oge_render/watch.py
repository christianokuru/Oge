"""Assemble a watch or a loose strap and hang it on one empty."""

from math import cos, sin, tau

import bpy

from . import cases, dials, hands
from .catalogue import MODELS, STRAPS, WATCHES
from .fonts import NUMERAL
from .geometry import boxes, extrude, rectangle, rounded, text
from .hardware import bracelet, buckle, holes, keeper
from .materials import brushed, paint
from .skins import canvas, leather
from .straps import laid_path, open_path, strap, worn_path

LOOP_DROP = 46


def grouped(build):
    """Parent everything a builder adds to a single empty and return it."""

    def wrapper(*args, **kwargs):
        before = set(bpy.data.objects)
        build(*args, **kwargs)
        root = bpy.data.objects.new(build.__name__, None)
        bpy.context.collection.objects.link(root)
        for obj in set(bpy.data.objects) - before - {root}:
            obj.parent = root
        return root

    return wrapper


@grouped
def watch(slug, reach=15, facing=1, pose="worn"):
    """`facing` is 1 for a strap falling away behind the dial, -1 for behind the caseback."""
    spec = WATCHES[slug]
    m = MODELS[spec["model"]]
    if spec["model"] == "broad-street":
        cases.tank_case(spec, m)
        dials.broad_street(spec, m["dial_width"], m["dial_height"])
        hands.tank(spec, m["dial_height"])
    else:
        round_watch(spec, m)
    attach_strap({**spec["strap"], "buckle": spec["metal"]}, m, reach, facing, pose)


def round_watch(spec, m):
    cases.round_case(spec, m)
    getattr(dials, spec["model"].replace("-", "_"))(spec, m["dial"])
    if spec["model"] == "marina":
        hands.slim(spec, m["dial"])
        return
    hands.lumed(spec, m["dial"])
    if m.get("scale"):
        hands.gmt(spec, m["dial"])
        day_scale(spec, m)


def day_scale(spec, m):
    """24-hour scale engraved and filled on the fixed bezel."""
    ink, z = paint("#16171a", 0.6), m["top"] + m["rise"] + 0.004
    middle = (m["dial"] + 0.5 + m["bezel"] - 0.35) / 2
    ticks = []
    for hour in range(24):
        angle = tau * hour / 24
        x, y = middle * sin(angle), middle * cos(angle)
        if hour % 2:
            ticks.append((x, y, -angle, 0.26, 1.2, 0.01))
        else:
            text("scale", str(hour or 24), NUMERAL, 2.75, (x, y, z), ink, rotation=-angle, extrude_by=0.006)
    boxes("scale ticks", ticks, ink, z - 0.004)


def attach_strap(spec, m, reach, facing, pose):
    tank = "width" in m
    y = m["height"] / 2 - 0.2 if tank else m["radius"] - 0.8
    if spec["kind"] == "steel":
        y = m["radius"] - 1.7
        reach += 3
    z = -m["body"] + (0.9 if tank else 0.7)
    if pose == "open":
        lay_open(spec, m, (y, z))
        return
    for side in (1, -1):
        path = worn_path((y, z * facing), reach, LOOP_DROP, side)
        if facing < 0:
            path = path.flipped()
        if spec["kind"] == "steel":
            bracelet(path, m["strap"])
        else:
            strap("strap", path, m["strap"] - 0.3, spec, m["pad"])


def lay_open(spec, m, start):
    """Unbuckled on a table: the holed half towards 6, the buckle beyond 12."""
    table = -m["body"] - 0.9 + 1.3
    width = m["strap"] - 0.3
    long, short = open_path(start, table, 112, -1), open_path(start, table, 74, 1)
    if spec["kind"] == "steel":
        bracelet(long, m["strap"], end=78)
        bracelet(short, m["strap"], end=78)
        return
    strap("strap", long, width, spec, m["pad"], taper=0.85, pointed=True)
    holes(long, [60 + 7 * i for i in range(7)], 1.02)
    strap("strap", short, width, spec, m["pad"], taper=0.88)
    buckle(start[0] + 72, table + 0.4, width * 0.88, spec.get("buckle", "steel"))
    keeper(short, 64, width * 0.88, 2.4, plain_skin(spec))


def plain_skin(spec):
    """Strap material for the keepers, which carry no stripe."""
    plain = {key: value for key, value in spec.items() if key != "stripe"}
    return leather(plain) if spec["kind"] == "leather" else canvas(plain, 0)


@grouped
def loose_strap(slug):
    """Two halves side by side: the holed length on the left, the buckle on the right."""
    spec = STRAPS[slug]
    if spec["kind"] == "steel":
        _moved(lambda: _bracelet_half(92, clasp=True), (-13.5, -58, 0))
        _moved(lambda: _bracelet_half(115), (13.5, -58, 0))
        return
    _moved(lambda: _long_half(spec), (-14, -60, 0))
    _moved(lambda: _short_half(spec), (14, -28, 0))


def _bracelet_half(length, clasp=False):
    bracelet(laid_path(length), 20)
    if clasp:
        plate = rounded(rectangle(17.6, 27), 1.2, closed=True)
        lid = extrude("clasp", plate, -1.2, 2.0, brushed("steel"), bevel=0.45)
        lid.location.y = length + 11.5


def _long_half(spec):
    path = laid_path(120)
    strap("strap", path, 20, spec, taper=0.84, pointed=True)
    holes(path, [62 + 7 * i for i in range(7)], 1.12)


def _short_half(spec):
    path = laid_path(76)
    strap("strap", path, 20, spec, taper=0.88)
    buckle(75, 0.6, 17.6, "steel")
    for distance in (69, 57):
        keeper(path, distance, 17.6, 2.6, plain_skin(spec))


def _moved(build, location):
    before = set(bpy.data.objects)
    build()
    for obj in set(bpy.data.objects) - before:
        obj.location.x += location[0]
        obj.location.y += location[1]
