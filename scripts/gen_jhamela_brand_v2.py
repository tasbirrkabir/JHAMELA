#!/usr/bin/env python3
"""JHAMELA brand mark generator v2 — neo-brutalist editorial system.

Concept (locked): "A crowd of people forming the Bangladesh silhouette."
  - Crowd of small red human figures = collective voices / community
  - Bangladesh silhouette = Bangladesh-first civic context
  - Red (#E63946) = urgency / attention
  - Deep green (#0B3D2E) = national grounding
  - Black border + warm off-white canvas = neo-brutalist editorial

Visual language is shared across all 5 deliverables:
  - Deep-green rounded-square field with thick black border + hard offset shadow.
  - Bangladesh silhouette populated by red human figures.
  - At hero scale: dense crowd (no separate outline) forms the silhouette.
  - At small scales: simplified bold silhouette + a few off-white figure-dots inside.

Outputs (overwrites in /home/z/my-project/public/brand/):
  favicon.svg        (32x32)   — silhouette + 3 figure-dots, legible at 16px
  jhamela-mark.svg   (48x48)   — silhouette + 5 figure-dots, used at ~36px
  jhamela-hero.svg   (600x600) — dense crowd forming the silhouette
  wordmark-bn.svg    (~480x140) — Bengali "ঝামেলা" red + hard shadow
  og-default.svg     (1200x630) — social share image

All SVGs: self-contained, presentation attributes inline, hard offset shadows
(duplicated offset shape — no filters, no blur), thick black borders.
"""
import os
import random

OUT = "/home/z/my-project/public/brand"

# Palette (exact, per spec)
GREEN = "#0B3D2E"
RED = "#E63946"
RED_DK = "#C42B38"        # subtle variation red, sparingly used in hero crowd
BLACK = "#0A0A0A"
OFFWHITE = "#FFFBF0"


# --------------------------------------------------------------------------
# Bangladesh silhouette (normalized to its own bbox = [0,1]x[0,1])
# Designed clockwise from the NW notch. Sharp angular path (only L commands)
# — neo-brutalist, and the sharp features (NW notch, SE point) survive
# pixelation at 16x16 better than smooth quadratic curves.
# Captures:
#   * NW notch    — EXAGGERATED inward V-cut at top-left (West Bengal notch)
#   * West side   — relatively straight border with West Bengal
#   * South coast — concave Bay of Bengal curve (3 sharp segments)
#   * SE taper    — sharp narrowing to a point (Chittagong / Teknaf)
#   * NE shoulder — Sylhet bulge
# --------------------------------------------------------------------------
_BD_RAW = [
    # NW corner with EXAGGERATED inward notch (a sharp V cut into the silhouette)
    (0.30, 0.04),   # NW top edge (just east of the notch)
    (0.10, 0.10),   # NW outward spike (westward — the left wall of the notch)
    (0.28, 0.20),   # notch bottom (sharp V-point INTO the silhouette)
    # West edge going south
    (0.20, 0.28),
    (0.15, 0.40),
    (0.15, 0.52),
    (0.17, 0.64),
    (0.20, 0.75),
    # SW corner
    (0.25, 0.84),
    # South coast (concave curve — 3 sharp segments)
    (0.34, 0.91),
    (0.48, 0.95),
    (0.62, 0.95),
    (0.74, 0.91),
    # SE taper (sharp narrowing to a point)
    (0.85, 0.84),
    (0.93, 0.74),
    (0.95, 0.65),   # SE point (sharp tip!)
    # East side going north
    (0.90, 0.55),
    (0.86, 0.45),
    (0.82, 0.35),
    # NE shoulder (Sylhet bulge — outward)
    (0.80, 0.26),
    (0.72, 0.18),
    (0.60, 0.12),
    # Top edge going west
    (0.45, 0.08),
]
_xs = [p[0] for p in _BD_RAW]; _ys = [p[1] for p in _BD_RAW]
_minx, _maxx = min(_xs), max(_xs)
_miny, _maxy = min(_ys), max(_ys)
BD = [((x - _minx) / (_maxx - _minx), (y - _miny) / (_maxy - _miny)) for (x, y) in _BD_RAW]


