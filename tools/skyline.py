"""Draws the cathedral skyline on the home page and writes it to skyline.svg.

Run from the repository root: python3 tools/skyline.py
"""
import random

W, H = 1600, 900
R = random.Random(11)


def poly(pts):
    return "M" + "L".join(f"{x:.0f} {y:.0f}" for x, y in pts) + "Z"


def lancet(x, y, w, h):
    """A pointed window, wound as its own subpath so even-odd fill cuts it out."""
    return (f"M{x-w/2:.1f} {y:.1f}V{y-h+w:.1f}Q{x-w/2:.1f} {y-h+w*.35:.1f} {x:.1f} {y-h:.1f}"
            f"Q{x+w/2:.1f} {y-h+w*.35:.1f} {x+w/2:.1f} {y-h+w:.1f}V{y:.1f}Z")


def spire(x, base, w, h):
    """A steep roof with a finial and small crockets up each edge."""
    left, right = [], []
    n = max(3, int(h / 22))
    for i in range(n):
        t = i / n
        half = w / 2 * (1 - t)
        y = base - h * t
        left += [(x - half, y), (x - half - 2.2, y - 5), (x - half * .97, y - 7)]
        right += [(x + half, y), (x + half + 2.2, y - 5), (x + half * .97, y - 7)]
    tip = [(x - 1, base - h), (x - 1, base - h - w * .35), (x + 1, base - h - w * .35), (x + 1, base - h)]
    return poly(left + tip + right[::-1])


def tower(x, base, w, h, roof, windows=True):
    top = base - h
    out = [poly([(x - w/2 - 3, base), (x - w/2, base - h * .45), (x - w/2, top),
                 (x + w/2, top), (x + w/2, base - h * .45), (x + w/2 + 3, base)])]
    out.append(poly([(x - w/2 - 4, top + 7), (x - w/2 - 4, top), (x + w/2 + 4, top), (x + w/2 + 4, top + 7)]))
    out.append(spire(x, top, w * .8, roof))
    for s in (-1, 1):
        out.append(poly([(x + s*w/2 - 4, top), (x + s*w/2 - 4, top - w*.3), (x + s*w/2, top - w*.85),
                         (x + s*w/2 + 4, top - w*.3), (x + s*w/2 + 4, top)]))
    holes = []
    if windows and w > 26:
        for s in (-1, 1):
            holes.append(lancet(x + s * w * .19, top + h * .36, w * .17, h * .25))
    return out, holes


def layer(shapes, fill):
    solid = "".join(p for s, _ in shapes for p in s)
    holes = "".join(p for _, h in shapes for p in h)
    out = f'<path fill="{fill}" d="{solid}"/>'
    return out, holes


def cathedral(cx, base, k):
    parts = []
    # Nave running away to the right, with flying buttresses
    parts.append(([poly([(cx, base), (cx, base - 190*k), (cx + 25*k, base - 255*k),
                         (cx + 390*k, base - 255*k), (cx + 415*k, base - 190*k), (cx + 415*k, base)])], []))
    for i in range(7):
        x = cx + (95 + i * 50) * k
        parts.append(([poly([(x - 5*k, base), (x - 5*k, base - 235*k), (x, base - 285*k), (x + 5*k, base - 235*k), (x + 5*k, base)])],
                      [lancet(x + 25*k, base - 95*k, 15*k, 88*k)] if i < 6 else []))
    parts.append(tower(cx + 250*k, base - 220*k, 40*k, 90*k, 230*k))
    parts.append(tower(cx - 70*k, base, 74*k, 390*k, 250*k))
    parts.append(tower(cx + 40*k, base, 74*k, 350*k, 215*k))
    parts.append(([poly([(cx - 40*k, base), (cx - 40*k, base - 270*k), (cx - 15*k, base - 325*k), (cx + 10*k, base - 270*k), (cx + 10*k, base)])],
                  [lancet(cx - 15*k, base - 190*k, 24*k, 74*k)]))
    parts.append(tower(cx + 440*k, base, 50*k, 260*k, 150*k))
    return parts


def town(x0, x1, base, lo, hi, step):
    parts, x = [], x0
    while x < x1:
        w = R.uniform(20, 36)
        h = R.uniform(lo, hi)
        if R.random() < .6:
            parts.append(tower(x, base, w, h, R.uniform(1.4, 2.8) * w))
        else:
            parts.append(([poly([(x-w, base), (x-w, base-h*.7), (x, base-h*.7-w*.9), (x+w, base-h*.7), (x+w, base)])], []))
        x += w * step * R.uniform(.7, 1.3)
    return parts


def ridge(base, amp, fill, seed):
    r = random.Random(seed)
    pts, y = [(-20, H + 10)], base
    for x in range(-20, W + 41, 20):
        y += r.uniform(-amp, amp)
        y += (base - y) * .15
        pts.append((x, y))
    return f'<path fill="{fill}" d="{poly(pts + [(W + 20, H + 10)])}"/>'


def paint(shapes, fill, light):
    solid, holes = layer(shapes, fill)
    return solid + (f'<path fill="{light}" d="{holes}"/>' if holes else "")


figure = (
    '<g transform="translate(792 790)">'
    '<path fill="#0d1214" d="M-6 40L-5 18Q-9 6-5-3Q-5-13 1-13Q7-12 6-3Q9 6 8 18L8 40Z"/>'
    '<path fill="#0d1214" d="M12-24L14-24L17 42L15 42Z"/>'
    '<path fill="#7a2a22" d="M-5-2Q1 2 6-2L8 8Q12 22 5 31Q-3 27-13 34Q-9 18-7 8Z"/></g>'
)

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMax slice">
<defs>
<linearGradient id="s" x2="0" y2="1"><stop stop-color="#87928f"/><stop offset=".45" stop-color="#a9b2ab"/><stop offset=".8" stop-color="#ccd1c4"/></linearGradient>
<linearGradient id="f" x2="0" y2="1"><stop stop-color="#c3c9bd" stop-opacity="0"/><stop offset="1" stop-color="#c3c9bd" stop-opacity=".92"/></linearGradient>
<filter id="b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.1"/></filter>
</defs>
<path fill="url(#s)" d="M0 0H{W}V{H}H0Z"/>
<circle cx="1120" cy="330" r="205" fill="#dfe2d5"/>
<g filter="url(#b)">{paint(town(-10, W + 20, 700, 60, 190, 1.7), "#a0aaa4", "#b4bcb3")}</g>
<path fill="url(#f)" d="M0 480H{W}V720H0Z"/>
{paint(cathedral(1010, 770, 1.0), "#5d6a69", "#a4aea6")}
<path fill="url(#f)" d="M0 560H{W}V790H0Z"/>
{ridge(765, 5, "#3a4546", 4)}
{paint(town(1180, W + 30, 840, 80, 160, 2.1), "#2b3537", "#6d7977")}
{ridge(826, 4, "#12181a", 9)}
{figure}
</svg>
'''
open("skyline.svg", "w").write(svg)
print(len(svg), "bytes")
