"""Social card: the word Ogè on indigo's yellow field with the watch laid over it."""

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).parent))

from oge_render.export import composite
from oge_render.fonts import WORK

SIZE = (1200, 630)
FIELD, INK = "#F5BD1F", "#11110F"
TARGET = Path(__file__).resolve().parents[2] / "public/images/og.jpg"


def main():
    card = Image.new("RGB", (SIZE[0] * 2, SIZE[1] * 2), FIELD)
    font = ImageFont.truetype(str(WORK / "fonts/Imbue-VF.ttf"), 1420)
    font.set_variation_by_axes([420, 100])
    ImageDraw.Draw(card).text((90, 960), "Ogè", font=font, fill=INK, anchor="ls")

    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else WORK / "png"
    watch = composite(folder / "balogun-indigo/front.png")
    scale = 1700 / watch.height
    watch = watch.resize((round(watch.width * scale), 1700), Image.LANCZOS).rotate(-11, Image.BICUBIC, expand=True)
    card.paste(watch, (1780 - watch.width // 2, 630 - watch.height // 2), watch)
    card.resize(SIZE, Image.LANCZOS).save(TARGET, quality=86, optimize=True, progressive=True)


if __name__ == "__main__":
    main()
