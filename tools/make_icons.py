"""Builds the Android launcher icons and splash screens from a 16x16 pixel glyph.
Run from the repo root: python3 tools/make_icons.py"""
import glob, os
from PIL import Image

# The calculator sprite from app/art.js, in the default theme's colours.
GLYPH = [
    '..kkkkkkkkkkkk..',
    '.kOOOOOOOOOOook.',
    '.kOkkkkkkkkkkqk.',
    '.kOklllllllLkqk.',
    '.kOkllLlLLlLkqk.',
    '.kOkllLlLllLkqk.',
    '.kOkkkkkkkkkkqk.',
    '.kOooooooooooqk.',
    '.kowWowWowWoTtk.',
    '.kogsogsogsotdk.',
    '.kooooooooooqqk.',
    '.kowWowWowWoRrk.',
    '.kogsogsogsoruk.',
    '.kqqqqqqqqqqqqk.',
    '..kkkkkkkkkkkk..',
    '................',
]
COLOURS = {k: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,) for k, h in {
    'k': '0a0a12', 'O': 'ffcc87', 'o': 'ff9f1c', 'q': 'ac6c22', 'l': 'b8c99a', 'L': '1e2a12', 'w': 'ffffff', 'W': 'd5d9ec',
    'g': '9aa0bd', 's': '5b6080', 'T': '96eadf', 't': '2dd4bf', 'd': '1e7a7e', 'R': 'ff9a8a', 'r': 'ee4b4b', 'u': '9c1f3c'}.items()}

RES = 'android/app/src/main/res'
BG = (11, 11, 22, 255)

def glyph(scale=1, pad=0, bg=None):
    size = 16 * scale + 2 * pad
    img = Image.new('RGBA', (size, size), bg or (0, 0, 0, 0))
    px = img.load()
    for y, row in enumerate(GLYPH):
        for x, ch in enumerate(row):
            c = COLOURS.get(ch)
            if not c: continue
            for dy in range(scale):
                for dx in range(scale):
                    px[pad + x * scale + dx, pad + y * scale + dy] = c
    return img

for dens, size in {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
    d = f'{RES}/mipmap-{dens}'
    os.makedirs(d, exist_ok=True)
    full = glyph(pad=4, bg=BG).resize((size, size), Image.NEAREST)
    full.save(f'{d}/ic_launcher.png'); full.save(f'{d}/ic_launcher_round.png')
    fg_size = size * 108 // 48  # adaptive icon foreground, glyph inside the safe zone
    fg = Image.new('RGBA', (fg_size, fg_size), (0, 0, 0, 0))
    g = glyph().resize((fg_size * 56 // 108,) * 2, Image.NEAREST)
    fg.paste(g, ((fg_size - g.width) // 2,) * 2, g)
    fg.save(f'{d}/ic_launcher_foreground.png')

for p in glob.glob(f'{RES}/drawable*/splash.png'):
    w, h = Image.open(p).size
    img = Image.new('RGB', (w, h), BG[:3])
    s = max(48, min(w, h) // 4 // 24 * 24)
    icon = glyph(pad=4, bg=BG).resize((s, s), Image.NEAREST)
    img.paste(icon, ((w - s) // 2, (h - s) // 2), icon)
    img.save(p)

bgxml = f'{RES}/values/ic_launcher_background.xml'
if os.path.exists(bgxml):
    open(bgxml, 'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0B0B16</color>\n</resources>\n')
# Web icon: one rect per run of same-coloured pixels.
rects = []
for y, row in enumerate(GLYPH):
    x = 0
    while x < 16:
        n = 1
        while x + n < 16 and row[x + n] == row[x]: n += 1
        if row[x] in COLOURS: rects.append('<rect x="%d" y="%d" width="%d" height="1" fill="#%02x%02x%02x"/>' % (x + 4, y + 4, n, *COLOURS[row[x]][:3]))
        x += n
open('app/icon.svg', 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" shape-rendering="crispEdges"><rect width="24" height="24" fill="#0b0b16"/>' + ''.join(rects) + '</svg>\n')
print('icons ok')
