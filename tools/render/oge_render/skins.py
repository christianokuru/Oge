"""Strap surfaces. UVs are in millimetres: x across the strap, y along it."""

from .materials import Nodes, linear


def leather(spec):
    n = Nodes(f"leather {spec['colour']}")
    uv = n.add("TexCoord").outputs["UV"]
    wobble = n.add("TexNoise", {"Scale": 1.6, "Vector": uv, "Detail": 4.0}).outputs["Color"]
    warped = n.add("VectorMath", {0: uv, 1: wobble}, operation="ADD").outputs[0]
    pebbles = n.add("TexVoronoi", {"Scale": 2.6, "Vector": warped}, feature="DISTANCE_TO_EDGE").outputs[0]
    creases = n.add("MapRange", {"Value": pebbles, "From Max": 0.42}).outputs[0]
    pores = n.noise(5.0, uv, detail=5)
    cloud = n.noise(0.09, uv, detail=3)

    deep, light = linear(spec["colour"]), linear(spec.get("light", spec["colour"]))
    tone = n.add("MixRGB", {0: cloud, 1: deep, 2: light}).outputs[0]
    worn = n.add("MapRange", {"Value": creases, "To Min": 0.9, "To Max": 1.0}).outputs[0]
    shaded = n.add("MixRGB", {0: 1.0, 1: tone, 2: worn}, blend_type="MULTIPLY").outputs[0]
    rough = n.add("MapRange", {"Value": pores, "To Min": 0.42, "To Max": 0.62}).outputs[0]
    n.set(Base_Color=shaded, Roughness=rough, Specular_IOR_Level=0.4)
    n.bump(n.math("ADD", creases, n.math("MULTIPLY", pores, 0.9)), 0.34, 0.08)
    return n.material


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
    shade = n.add("MapRange", {"Value": height, "To Min": 0.45, "To Max": 1.1}).outputs[0]
    mottled = n.math(
        "MULTIPLY",
        shade,
        n.add(
            "MapRange",
            {
                "Value": n.noise(2.2, n.add("TexCoord").outputs["UV"]),
                "To Min": 0.8,
                "To Max": 1.2,
            },
        ).outputs[0],
    )
    n.set(Base_Color=n.add("MixRGB", {0: 1.0, 1: colour, 2: mottled}, blend_type="MULTIPLY").outputs[0])
    n.set(Roughness=0.85, Sheen_Weight=0.15, Specular_IOR_Level=0.2)
    n.bump(height, 0.7, 0.14)
    return n.material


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
