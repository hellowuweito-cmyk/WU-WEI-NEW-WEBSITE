"""Resize and compress the site's photos.

Every JPEG or PNG in img/ wider or taller than MAX_SIDE is scaled down to MAX_SIDE
on its longest side, and every JPEG is saved again at QUALITY. Photos that are already
small and light are left untouched, so running this again changes nothing.
"""
import os
import sys
from PIL import Image, ImageOps

MAX_SIDE = 1600      # longest side, in pixels
QUALITY = 82         # JPEG quality
MAX_BYTES = 350_000  # a JPEG under this size and within MAX_SIDE is left as it is

root = sys.argv[1] if len(sys.argv) > 1 else "img"
changed = 0
for dirpath, _, files in os.walk(root):
    for name in files:
        path = os.path.join(dirpath, name)
        ext = name.lower().rsplit(".", 1)[-1]
        if ext not in ("jpg", "jpeg", "png"):
            continue
        im = Image.open(path)
        im = ImageOps.exif_transpose(im)
        too_big = max(im.size) > MAX_SIDE
        too_heavy = ext in ("jpg", "jpeg") and os.path.getsize(path) > MAX_BYTES
        if not (too_big or too_heavy):
            continue
        if too_big:
            im.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
        if ext in ("jpg", "jpeg"):
            im.convert("RGB").save(path, "JPEG", quality=QUALITY, optimize=True, progressive=True)
        else:
            im.save(path, "PNG", optimize=True)
        changed += 1
        print(f"resized {path} -> {im.size}, {os.path.getsize(path) // 1024} KB")
print(f"{changed} photo(s) changed")
