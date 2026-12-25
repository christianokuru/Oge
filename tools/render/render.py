"""Render product shots: render.py --slug marina-salt --shot front --width 1600 --samples 96"""

import argparse
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from oge_render import studio
from oge_render.catalogue import STRAPS, WATCHES
from oge_render.fonts import WORK
from oge_render.shots import LAYERS, SHOTS


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--slug", nargs="*", default=[*WATCHES, *STRAPS])
    parser.add_argument("--shot", nargs="*", default=list(SHOTS))
    parser.add_argument("--width", type=int, default=1600)
    parser.add_argument("--samples", type=int, default=128)
    parser.add_argument("--out", type=Path, default=WORK / "png")
    args = parser.parse_args()

    for shot in args.shot:
        for slug in args.slug:
            if slug in STRAPS and shot not in ("front", "angle"):
                continue
            started = time.time()
            studio.reset()
            (SHOTS | LAYERS)[shot](slug, (args.width, args.width * 5 // 4), args.samples)
            studio.render(args.out / slug / f"{shot}.png")
            print(f"done {slug} {shot} {time.time() - started:.0f}s", flush=True)


if __name__ == "__main__":
    main()
