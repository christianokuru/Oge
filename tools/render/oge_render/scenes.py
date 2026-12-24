"""Editorial still lifes: opaque, landscape, one flat colour and a hard sun."""

from math import radians

import bpy
from mathutils import Vector

from . import framing, studio
from .geometry import add_mesh, extrude, frame, rectangle, rounded
from .materials import Nodes, linear, paint
from .shots import CARD
from .watch import watch


def stage(size, samples, sun, power=0.8):
    studio.settings(*size, samples, transparent=False)
    studio.world(CARD, strength=1.15)
    studio.softboxes(power)
    glass = [obj for obj in bpy.data.objects if obj.name.startswith("crystal")]
    for name in studio.SOFTBOXES:
        studio.link_light(bpy.data.objects[name], glass, "EXCLUDE")
    light = bpy.data.lights.new("sun", "SUN")
    light.energy = 3.0
    light.angle = radians(1.1)
    light.color = linear("#fff3e2")[:3]
    obj = bpy.data.objects.new("sun", light)
    bpy.context.collection.objects.link(obj)
    obj.location = Vector(sun) * 100
    studio.aim(obj, (0, 0, 0))


def paper(colour):
    """Seamless background paper: matte, with the faintest tooth."""
    n = Nodes(f"paper {colour}")
    n.set(Base_Color=linear(colour), Roughness=0.95, Specular_IOR_Level=0.1)
    n.bump(n.noise(1.2, n.add("TexCoord").outputs["Object"], detail=6), 0.05, 0.1)
    return n.material


def table(z, colour):
    bpy.ops.mesh.primitive_plane_add(size=3000, location=(0, 0, z))
    bpy.context.object.data.materials.append(paper(colour))


def put(slug, x, y, turn, floor=0.0, **pose):
    subject = watch(slug, **pose)
    subject.location = (x, y, floor)
    subject.rotation_euler.z = radians(turn)
    return subject


def still_range(size, samples):
    """Five watches in a loose diagonal, straps running out of frame."""
    line = [
        ("marina-lagoon", -106, 16),
        ("balogun-danfo", -53, -12),
        ("broad-street-oxblood", 0, 12),
        ("marina-laterite", 52, -14),
        ("balogun-indigo", 106, 12),
    ]
    for slug, x, y in line:
        put(slug, x, y, -14, floor=6.4, pose="open")
    table(0, "#E9B7C0")
    stage(size, samples, (-0.62, 0.5, 0.62))
    framing.frame_height(framing.camera((0, -0.08, 1)), 170)


def still_gift(size, samples):
    """An open box, the watch on its cushion, a blank card beside it."""
    board, felt, stock = paint("#efede8", 0.85), paint("#cfcac0", 0.95), paint("#fbfbf8", 0.8)
    outer, inner = rectangle(100, 100, 1.2), rectangle(94, 94, 0.6)
    frame("box", outer, inner, 0, 44, board, bevel=0.5)
    extrude("box floor", inner, 0, 2, board)
    section = rounded(rectangle(38, 48), 17, 12, closed=True)
    cushion = extrude("cushion", section, -45, 45, felt, bevel=5)
    cushion.rotation_euler = (0, radians(90), 0)
    cushion.location.z = 26
    put("marina-salt", 0, 0, 0, floor=50.6, reach=9)

    lid = extrude("lid", rectangle(103, 103, 1.4), 0, 22, board, bevel=0.7)
    lid.location = (-122, 52, 0)
    lid.rotation_euler.z = radians(14)
    card = extrude("card", rectangle(84, 56), 0, 0.5, stock, bevel=0.1)
    card.location = (-108, -46, 0.1)
    card.rotation_euler.z = radians(-9)
    table(0, "#1F4E52")
    stage(size, samples, (-0.6, 0.4, 0.8))
    framing.frame_height(framing.camera((0.1, -0.55, 1), target=(-32, -1, 18), distance=760, roll=-7), 156, 760)


def still_pair(size, samples):
    """Two Broad Streets standing side by side, turned towards each other."""
    for slug, x, z, turn in (("broad-street-ivory", -25, 0, 26), ("broad-street-oxblood", 28, 14, -28)):
        subject = watch(slug, reach=9)
        subject.location = (x, 0, z)
        subject.rotation_euler.y = radians(turn)
    floor = framing.half_height(subject) + 0.1
    sweep = rounded([(700, -floor), (-420, -floor, 160), (-420, 900)], 160, 24)
    n = len(sweep)
    verts = [(x, y, z) for x in (-1500, 1500) for z, y in sweep]
    add_mesh("backdrop", verts, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], paper("#BFD3DC"))
    stage(size, samples, (-0.5, 0.75, 0.95))
    framing.frame_height(framing.camera((0.04, 0.2, 1), target=(4, -2, -6), up="Y"), 78)


SCENES = {"still-range": still_range, "still-gift": still_gift, "still-pair": still_pair}
