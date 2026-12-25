"""Lay each render over its shadow and write the WebP sizes the site asks for."""

import numpy as np
from PIL import Image, ImageFilter

PRODUCT_WIDTHS = {480: 78, 960: 80, 1600: 80}  # width: quality
LAYER_WIDTHS = {640: 84}
SCENE_WIDTHS = {640: 74, 1280: 76, 1920: 78}
SHADOW = 0.72


def composite(png, width=None):
    """Subject over shadow, with the shadow faded out before the edge of the frame."""
    blank = png.stem == "back-blank"
    lit = png.with_name("back.png") if blank else png
    subject = Image.open(lit).convert("RGBA")
    if blank:
        _patch(subject, Image.open(png).convert("RGBA"))
    if width:
        subject = subject.resize((width, round(width * subject.height / subject.width)), Image.LANCZOS)
    shadow_png = lit.with_name(f"{lit.stem}-shadow.png")
    if not shadow_png.exists():
        return subject
    out = Image.new("RGBA", subject.size, (12, 12, 11, 0))
    out.putalpha(_shadow(shadow_png, subject.size))
    out.alpha_composite(subject)
    return out


def _patch(engraved, clean):
    """Lay the clean strip over the engraving, feathered so no seam shows."""
    left, top, right, bottom = clean.getbbox()
    edge = (bottom - top) // 8
    mask = Image.new("L", clean.size)
    mask.paste(255, (left + edge * 2, top + edge * 2, right - edge * 2, bottom - edge * 2))
    engraved.paste(clean, (0, 0), mask.filter(ImageFilter.GaussianBlur(edge / 2)))


def _shadow(png, size):
    """Scaled in floating point: 8-bit steps would show as contour rings on a flat field."""
    alpha = np.asarray(Image.open(png).convert("RGBA").getchannel("A"), dtype=np.float32)
    haze = alpha[:, :4].min()
    alpha = np.clip(alpha - haze, 0, None) * 255 / (255 - haze) * SHADOW * _vignette(alpha.shape)
    smooth = Image.fromarray(alpha).resize(size, Image.BICUBIC)
    return Image.fromarray(np.clip(np.asarray(smooth) + 0.5, 0, 255).astype(np.uint8))


def _vignette(shape):
    """One in the middle, easing to zero on an oval just inside the frame."""
    y, x = (np.linspace(-1, 1, n) for n in shape)
    t = np.clip((1 - (y[:, None] ** 2 + x**2)) / 0.6, 0, 1)
    return (t * t * (3 - 2 * t)).astype(np.float32)


def write_webp(png, stem, widths, opaque=False):
    stem.parent.mkdir(parents=True, exist_ok=True)
    for width, quality in widths.items():
        image = composite(png, width)
        if opaque:
            image = image.convert("RGB")
        image.save(stem.with_name(f"{stem.name}-{width}.webp"), quality=quality, method=4, alpha_quality=100)
