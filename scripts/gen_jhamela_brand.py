#!/usr/bin/env python3
"""Generate JHAMELA brand mark SVG assets.

Concept: "A crowd of red human figures forming the silhouette of Bangladesh
against a deep green field." Neo-brutalist visual language.

Outputs (into /home/z/my-project/public/brand/):
  - jhamela-hero.svg     (600x600, large hero/brand mark)
  - jhamela-mark.svg     (48x48, compact nav mark)
  - favicon.svg          (32x32, favicon-grade)
  - wordmark-bn.svg      (Bengali wordmark "ঝামেলা", red, hard shadow)
  - og-default.svg       (1200x630, Open Graph default)
"""
import os
import random

OUT_DIR = "/home/z/my-project/public/brand"
os.makedirs(OUT_DIR, exist_ok=True)

# -------- Color tokens (from DESIGN_SYSTEM.md / worklog) --------
GREEN      = "#0B3D2E"   # national grounding (deep green field)
GREEN_DEEP = "#082A1F"   # texture accent (slightly darker green)
RED        = "#E63946"   # urgency / attention (crowd)
RED_DEEP   = "#C8323F"   # variation accent in crowd
BLACK      = "#0A0A0A"   # neo-brutalist borders & shadows
CREAM      = "#F1ECE0"
WHITE      = "#FFFFFF"

# -------- Bangladesh silhouette (hero scale, viewBox 600x600) --------
# Stylized abstraction: rectangular-ish landmass with characteristic
# NW notch (India Siliguri corridor bite) and SE tapering (Cox's Bazar).
BANGLADESH_PATH_HERO = (
    "M 200,140 L 290,135 L 380,138 L 425,165 "
    "L 460,215 L 472,275 L 470,335 L 450,395 "
    "L 415,440 L 365,470 L 295,485 L 220,470 "
    "L 165,440 L 135,390 L 125,330 L 128,260 "
    "L 145,200 L 168,168 L 200,200 Z"
)
BANGLADESH_POLY_HERO = [
    (200, 140), (290, 135), (380, 138), (425, 165),
    (460, 215), (472, 275), (470, 335), (450, 395),
    (415, 440), (365, 470), (295, 485), (220, 470),
    (165, 440), (135, 390), (125, 330), (128, 260),
    (145, 200), (168, 168), (200, 200),
]

# -------- Bangladesh silhouette (mark scale, viewBox 48x48) --------
# Same character: NW notch + SE tapering, simplified for legibility at 32px.
BANGLADESH_PATH_MARK = (
    "M 18,12 L 28,11 L 33,13 L 36,17 "
    "L 37,23 L 36,29 L 33,33 L 28,35 "
    "L 22,36 L 16,34 L 13,30 L 11,24 "
    "L 11,18 L 13,14 L 18,17 Z"
)

# -------- Geometry helpers --------
def point_in_polygon(px, py, poly):
    """Ray-casting point-in-polygon test."""
    n = len(poly)
    inside = False
    j = n - 1
    for i in range(n):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if ((yi > py) != (yj > py)) and \
           (px < (xj - xi) * (py - yi) / (yj - yi) + xi):
            inside = not inside
        j = i
    return inside

# Person figure sizes (head_r, body_w, body_h).
# Must match the <g id="figS/M/L"> symbol definitions below.
SIZES = [
    (2.4, 4.6, 6.5),   # Small
    (3.0, 5.8, 8.0),   # Medium (most common)
    (3.6, 7.0, 9.5),   # Large
]

