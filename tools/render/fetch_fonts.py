"""Download the dial fonts (both OFL) and cut a static Imbue for Blender."""

import sys
from pathlib import Path
from urllib.request import urlopen

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

BASE = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
IMBUE = "imbue/Imbue%5Bopsz%2Cwght%5D.ttf"
BARLOW = "barlowcondensed/BarlowCondensed-SemiBold.ttf"


def main(folder):
    folder.mkdir(parents=True, exist_ok=True)
    for source, target in ((IMBUE, "Imbue-VF.ttf"), (BARLOW, "BarlowCondensed-SemiBold.ttf")):
        path = folder / target
        if not path.exists():
            path.write_bytes(urlopen(BASE + source).read())
    font = TTFont(folder / "Imbue-VF.ttf")
    instantiateVariableFont(font, {"opsz": 28, "wght": 500}, inplace=True)
    font.save(folder / "Imbue-Dial.ttf")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
