"""Lighting for the front shots: a photographed studio in the metal and a window in the glass."""

from math import radians

import bpy

from .materials import SCANS, Nodes, sheen
from .studio import area_light, link_light

FACETS = ("baton", "marker", "hour hand", "minute hand", "second hand", "hand cap")
WINDOW_HEIGHT = 176
WINDOW_SIZE = (58, 150)
VEIL = 2.7  # a browser lays layers over each other in sRGB, so added light needs this much more cover


def photographed_studio(strength=0.85, brightest=1.9, contrast=1.6):
    """Seen only in reflections. Lamps are capped so none burns out the dial, then the darks are
    deepened: black gaps between the lights are what give polished steel its shape."""
    scene = bpy.context.scene
    scene.world = bpy.data.worlds.new("studio")
    scene.world.use_nodes = True
    scene.world.cycles_visibility.diffuse = False
    nodes, links = scene.world.node_tree.nodes, scene.world.node_tree.links
    turn = nodes.new("ShaderNodeMapping")
    turn.inputs["Rotation"].default_value = (radians(90), 0, radians(270))
    photo = nodes.new("ShaderNodeTexEnvironment")
    photo.image = bpy.data.images.load(str(SCANS / "studio.hdr"))
    cap = nodes.new("ShaderNodeVectorMath")
    cap.operation = "MINIMUM"
    cap.inputs[1].default_value = (brightest,) * 3
    gamma = nodes.new("ShaderNodeGamma")
    gamma.inputs[1].default_value = contrast
    links.new(nodes.new("ShaderNodeTexCoord").outputs["Generated"], turn.inputs[0])
    links.new(turn.outputs[0], photo.inputs[0])
    links.new(photo.outputs[0], cap.inputs[0])
    links.new(cap.outputs[0], gamma.inputs[0])
    links.new(gamma.outputs[0], nodes["Background"].inputs[0])
    nodes["Background"].inputs[1].default_value = strength


def window(bulge, view=(0, 0, 1), alone=False):
    """A soft window mirrored in the crystal near 10 o'clock, for a camera looking along `view`.

    Drawn in the glass itself: a real pane would hide the softboxes from the markers and hands.
    `bulge` is the height of the glass over its radius. Flatter glass bends the view less, so the
    window moves closer to stay in sight. `alone` keeps the window and drops the rest of the glass,
    as a see-through layer to lay over moving hands.
    """
    n = Nodes.of(bpy.data.objects["crystal"].data.materials[0])
    mirrored = n.add("TexCoord").outputs["Reflection"]
    rise = n.add("SeparateXYZ", {"Vector": mirrored}).outputs[2]
    reach = n.add("VectorMath", {0: mirrored, "Scale": n.math("DIVIDE", WINDOW_HEIGHT, rise)}, operation="SCALE")
    spot = n.add("VectorMath", {0: n.add("NewGeometry").outputs["Position"], 1: reach.outputs[0]}, operation="ADD")
    away = max(40, 30 + 700 * bulge)
    x, y = (-axis / view[2] * WINDOW_HEIGHT for axis in view[:2])
    centre = (x - 0.66 * away, y + 0.75 * away, 0)
    inputs = {"Vector": spot.outputs[0], "Location": centre, "Rotation": (0, 0, radians(-42))}
    pane = n.add("Mapping", {**inputs, "Scale": (*WINDOW_SIZE, 1)}, vector_type="TEXTURE").outputs[0]
    axes = n.add("SeparateXYZ", {"Vector": pane}).outputs
    fade = [n.remap(n.math("ABSOLUTE", axis), 0, 1, 0.5, 0.36, smooth=True) for axis in (axes[0], axes[1])]
    shine = n.math("MULTIPLY", sheen(n), 1.45)
    level = n.math("MULTIPLY", n.math("MULTIPLY", *fade), shine)
    output = n.tree.nodes["Material Output"].inputs[0]
    light = n.add("Emission", {"Strength": 1.0 if alone else level})
    light.inputs["Color"].default_value = (0.95, 0.98, 1, 1)
    if alone:
        veil = {0: n.math("MULTIPLY", level, VEIL), 1: n.add("BsdfTransparent").outputs[0], 2: light.outputs[0]}
        n.tree.links.new(n.add("MixShader", veil).outputs[0], output)
        return
    glass = output.links[0].from_socket
    n.tree.links.new(n.add("AddShader", {0: glass, 1: light.outputs[0]}).outputs[0], output)


def fill():
    """The photographed room lights nothing by itself, so one lamp above brings up dial and strap."""
    area_light("overhead", (-120, 160, 420), 260, 260, 1.0)
    glint("glint left", (-330, 180, 230), 380, 1.6)
    glint("glint right", (360, -200, 130), 260, 0.5)


def glint(name, position, size, power):
    """A lamp for markers and hands alone, whose slopes are too small to catch the softboxes."""
    facets = [obj for obj in bpy.data.objects if obj.name.startswith(FACETS)]
    link_light(area_light(name, position, size, size, power), facets, "INCLUDE")
