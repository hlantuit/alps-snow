# Small versions (800 px wide) of the article photos for the home page mosaic: assets/img/analyses/thumb/<name>.jpg.
# Run after adding a photo to assets/img/analyses/ (needs Pillow); without one the page takes the full photo.
import glob, os
from PIL import Image
os.makedirs('assets/img/analyses/thumb', exist_ok=True)
for f in glob.glob('assets/img/analyses/*.jpg'):
    im = Image.open(f).convert('RGB'); out = f'assets/img/analyses/thumb/{os.path.basename(f)}'
    im.resize((800, round(800 * im.height / im.width)), Image.LANCZOS).save(out, quality=76, optimize=True, progressive=True); print(out, os.path.getsize(out) // 1024, 'KB')
