"""Three-ply waxed thread, slanted as a saddle stitch is, diving into its holes."""

import random
from math import cos, pi, sin

from .geometry import add_mesh
from .materials import Nodes, linear

FIRST = 3.0  # millimetres from the lug to the first hole
LEATHER = dict(pitch=3.1, length=2.2, inset=0.815, depth=0.18, sunk=0.34, slant=0.15)
CANVAS = dict(pitch=2.6, length=1.9, inset=0.82, depth=0.48, sunk=0.3, slant=0.08)
RINGS, SIDES, RADIUS = 40, 30, 0.235


def last_hole(end, seam):
    """Where the row stops, for a row that must fit before `end`."""
    return FIRST + (end - FIRST - seam["length"]) // seam["pitch"] * seam["pitch"] + seam["length"]


def stitching(name, path, colour, seam, half_width, height, end):
    """A row along each edge, seen on the face and on the lining.

    `half_width` and `height` give the strap's size at a distance.
    """
    hand = random.Random(4)
    verts, faces = [], []
    s = FIRST
    while s + seam["length"] <= last_hole(end, seam) + 0.01:
        for edge, face in ((-1, 1), (1, 1), (-1, -1), (1, -1)):
            faces += _tube_faces(len(verts), RINGS, SIDES)
            slant = edge * seam["slant"] * hand.uniform(0.7, 1.3)
            lie, phase = hand.uniform(-0.03, 0.03), hand.uniform(0, 2 * pi)
            for k in range(RINGS):
                t = k / (RINGS - 1)
                at = s + seam["length"] * t
                arch = sin(pi * t) ** 0.45
                x = edge * seam["inset"] * half_width(at) + (t - 0.5) * slant + lie
                depth = seam["depth"] if face > 0 else 0.5  # only the face has a groove
                lift = face * (depth * height(at) - seam["sunk"] + 0.44 * arch)
                verts += _ring(path, at, x, lift, 0.8 + 0.2 * arch, phase - 7 * t)
        s += seam["pitch"]
    add_mesh(f"{name} stitches", verts, faces, thread(colour))


def _ring(path, at, x, lift, size, twist):
    (y, z), up = path.sample(at)
    ring = []
    for j in range(SIDES):
        angle = 2 * pi * j / SIDES
        plies = 0.7 + 0.3 * abs(cos(1.5 * (angle + twist)))
        r = RADIUS * size * plies
        h = lift + r * sin(angle)
        ring.append((x + r * cos(angle), y + up[0] * h, z + up[1] * h))
    return ring


def _tube_faces(base, rings, sides):
    faces = []
    for k in range(rings - 1):
        a, b = base + k * sides, base + (k + 1) * sides
        faces += [(a + j, a + (j + 1) % sides, b + (j + 1) % sides, b + j) for j in range(sides)]
    return faces


def thread(colour):
    n = Nodes(f"thread {colour}")
    fuzz = n.noise(9.0, n.add("TexCoord").outputs["Object"], detail=3)
    level = n.remap(fuzz, 0.75, 1.6)
    n.set(Base_Color=n.add("MixRGB", {0: 1.0, 1: linear(colour), 2: level}, blend_type="MULTIPLY").outputs[0])
    n.set(Roughness=0.62, Sheen_Weight=0.25)
    n.bump(fuzz, 0.35, 0.03)
    return n.material
