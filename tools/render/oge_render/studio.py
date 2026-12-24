"""Render settings, softboxes and the shadow floor."""

import bpy
from mathutils import Vector

from .materials import glow, linear

SOFTBOXES = {  # name: (position, width, height, power, warmth)
    "key": ((-210, 190, 330), 190, 240, 1.0, "#fffaf2"),
    "side": ((330, 40, 150), 70, 330, 0.55, "#fafbff"),
    "rim": ((-60, -340, 130), 330, 50, 0.4, "#ffffff"),
    "back": ((40, 350, 90), 300, 40, 0.35, "#ffffff"),
}


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def settings(width, height, samples, transparent=True, fine=False):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.render.resolution_x, scene.render.resolution_y = width, height
    scene.render.film_transparent = transparent
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    cycles = scene.cycles
    cycles.samples = samples
    cycles.use_light_tree = False
    cycles.use_adaptive_sampling = True
    cycles.adaptive_threshold = 0.015
    cycles.use_denoising = True
    cycles.denoiser = "OPENIMAGEDENOISE"
    cycles.max_bounces = 7
    cycles.transparent_max_bounces = 12
    cycles.caustics_reflective = cycles.caustics_refractive = False
    cycles.sample_clamp_indirect = 6
    if fine:  # keeps leather grain and hairlines that the denoiser would smooth away
        cycles.adaptive_threshold, cycles.max_bounces, cycles.sample_clamp_indirect = 0.006, 10, 10
        cycles.denoising_input_passes, cycles.denoising_prefilter = "RGB_ALBEDO_NORMAL", "ACCURATE"


def world(stops, strength=1.0):
    """Reflection card: brightness by height, so metal sees light and dark bands."""
    scene = bpy.context.scene
    scene.world = bpy.data.worlds.new("card")
    scene.world.use_nodes = True
    tree = scene.world.node_tree
    direction = tree.nodes.new("ShaderNodeTexCoord").outputs["Generated"]
    split = tree.nodes.new("ShaderNodeSeparateXYZ")
    ramp = tree.nodes.new("ShaderNodeValToRGB")
    tree.links.new(direction, split.inputs[0])
    tree.links.new(split.outputs[2], ramp.inputs[0])
    tree.links.new(ramp.outputs[0], tree.nodes["Background"].inputs[0])
    tree.nodes["Background"].inputs[1].default_value = strength
    points = ramp.color_ramp.elements
    for i, (at, value) in enumerate(stops):
        point = points[i] if i < 2 else points.new(at)
        point.position = at
        point.color = (value, value, value, 1)


def softboxes(power=2.7, only=None):
    for name, (position, width, height, strength, colour) in SOFTBOXES.items():
        if only and name not in only:
            continue
        area_light(name, position, width, height, strength * power, colour)


def reflection_card(view=(0, 0, 1), sweep=((-50, 70, 0), 1.5), height=190, size=420, spread=80):
    """Close overhead card seen only in reflections; near enough to fall off across the watch.

    It is centred where a camera looking along `view` sees it mirrored in the dial plane.
    `sweep` offsets and scales a small light on the dial alone, which draws the sunburst.
    """
    centre = Vector((-view[0] / view[2], -view[1] / view[2], 1)) * height
    bpy.ops.mesh.primitive_plane_add(size=size, location=centre)
    card = bpy.context.object
    card.name = "card"
    card.data.materials.append(glow(1.35, 0.16, spread))
    card.visible_camera = card.visible_diffuse = card.visible_shadow = False
    dial, crystal = (bpy.data.objects.get(name) for name in ("dial", "crystal"))
    if not dial:
        return
    link_light(card, [dial, crystal], "EXCLUDE")
    offset, strength = sweep
    light = area_light("dial sweep", centre * 2.1 + Vector(offset), 70, 70, strength)
    link_light(light, [dial], "INCLUDE")


def area_light(name, position, width, height, radiance, colour="#ffffff", target=(0, 0, 0)):
    light = bpy.data.lights.new(name, "AREA")
    light.shape = "RECTANGLE"
    light.size, light.size_y = width, height
    light.energy = radiance * width * height * 12
    light.color = linear(colour)[:3]
    obj = bpy.data.objects.new(name, light)
    bpy.context.collection.objects.link(obj)
    obj.location = position
    aim(obj, target)
    obj.visible_camera = False
    return obj


def aim(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def shadow_catcher(depth, up=(0, 0, 1), fill=1.6, size=900):
    """Invisible floor. It sees one softbox and an unshadowed fill, so the shadow stays clean."""
    bpy.ops.mesh.primitive_plane_add(size=size, location=Vector(up) * depth)
    plane = bpy.context.object
    plane.rotation_euler = Vector(up).to_track_quat("Z", "Y").to_euler()
    plane.name = "floor"
    plane.is_shadow_catcher = True
    plane.visible_glossy = plane.visible_diffuse = False
    for obj in bpy.context.scene.objects:
        # A light already kept to some objects never reaches the floor.
        if obj.type == "LIGHT" and obj.name != "key" and not obj.light_linking.receiver_collection:
            link_light(obj, [plane], "EXCLUDE")
    lift = area_light("floor fill", Vector(up) * (depth + 450), 200, 200, fill)
    lift.data.use_shadow = False
    link_light(lift, [plane], "INCLUDE")


def link_light(light, subjects, state):
    """Restrict a light to some objects (INCLUDE) or keep it off them (EXCLUDE)."""
    receivers = bpy.data.collections.new(f"{light.name} receivers")
    for i, obj in enumerate(subjects):
        receivers.objects.link(obj)
        receivers.collection_objects[i].light_linking.link_state = state
    light.light_linking.receiver_collection = receivers


def render(path):
    """Subject and shadow separately: the shadow is soft, so a small quick pass is enough."""
    scene = bpy.context.scene
    floor = scene.objects.get("floor")
    if floor:
        floor.hide_render = True
    _write(path)
    if not floor or scene.render.use_border:
        return
    floor.hide_render = False
    for obj in scene.objects:
        obj.visible_camera = obj == floor
    scene.render.resolution_percentage = 25
    scene.cycles.samples = 48
    _write(path.with_name(f"{path.stem}-shadow.png"))


def _write(path):
    bpy.context.scene.render.filepath = str(path.resolve())
    bpy.ops.render.render(write_still=True)