def gen_crowd_positions(poly, x_min, x_max, y_min, y_max,
                        spacing, seed=42,
                        size_weights=(2, 5, 2), accent_ratio=0.12):
    """Generate crowd figure positions on a jittered hex-ish grid
    constrained to lie inside the polygon (with small inset check)."""
    rng = random.Random(seed)
    figures = []
    for y in range(y_min, y_max, spacing):
        row_offset = (spacing // 2) if ((y - y_min) // spacing) % 2 else 0
        for x in range(x_min, x_max, spacing):
            jx = x + row_offset + rng.uniform(-2.5, 2.5)
            jy = y + rng.uniform(-2.5, 2.5)
            # Require both head and body-bottom inside polygon
            if not point_in_polygon(jx, jy, poly):
                continue
            if not point_in_polygon(jx, jy + 9, poly):
                continue
            if not point_in_polygon(jx - 4, jy + 4, poly):
                continue
            if not point_in_polygon(jx + 4, jy + 4, poly):
                continue
            size_idx = rng.choices([0, 1, 2], weights=size_weights)[0]
            color = RED if rng.random() > accent_ratio else RED_DEEP
            figures.append((jx, jy, size_idx, color))
    return figures

# Inline symbol defs (shared shape grammar for hero + OG)
SYMBOL_DEFS = (
    '    <g id="figS">'
    '<circle cx="0" cy="0" r="2.4" fill="currentColor"/>'
    '<path d="M -2.3,3.6 L 2.3,3.6 L 2.9,10.1 L -2.9,10.1 Z" fill="currentColor"/>'
    '</g>\n'
    '    <g id="figM">'
    '<circle cx="0" cy="0" r="3.0" fill="currentColor"/>'
    '<path d="M -2.9,4.2 L 2.9,4.2 L 3.5,12.2 L -3.5,12.2 Z" fill="currentColor"/>'
    '</g>\n'
    '    <g id="figL">'
    '<circle cx="0" cy="0" r="3.6" fill="currentColor"/>'
    '<path d="M -3.5,4.8 L 3.5,4.8 L 4.1,14.3 L -4.1,14.3 Z" fill="currentColor"/>'
    '</g>'
)

def render_crowd_uses(figures, indent='    '):
    """Render the figures as <use> elements grouped by color.
    Using <use href="#figX" x=".." y=".."> keeps file size small."""
    by_color = {}
    for cx, cy, size_idx, color in figures:
        by_color.setdefault(color, []).append((size_idx, cx, cy))
    out = []
    sym_names = ["figS", "figM", "figL"]
    for color, items in by_color.items():
        out.append(f'{indent}<g color="{color}">')
        for size_idx, cx, cy in items:
            out.append(f'{indent}  <use href="#{sym_names[size_idx]}" '
                       f'x="{cx:.2f}" y="{cy:.2f}"/>')
        out.append(f'{indent}</g>')
    return "\n".join(out)


# ============================================================
# 1. HERO - jhamela-hero.svg (600x600)
# ============================================================
def gen_hero():
    W, H = 600, 600
    rng = random.Random(99)
    figures = gen_crowd_positions(
        BANGLADESH_POLY_HERO, 120, 480, 135, 485,
        spacing=17, seed=7,
    )

    out = []
    out.append('<?xml version="1.0" encoding="UTF-8"?>')
    out.append(
        f'<svg xmlns="http://www.w3.org/2000/svg" '
        f'viewBox="0 0 {W} {H}" width="{W}" height="{H}" '
        f'role="img" aria-labelledby="heroTitle heroDesc">'
    )
    out.append('  <title id="heroTitle">JHAMELA brand mark</title>')
    out.append('  <desc id="heroDesc">A crowd of red human figures forming the '
               'silhouette of Bangladesh on a deep green field.</desc>')
    out.append('  <defs>')
    out.append(f'    <clipPath id="bdClipHero">'
               f'<path d="{BANGLADESH_PATH_HERO}"/></clipPath>')
    out.append(SYMBOL_DEFS)
    out.append('  </defs>')

    # Hard offset shadow (black rounded rect at +14,+14)
    out.append(f'  <rect x="44" y="44" width="556" height="556" '
               f'rx="28" ry="28" fill="{BLACK}"/>')
    # Deep-green field with thick black border
    out.append(f'  <rect x="30" y="30" width="540" height="540" '
               f'rx="28" ry="28" fill="{GREEN}" '
               f'stroke="{BLACK}" stroke-width="8"/>')

    # Subtle field texture: scattered darker-green dots outside map bbox
    for _ in range(70):
        tx = rng.uniform(45, 555)
        ty = rng.uniform(45, 555)
        if 120 < tx < 480 and 130 < ty < 490:
            continue
        out.append(f'  <circle cx="{tx:.1f}" cy="{ty:.1f}" '
                   f'r="{rng.uniform(0.6, 1.5):.1f}" '
                   f'fill="{GREEN_DEEP}" opacity="0.55"/>')

    # Crowd of red figures clipped to Bangladesh silhouette
    out.append(f'  <g clip-path="url(#bdClipHero)">')
    out.append(render_crowd_uses(figures, indent='    '))
    out.append('  </g>')

    # Faint silhouette outline for definition
    out.append(f'  <path d="{BANGLADESH_PATH_HERO}" fill="none" '
               f'stroke="{BLACK}" stroke-width="3" '
               f'stroke-linejoin="round" opacity="0.5"/>')
    out.append('</svg>')
    return "\n".join(out), len(figures)


# ============================================================
# 2. NAV MARK - jhamela-mark.svg (48x48)
# ============================================================
def gen_mark():
    W, H = 48, 48
    out = []
    out.append('<?xml version="1.0" encoding="UTF-8"?>')
    out.append(
        f'<svg xmlns="http://www.w3.org/2000/svg" '
        f'viewBox="0 0 {W} {H}" width="{W}" height="{H}" '
        f'role="img" aria-label="JHAMELA navigation mark">'
    )
    # Hard offset shadow
    out.append(f'  <rect x="7" y="7" width="38" height="38" '
               f'rx="7" ry="7" fill="{BLACK}"/>')
    # Deep-green field, thick black border
    out.append(f'  <rect x="3" y="3" width="38" height="38" '
               f'rx="7" ry="7" fill="{GREEN}" '
               f'stroke="{BLACK}" stroke-width="3"/>')
    # Bold red Bangladesh-suggesting rounded silhouette
    out.append(f'  <path d="{BANGLADESH_PATH_MARK}" fill="{RED}" '
               f'stroke="{BLACK}" stroke-width="2.5" '
               f'stroke-linejoin="round"/>')
    out.append('</svg>')
    return "\n".join(out)


# ============================================================
# 3. FAVICON - favicon.svg (32x32)
# ============================================================
def gen_favicon():
    W, H = 32, 32
    out = []
    out.append('<?xml version="1.0" encoding="UTF-8"?>')
    out.append(
        f'<svg xmlns="http://www.w3.org/2000/svg" '
        f'viewBox="0 0 {W} {H}" width="{W}" height="{H}" '
        f'role="img" aria-label="JHAMELA favicon">'
    )
    # Hard offset shadow
    out.append(f'  <rect x="6" y="6" width="24" height="24" '
               f'rx="5" ry="5" fill="{BLACK}"/>')
    # Deep-green field, thick black border
    out.append(f'  <rect x="3" y="3" width="24" height="24" '
               f'rx="5" ry="5" fill="{GREEN}" '
               f'stroke="{BLACK}" stroke-width="2.5"/>')
    # 3 bold red dots in a triangle (crowd abstraction)
    # Big enough to be legible at 16px display size.
    dots = [
        (15, 11, 4.0),   # top
        (10, 20, 3.8),   # bottom-left
        (20, 20, 3.8),   # bottom-right
    ]
    for cx, cy, r in dots:
        out.append(f'  <circle cx="{cx}" cy="{cy}" r="{r}" fill="{RED}"/>')
    out.append('</svg>')
    return "\n".join(out)


# ============================================================
# 4. WORDMARK (Bengali) - wordmark-bn.svg
# ============================================================
def gen_wordmark():
    W, H = 420, 130
    text = "ঝামেলা"
    out = []
    out.append('<?xml version="1.0" encoding="UTF-8"?>')
    out.append(
        f'<svg xmlns="http://www.w3.org/2000/svg" '
        f'viewBox="0 0 {W} {H}" width="{W}" height="{H}" '
        f'role="img" aria-label="ঝামেলা wordmark">'
    )
    # Hard offset shadow (black text shifted +5,+5)
    out.append(
        f'  <text lang="bn" x="215" y="100" text-anchor="middle" '
        f'font-family="Atma, \'Hind Siliguri\', sans-serif" '
        f'font-weight="700" font-size="86" fill="{BLACK}">{text}</text>'
    )
    # Red text on top
    out.append(
        f'  <text lang="bn" x="210" y="95" text-anchor="middle" '
        f'font-family="Atma, \'Hind Siliguri\', sans-serif" '
        f'font-weight="700" font-size="86" fill="{RED}">{text}</text>'
    )
    out.append('</svg>')
    return "\n".join(out)


# ============================================================
# 5. OG DEFAULT - og-default.svg (1200x630)
# ============================================================
def gen_og():
    W, H = 1200, 630
    rng = random.Random(33)
    figures = gen_crowd_positions(
        BANGLADESH_POLY_HERO, 120, 480, 135, 485,
        spacing=17, seed=7,
    )

    out = []
    out.append('<?xml version="1.0" encoding="UTF-8"?>')
    out.append(
        f'<svg xmlns="http://www.w3.org/2000/svg" '
        f'viewBox="0 0 {W} {H}" width="{W}" height="{H}" '
        f'role="img" aria-labelledby="ogTitle ogDesc">'
    )
    out.append('  <title id="ogTitle">ঝামেলা - JHAMELA</title>')
    out.append('  <desc id="ogDesc">Anonymous public-experience '
               'intelligence platform for Bangladesh.</desc>')

    # Defs: clipPath + figure symbols
    out.append('  <defs>')
    out.append(f'    <clipPath id="bdClipOG">'
               f'<path d="{BANGLADESH_PATH_HERO}"/></clipPath>')
    out.append(SYMBOL_DEFS)
    out.append('  </defs>')

    # Hard offset shadow of background (+8,+8)
    out.append(f'  <rect x="18" y="18" width="1180" height="610" '
               f'rx="20" ry="20" fill="{BLACK}"/>')
    # Deep-green background, thick black border
    out.append(
        f'  <rect x="10" y="10" width="1180" height="610" '
        f'rx="20" ry="20" fill="{GREEN}" '
        f'stroke="{BLACK}" stroke-width="8"/>'
    )
    # Subtle field texture
    for _ in range(140):
        tx = rng.uniform(30, W - 30)
        ty = rng.uniform(30, H - 30)
        out.append(f'  <circle cx="{tx:.1f}" cy="{ty:.1f}" '
                   f'r="{rng.uniform(0.8, 2.0):.1f}" '
                   f'fill="{GREEN_DEEP}" opacity="0.4"/>')

    # --- LEFT: hero mark, scaled 0.72 of 600x600 = 432x432, centered ---
    hero_scale = 0.72
    hero_x = 60
    hero_y = (H - 600 * hero_scale) / 2  # ~ 99
    out.append(f'  <g transform="translate({hero_x},{hero_y:.0f}) '
               f'scale({hero_scale})">')
    out.append(f'    <rect x="44" y="44" width="556" height="556" '
               f'rx="28" ry="28" fill="{BLACK}"/>')
    out.append(f'    <rect x="30" y="30" width="540" height="540" '
               f'rx="28" ry="28" fill="{GREEN}" '
               f'stroke="{BLACK}" stroke-width="8"/>')
    out.append(f'    <g clip-path="url(#bdClipOG)">')
    out.append(render_crowd_uses(figures, indent='      '))
    out.append(f'    </g>')
    out.append(f'    <path d="{BANGLADESH_PATH_HERO}" fill="none" '
               f'stroke="{BLACK}" stroke-width="3" '
               f'stroke-linejoin="round" opacity="0.5"/>')
    out.append(f'  </g>')

    # --- RIGHT: text block with hard offset shadows ---
    text_x = 540

    # ঝামেলা (large red, Atma-style) + hard shadow
    out.append(
        f'  <text lang="bn" x="{text_x + 6}" y="216" '
        f'font-family="Atma, \'Hind Siliguri\', sans-serif" '
        f'font-weight="700" font-size="98" fill="{BLACK}">ঝামেলা</text>'
    )
    out.append(
        f'  <text lang="bn" x="{text_x}" y="210" '
        f'font-family="Atma, \'Hind Siliguri\', sans-serif" '
        f'font-weight="700" font-size="98" fill="{RED}">ঝামেলা</text>'
    )
    # JHAMELA (Bricolage-style, white) + hard shadow
    out.append(
        f'  <text x="{text_x + 5}" y="316" '
        f'font-family="\'Bricolage Grotesque\', \'Inter\', sans-serif" '
        f'font-weight="700" font-size="64" fill="{BLACK}" '
        f'letter-spacing="2">JHAMELA</text>'
    )
    out.append(
        f'  <text x="{text_x}" y="311" '
        f'font-family="\'Bricolage Grotesque\', \'Inter\', sans-serif" '
        f'font-weight="700" font-size="64" fill="{WHITE}" '
        f'letter-spacing="2">JHAMELA</text>'
    )
    # Tagline ঝামেলা জেনে নিন। (Hind Siliguri, white) + hard shadow
    out.append(
        f'  <text lang="bn" x="{text_x + 3}" y="406" '
        f'font-family="\'Hind Siliguri\', sans-serif" '
        f'font-weight="500" font-size="34" fill="{BLACK}">'
        f'ঝামেলা জেনে নিন।</text>'
    )
    out.append(
        f'  <text lang="bn" x="{text_x}" y="403" '
        f'font-family="\'Hind Siliguri\', sans-serif" '
        f'font-weight="500" font-size="34" fill="{WHITE}">'
        f'ঝামেলা জেনে নিন।</text>'
    )
    # Neo-brutalist accent rule under tagline
    out.append(f'  <rect x="{text_x}" y="432" width="120" height="6" '
               f'fill="{RED}" stroke="{BLACK}" stroke-width="1.5"/>')
    # Sub-label "ANONYMOUS - BANGLADESH" micro-tag (white, Bricolage)
    out.append(
        f'  <text x="{text_x}" y="478" '
        f'font-family="\'Bricolage Grotesque\', \'Inter\', sans-serif" '
        f'font-weight="600" font-size="20" fill="{WHITE}" '
        f'letter-spacing="4" opacity="0.85">'
        f'ANONYMOUS · BANGLADESH</text>'
    )

    out.append('</svg>')
    return "\n".join(out)


# ============================================================
# Main - write all files
# ============================================================
def main():
    files = {}

    hero, n_figs = gen_hero()
    files['jhamela-hero.svg'] = hero
    files['jhamela-mark.svg'] = gen_mark()
    files['favicon.svg'] = gen_favicon()
    files['wordmark-bn.svg'] = gen_wordmark()
    files['og-default.svg'] = gen_og()

    print(f"Hero crowd figure count: {n_figs}\n")
    print(f"{'File':<22} {'Size':>10}")
    print("-" * 36)
    for name, content in files.items():
        path = os.path.join(OUT_DIR, name)
        with open(path, 'w', encoding='utf-8') as f:
            f.write(content)
        size = os.path.getsize(path)
        print(f"  {name:<20} {size:>8,} B")
    print(f"\nAll files written to {OUT_DIR}")


if __name__ == '__main__':
    main()
