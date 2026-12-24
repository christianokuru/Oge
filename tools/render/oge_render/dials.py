"""Dial furniture: applied markers, printed tracks, numerals and the wordmark."""

from math import cos, pi, sin, tau

from .fonts import NUMERAL, WORDMARK
from .geometry import add_mesh, boxes, extrude, frame, lathe, rectangle, rounded, text
from .materials import dial, paint, polished

PRINT_Z = 0.02


def on_dial(hour, radius):
    angle = tau * hour / 12
    return radius * sin(angle), radius * cos(angle), -angle


def track(radius, material, long=1.1, short=0.7, thick=0.11, count=60, skip=()):
    """Printed ticks, with every fifth one longer."""
    items = []
    for i in range(count):
        if i in skip:
            continue
        major = i % 5 == 0
        length = long if major else short
        x, y, angle = on_dial(i * 12 / count, radius - length / 2)
        items.append((x, y, angle, thick * (1.7 if major else 1), length, 0.012))
    return boxes("track", items, material, PRINT_Z)


def baton(hour, inner, outer, width, material, double=False):
    """Applied marker: a faceted bar standing 0.55 mm proud of the dial."""
    length = outer - inner
    for offset in (-width * 0.62, width * 0.62) if double else (0,):
        w, h, half = width / 2, 0.55, length / 2
        verts = [(-w, -half, 0), (w, -half, 0), (w, half, 0), (-w, half, 0)]
        verts += [(-w, -half, h * 0.6), (w, -half, h * 0.6), (w, half, h * 0.6), (-w, half, h * 0.6)]
        verts += [(0, -half + w * 0.8, h), (0, half - w * 0.8, h)]
        faces = [
            (0, 1, 5, 4),
            (2, 3, 7, 6),
            (1, 2, 6, 5),
            (3, 0, 4, 7),
            (4, 5, 8),
            (5, 6, 9, 8),
            (6, 7, 9),
            (7, 4, 8, 9),
        ]
        bar = add_mesh("baton", verts, faces, material, bevel=0.04)
        x, y, angle = on_dial(hour, inner + half)
        bar.location = (x + offset * cos(angle), y + offset * sin(angle), 0)
        bar.rotation_euler.z = angle


def lume_block(hour, inner, outer, width, metal, lume):
    """Applied frame with a lume fill."""
    length = outer - inner
    x, y, angle = on_dial(hour, inner + length / 2)
    outside, inside = rectangle(width, length, 0.12), rectangle(width - 0.42, length - 0.42, 0.06)
    parts = [
        frame("marker", outside, inside, 0, 0.5, metal, bevel=0.06),
        extrude("marker lume", inside, 0, 0.4, lume),
    ]
    for part in parts:
        part.location = (x, y, 0)
        part.rotation_euler.z = angle


def wordmark(y, size, material):
    return text("wordmark", "Ogè", WORDMARK, size, (0, y, PRINT_Z), material, spacing=1.0)


def marina(spec, radius):
    metal, ink = polished(spec["metal"]), paint(spec["print"])
    lathe("dial", [(0, 0), (radius, 0)], dial(spec["dial"], spec["finish"]))
    for hour in range(12):
        baton(hour, radius * 0.7, radius * 0.92, 0.62, metal, double=hour == 0)
    track(radius * 0.985, ink, long=0.55, short=0.55, thick=0.08)
    wordmark(radius * 0.42, 3.9, ink)


def third_mainland(spec, radius):
    metal, ink, lume = polished(spec["metal"]), paint(spec["print"]), paint(spec["lume"], 0.7)
    lathe("dial", [(0, 0), (radius, 0)], dial(spec["dial"], spec["finish"]))
    for hour in range(12):
        if hour == 3:
            continue
        inner = 0.64 if hour % 3 == 0 else 0.7
        lume_block(hour, radius * inner, radius * 0.9, 1.7 if hour % 3 == 0 else 1.25, metal, lume)
    track(radius * 0.985, ink, long=0.8, short=0.8, thick=0.1, skip=range(12, 19))
    wordmark(radius * 0.42, 3.6, ink)
    date_window(radius * 0.76, "24", metal)


def date_window(x, day, metal):
    outside = [(a + x, b) for a, b in rectangle(3.7, 2.9, 0.25)]
    inside = [(a + x, b) for a, b in rectangle(3.0, 2.2, 0.12)]
    frame("date frame", outside, inside, 0.0, 0.3, metal, bevel=0.07)
    extrude("date disc", inside, 0.0, 0.03, paint("#F4F4F0"))
    text("date", day, NUMERAL, 2.3, (x, -0.03, 0.045), paint("#11110F"))


def balogun(spec, radius):
    ink = paint(spec["print"], 0.6)
    lathe("dial", [(0, 0), (radius, 0)], dial(spec["dial"], spec["finish"]))
    track(radius * 0.975, ink, long=1.15, short=0.8, thick=0.13)
    for hour in range(1, 13):
        x, y, _ = on_dial(hour, radius * 0.71)
        text("numeral", str(hour), NUMERAL, 6.0, (x, y, PRINT_Z), ink, extrude_by=0.03, spacing=0.94)
    wordmark(radius * 0.36, 3.0, ink)


def broad_street(spec, width, height):
    metal, ink = polished(spec["metal"]), paint(spec["print"])
    extrude("dial", rectangle(width, height), -0.4, 0.0, dial(spec["dial"], spec["finish"]))
    x, y = width / 2 - 1.1, height / 2 - 1.1
    ticks = []
    for minute in range(60):
        angle = tau * minute / 60
        s, c = sin(angle), cos(angle)
        reach = min(x / abs(s) if abs(s) > 1e-6 else 1e9, y / abs(c) if abs(c) > 1e-6 else 1e9)
        flat = reach * abs(s) > x - 1e-6
        turn = pi / 2 if flat else 0
        px, py = reach * s, reach * c
        if minute % 5:
            ticks.append((px, py, turn, 0.09, 0.55, 0.012))
    boxes("track", ticks, ink, PRINT_Z)
    for hour in range(12):
        tank_marker(hour, x - 0.1, y - 0.1, metal)
    wordmark(height * 0.2, 3.3, ink)


def tank_marker(hour, x, y, metal):
    """Batons on a rectangular chapter: they follow the sides, not the radius."""
    angle = tau * hour / 12
    s, c = sin(angle), cos(angle)
    length = 3.0 if hour % 3 == 0 else 1.9
    if abs(s) * y > abs(c) * x:
        px, py, turn = x * (1 if s > 0 else -1), x * c / abs(s), pi / 2
        px -= (length / 2 - 0.3) * (1 if s > 0 else -1)
    else:
        px, py, turn = y * s / abs(c), y * (1 if c > 0 else -1), 0
        py -= (length / 2 - 0.3) * (1 if c > 0 else -1)
    outline = rounded(rectangle(0.55, length), 0.08, closed=True)
    bar = extrude("baton", outline, 0, 0.45, metal, bevel=0.12)
    bar.location = (px, py, 0)
    bar.rotation_euler.z = turn
