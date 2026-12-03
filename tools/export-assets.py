"""Rasterize the redesign SVGs/CSS backgrounds into app assets (@2x/@3x PNG, WebP).

Usage: python3 design/superapp-home-redesign/tools/export-assets.py
Requires Google Chrome + Pillow.
"""
import os, subprocess, tempfile, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
SRC = os.path.join(ROOT, "design/superapp-home-redesign/assets")
OUT = os.path.join(ROOT, "assets/images/superApp/redesign")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
TMP = tempfile.mkdtemp()


def shot(html, w, h, scale, out_png):
    page = os.path.join(TMP, "page.html")
    with open(page, "w") as f:
        f.write(html)
    subprocess.run([
        CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
        "--allow-file-access-from-files", "--default-background-color=00000000",
        f"--force-device-scale-factor={scale}", f"--window-size={w},{h}",
        f"--screenshot={out_png}", "file://" + page,
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    im = Image.open(out_png)
    # headless chrome may add a few px; crop to exact size
    im = im.crop((0, 0, w * scale, h * scale))
    im.save(out_png)
    return im


def svg_page(path, size):
    return f"""<html><body style="margin:0;background:transparent">
<img src="file://{path}" style="width:{size}px;height:{size}px;display:block"></body></html>"""


def export_svg(rel, name, pt):
    path = os.path.join(SRC, rel)
    for scale in (1, 2, 3):
        suffix = "" if scale == 1 else f"@{scale}x"
        out = os.path.join(OUT, f"{name}{suffix}.png")
        shot(svg_page(path, pt), pt, pt, scale, out)
        Image.open(out).save(out, optimize=True)


HERO_CSS = """
html,body{margin:0;background:transparent}
.h{width:390px;height:440px;position:relative;overflow:hidden;
 background:
  radial-gradient(120% 80% at 100% 0%, #C25BFF 0%, transparent 55%),
  radial-gradient(90% 70% at 0% 30%, #5B1AA8 0%, transparent 60%),
  linear-gradient(160deg, #8A2BD0 0%, #5A1592 60%, #3A0B66 100%);}
.h:before{content:"";position:absolute;width:360px;height:360px;left:-150px;top:-130px;border-radius:50%;
 border:1px solid rgba(255,255,255,.12);box-shadow:0 0 0 40px rgba(255,255,255,.03),0 0 0 80px rgba(255,255,255,.025)}
.h:after{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.14) 1px,transparent 1.2px);
 background-size:14px 14px;-webkit-mask-image:linear-gradient(200deg,#000 0%,transparent 55%)}
"""

CARD_VARIANTS = {
    "youth": ("#FF8AD0", "#B66BFF", "#3B0F6B", "#6E1FB0", "#2A0B45"),
    "teens": ("#5EE7C8", "#5AA8FF", "#0B3D6B", "#1F64B0", "#0A2A45"),
    "kids": ("#FFD36E", "#FF8A5B", "#7A2A0B", "#D9541F", "#5A1A08"),
}


def card_css(c):
    a, b, d1, d2, d3 = c
    return f"""
html,body{{margin:0;background:transparent}}
.c{{width:343px;height:216px;position:relative;overflow:hidden;
 background:radial-gradient(120% 90% at 0% 100%, {a} 0%, transparent 45%),
  radial-gradient(90% 80% at 100% 0%, {b} 0%, transparent 60%),
  linear-gradient(135deg, {d1}, {d2} 55%, {d3});}}
.c:before{{content:"";position:absolute;width:260px;height:260px;left:-80px;top:-120px;border-radius:50%;
 border:1px solid rgba(255,255,255,.18);box-shadow:0 0 0 30px rgba(255,255,255,.04),0 0 0 60px rgba(255,255,255,.03)}}
.c:after{{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.16) 45%,transparent 60%)}}
"""


def main():
    os.makedirs(OUT, exist_ok=True)
    # Hero background (opaque, lossy is fine)
    p = os.path.join(TMP, "hero.png")
    im = shot(f"<html><style>{HERO_CSS}</style><body><div class=h></div></body></html>", 390, 440, 3, p)
    im.convert("RGB").save(os.path.join(OUT, "hero-bg.webp"), "WEBP", quality=90, method=6)

    for key, colors in CARD_VARIANTS.items():
        p = os.path.join(TMP, f"card-{key}.png")
        im = shot(f"<html><style>{card_css(colors)}</style><body><div class=c></div></body></html>", 343, 216, 3, p)
        im.convert("RGB").save(os.path.join(OUT, f"hamicard-{key}.webp"), "WEBP", quality=90, method=6)

    for n in ["market", "food", "estekhdam", "gharz", "support", "club", "hamicard", "tala", "news", "wallet"]:
        export_svg(f"icons/app/{n}.svg", f"app-{n}", 64)

    for n in ["service-estekhdam", "service-gharz", "service-support"]:
        export_svg(f"illustrations/{n}.svg", n, 100)

    for n in ["club-badge", "invite", "mission-profile", "star", "gift", "wallet-charge",
              "credit", "empty", "login", "success", "bell", "wheel"]:
        export_svg(f"illustrations/{n}.svg", f"ill-{n}", 150)

    total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
    print(f"exported {len(os.listdir(OUT))} files, {total // 1024} KB")


if __name__ == "__main__":
    sys.exit(main())
