"""Turn finished PNG renders into site images: export.py [--png folder] [--slug ...]"""

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from oge_render.export import LAYER_WIDTHS, PRODUCT_WIDTHS, SCENE_WIDTHS, write_webp
from oge_render.fonts import WORK

IMAGES = Path(__file__).resolve().parents[2] / "public/images"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--png", type=Path, default=WORK / "png")
    parser.add_argument("--only", default="", help="part of a path, such as marina-salt/front")
    args = parser.parse_args()
    for png in sorted(args.png.glob("*/*.png")):
        name = png.relative_to(args.png).with_suffix("")
        if png.stem.endswith("-shadow") or args.only not in str(name):
            continue
        if png.parent.name == "editorial":
            write_webp(png, IMAGES / name, SCENE_WIDTHS, opaque=True)
        elif png.stem in ("hour", "minute", "second", "glass"):
            write_webp(png, IMAGES / "products" / name, LAYER_WIDTHS)
        else:
            write_webp(png, IMAGES / "products" / name, PRODUCT_WIDTHS)


if __name__ == "__main__":
    main()
