"""Render the editorial stills: render_scenes.py --scene still-gift --width 1920 --samples 96"""

import argparse
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from oge_render import studio
from oge_render.fonts import WORK
from oge_render.scenes import SCENES


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--scene", nargs="*", default=list(SCENES))
    parser.add_argument("--width", type=int, default=1920)
    parser.add_argument("--samples", type=int, default=96)
    parser.add_argument("--out", type=Path, default=WORK / "png")
    args = parser.parse_args()
    for scene in args.scene:
        started = time.time()
        studio.reset()
        SCENES[scene]((args.width, args.width * 2 // 3), args.samples)
        studio.render(args.out / "editorial" / f"{scene}.png")
        print(f"done {scene} {time.time() - started:.0f}s", flush=True)


if __name__ == "__main__":
    main()