def bd_polygon(sx, sy, ox, oy):
    """Return list of (x,y) points for the silhouette scaled + translated."""
    return [(x * sx + ox, y * sy + oy) for (x, y) in BD]


def bd_path(pts):
    """SVG path: sharp straight lines (L commands only) for an angular,
    neo-brutalist silhouette that survives pixelation at tiny sizes."""
    cmds = [f"M {pts[0][0]:.2f} {pts[0][1]:.2f}"]
    for i in range(1, len(pts)):
        cmds.append(f"L {pts[i][0]:.2f} {pts[i][1]:.2f}")
    cmds.append("Z")
    return " ".join(cmds)


def point_in_poly(x, y, poly):
    """Ray-casting point-in-polygon test."""
    n = len(poly); inside = False; j = n - 1
    for i in range(n):
        xi, yi = poly[i]; xj, yj = poly[j]
        if ((yi > y) != (yj > y)) and (x < (xj - xi) * (y - yi) / (yj - yi) + xi):
            inside = not inside
        j = i
    return inside


def fig_fits(cx, cy, poly, inset=4.5):
    """True if a figure centered at (cx,cy) with ~`inset` radius fits inside poly."""
    for dx, dy in [(0, 0), (inset, 0), (-inset, 0), (0, inset), (0, -inset)]:
        if not point_in_poly(cx + dx, cy + dy, poly):
            return False
    return True


# ---------- Figure templates (3 size tiers) ----------
# Each <g> defines a small head-and-shoulders silhouette. Inner shapes have
# no fill so a <use> can override via its own fill attribute.
FIG_DEFS = f'''<defs>
  <g id="figS"><circle cx="0" cy="-3.0" r="1.7"/><path d="M -2.4 -0.6 Q -2.6 3.4 0 3.4 Q 2.6 3.4 2.4 -0.6 Q 0 -1.4 -2.4 -0.6 Z"/></g>
  <g id="figM"><circle cx="0" cy="-4.0" r="2.2"/><path d="M -3.1 -0.8 Q -3.4 4.4 0 4.4 Q 3.4 4.4 3.1 -0.8 Q 0 -1.8 -3.1 -0.8 Z"/></g>
  <g id="figL"><circle cx="0" cy="-5.2" r="2.8"/><path d="M -4.0 -1.0 Q -4.4 5.6 0 5.6 Q 4.4 5.6 4.0 -1.0 Q 0 -2.2 -4.0 -1.0 Z"/></g>
</defs>'''


# Tiny "figure dot" used inside the small marks — a head circle + bell-shape body.
# Radius r = head radius. Body extends ~2.4r wide, ~2.0r tall below the head.
def figure_dot(cx, cy, r, color):
    """Tiny person silhouette (head + bell body) for inside the small marks."""
    bw = r * 1.45
    bh = r * 2.0
    return (
        f'<g fill="{color}">'
        f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="{r:.2f}"/>'
        f'<path d="M {cx - bw:.2f} {cy + r * 0.5:.2f} '
        f'Q {cx - bw:.2f} {cy + bh:.2f} {cx:.2f} {cy + bh:.2f} '
        f'Q {cx + bw:.2f} {cy + bh:.2f} {cx + bw:.2f} {cy + r * 0.5:.2f} '
        f'Q {cx:.2f} {cy + r * 0.1:.2f} {cx - bw:.2f} {cy + r * 0.5:.2f} Z"/>'
        f'</g>'
    )


