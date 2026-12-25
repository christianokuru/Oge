"""Cycles materials: metals, dials, lume, print and crystal."""

import bpy

from .fonts import WORK

SCANS = WORK / "scans"  # written by fetch_scans.py
METALS = {
    "steel": ("#d9d9d8", 1.0),
    "gold": ("#edc68c", 1.0),
    "black": ("#4d4a47", 1.0),
}


def linear(hex_colour):
    channels = [int(hex_colour[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels], 1.0)


class Nodes:
    """Thin helper so node graphs read as one line per node."""

    def __init__(self, name):
        self.material = bpy.data.materials.new(name)
        self.material.use_nodes = True
        self.tree = self.material.node_tree
        self.shader = self.tree.nodes["Principled BSDF"]

    @classmethod
    def of(cls, material):
        """More nodes for a material that is already built."""
        nodes = cls.__new__(cls)
        nodes.material, nodes.tree = material, material.node_tree
        return nodes

    def add(self, kind, inputs=None, **settings):
        node = self.tree.nodes.new(f"ShaderNode{kind}")
        for key, value in settings.items():
            setattr(node, key, value)
        for key, value in (inputs or {}).items():
            self.feed(node.inputs[key], value)
        return node

    def feed(self, socket, value):
        if isinstance(value, bpy.types.NodeSocket):
            self.tree.links.new(value, socket)
        else:
            socket.default_value = value

    def set(self, **inputs):
        for key, value in inputs.items():
            self.feed(self.shader.inputs[key.replace("_", " ")], value)

    def math(self, operation, a, b=0.0):
        return self.add("Math", {0: a, 1: b}, operation=operation).outputs[0]

    def bump(self, height, strength, distance):
        node = self.add("Bump", {"Height": height, "Strength": strength, "Distance": distance})
        self.set(Normal=node.outputs[0])

    def noise(self, scale, vector, detail=4.0):
        inputs = {"Scale": scale, "Detail": detail, "Vector": vector}
        return self.add("TexNoise", inputs).outputs[0]

    def remap(self, value, low, high, start=0.0, stop=1.0, smooth=False):
        """Stretch start..stop over low..high, clamped at both ends."""
        inputs = {"Value": value, "From Min": start, "From Max": stop, "To Min": low, "To Max": high}
        return self.add("MapRange", inputs, interpolation_type="SMOOTHSTEP" if smooth else "LINEAR").outputs[0]

    def scan(self, name, vector, colour=False):
        node = self.add("TexImage", {"Vector": vector})
        node.image = bpy.data.images.load(str(SCANS / name), check_existing=True)
        node.image.colorspace_settings.name = "sRGB" if colour else "Non-Color"
        return node.outputs[0]


def polished(metal):
    """A mirror that has been handled: hairlines in two directions and faint smudges."""
    colour, metallic = METALS[metal]
    n = Nodes(f"{metal} polished")
    position = n.add("TexCoord").outputs["Object"]
    lines = []
    for turn in (0.5, -1.1):
        inputs = {"Vector": position, "Rotation": (0, 0, turn), "Scale": (14, 0.35, 14)}
        along = n.add("Mapping", inputs).outputs[0]
        lines.append(n.remap(n.noise(1.0, along, detail=3), 0, 1, 0.63, 0.7))
    hair = n.math("MAXIMUM", *lines)
    smudge = n.remap(n.noise(0.16, position, detail=3), 0, 0.05, 0.42, 0.68)
    clean = n.math("ADD", smudge, 0.155 if metal == "black" else 0.055)
    n.set(Base_Color=linear(colour), Metallic=metallic)
    n.set(Roughness=n.math("ADD", clean, n.math("MULTIPLY", hair, 0.07)))
    n.bump(hair, 0.03, 0.003)
    return n.material


def brushed(metal, direction="linear"):
    """Fine satin grain. Radial grain is for lathed faces, linear runs along y."""
    colour, metallic = METALS[metal]
    n = Nodes(f"{metal} brushed {direction}")
    position = n.add("TexCoord").outputs["Object"]
    if direction == "radial":
        tangent = n.add("Tangent", direction_type="RADIAL", axis="Z").outputs[0]
        stretch = _polar(n, position, 1.2, 60)
    else:
        tangent = n.add("CombineXYZ", {"Y": 1.0}).outputs[0]
        stretch = n.add("Mapping", {"Vector": position, "Scale": (26, 0.5, 26)}).outputs[0]
    grain = n.noise(1.0, stretch)
    rough = n.add("MapRange", {"Value": grain, "To Min": 0.22, "To Max": 0.4}).outputs[0]
    n.set(Base_Color=linear(colour), Metallic=metallic, Roughness=rough, Anisotropic=0.6, Tangent=tangent)
    n.bump(grain, 0.12, 0.02)
    return n.material


def _polar(n, position, across, around):
    """(angle, radius) coordinates, for grain that follows a circle or a ray."""
    split = n.add("SeparateXYZ", {"Vector": position})
    x, y = split.outputs[0], split.outputs[1]
    angle = n.math("ARCTAN2", y, x)
    radius = n.add("VectorMath", {0: position}, operation="LENGTH").outputs["Value"]
    inputs = {"X": n.math("MULTIPLY", angle, across), "Y": n.math("MULTIPLY", radius, around)}
    return n.add("CombineXYZ", inputs).outputs[0]


def dial(colour, finish):
    n = Nodes(f"dial {colour}")
    position = n.add("TexCoord").outputs["Object"]
    base = linear(colour)
    if finish in ("sunburst", "brushed"):
        n.set(Coat_Weight=0.35, Coat_Roughness=0.08)
    if finish == "sunburst":
        rays = n.noise(1.0, _polar(n, position, 70, 0.05), detail=6)
        tangent = n.add("Tangent", direction_type="RADIAL", axis="Z").outputs[0]
        rough = n.add("MapRange", {"Value": rays, "To Min": 0.3, "To Max": 0.46}).outputs[0]
        n.set(Base_Color=base, Metallic=0.6, Roughness=rough, Tangent=tangent)
        n.set(Anisotropic=0.75, Anisotropic_Rotation=0.25)
        n.bump(rays, 0.1, 0.02)
        return n.material
    if finish == "brushed":
        lines = n.add("Mapping", {"Vector": position, "Scale": (22, 0.25, 1)}).outputs[0]
        grain = n.noise(1.0, lines, detail=5)
        n.set(Base_Color=base, Metallic=0.6, Roughness=0.36)
        n.bump(grain, 0.16, 0.02)
        return n.material
    grain = n.noise(9.0, position, detail=2)
    n.set(Base_Color=base, Metallic=0.0, Roughness=0.55)
    n.bump(grain, 0.16 if finish == "grain" else 0.06, 0.03)
    return n.material


def glow(centre, edge, spread):
    """Emissive card, bright towards its upper left, so flat metal picks up a gradient."""
    n = Nodes("glow")
    split = n.add("SeparateXYZ", {"Vector": n.add("TexCoord").outputs["Object"]})
    slope = n.math("SUBTRACT", split.outputs[1], split.outputs[0])
    level = n.add(
        "MapRange", {"Value": slope, "From Min": -spread, "From Max": spread, "To Min": edge, "To Max": centre}
    )
    level.interpolation_type = "SMOOTHSTEP"
    emission = n.add("Emission", {"Strength": level.outputs[0]})
    n.tree.links.new(emission.outputs[0], n.tree.nodes["Material Output"].inputs[0])
    return n.material


def paint(colour, roughness=0.5):
    n = Nodes(f"paint {colour}")
    n.set(Base_Color=linear(colour), Roughness=roughness)
    return n.material


def sheen(n):
    """How much the glass reflects. Upper faces only: from beneath, a tilted pane would act as a mirror."""
    upper = n.math("SUBTRACT", 1.0, n.add("NewGeometry").outputs["Backfacing"])
    return n.math("MULTIPLY", n.add("Fresnel", {"IOR": 1.62}).outputs[0], upper)


def crystal():
    """Sapphire you can see: clear in the middle, reflecting more towards the edge."""
    n = Nodes("crystal")
    clear = n.add("BsdfTransparent", {"Color": (0.985, 0.992, 0.99, 1)}).outputs[0]
    shine = n.add("BsdfGlossy", {"Color": (0.86, 0.92, 1, 1), "Roughness": 0.012}).outputs[0]
    glass = n.add("MixShader", {0: n.math("MULTIPLY", sheen(n), 0.85), 1: clear, 2: shine})
    n.tree.links.new(glass.outputs[0], n.tree.nodes["Material Output"].inputs[0])
    return n.material
