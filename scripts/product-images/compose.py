"""Cut every product photograph out and stand it on the one backdrop.

Input is public/images/products. Output is the same filenames in ./out,
each 1000x1000, each the piece on the cream ground from the reference
photograph -- blossoms at the top right, peacock feathers at the bottom
left -- with a soft shadow under it so it sits on the ground instead of
floating over it.
"""
import os
import numpy as np
from PIL import Image
import cv2
from rembg import remove, new_session

SRC = r'D:/GITHUB/Personal_Hub/shreeji-collection/public/images/products'
HERE = r'C:/Users/Harsh Nath Tripathi/AppData/Local/Temp/claude/s/488513781904/scratchpad'
OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)

SIZE = 1000
FILL = 0.77          # longest side of the piece, as a share of the frame
                     # (a little smaller than before, to leave the shadow room)
# birefnet, not isnet: isnet kept the whole frame on the two poshak shot
# against a patterned surface, and left a translucent ghost of the grey
# display card above each kundan set. It is slower and it is right.
session = new_session('birefnet-general')
plate = Image.open(os.path.join(HERE, 'ground.png')).convert('RGB').resize((SIZE, SIZE), Image.LANCZOS)


def cutout(path):
    """RGBA of the piece alone. Already-transparent files are left alone."""
    im = Image.open(path)
    if 'A' in im.getbands():
        a = np.array(im.convert('RGBA'))[..., 3]
        if a.min() == 0:                      # a real cut, not an empty channel
            return im.convert('RGBA')
    return remove(im.convert('RGB'), session=session)


def despeck(rgba, name):
    """Drop what the model kept but the product is not.

    Two things turn up. Loose specks: a few pixels of the surface the piece
    was photographed on, which any cut leaves behind. And, on poshak-rani
    alone, one of the peacock feathers lying under the hem -- the model read
    it as part of the poshak because it touches, so it has to go by colour
    rather than by shape. The poshak there is rani pink; the feather is not.
    """
    a = np.array(rgba)
    rgb, alpha = a[..., :3].astype(np.int16), a[..., 3]

    if name == 'poshak-rani.webp':
        h, w = alpha.shape
        corner = np.zeros_like(alpha, bool)
        corner[int(h * 0.68):, :int(w * 0.24)] = True
        # The poshak in that corner is rani velvet or silver zari. The
        # feather -- eye, barbs and quill alike -- is neither.
        pink = (rgb[..., 0] - rgb[..., 1]) > 28
        silver = (np.abs(rgb[..., 0] - rgb[..., 2]) < 26) & (rgb.min(-1) > 155)
        alpha[corner & ~(pink | silver)] = 0

    binary = (alpha > 8).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(binary, 8)
    if n > 1:
        biggest = max(range(1, n), key=lambda i: st[i, 4])
        for i in range(1, n):
            if i != biggest and st[i, 4] < 0.004 * st[biggest, 4]:
                alpha[lab == i] = 0

    a[..., 3] = alpha
    return Image.fromarray(a)


def trim(rgba):
    """Crop to what is actually opaque, so every piece is framed the same."""
    a = np.array(rgba)[..., 3]
    ys, xs = np.where(a > 8)
    if len(xs) == 0:
        return rgba
    return rgba.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))


def place(piece):
    w, h = piece.size
    scale = (SIZE * FILL) / max(w, h)
    piece = piece.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)
    w, h = piece.size
    x, y = (SIZE - w) // 2, (SIZE - h) // 2

    canvas = plate.copy()

    # Two shadows, because one never looks like a real one.
    #
    # The wide one is the room: soft, far below the piece, and it is what
    # separates it from the paper. The tight one is where the piece meets
    # the paper -- a few pixels, much darker -- and it is what stops the
    # piece reading as a sticker. Light comes from the upper left, the same
    # direction the ground is lit from, so both fall down and to the right.
    alpha = np.zeros((SIZE, SIZE), np.float32)
    alpha[y:y + h, x:x + w] = np.array(piece)[..., 3] / 255.0

    ambient = cv2.GaussianBlur(np.roll(np.roll(alpha, 34, 0), 20, 1), (0, 0), 40) * 0.26
    contact = cv2.GaussianBlur(np.roll(np.roll(alpha, 9, 0), 5, 1), (0, 0), 9) * 0.34
    shadow = np.clip(1 - (1 - ambient) * (1 - contact), 0, 1)

    base = np.array(canvas).astype(np.float32)
    dark = np.array([96.0, 70.0, 84.0])             # warm, not grey
    base = base * (1 - shadow[..., None]) + dark * shadow[..., None]
    canvas = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8))

    canvas.paste(piece, (x, y), piece)
    return canvas


names = sorted(f for f in os.listdir(SRC) if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')))
for n in names:
    piece = trim(despeck(cutout(os.path.join(SRC, n)), n))
    out = place(piece)
    stem = os.path.splitext(n)[0]
    out.save(os.path.join(OUT, stem + '.webp'), 'WEBP', quality=88, method=6)
    print(f'{n:38} -> {stem}.webp  piece {piece.size}')
print('done', len(names))
