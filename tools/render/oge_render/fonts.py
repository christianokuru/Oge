"""Font files written by fetch_fonts.py."""

import os
from pathlib import Path

WORK = Path(os.environ.get("OGE_RENDER_WORK", "/tmp/oge-render"))
WORDMARK = WORK / "fonts/Imbue-Dial.ttf"
NUMERAL = WORK / "fonts/BarlowCondensed-SemiBold.ttf"
