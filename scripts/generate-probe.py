#!/usr/bin/env python3
"""plan 52 — read a line-screen reference's field: for each line, the white thickness across it at
regular points along it, printed as digits 0-9 (0 = none, 9 = full pitch). Run with -I.

  python3 -I scripts/generate-probe.py <ref.png> <h|v> <count> [inset=128] [cols=48]
"""
import sys
from PIL import Image

ref, orient, n = sys.argv[1], sys.argv[2], int(sys.argv[3])
inset = int(sys.argv[4]) if len(sys.argv) > 4 else 128
cols = int(sys.argv[5]) if len(sys.argv) > 5 else 48
im = Image.open(ref).convert('L')
S = 2  # references are @2x
W, H = im.size[0] // S, im.size[1] // S
px = im.load()
box = (inset, inset, W - 2 * inset, H - 2 * inset)
vert = orient == 'v'
across = box[2] if vert else box[3]
along = box[3] if vert else box[2]
pitch = across / n


def white(x, y):
    return px[int(x * S), int(y * S)] > 127


for i in range(n):
    c = (i + 0.5) * pitch
    row = ''
    for j in range(cols):
        t = (j + 0.5) * along / cols
        th = 0
        k = -pitch / 2
        while k < pitch / 2:
            x, y = (box[0] + c + k, box[1] + t) if vert else (box[0] + t, box[1] + c + k)
            if 0 <= x < W and 0 <= y < H and white(x, y):
                th += 0.25
            k += 0.25
        row += str(min(9, round(th / pitch * 9)))
    print(f'{i:3d} {row}')