# --------------------------------------------------------------------------
# FAVICON  (32x32, must read at 16px)
# Strategy: bold red Bangladesh silhouette (fill only — no internal stroke
# at this tiny scale, keeps the silhouette crisp) + 5 off-white figure dots
# in a tight crowd-cluster (head + bell body). VLM-validated: 5 dots read
# as a "crowd" where 3 read as generic decoration.
# --------------------------------------------------------------------------
def gen_favicon():
    rect_shadow = f'<rect x="6" y="6" width="24" height="24" rx="6" fill="{BLACK}"/>'
    rect_field = (f'<rect x="3" y="3" width="24" height="24" rx="6" '
                  f'fill="{GREEN}" stroke="{BLACK}" stroke-width="2.5"/>')
    # Silhouette: bbox (5,3)→(26,28), scale (21,25), offset (5,3) — fills the inner area
    poly = bd_polygon(21, 25, 5, 3)
    sil_path = bd_path(poly)
    silhouette = f'<path d="{sil_path}" fill="{RED}"/>'
    # 5 OFFWHITE figure dots inside the silhouette (verified interior positions).
    dots = (figure_dot(13.5, 11.5, 1.9, OFFWHITE)
            + figure_dot(17.5, 13.5, 1.9, OFFWHITE)
            + figure_dot(14.0, 17.0, 1.9, OFFWHITE)
            + figure_dot(18.0, 19.0, 1.9, OFFWHITE)
            + figure_dot(14.0, 22.5, 1.9, OFFWHITE))
    return f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" role="img" aria-label="JHAMELA favicon — Bangladesh silhouette formed by a crowd">
  {rect_shadow}
  {rect_field}
  {silhouette}
  {dots}
</svg>'''


# --------------------------------------------------------------------------
# NAV MARK  (48x48, used at ~36px)
# Same visual language as favicon, slightly more detail (7 figure-dots,
# slightly larger viewBox so each dot is clearly a "person" mark).
# --------------------------------------------------------------------------
def gen_mark():
    rect_shadow = f'<rect x="8" y="8" width="38" height="38" rx="8" fill="{BLACK}"/>'
    rect_field = (f'<rect x="3" y="3" width="38" height="38" rx="8" '
                  f'fill="{GREEN}" stroke="{BLACK}" stroke-width="3"/>')
    # Silhouette: bbox (9,5)→(40,42), scale (31,37), offset (9,5) — fills the inner area
    poly = bd_polygon(31, 37, 9, 5)
    sil_path = bd_path(poly)
    silhouette = (f'<path d="{sil_path}" fill="{RED}" stroke="{BLACK}" '
                  f'stroke-width="1.2" stroke-linejoin="round"/>')
    # 7 OFFWHITE figure dots inside the silhouette.
    dots = (figure_dot(19.0, 14.0, 2.2, OFFWHITE)
            + figure_dot(25.5, 16.5, 2.2, OFFWHITE)
            + figure_dot(16.5, 20.0, 2.2, OFFWHITE)
            + figure_dot(22.5, 22.5, 2.2, OFFWHITE)
            + figure_dot(29.5, 22.0, 2.2, OFFWHITE)
            + figure_dot(19.5, 29.0, 2.2, OFFWHITE)
            + figure_dot(26.0, 30.0, 2.2, OFFWHITE))
    return f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48" role="img" aria-label="JHAMELA navigation mark — Bangladesh silhouette formed by a crowd">
  {rect_shadow}
  {rect_field}
  {silhouette}
  {dots}
</svg>'''


