"""
Cuts the sofa fabric out of the product photographs.

Runs locally: the model is on this machine and no photograph leaves it.
Each piece is then trimmed to itself and centred on a square, so a grid of
them reads evenly instead of each garment sitting at whatever size the
camera happened to catch it.
"""
import gc, os, sys, time
import numpy as np
from PIL import Image
from rembg import remove, new_session

SRC = 'C:/Users/Harsh Nath Tripathi/AppData/Local/Temp/claude/3e251970a3af8bb6/66ab393e-7606-4987-811c-85cd812566b3/images/'
OUT = 'public/images/products/'
PAD = 0.06        # breathing room around the piece, as a fraction of its longest side
SIDE = 1000       # final square

# source file -> served name.  31 and 32 arrived already cut out.
JOBS = {
    '31.webp': 'poshak-motichakra-turquoise',   '32.webp': 'poshak-motichakra-yellow',
    '33.jpg':  'poshak-motichakra-yellow-alt',  '34.jpg':  'poshak-motichakra-turquoise-alt',
    '35.jpg':  'poshak-motichakra-babypink',    '36.jpg':  'poshak-motichakra-red',
    '37.jpg':  'poshak-motichakra-peacock',     '38.jpg':  'poshak-phoolbel-rani',
    '39.jpg':  'poshak-phoolbel-maroon',        '40.jpg':  'poshak-phoolbel-yellow',
    '41.jpg':  'poshak-phoolbel-emerald',       '42.jpg':  'poshak-phoolbel-red',
    '43.jpg':  'poshak-phoolbel-orange',        '44.jpg':  'poshak-motikali-peacock',
    '45.jpg':  'poshak-motikali-red',           '46.jpg':  'poshak-motikali-babypink',
    '47.jpg':  'poshak-motikali-turquoise',     '48.jpg':  'poshak-motikali-green',
    '49.jpg':  'poshak-motikali-yellow',        '50.jpg':  'poshak-rajwadi-red',
}
ALREADY_CUT = {'31.webp', '32.webp'}

# birefnet-general at full precision exhausts the onnxruntime arena after a
# few images on this machine. fp16 halves the footprint for the same mask.
MODEL = os.environ.get('CUTOUT_MODEL', 'birefnet-general')
session = new_session(MODEL)
print('model ready:', MODEL, flush=True)


def already_done(path):
    """A finished file has real transparency; the originals are opaque."""
    if not os.path.exists(path):
        return False
    try:
        from PIL import Image as _I
        im = _I.open(path)
        if im.mode != 'RGBA':
            return False
        h = im.split()[3].histogram()
        return h[0] / float(sum(h)) > 0.05
    except Exception:
        return False

ONLY = sys.argv[1] if len(sys.argv) > 1 else None
for i, (src, name) in enumerate(JOBS.items(), 1):
    if ONLY and src != ONLY:
        continue
    t = time.time()
    dest = OUT + name + '.webp'
    if already_done(dest):
        print('  %2d/20  %-34s %-12s' % (i, name, 'skip, done'), flush=True)
        continue
    im = Image.open(SRC + src).convert('RGBA')

    if src in ALREADY_CUT:
        cut = im
        how = 'already cut'
    else:
        # post_process_mask would binarise the edge; the raw mask keeps the
        # 1-3px gradation that stops pearls looking stamped out.
        cut = remove(im, session=session, post_process_mask=False)
        arr = np.array(cut).astype(np.float32)
        # the raw mask tops out around 248, so the garment is faintly
        # see-through until the interior is lifted to solid.
        arr[..., 3] = np.clip(arr[..., 3] * (255.0 / 240.0), 0, 255)
        cut = Image.fromarray(arr.astype(np.uint8), 'RGBA')
        how = 'cut'

    box = cut.split()[3].getbbox()
    if box is None:
        print('  !! nothing found in', src, flush=True); continue
    piece = cut.crop(box)

    side = int(max(piece.size) * (1 + 2 * PAD))
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    canvas.paste(piece, ((side - piece.width) // 2, (side - piece.height) // 2))
    canvas = canvas.resize((SIDE, SIDE), Image.LANCZOS)
    canvas.save(dest, 'WEBP', quality=86, alpha_quality=95, method=6)
    del im, cut, piece, canvas
    gc.collect()

    print('  %2d/20  %-34s %-12s %.0fs' % (i, name, how, time.time() - t), flush=True)

print('done', flush=True)
