"""The product shots. The watch moves; the studio lighting stays put."""

from math import radians

import bpy

from . import daylight, framing, studio
from .catalogue import MODELS, STRAPS, WATCHES
from .watch import LOOP_DROP, loose_strap, watch

CARD = [(0.0, 0.02), (0.18, 0.04), (0.34, 0.5), (0.5, 0.16), (0.78, 0.55), (1.0, 0.42)]
OVERHEAD = (0, 0, 1)
STANDING = (0.72, 0.24, 1)
HANDS = ("hour hand", "minute hand", "second hand", "hand cap")
MACRO = (0.28, -0.5, 1)
TABLE = (0.3, -0.62, 1)


def stage(size, samples, view, power=2.7, **card):
    """Build the lights. Call once the subject exists, because some lights are linked to it."""
    studio.settings(*size, samples)
    studio.world(CARD)
    studio.softboxes(power)
    studio.reflection_card(view, **card)


def bulge(slug):
    """How far the glass domes, over its radius."""
    model = MODELS[WATCHES[slug]["model"]]
    return model["dome"] / model["dial"] if "dome" in model else 0


def daylight_stage(size, samples, slug, view=OVERHEAD, window=True, power=2.7, sweep=((-62, 88, 0), 3.6)):
    """The studio lights again, but the metal reflects a real room and the glass a window."""
    studio.settings(*size, samples, fine=True)
    daylight.photographed_studio()
    studio.softboxes(power)
    studio.reflection_card(view, sweep=sweep)
    if window:
        daylight.window(bulge(slug), view)
    daylight.fill()


def front(slug, size, samples, window=True):
    if slug in STRAPS:
        subject = loose_strap(slug)
        stage(size, samples, OVERHEAD, power=2.3, spread=230)
        studio.shadow_catcher(-2)
    else:
        subject = watch(slug)
        daylight_stage(size, samples, slug, window=window)
        studio.shadow_catcher(-LOOP_DROP - 8)
    framing.fit(framing.camera(OVERHEAD), [subject], 0.86)


def angle(slug, size, samples):
    if slug in STRAPS:
        subject = loose_strap(slug)
        stage(size, samples, TABLE, power=2.2, spread=230)
        studio.shadow_catcher(-2)
        cam = framing.camera(TABLE, roll=-24)
    else:
        subject = watch(slug, reach=9)
        daylight_stage(size, samples, slug, STANDING)
        daylight.glint("glint front", (155, -55, 230), 170, 1.6)
        studio.shadow_catcher(-framing.half_height(subject) - 0.3, up=(0, 1, 0))
        studio.area_light("kicker", (330, -60, -330), 110, 380, 0.9)
        cam = framing.camera(STANDING, up="Y")
    framing.fit(cam, [subject], 0.84, ignore=())


def detail(slug, size, samples):
    watch(slug)
    daylight_stage(size, samples, slug, MACRO, power=2.3, sweep=((-160, -60, 0), 7))
    daylight.glint("glint back", (-290, 440, 130), 220, 1.0)
    cam = framing.camera(MACRO, target=(1.5, 2.5, 0), roll=-14)
    framing.frame_height(cam, 34)
    cam.data.dof.use_dof = True
    cam.data.dof.focus_distance = 620
    cam.data.dof.aperture_fstop = 0.9


def back(slug, size, samples):
    subject = watch(slug, facing=-1)
    subject.rotation_euler.y = radians(180)
    daylight_stage(size, samples, slug, window=False)
    studio.shadow_catcher(-LOOP_DROP - 8)
    framing.fit(framing.camera(OVERHEAD), [subject], 0.86)


def back_blank(slug, size, samples):
    """Only the patch under the engraving, rendered clean. export.py lays it over `back`."""
    back(slug, size, samples)
    bpy.data.objects["engraving"].hide_render = True
    region = bpy.context.scene.render
    region.use_border = True
    region.border_min_x, region.border_max_x = 0.25, 0.75
    region.border_min_y, region.border_max_y = 0.42, 0.58


def face(slug, size, samples):
    """The front without hands or window, for a watch that tells the real time."""
    front(slug, size, samples, window=False)
    for obj in bpy.data.objects:
        if obj.name.startswith(HANDS):
            obj.hide_render = True


def glass(slug, size, samples):
    """The window alone, to lie over the hands."""
    subject = watch(slug)
    studio.settings(*size, samples)
    daylight.window(bulge(slug), alone=True)
    for obj in subject.children:
        obj.hide_render = obj.name != "crystal"
    framing.fit(framing.camera(OVERHEAD), [subject], 0.86)


def hand(*parts):
    """One hand pointing at 12 in a square as wide as the dial, so the site can turn it about the middle."""

    def shot(slug, size, samples):
        watch(slug)
        stage((size[0], size[0]), samples, OVERHEAD)  # brighter than daylight: hands must read at any angle
        framing.frame_height(framing.camera(OVERHEAD), MODELS[WATCHES[slug]["model"]]["dial"] * 2)
        for obj in bpy.data.objects:
            obj.visible_camera = obj.name.startswith(parts)
            obj.hide_render = obj.name.startswith(HANDS) and not obj.visible_camera
            if obj.visible_camera:
                obj.rotation_euler.z = 0

    return shot


SHOTS = {"front": front, "angle": angle, "detail": detail, "back": back, "back-blank": back_blank}

# Layers of a watch that tells the real time. Rendered only when asked for by name.
LAYERS = {
    "face": face,
    "glass": glass,
    "hour": hand("hour hand"),
    "minute": hand("minute hand", "hand cap"),
    "second": hand("second hand", "hand cap"),
}
