"""Make -lg, -sm and -blur WebP versions of photos.

Old mode (every IMG_* photo in a folder):
    python scripts/make-photos.py <originals folder> <output folder>

Collection mode (one folder = one tile in the hero grid):
    python scripts/make-photos.py --collection <slug> <originals folder> [--max 5]
  Picks up to --max photos at random, writes public/media/photos/<slug>/<name>-{lg,sm,blur}.webp
  and lists them in src/data/photo-lists.json. Run it again to pick a different random set.
  To choose the photos yourself instead:  --pick "file1.jpg,file2.jpg"
  (pick entries may be paths below the folder, to mix photos from several folders)
"""
import glob, json, os, random, re, sys
from PIL import Image, ImageOps, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PHOTO_EXT = {'.jpg', '.jpeg', '.png', '.webp'}


def save_sizes(src_path, out_dir, base):
    """Write the three WebP sizes for one photo; returns (bytes written, (width, height) of the -lg copy)."""
    im = ImageOps.exif_transpose(Image.open(src_path)).convert('RGB')
    tot, lg_size = 0, None
    for tag, edge, q in (('lg', 1800, 74), ('sm', 900, 72)):
        c = im.copy(); c.thumbnail((edge, edge), Image.LANCZOS)
        lg_size = lg_size or c.size
        f = f'{out_dir}/{base}-{tag}.webp'; c.save(f, 'WEBP', quality=q, method=6); tot += os.path.getsize(f)
    c = im.copy(); c.thumbnail((96, 96)); c = c.filter(ImageFilter.GaussianBlur(4))
    f = f'{out_dir}/{base}-blur.webp'; c.save(f, 'WEBP', quality=60); tot += os.path.getsize(f)
    return tot, lg_size


def safe_name(filename):
    """'WhatsApp Image 2026-12-09 at 9.00.26 PM.jpeg' -> 'whatsapp-image-2026-12-09-at-9-00-26-pm'."""
    stem = filename
    while os.path.splitext(stem)[1].lower() in PHOTO_EXT:  # IMG_7014.JPG.jpeg has two extensions
        stem = os.path.splitext(stem)[0]
    return re.sub(r'[^a-z0-9]+', '-', stem.lower()).strip('-')


def collection(slug, folder, most, pick=None):
    photos = sorted(f for f in os.listdir(folder) if os.path.splitext(f)[1].lower() in PHOTO_EXT)
    if not photos and not pick:
        sys.exit(f'No photos found in {folder}')
    if pick:  # file names in the folder, or paths below it (e.g. "Bride/Bride/NS__8314.jpg")
        missing = [f for f in pick if not os.path.isfile(os.path.join(folder, f))]
        if missing:
            sys.exit(f'Not found in {folder}: {", ".join(missing)}')
        picked = pick  # keep the order given
    else:
        picked = sorted(random.sample(photos, min(most, len(photos))))
    out = os.path.join(ROOT, 'public', 'media', 'photos', slug)
    os.makedirs(out, exist_ok=True)
    for old in glob.glob(os.path.join(out, '*.webp')):  # a reshuffle leaves no leftovers
        os.remove(old)
    names, tot = [], 0
    for f in picked:
        name = safe_name(os.path.basename(f))
        size, (w, h) = save_sizes(os.path.join(folder, f), out, name)
        tot += size
        names.append({'name': name, 'w': w, 'h': h})  # real size, so the grid can pick a sharp enough copy
    lists_path = os.path.join(ROOT, 'src', 'data', 'photo-lists.json')
    lists = json.load(open(lists_path, encoding='utf-8')) if os.path.exists(lists_path) else {}
    lists[slug] = names
    with open(lists_path, 'w', encoding='utf-8') as fh:
        json.dump(lists, fh, indent=2)
        fh.write('\n')
    print(f'{slug}: {len(names)} photos, {tot // 1024} KB')


def old_mode(src, out):
    tot = 0
    for p in sorted(glob.glob(src + '/IMG_*')):
        base = os.path.basename(p).split('.')[0].lower().replace('img_', '')
        tot += save_sizes(p, out, base)[0]
    print('total KB', tot // 1024)


if __name__ == '__main__':
    args = sys.argv[1:]
    if args and args[0] == '--collection':
        most, pick = 5, None
        if '--pick' in args:
            i = args.index('--pick'); pick = [f.strip() for f in args[i + 1].split(',') if f.strip()]; del args[i:i + 2]
        if '--max' in args:
            i = args.index('--max'); most = int(args[i + 1]); del args[i:i + 2]
        collection(args[1], args[2], most, pick)
    else:
        old_mode(args[0], args[1])
