"""A quiet floral ground to stand the pieces on.

The first plate borrowed the props out of one photograph -- a cherry
blossom spray and two peacock feathers. Repeated behind thirty products
they stop being decoration and start being clutter, and they compete with
the very thing they frame. This draws the ground instead: the same warm
cream, and a few simple blossoms at a whisper of contrast, well away from
the middle where the piece sits.

Everything is drawn at 4x and brought down, so the petal edges are clean
at any size the site asks for.
"""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = r'C:/Users/Harsh Nath Tripathi/AppData/Local/Temp/claude/s/488513781904/scratchpad'
SIZE = 1000
S = 4                      # supersample

# The cream is the one in her own photographs, not a guess.
WARM = (252, 243, 228)
LIGHT = (255, 251, 243)
EDGE = (246, 232, 212)


def ground():
    """Cream, lit a little from the upper left, darker at the corners."""
    y, x = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32)
    nx, ny = x / SIZE, y / SIZE
    # distance from a light sitting up and left of the frame
    d = np.sqrt((nx - 0.34) ** 2 + (ny - 0.28) ** 2) / 1.05
    t = np.clip(d, 0, 1) ** 1.25
    base = np.zeros((SIZE, SIZE, 3), np.float32)
    for c in range(3):
        base[..., c] = LIGHT[c] * (1 - t) + EDGE[c] * t
    # a touch of the warmer cream through the middle, so it is not a flat ramp
    warm = np.exp(-(((nx - 0.5) ** 2 + (ny - 0.55) ** 2) / 0.12))
    for c in range(3):
        base[..., c] = base[..., c] * (1 - 0.18 * warm) + WARM[c] * (0.18 * warm)
    return Image.fromarray(np.clip(base, 0, 255).astype(np.uint8))


def blossom(d, cx, cy, r, petals, fill, line, rot=0.0):
    """One five-petal flower: petals, then a small round heart."""
    for i in range(petals):
        a = rot + i * 2 * math.pi / petals
        px, py = cx + math.cos(a) * r * 0.62, cy + math.sin(a) * r * 0.62
        pr = r * 0.46
        box = [px - pr, py - pr * 0.78, px + pr, py + pr * 0.78]
        img = Image.new('RGBA', (1, 1))
        # draw the petal as a rotated ellipse on its own layer
        pad = int(pr * 2.4)
        layer = Image.new('RGBA', (pad, pad), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.ellipse([pad / 2 - pr, pad / 2 - pr * 0.72, pad / 2 + pr, pad / 2 + pr * 0.72],
                   fill=fill, outline=line, width=max(1, int(r * 0.035)))
        layer = layer.rotate(-math.degrees(a), resample=Image.BICUBIC)
        d._image.alpha_composite(layer, (int(px - pad / 2), int(py - pad / 2)))
    hr = r * 0.2
    d.ellipse([cx - hr, cy - hr, cx + hr, cy + hr], fill=line)


def stem(d, pts, line, w):
    d.line(pts, fill=line, width=w, joint='curve')


def art():
    """The floral layer, drawn big and composited soft."""
    big = Image.new('RGBA', (SIZE * S, SIZE * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    d._image = big

    petal = (214, 150, 176, 255)     # dusty rose
    ink = (181, 114, 146, 255)       # its outline
    leaf = (158, 176, 132, 255)

    k = S
    # top left: a small sprig of three
    stem(d, [(60 * k, 40 * k), (120 * k, 120 * k), (150 * k, 215 * k)], leaf, int(3.2 * k))
    stem(d, [(118 * k, 118 * k), (196 * k, 150 * k)], leaf, int(2.6 * k))
    blossom(d, 58 * k, 36 * k, 40 * k, 5, petal, ink, 0.4)
    blossom(d, 206 * k, 152 * k, 29 * k, 5, petal, ink, 1.1)
    blossom(d, 152 * k, 226 * k, 22 * k, 5, petal, ink, 2.0)

    # bottom right: the counterweight, a little larger
    stem(d, [(958 * k, 980 * k), (890 * k, 900 * k), (872 * k, 806 * k)], leaf, int(3.2 * k))
    stem(d, [(892 * k, 902 * k), (806 * k, 872 * k)], leaf, int(2.6 * k))
    blossom(d, 962 * k, 986 * k, 44 * k, 5, petal, ink, 0.9)
    blossom(d, 796 * k, 876 * k, 31 * k, 5, petal, ink, 2.4)
    blossom(d, 868 * k, 794 * k, 24 * k, 5, petal, ink, 0.2)

    # two single blooms, to break the symmetry of the two corners
    blossom(d, 946 * k, 150 * k, 26 * k, 5, petal, ink, 1.7)
    blossom(d, 54 * k, 858 * k, 21 * k, 5, petal, ink, 0.6)

    return big.resize((SIZE, SIZE), Image.LANCZOS)


base = ground().convert('RGBA')
flowers = art()
# A whisper, not a pattern: the piece in front has to stay the loudest thing.
flowers.putalpha(flowers.split()[-1].point(lambda v: int(v * 0.30)))
plate = Image.alpha_composite(base, flowers).convert('RGB')
plate = plate.filter(ImageFilter.GaussianBlur(0.4))

# A gradient this slow bands when it is rounded to eight bits: the rings are
# the rounding, not the maths. A grain under half a level scatters the
# boundary and the rings go.
arr = np.asarray(plate).astype(np.float32)
rng = np.random.default_rng(7)
arr += rng.normal(0, 0.9, arr.shape)
plate = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
plate.save(os.path.join(HERE, 'ground.png'))
print('written ground.png')
