"""Strap surfaces. UVs are in millimetres: x across the strap, y along it."""

from . import stitches
from .materials import Nodes, linear

TILE = 34  # millimetres one copy of the leather scan covers


def leather(spec, shape=None):
    """Scanned grain and shine, tinted. `shape` is (width, length, taper, last hole) of a stitched strap."""
    n = Nodes(f"leather {spec['colour']}")
    uv = n.add("TexCoord").outputs["UV"]
    grain, relief, gloss = _scanned(n, uv)
    deep, light = linear(spec["colour"]), linear(spec.get("light", spec["colour"]))
    tone = n.add("MixRGB", {0: n.remap(n.noise(0.13, uv), 0, 1, 0.36, 0.66), 1: deep, 2: light}).outputs[0]
    shade = n.remap(grain, 1.3, 3.0, 0.01, 0.05)
    folds = n.noise(1.0, n.add("Mapping", {"Vector": uv, "Scale": (0.06, 0.5, 1)}).outputs[0], detail=2)
    form = n.math("MULTIPLY", folds, 0.35)
    if shape:
        pinch, burnish = _worked(n, uv, *shape)
        shade = n.math("MULTIPLY", shade, burnish)
        form = n.math("ADD", form, n.math("MULTIPLY", pinch, 0.32))
    n.set(Base_Color=n.add("MixRGB", {0: 1.0, 1: tone, 2: shade}, blend_type="MULTIPLY").outputs[0])
    n.set(Roughness=n.remap(gloss, 0.24, 0.66, 0.34, 0.62), Specular_IOR_Level=0.75)
    n.set(Coat_Weight=0.15, Coat_Roughness=0.3)
    bent = n.add("Bump", {"Height": form, "Strength": 0.9, "Distance": 1.0}).outputs[0]
    fine = n.add("Bump", {"Height": relief, "Strength": 1.0, "Distance": 1.1, "Normal": bent}).outputs[0]
    n.set(Normal=fine)
    return n.material


def _scanned(n, uv):
    """Colour, height and shine. The cut end has no length of its own, so there the scan follows z."""
    flat = n.add("SeparateXYZ", {"Vector": uv}).outputs
    z = n.add("SeparateXYZ", {"Vector": n.add("TexCoord").outputs["Object"]}).outputs[2]
    along = n.math("ADD", flat[1], n.math("MULTIPLY", n.math("LESS_THAN", flat[1], 0.01), z))
    spot = n.add("CombineXYZ", {"X": flat[0], "Y": along}).outputs[0]
    inputs = {"Vector": spot, "Location": (0.31, 0.17, 0), "Scale": (1 / TILE, 1 / TILE, 1)}
    at = n.add("Mapping", inputs).outputs[0]
    colour = n.add("RGBToBW", {0: n.scan("leather-colour.jpg", at, colour=True)}).outputs[0]
    return colour, n.scan("leather-relief.jpg", at), n.scan("leather-gloss.jpg", at)


def _worked(n, uv, width, length, taper, last):
    """What the maker did: leather pulled down at each needle hole, and edges darkened."""
    seam = stitches.LEATHER
    x, y = n.add("SeparateXYZ", {"Vector": uv}).outputs[:2]
    narrowing = n.remap(y, 1.0, taper, 0, length * 0.8)
    half = n.math("MULTIPLY", narrowing, width / 2)
    share = n.math("DIVIDE", n.math("ABSOLUTE", x), half)
    along = n.math("MODULO", n.math("SUBTRACT", y, stitches.FIRST), seam["pitch"])
    ends = [n.math("ABSOLUTE", n.math("SUBTRACT", along, end)) for end in (0, seam["length"], seam["pitch"])]
    near = n.math("MINIMUM", n.math("MINIMUM", *ends[:2]), ends[2])
    aside = n.math("MULTIPLY", n.math("SUBTRACT", share, seam["inset"]), half)
    hole = n.math("SQRT", n.math("ADD", n.math("POWER", near, 2), n.math("MULTIPLY", aside, aside)))
    hole = n.math("ADD", hole, n.math("GREATER_THAN", y, last + 0.5))  # none past the end of the row
    pinch = n.remap(hole, 0, 1, 0.1, 1.0, smooth=True)
    dirt = n.remap(hole, 0.4, 1, 0.15, 0.6, smooth=True)
    return pinch, n.math("MULTIPLY", dirt, n.remap(share, 1, 0.42, 0.9, 1.0, smooth=True))