# --------------------------------------------------------------------------
# HERO  (600x600)
# Dense crowd of small red figures forming the Bangladesh silhouette.
# --------------------------------------------------------------------------
def gen_hero():
    # Field
    shadow = f'<rect x="42" y="42" width="528" height="528" rx="44" fill="{BLACK}"/>'
    field = (f'<rect x="30" y="30" width="528" height="528" rx="44" '
             f'fill="{GREEN}" stroke="{BLACK}" stroke-width="8"/>')

    # Subtle OFFWHITE texture dots in the green field (printed editorial feel)
    rng = random.Random(7)
    dots = []
    for _ in range(150):
        x = rng.uniform(48, 542)
        y = rng.uniform(48, 542)
        r = rng.uniform(0.6, 1.6)
        op = rng.uniform(0.04, 0.10)
        dots.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{OFFWHITE}" fill-opacity="{op:.2f}"/>')
    dots_xml = "\n  ".join(dots)

    # Silhouette bbox (75, 65)→(525, 520), scale (450, 455), offset (75, 65)
    poly = bd_polygon(450, 455, 75, 65)

    # Crowd: jittered grid (alternating offset rows for organic density)
    rng2 = random.Random(20260822)
    figures = []
    spacing = 24
    bbox_x0, bbox_y0 = 65, 60
    bbox_x1, bbox_y1 = 535, 535
    row = 0
    cy = bbox_y0
    while cy < bbox_y1:
        x_off = (spacing / 2) if (row % 2) else 0
        cx = bbox_x0 + x_off
        while cx < bbox_x1:
            jx = cx + rng2.uniform(-4.5, 4.5)
            jy = cy + rng2.uniform(-4.5, 4.5)
            if fig_fits(jx, jy, poly, inset=4.0):
                roll = rng2.random()
                if roll < 0.50:
                    sz = "S"
                elif roll < 0.85:
                    sz = "M"
                else:
                    sz = "L"
                color = RED_DK if rng2.random() < 0.14 else RED
                figures.append(f'<use href="#fig{sz}" x="{jx:.1f}" y="{jy:.1f}" fill="{color}"/>')
            cx += spacing
        cy += spacing
        row += 1
    fig_xml = "\n  ".join(figures)

    return f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600" role="img" aria-label="JHAMELA hero brand mark — a crowd of red figures forming the Bangladesh silhouette">
  {FIG_DEFS}
  {shadow}
  {field}
  <g>
  {dots_xml}
  </g>
  <g>
  {fig_xml}
  </g>
</svg>''', len(figures)


# --------------------------------------------------------------------------
# WORDMARK  (~480x140)
# Bengali "ঝামেলা" in red Atma-style display with hard black offset shadow.
# --------------------------------------------------------------------------
def gen_wordmark():
    # Shadow text offset +4,+4 then main red text on top.
    return f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 140" width="480" height="140" role="img" aria-label="ঝামেলা wordmark">
  <text x="244" y="112" text-anchor="middle" lang="bn" font-family="Atma, 'Hind Siliguri', sans-serif" font-weight="700" font-size="108" fill="{BLACK}">ঝামেলা</text>
  <text x="240" y="108" text-anchor="middle" lang="bn" font-family="Atma, 'Hind Siliguri', sans-serif" font-weight="700" font-size="108" fill="{RED}">ঝামেলা</text>
</svg>'''


# --------------------------------------------------------------------------
# OG DEFAULT  (1200x630)
# Social share image. Hero mark left, Bengali+Latin wordmark+tagline right.
# --------------------------------------------------------------------------
def gen_lite_hero(size):
    """Simplified hero (rounded field + sparser crowd) for embedding in OG."""
    # Field for the lite hero (own border + shadow so it reads as a "card")
    shadow = (f'<rect x="10" y="10" width="{size}" height="{size}" rx="28" '
             f'fill="{BLACK}"/>')
    field = (f'<rect x="0" y="0" width="{size}" height="{size}" rx="28" '
             f'fill="{GREEN}" stroke="{BLACK}" stroke-width="6"/>')
    # Subtle texture dots
    rng = random.Random(13)
    dots = []
    for _ in range(50):
        x = rng.uniform(8, size - 8)
        y = rng.uniform(8, size - 8)
        r = rng.uniform(0.5, 1.2)
        op = rng.uniform(0.04, 0.08)
        dots.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{OFFWHITE}" fill-opacity="{op:.2f}"/>')
    dots_xml = "\n    ".join(dots)
    # Silhouette bbox inside the field: (size*0.13, size*0.11)→(size*0.88, size*0.92)
    poly = bd_polygon(size * 0.75, size * 0.81, size * 0.13, size * 0.11)
    rng2 = random.Random(99)
    figures = []
    spacing = size * 0.050  # ~19 at size=380
    bbox_x0, bbox_y0 = size * 0.10, size * 0.10
    bbox_x1, bbox_y1 = size * 0.92, size * 0.92
    row = 0
    cy = bbox_y0
    while cy < bbox_y1:
        x_off = (spacing / 2) if (row % 2) else 0
        cx = bbox_x0 + x_off
        while cx < bbox_x1:
            jx = cx + rng2.uniform(-3.0, 3.0)
            jy = cy + rng2.uniform(-3.0, 3.0)
            if fig_fits(jx, jy, poly, inset=3.2):
                roll = rng2.random()
                if roll < 0.55:
                    sz = "S"
                elif roll < 0.88:
                    sz = "M"
                else:
                    sz = "L"
                color = RED_DK if rng2.random() < 0.14 else RED
                figures.append(f'<use href="#fig{sz}" x="{jx:.1f}" y="{jy:.1f}" fill="{color}"/>')
            cx += spacing
        cy += spacing
        row += 1
    fig_xml = "\n    ".join(figures)
    inner = f'''    {shadow}
    {field}
    <g>
    {dots_xml}
    </g>
    <g>
    {fig_xml}
    </g>'''
    return inner, len(figures)


