"""Mesh helpers. One Blender unit is one millimetre; the dial sits at z = 0."""

from math import cos, pi, sin, tau

import bmesh
import bpy
from mathutils import Vector

SMOOTH_ANGLE = 0.55


def add_mesh(name, verts, faces, material, uvs=None, bevel=0.0, weld=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    if uvs:
        layer = data.uv_layers.new()
        for loop in data.loops:
            layer.data[loop.index].uv = uvs[loop.vertex_index]
    _clean(data, weld)
    data.shade_smooth()
    data.set_sharp_from_angle(angle=SMOOTH_ANGLE)
    data.materials.append(material)
    return add_object(name, data, bevel)


def add_object(name, data, bevel=0.0):
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    if bevel:
        modifier = obj.modifiers.new("bevel", "BEVEL")
        modifier.width = bevel
        modifier.segments = 3
        modifier.limit_method = "ANGLE"
        modifier.angle_limit = SMOOTH_ANGLE
        modifier.harden_normals = True
    return obj


def _clean(data, weld):
    bm = bmesh.new()
    bm.from_mesh(data)
    if weld:
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(data)
    bm.free()


def rounded(points, radius, steps=6, closed=False):
    """Round the corners of a 2D polyline. A point may carry its own radius."""
    out = []
    count = len(points)
    for i, point in enumerate(points):
        if not closed and i in (0, count - 1):
            out.append(tuple(point[:2]))
            continue
        here = Vector(point[:2])
        before = Vector(points[i - 1][:2]) - here
        after = Vector(points[(i + 1) % count][:2]) - here
        r = point[2] if len(point) > 2 else radius
        r = min(r, before.length * 0.49, after.length * 0.49)
        start = here + before.normalized() * r
        end = here + after.normalized() * r
        for k in range(steps + 1):
            t = k / steps
            p = start * (1 - t) ** 2 + here * 2 * t * (1 - t) + end * t * t
            out.append((p.x, p.y))
    return out


def lathe(name, profile, material, segments=256):
    """Spin an (r, z) profile around the z axis."""
    count = len(profile)
    verts, faces = [], []
    for s in range(segments):
        c, k = cos(tau * s / segments), sin(tau * s / segments)
        verts += [(r * c, r * k, z) for r, z in profile]
    for s in range(segments):
        a, b = s * count, ((s + 1) % segments) * count
        faces += [(a + i, b + i, b + i + 1, a + i + 1) for i in range(count - 1)]
    return add_mesh(name, verts, faces, material, weld=True)


def ring(name, inner, outer, bottom, top, material, radius=0.12):
    profile = [(inner, bottom), (inner, top), (outer, top), (outer, bottom)]
    return lathe(name, rounded(profile, radius), material)


def extrude(name, outline, bottom, top, material, bevel=0.0):
    """Extrude a closed 2D outline along z."""
    n = len(outline)
    verts = [(x, y, bottom) for x, y in outline] + [(x, y, top) for x, y in outline]
    faces = [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
    faces += [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    return add_mesh(name, verts, faces, material, bevel=bevel)


def frame(name, outer, inner, bottom, top, material, bevel=0.0, inner_top=None):
    """Extrude a closed outline with a hole. Both outlines need equal point counts."""
    n = len(outer)
    rim = top if inner_top is None else inner_top
    layers = [(outer, bottom), (outer, top), (inner, rim), (inner, bottom)]
    verts = [(x, y, z) for outline, z in layers for x, y in outline]
    faces = [
        (a * n + i, a * n + (i + 1) % n, b * n + (i + 1) % n, b * n + i)
        for a, b in ((0, 1), (1, 2), (2, 3), (3, 0))
        for i in range(n)
    ]
    return add_mesh(name, verts, faces, material, bevel=bevel)


def rectangle(width, height, radius=0.0, steps=8):
    x, y = width / 2, height / 2
    corners = [(-x, -y), (x, -y), (x, y), (-x, y)]
    return rounded(corners, radius, steps, closed=True) if radius else corners


def gear(radius, teeth, depth, steps=8):
    """Fluted outline used for crowns."""
    total = teeth * steps
    return [
        (r * cos(tau * i / total), r * sin(tau * i / total))
        for i in range(total)
        for r in [radius - depth * abs(cos(pi * i / steps)) ** 3]
    ]


def boxes(name, items, material, bottom=0.0):
    """Many flat bars in one mesh: (x, y, angle, width, length, height)."""
    verts, faces = [], []
    for x, y, angle, width, length, height in items:
        c, s = cos(angle), sin(angle)
        base = len(verts)
        for z in (bottom, bottom + height):
            for u, v in rectangle(width, length):
                verts.append((x + u * c - v * s, y + u * s + v * c, z))
        faces += [(base + 3, base + 2, base + 1, base), tuple(range(base + 4, base + 8))]
        faces += [(base + i, base + (i + 1) % 4, base + 4 + (i + 1) % 4, base + 4 + i) for i in range(4)]
    return add_mesh(name, verts, faces, material)


def text(name, body, font, size, location, material, rotation=0.0, extrude_by=0.012, spacing=1.0):
    curve = bpy.data.curves.new(name, "FONT")
    curve.body = body
    curve.font = bpy.data.fonts.load(str(font), check_existing=True)
    curve.size = size
    curve.extrude = extrude_by
    curve.space_character = spacing
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    curve.materials.append(material)
    obj = add_object(name, curve)
    obj.location = location
    obj.rotation_euler.z = rotation
    return obj
