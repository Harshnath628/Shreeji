# Product images

Every photograph on the shop is the piece alone, standing on one ground:
warm cream with a few small blossoms at the corners. One ground behind all
of them is what makes a grid of thirty products look like one shop rather
than thirty photographs taken in thirty rooms.

Two steps, and they need Python with `rembg`, `opencv-python`, `pillow`
and `numpy`:

    python ground.py     # draws the backdrop -> ground.png
    python compose.py    # cuts every photo out and stands it on the ground

`compose.py` reads `public/images/products`, writes 1000x1000 WebP to
`./out`, and leaves files that are already transparent alone -- it only
runs the model on photographs that still have a background.

The cut uses `birefnet-general`. `isnet-general-use` is faster and it kept
the whole frame on the two poshak shot against a patterned surface, and
left a translucent ghost of the grey display card above each kundan set.

## Where the originals live

- `assets/products/raw-photos` -- the client's photographs as she sent them
- `assets/products/cutouts` -- the transparent masters, before a ground
- `public/images/products` -- what the site serves

Never re-cut from `public`. A cut of a cut loses the edge.