def canvas(spec, width):
    """Plain weave: warp and weft rise in turn. An optional stripe follows the warp."""
    n = Nodes(f"canvas {spec['colour']}")
    split = n.add("SeparateXYZ", {"Vector": n.add("TexCoord").outputs["UV"]})
    x, y = split.outputs[0], split.outputs[1]
    pitch = 0.52
    u, v = n.math("DIVIDE", x, pitch), n.math("DIVIDE", y, pitch)
    over = n.math("MODULO", n.math("ADD", n.math("FLOOR", u), n.math("FLOOR", v)), 2.0)
    over = n.math("ABSOLUTE", over)
    warp = _thread(n, u, v)
    weft = _thread(n, v, u)
    height = n.add("Mix", {"Factor": over, "A": warp, "B": weft}).outputs[0]

    colour = _striped(n, x, width, spec) if "stripe" in spec else linear(spec["colour"])
    shade = n.remap(height, 0.45, 1.1)
    yarn = n.add("Mix", {"Factor": over, "A": _yarn(n, u, v), "B": _yarn(n, v, u)}).outputs[0]
    shade = n.math("MULTIPLY", shade, yarn)
    uv = n.add("TexCoord").outputs["UV"]
    mottled = n.math("MULTIPLY", shade, n.remap(n.noise(2.2, uv), 0.8, 1.2))
    n.set(Base_Color=n.add("MixRGB", {0: 1.0, 1: colour, 2: mottled}, blend_type="MULTIPLY").outputs[0])
    n.set(Roughness=0.85, Sheen_Weight=0.15, Specular_IOR_Level=0.2)
    n.bump(n.math("ADD", height, n.math("MULTIPLY", n.noise(14, uv, detail=3), 0.35)), 0.8, 0.14)
    return n.material


def _yarn(n, across, along):
    """No two yarns take dye alike, and each one thickens and thins along its length."""
    strand = n.math("FLOOR", across)
    dye = n.add("TexWhiteNoise", {"W": strand}, noise_dimensions="1D").outputs["Value"]
    line = {"X": n.math("MULTIPLY", strand, 7.3), "Y": n.math("MULTIPLY", along, 0.12)}
    slub = n.noise(1.0, n.add("CombineXYZ", line).outputs[0])
    return n.math("ADD", n.remap(dye, 0.68, 0.84), n.remap(slub, 0.18, 0.5, 0.3, 0.7))


def _thread(n, across, along):
    """Rounded across the thread, bowed along it."""
    hump = n.math("ABSOLUTE", n.math("SINE", n.math("MULTIPLY", across, 3.14159)))
    bow = n.math("ABSOLUTE", n.math("SINE", n.math("MULTIPLY", along, 3.14159)))
    return n.math("MULTIPLY", n.math("POWER", hump, 0.6), n.math("ADD", 0.45, n.math("MULTIPLY", bow, 0.55)))


def _striped(n, x, width, spec):
    """The danfo livery: a painted band with two thin lines in the strap colour."""
    base, stripe = linear(spec["colour"]), linear(spec["stripe"])
    off = n.math("ABSOLUTE", x)
    band = n.math("LESS_THAN", off, width * 0.17)
    line = n.math("COMPARE", off, width * 0.075)
    line.node.inputs[2].default_value = width * 0.02
    mask = n.math("MULTIPLY", band, n.math("SUBTRACT", 1.0, line))
    return n.add("MixRGB", {0: mask, 1: base, 2: stripe}).outputs[0]
