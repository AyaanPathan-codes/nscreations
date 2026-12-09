"""Make -lg, -sm and -blur WebP versions of every IMG_* photo.
Usage: python scripts/make-photos.py <originals folder> <output folder>"""
import os, sys, glob
from PIL import Image, ImageOps, ImageFilter
src, out = sys.argv[1], sys.argv[2]
tot=0
for p in sorted(glob.glob(src+'/IMG_*')):
    base = os.path.basename(p).split('.')[0].lower().replace('img_','')
    im = ImageOps.exif_transpose(Image.open(p)).convert('RGB')
    for tag, edge, q in (('lg',1800,74),('sm',900,72)):
        c = im.copy(); c.thumbnail((edge,edge), Image.LANCZOS)
        f=f'{out}/{base}-{tag}.webp'; c.save(f,'WEBP',quality=q,method=6); tot+=os.path.getsize(f)
    c = im.copy(); c.thumbnail((96,96)); c = c.filter(ImageFilter.GaussianBlur(4))
    f=f'{out}/{base}-blur.webp'; c.save(f,'WEBP',quality=60); tot+=os.path.getsize(f)
print('total KB', tot//1024)
