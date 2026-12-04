"""Make small copies of every image for the homepage cloud: assets/img/... -> assets/thumb/... (.webp, max 480px).
Run again after adding new images:  python make-thumbs.py"""
import os
from PIL import Image
root = os.path.dirname(os.path.abspath(__file__))
src_dir, out_dir = os.path.join(root, "assets", "img"), os.path.join(root, "assets", "thumb")
made = 0
for folder, _, files in os.walk(src_dir):
    for f in files:
        if not f.lower().endswith((".webp", ".jpg", ".jpeg", ".png")):
            continue
        src = os.path.join(folder, f)
        out = os.path.join(out_dir, os.path.relpath(src, src_dir))
        out = os.path.splitext(out)[0] + ".webp"
        if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(src):
            continue
        os.makedirs(os.path.dirname(out), exist_ok=True)
        im = Image.open(src)
        im = im.convert("RGBA") if im.mode in ("RGBA", "LA", "P") else im.convert("RGB")
        im.thumbnail((480, 480), Image.LANCZOS)
        im.save(out, "WEBP", quality=78, method=6)
        made += 1
print(f"{made} thumbnails made")
