#!/bin/bash
# One process per photograph: birefnet is a 973MB model and onnxruntime does
# not hand the arena back between images, so a single long-running process
# runs out of memory after three or four.
for f in 33.jpg 34.jpg 35.jpg 36.jpg 37.jpg 38.jpg 39.jpg 40.jpg 41.jpg 42.jpg \
         43.jpg 44.jpg 45.jpg 46.jpg 47.jpg 48.jpg 49.jpg 50.jpg; do
  python cutout.py "$f" 2>&1 | grep -E "^  [ 0-9]+/20|!!|Error|error" 
done
echo "ALLDONE"
