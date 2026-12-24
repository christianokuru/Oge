"""Camera placement and automatic framing."""

from math import atan, radians

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

from .studio import aim


def camera(position, target=(0, 0, 0), distance=620, roll=0.0, up="Z"):
    """Camera on a direction from the target. `up` is the axis that points up in the picture."""
    data = bpy.data.cameras.new("camera")
    obj = bpy.data.objects.new("camera", data)
    bpy.context.collection.objects.link(obj)
    obj.location = Vector(target) + Vector(position).normalized() * distance
    aim(obj, target)
    obj.rotation_euler.rotate_axis("Z", radians(roll))
    if up == "Y":
        _stand_upright(obj)
    data.clip_end = 5000
    data.sensor_fit = "VERTICAL"
    data.sensor_height = 36
    data.lens = 200
    bpy.context.scene.camera = obj
    return obj


def _stand_upright(cam):
    """Turn the camera about its own axis until world Y is vertical in the picture."""
    back = cam.rotation_euler.to_matrix().col[2]
    right = Vector((0, 1, 0)).cross(back).normalized()
    cam.rotation_euler = Matrix((right, back.cross(right), back)).transposed().to_euler()


def frame_height(cam, millimetres, distance=620):
    """Set the lens so a subject this tall fills the frame."""
    cam.data.angle = 2 * atan(millimetres / 2 / distance)


def fit(cam, roots, fill=0.85, ignore=("crown",)):
    """Zoom and shift until the subject is centred and fills the frame, without moving."""
    scene = bpy.context.scene
    aspect = scene.render.resolution_x / scene.render.resolution_y
    for _ in range(4):
        bpy.context.view_layer.update()
        points = [
            world_to_camera_view(scene, cam, obj.matrix_world @ Vector(corner))
            for root in roots
            for obj in root.children
            if obj.type == "MESH" and not obj.name.startswith(ignore)
            for corner in _sparse(obj)
        ]
        left, right = min(p.x for p in points), max(p.x for p in points)
        low, high = min(p.y for p in points), max(p.y for p in points)
        cam.data.shift_x += ((left + right) / 2 - 0.5) * aspect
        cam.data.shift_y += (low + high) / 2 - 0.5
        cam.data.lens *= fill / max(high - low, (right - left))


def half_height(root):
    bpy.context.view_layer.update()
    return max(abs((obj.matrix_world @ co).y) for obj in root.children if obj.type == "MESH" for co in _sparse(obj))


def _sparse(obj):
    verts = obj.data.vertices
    return [verts[i].co for i in range(0, len(verts), max(1, len(verts) // 400))]