def gen_og():
    size = 380
    lite, n_figs = gen_lite_hero(size)
    # Field
    shadow = f'<rect x="34" y="34" width="1132" height="562" rx="20" fill="{BLACK}"/>'
    field = (f'<rect x="20" y="20" width="1132" height="562" rx="20" '
             f'fill="{GREEN}" stroke="{BLACK}" stroke-width="8"/>')
    # Lite hero placed at (60, 125) → centered vertically (315)
    hero_g = f'<g transform="translate(60, 125)">\n{lite}\n  </g>'
    # Right column text — anchor middle at x=830
    bn_shadow = (f'<text x="834" y="226" text-anchor="middle" lang="bn" '
                 f'font-family="Atma, \'Hind Siliguri\', sans-serif" '
                 f'font-weight="700" font-size="118" fill="{BLACK}">ঝামেলা</text>')
    bn_main = (f'<text x="830" y="222" text-anchor="middle" lang="bn" '
               f'font-family="Atma, \'Hind Siliguri\', sans-serif" '
               f'font-weight="700" font-size="118" fill="{RED}">ঝামেলা</text>')
    en = (f'<text x="830" y="290" text-anchor="middle" '
          f'font-family="\'Bricolage Grotesque\', Inter, sans-serif" '
          f'font-weight="700" font-size="44" letter-spacing="10" fill="{OFFWHITE}">JHAMELA</text>')
    tagline = (f'<text x="830" y="362" text-anchor="middle" lang="bn" '
              f'font-family="\'Hind Siliguri\', Atma, sans-serif" '
              f'font-weight="500" font-size="30" fill="{OFFWHITE}">ঝামেলা জেনে নিন।</text>')
    rule = f'<rect x="710" y="392" width="240" height="5" fill="{RED}"/>'
    micro = (f'<text x="830" y="432" text-anchor="middle" '
             f'font-family="\'Bricolage Grotesque\', Inter, sans-serif" '
             f'font-weight="600" font-size="16" letter-spacing="3" fill="{OFFWHITE}">ANONYMOUS · BANGLADESH</text>')
    return f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" role="img" aria-label="JHAMELA — anonymous civic intelligence for Bangladesh">
  {FIG_DEFS}
  {shadow}
  {field}
  {hero_g}
  {bn_shadow}
  {bn_main}
  {en}
  {tagline}
  {rule}
  {micro}
</svg>''', n_figs


def main():
    os.makedirs(OUT, exist_ok=True)
    fav = gen_favicon()
    mk = gen_mark()
    hero, n_hero = gen_hero()
    wm = gen_wordmark()
    og, n_og = gen_og()
    for name, content in [
        ("favicon.svg", fav),
        ("jhamela-mark.svg", mk),
        ("jhamela-hero.svg", hero),
        ("wordmark-bn.svg", wm),
        ("og-default.svg", og),
    ]:
        path = os.path.join(OUT, name)
        with open(path, "w", encoding="utf-8") as f:
            f.write(content)
        size = os.path.getsize(path)
        print(f"  {name:20s}  {size:>7d} B")
    print(f"  hero figures: {n_hero}, og figures: {n_og}")


if __name__ == "__main__":
    main()
