#!/usr/bin/env python3
"""Cut the game's bitmap assets out of the original art sheets.

    python3 crop.py                 # rewrites assets/
    python3 crop.py --out /tmp/a    # writes somewhere else instead
    python3 crop.py --preview p.jpg # also saves a contact sheet of the cuts

Reads the sheets in ../art/sheets/ and ../art/reference/player-badge.png and
writes the 30 .webp files that build.py inlines into the game:

  logo_<world>.webp     the eight world logos, keyed out of each sheet's sign panel
  bg_<world>.webp       a small scenery swatch from each themed sheet (7)
  av_0 ... av_7.webp    player icon portraits (7 from the character row, 1 badge)
  char_0 ... char_6.webp  full character cards from the main sheet

Everything else in the game is drawn in code, so these are the only bitmaps.
Needs Pillow:  pip install pillow
"""
import argparse, os
from collections import deque
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ART = os.path.join(HERE, '..', 'art')

# world id -> sheet file (ids are the ones the game code uses)
SHEETS = [('classic', '01-main-plaza.png'), ('pirate', '02-pirate-world.png'), ('volcano', '03-volcano-world.png'),
          ('fantasy', '07-fairy-tale-world.png'), ('space', '04-space-world.png'), ('west', '05-wild-west.png'),
          ('arctic', '06-arctic-world.png'), ('dino', '08-dinosaur-world.png')]

# logo boxes run right up to (never onto) each sheet's cyan panel border
LOGO_BOX = [(13, 606, 176, 758), (13, 572, 184, 730), (13, 572, 195, 730), (13, 572, 191, 729),
            (14, 573, 188, 731), (13, 570, 190, 729), (13, 570, 191, 729), (12, 567, 195, 726)]
FACE_BOX = [(18, 829, 98, 909), (113, 830, 193, 910), (215, 829, 295, 909), (306, 829, 384, 907),
            (399, 829, 477, 907), (490, 832, 570, 912), (582, 858, 656, 932)]
CARD_X = [(12, 102), (108, 198), (208, 292), (302, 390), (396, 482), (490, 576), (582, 670)]


def bgish(p):
    """The sheets' dark-blue panel background."""
    r, g, b = p
    return b >= r + 8 and b >= g - 12 and max(r, g, b) < 135


def feather(a, n=5):
    """Soften any edge where the art itself runs into the source panel's border."""
    w, h = a.size
    ap = a.load()
    for y in range(h):
        for x in range(w):
            d = min(x, y, w - 1 - x, h - 1 - y)
            if d < n:
                ap[x, y] = int(ap[x, y] * (d + .5) / n)
    return a


def keyout(img, erode=True, fe=0):
    """Flood-fill the panel background from the edges, make it transparent, crop to the art."""
    w, h = img.size
    px = img.load()
    mask = [[0] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if bgish(px[x, y]):
                mask[y][x] = 1
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if bgish(px[x, y]) and not mask[y][x]:
                mask[y][x] = 1
                q.append((x, y))
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and not mask[ny][nx] and bgish(px[nx, ny]):
                mask[ny][nx] = 1
                q.append((nx, ny))
    a = Image.new('L', (w, h), 255)
    ap = a.load()
    for y in range(h):
        for x in range(w):
            if mask[y][x]:
                ap[x, y] = 0
    a = (a.filter(ImageFilter.MinFilter(3)) if erode else a).filter(ImageFilter.GaussianBlur(0.8 if erode else 0.5))
    if fe:
        a = feather(a, fe)
    rgba = img.convert('RGBA')
    rgba.putalpha(a)
    bb = a.point(lambda v: 255 if v > 20 else 0).getbbox()
    return rgba.crop(bb) if bb else rgba


def avsave(img, path):
    a = img.resize((168, 168), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.4, percent=55, threshold=2))
    a.save(path, 'WEBP', quality=90, method=6)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--out', default=os.path.join(HERE, 'assets'), help='folder for the .webp files')
    ap.add_argument('--preview', help='optional contact-sheet image of everything cut')
    args = ap.parse_args()
    out = args.out
    os.makedirs(out, exist_ok=True)
    ims = [Image.open(os.path.join(ART, 'sheets', f)).convert('RGB') for _, f in SHEETS]
    names = [n for n, _ in SHEETS]
    prev = Image.new('RGB', (8 * 190, 430), (240, 120, 40))
    for i in range(8):
        lg = keyout(ims[i].crop(LOGO_BOX[i]), erode=(i != 0), fe=(0 if i == 0 else 4))
        lg.save(os.path.join(out, 'logo_' + names[i] + '.webp'), 'WEBP', quality=88, method=6)
        t = lg.copy()
        t.thumbnail((180, 180))
        prev.paste(t, (i * 190 + 5, 5), t)
    for i in range(1, 8):
        c = ims[i].crop((1155, 891, 1265, 975))
        c.save(os.path.join(out, 'bg_' + names[i] + '.webp'), 'WEBP', quality=82, method=6)
        prev.paste(c, (i * 190 + 5, 200))
    for j, b in enumerate(FACE_BOX):
        avsave(ims[0].crop(b), os.path.join(out, 'av_%d.webp' % j))
    avsave(Image.open(os.path.join(ART, 'reference', 'player-badge.png')).convert('RGB'), os.path.join(out, 'av_7.webp'))
    for j, (a, b) in enumerate(CARD_X):
        c = ims[0].crop((a + 3, 829, b - 3, 981))
        c.save(os.path.join(out, 'char_%d.webp' % j), 'WEBP', quality=84, method=6)
        prev.paste(c.resize((60, 105)), (j * 70 + 5, 300))
    if args.preview:
        prev.save(args.preview, quality=85)
    files = sorted(f for f in os.listdir(out) if f.endswith('.webp'))
    print('files', len(files), 'total bytes', sum(os.path.getsize(os.path.join(out, f)) for f in files))


if __name__ == '__main__':
    main()
