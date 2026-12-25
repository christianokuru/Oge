"""Round and rectangular cases, crowns, crystals and casebacks."""

from math import pi

from .fonts import WORDMARK
from .geometry import add_mesh, extrude, frame, gear, lathe, rectangle, rounded, text
from .materials import brushed, crystal, dial, paint, polished

ENGRAVING = "06:42 · Lagos"


def round_case(spec, m):
    """Mid-case, bezel, rehaut, lugs, crown, crystal and back for a round watch."""
    metal, r, dial_r = spec["metal"], m["radius"], m["dial"]
    satin, bright = brushed(metal, "radial"), polished(metal)
    top, bottom, bezel = m["top"], -m["body"], m["bezel"]
    middle = [(r - 2.4, bottom), (r - 0.5, bottom), (r, bottom + 0.9), (r, top - 0.5), (r - 0.35, top), (r - 1.2, top)]
    lathe("mid case", rounded(middle, 0.5), satin if m["satin"] else bright)
    slope = [
        (bezel + 0.05, top - 0.4),
        (bezel, top + 0.25),
        (bezel - 0.35, top + m["rise"]),
        (dial_r + 0.5, top + m["rise"]),
        (dial_r + 0.4, 0.4),
    ]
    lathe("bezel", rounded(slope, 0.28), satin if m.get("scale") else bright)
    rehaut(spec, dial_r, top + m["rise"] - 0.35)
    dome = top + m["rise"]
    glass = [
        (dial_r + 0.48, dome - 0.3),
        (dial_r + 0.42, dome + 0.15),
        (dial_r * 0.8, dome + m["dome"] * 0.62),
        (dial_r * 0.4, dome + m["dome"] * 0.94),
        (0, dome + m["dome"]),
    ]
    lathe("crystal", rounded(glass, 6, 10), crystal()).visible_shadow = False
    lugs(m, brushed(metal) if m["satin"] else bright)
    crown(r, (top + bottom) / 2 + 0.2, m["crown"], bright)
    caseback(r - 1.6, bottom, metal)


def rehaut(spec, dial_r, top):
    """Sloped inner ring between dial and crystal."""
    colour = spec.get("rehaut")
    skin = dial(colour, "matte") if colour else brushed(spec["metal"], "radial")
    lathe("rehaut", [(dial_r - 0.05, 0.0), (dial_r + 0.42, top)], skin)


def lugs(m, material):
    """Four lugs: a curved side profile, extruded and thinned towards the tip."""
    r, reach, gap = m["radius"], m["lug_reach"], m["strap"] / 2 + 0.15
    top, tip = m["top"] - 0.25, -m["body"] - 0.9
    start = ((m["dial"] + 0.9) ** 2 - gap**2) ** 0.5
    side = [
        (start, top),
        (r * 0.9, top, 5),
        (reach - 0.6, tip + 3.0, 4),
        (reach, tip + 0.6, 0.7),
        (reach - 1.1, tip, 0.7),
        (r * 0.88, -m["body"] + 0.3, 4),
        (start, -m["body"] + 0.3),
    ]
    outline = rounded(side, 0.6, 10, closed=True)
    n, thick = len(outline), m["lug_width"]
    for sx in (-1, 1):
        for sy in (-1, 1):
            verts = []
            for edge in (0, 1):
                for y, z in outline:
                    slim = max(0, (y - start) / (reach - start))
                    x = gap if edge == 0 else gap + thick * (1.25 - 0.4 * slim)
                    verts.append((sx * x, sy * y, z))
            faces = [tuple(range(n)), tuple(range(n, 2 * n))]
            faces += [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
            add_mesh("lug", verts, faces, material, bevel=0.38)


def crown(x, z, size, material):
    radius, length = size
    stem = extrude("crown stem", gear(radius * 0.6, 3, 0.0, 16), 0, 1.2, material)
    grip = extrude("crown", gear(radius, 28, radius * 0.07), 0.8, 0.8 + length, material, bevel=0.12)
    face = lathe("crown cap", rounded([(radius * 0.86, 0), (radius * 0.8, 0.35), (0, 0.5)], 0.2), material, 64)
    for part, offset in ((stem, 0), (grip, 0), (face, 0.75 + length)):
        part.rotation_euler.y = pi / 2
        part.location = (x - 0.5 + offset, 0, z)


def caseback(radius, bottom, metal):
    """Polished centre inside a satin ring, engraved below the middle."""
    bright, satin = polished(metal), brushed(metal, "radial")
    ring = [
        (radius + 0.9, bottom + 0.5),
        (radius + 0.4, bottom - 0.45),
        (radius - 2.2, bottom - 0.65),
        (radius - 2.35, bottom - 0.5),
    ]
    lathe("back ring", rounded(ring, 0.25), satin)
    lathe(
        "back", rounded([(radius - 2.3, bottom - 0.5), (radius - 2.5, bottom - 0.72), (0, bottom - 0.78)], 0.2), bright
    )
    engrave(radius * 0.235, bottom - 0.785, metal)


def engrave(size, z, metal):
    """Sample engraving. Kept as one named object so a shot can leave the back blank."""
    ink = paint("#d8d2c6" if metal == "black" else "#2f2e2c", 0.6)  # cutting black steel shows bright metal
    label = text("engraving", ENGRAVING, WORDMARK, size, (0, 0, z), ink, extrude_by=0.006, spacing=1.05)
    label.rotation_euler.y = pi


def tank_case(spec, m):
    """Rectangular case held between two vertical rails that run on into the lugs."""
    metal = spec["metal"]
    bright, satin = polished(metal), brushed(metal)
    w, h, top, body = m["width"], m["height"], m["top"], m["body"]
    rail, dial_w, dial_h = m["rail"], m["dial_width"], m["dial_height"]
    centre = (w - rail) / 2
    for sx in (-1, 1):
        side = [
            (-m["lug_reach"], -body - 0.7, 0.8),
            (-m["lug_reach"], -body + 1.6, 1.2),
            (-h / 2 + 1, top, 6),
            (h / 2 - 1, top, 6),
            (m["lug_reach"], -body + 1.6, 1.2),
            (m["lug_reach"], -body - 0.7, 0.8),
            (h / 2 - 2, -body, 4),
            (-h / 2 + 2, -body, 4),
        ]
        outline = [(-z, y) for y, z in rounded(side, 1, 12, closed=True)]
        bar = extrude("rail", outline, -rail / 2, rail / 2, bright, bevel=1.15)
        bar.rotation_euler.y = pi / 2
        bar.location.x = sx * centre
    inner = rectangle(dial_w + 0.5, dial_h + 0.5)
    outer = rectangle(w - rail * 2 + 0.3, h - 0.6)
    frame("brancard", outer, inner, -body, top - 0.25, satin, bevel=0.25)
    lip = rectangle(dial_w + 0.04, dial_h + 0.04)
    frame("rehaut", inner, lip, -0.4, top - 0.45, bright, inner_top=0.05)
    pane = rectangle(dial_w + 0.6, dial_h + 0.6, 0.3)
    extrude("crystal", pane, top - 0.5, top + 0.1, crystal(), bevel=0.3).visible_shadow = False
    crown(w / 2, (top - body) / 2, m["crown"], bright)
    extrude("back", rectangle(w - rail * 1.2, h - 2, 1.0), -body - 0.35, -body + 0.4, bright, bevel=0.25)
    engrave(3.0, -body - 0.356, metal)
