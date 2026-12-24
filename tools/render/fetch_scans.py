"""Download the scanned leather and the photographed studio (both CC0, no credit needed)."""

import sys
from io import BytesIO
from pathlib import Path
from urllib.request import Request, urlopen
from zipfile import ZipFile

LEATHER = "https://ambientcg.com/get?file=Leather030_4K-JPG.zip"
STUDIO = "https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/studio_small_09_2k.hdr"
MAPS = {"Color": "leather-colour.jpg", "Displacement": "leather-relief.jpg", "Roughness": "leather-gloss.jpg"}


def download(url):
    return urlopen(Request(url, headers={"User-Agent": "render-tools"})).read()


def main(folder):
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "studio.hdr").write_bytes(download(STUDIO))
    with ZipFile(BytesIO(download(LEATHER))) as archive:
        for part, name in MAPS.items():
            (folder / name).write_bytes(archive.read(f"Leather030_4K-JPG_{part}.jpg"))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
