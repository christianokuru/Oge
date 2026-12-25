# Product renders

Every watch image on the site is modelled in Python and rendered with Blender Cycles. There are no .blend files: `oge_render/catalogue.py` holds the range as data and the rest builds it.

## Set up

Work outside the repo. PNGs and fonts go in the work folder, never in git.

```sh
export OGE_RENDER_WORK=~/oge-render
uv venv --python 3.13 $OGE_RENDER_WORK/.venv
uv pip install --python $OGE_RENDER_WORK/.venv/bin/python bpy pillow fonttools
$OGE_RENDER_WORK/.venv/bin/python fetch_fonts.py $OGE_RENDER_WORK/fonts
$OGE_RENDER_WORK/.venv/bin/python fetch_scans.py $OGE_RENDER_WORK/scans
```

## Render

```sh
python render.py --slug marina-salt --shot front --width 480 --samples 24   # quick look, seconds
python render.py                                                            # everything, a couple of hours on 4 cores
python render_scenes.py                                                     # editorial stills
python render.py --shot front --samples 200                                 # fronts for the shop, about 7 minutes each
python export.py                                                            # PNG to WebP, into public/images
python og.py                                                                # social card, after the fronts exist
```

After replacing an image, raise `RENDER_VERSION` in `shared/utils/photo.ts`, or returning visitors keep the old one.

The watch fronts use `daylight.py`: a photographed studio reflected in the metal and a window in the glass. Everything else still uses the plain softboxes in `studio.py`. The scanned leather, worn metal and twisted thread are shared, but the other shots on the site were rendered before they existed.

`face`, `hour`, `minute`, `second` and `glass` are the layers of the home page watch that tells the real time. They are rendered only when named: `--shot face hour minute second glass --slug marina-salt`.

`back-blank` renders only the patch under the engraving, so render `back` at the same width first.

## Where to change things

| File | Holds |
| --- | --- |
| `catalogue.py` | Sizes, colours, straps for each watch |
| `cases.py`, `dials.py`, `hands.py` | The watch head |
| `straps.py`, `skins.py`, `stitches.py`, `hardware.py` | Leather, canvas, thread, bracelet, buckle |
| `materials.py` | Metals, dial finishes, print, crystal |
| `studio.py`, `daylight.py`, `framing.py` | Lights, shadow floor, camera |
| `shots.py`, `scenes.py` | Product shots, still lifes |

Units are millimetres. The dial sits at z = 0 and faces up.
