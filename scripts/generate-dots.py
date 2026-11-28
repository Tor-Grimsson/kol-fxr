#!/usr/bin/env python3
"""plan 52 — read a dot-screen reference SVG: every subpath's bbox → (cx, cy, r). Prints the pitch
estimate, the radius range, and a map of radius (0-9) on a coarse grid. Run with -I.

  python3 -I scripts/generate-dots.py <ref.svg> [cols=40]
"""
import re
import sys

src = open(sys.argv[1]).read()
cols = int(sys.argv[2]) if len(sys.argv) > 2 else 40
d = max(re.findall(r'<path d="([^"]+)"', src), key=len)
toks = re.findall(r'[MLHVCZQSmlhvcz]|-?\d*\.?\d+(?:e-?\d+)?', d)
subs, cur, x, y, cmd = [], [], 0.0, 0.0, None
i = 0
while i < len(toks):
    t = toks[i]
    if t.isalpha():
        cmd = t
        i += 1
        if cmd in 'Zz':
            if cur:
                subs.append(cur)
            cur = []
        continue
    n = {'M': 2, 'L': 2, 'H': 1, 'V': 1, 'C': 6, 'Q': 4, 'S': 4}[cmd.upper()]
    a = [float(v) for v in toks[i:i + n]]
    i += n
    if cmd == 'M':
        if cur:
            subs.append(cur)
        cur = []
        x, y = a
    elif cmd == 'H':
        x = a[0]
    elif cmd == 'V':
        y = a[0]
    else:
        x, y = a[-2], a[-1]
    cur.append((x, y))
if cur:
    subs.append(cur)
dots = []
for s in subs:
    xs = [p[0] for p in s]
    ys = [p[1] for p in s]
    w, h = max(xs) - min(xs), max(ys) - min(ys)
    dots.append(((max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2, w / 2, h / 2))
print(f'{len(dots)} subpaths')
rs = sorted(r for *_, r, _h in dots)
print('r min/med/max', round(rs[0], 2), round(rs[len(rs) // 2], 2), round(rs[-1], 2))
xs = sorted(set(round(c[0]) for c in dots))
ys = sorted(set(round(c[1]) for c in dots))
print('distinct x', len(xs), 'distinct y', len(ys))
x0, x1 = min(c[0] for c in dots), max(c[0] for c in dots)
y0, y1 = min(c[1] for c in dots), max(c[1] for c in dots)
print('extent', round(x0), round(x1), round(y0), round(y1))
rows = round(cols * (y1 - y0) / max(1, x1 - x0))
grid = [[0.0] * cols for _ in range(rows)]
for cx, cy, r, _ in dots:
    gx = min(cols - 1, int((cx - x0) / max(1, x1 - x0) * cols))
    gy = min(rows - 1, int((cy - y0) / max(1, y1 - y0) * rows))
    grid[gy][gx] = max(grid[gy][gx], r)
for row in grid:
    print(''.join(str(min(9, round(r / rs[-1] * 9))) if r else '.' for r in row))
