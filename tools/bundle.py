"""Bundle each prototype into ONE self-contained .html file.

Every <link rel=stylesheet>, <script src>, CSS url(...), and every local asset
path the prototype JS can reference (icons, illustrations, logos, fonts) is
inlined. Remote banner images from the panel are inlined too, so the file
works offline and wherever it is moved.

Usage:  python3 tools/bundle.py            (writes into dist/)
"""
import base64
import mimetypes
import os
import re
import sys
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DIST = os.path.join(ROOT, "dist")

PAGES = {
    "D-aurora-dock.html": ("full", "D", "D — Aurora Dock"),
    "E-aurora-bento.html": ("full", "E", "E — Aurora Bento"),
    "F-stage.html": ("round3/f-stage.html", None, None),
    "H-wallet.html": ("round3/h-wallet.html", None, None),
    "I-hybrid.html": ("round3/i-hybrid.html", None, None),
    "J-balance.html": ("round3/j-balance.html", None, None),
    "A-aurora.html": ("prototypes/a-aurora.html", None, None),
    "B-bento.html": ("prototypes/b-bento.html", None, None),
    "C-midnight.html": ("prototypes/c-midnight.html", None, None),
}

FULL_SHELL = """<!doctype html>
<html lang="fa">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Prototype {title}</title>
<link rel="stylesheet" href="src/app.css">
</head>
<body>
<aside class="legend">
  <h4>{title}</h4>
  <p>{desc}</p>
  <p style="margin-top:10px">همه‌چیز کلیک‌خور است: منو، باشگاه، حامی کارت، شارژ، ستاره‌ها، گردونه، دعوت، ورود و ثبت‌نام. وضعیت در مرورگر ذخیره می‌شود.</p>
  <p style="margin-top:10px">کد تایید دمو: هر ۵ رقم · رمز کارت: ۱۲۳۴</p>
  <div style="display:flex;flex-direction:column;gap:6px;margin-top:10px">
    <button class="btn line sm" data-legend="member">ریست: کاربر عضو</button>
    <button class="btn line sm" data-legend="guest">ریست: مهمان (لاگین نشده)</button>
    <button class="btn line sm" data-legend="new">ریست: کاربر جدید (ثبت‌نام)</button>
  </div>
</aside>
<div class="phone" id="phone-root">
  <div class="stage" id="stage"></div>
  <div class="overlay" id="overlay"></div>
  <div class="toast" id="toast"></div>
</div>
<script>window.VARIANT = "{variant}";</script>
<script src="../prototypes/src/data.js"></script>
<script src="../prototypes/src/common.js"></script>
<script src="src/glyphs.js"></script>
<script src="src/terms.js"></script>
<script src="src/app.js"></script>
</body>
</html>
"""

DESC = {
    "D": "تم و ساختار A، هدر کاربر از C، اسلایدر C، خدمات ویژه A، اپ‌ها در داک شیشه‌ای",
    "E": "مثل D ولی اپ‌ها به سبک bento از B",
}

_remote_cache = {}


def data_uri(path):
    mime = mimetypes.guess_type(path)[0] or "application/octet-stream"
    if path.endswith(".ttf"):
        mime = "font/ttf"
    if path.endswith(".svg"):
        mime = "image/svg+xml"
    with open(path, "rb") as f:
        return f"data:{mime};base64,{base64.b64encode(f.read()).decode()}"


def remote_data_uri(url):
    if url in _remote_cache:
        return _remote_cache[url]
    try:
        with urllib.request.urlopen(url, timeout=30) as r:
            body = r.read()
            mime = r.headers.get_content_type() or "image/webp"
        uri = f"data:{mime};base64,{base64.b64encode(body).decode()}"
    except Exception as e:  # keep the remote URL if offline
        print(f"  ! could not inline {url}: {e}", file=sys.stderr)
        uri = url
    _remote_cache[url] = uri
    return uri


def inline_css(css, css_dir):
    def repl(m):
        ref = m.group(2)
        if ref.startswith(("data:", "http")):
            return m.group(0)
        return f'url("{data_uri(os.path.normpath(os.path.join(css_dir, ref)))}")'

    return re.sub(r'url\((["\']?)([^"\')]+)\1\)', repl, css)


def asset_map(base_dir):
    """Every local asset reachable from a page, keyed by the relative path the
    page/JS would use to request it."""
    out = {}
    for sub in ("assets", "vendor"):
        for dirpath, _, files in os.walk(os.path.join(ROOT, sub)):
            for name in files:
                if not name.endswith((".svg", ".png", ".webp", ".jpg")):
                    continue
                if "preview" in name or os.sep + "png" + os.sep in dirpath + os.sep:
                    continue
                full = os.path.join(dirpath, name)
                rel = os.path.relpath(full, base_dir)
                out[rel] = data_uri(full)
    return out


def bundle(html, base_dir):
    # stylesheets
    def css_repl(m):
        path = os.path.normpath(os.path.join(base_dir, m.group(1)))
        with open(path, encoding="utf-8") as f:
            css = inline_css(f.read(), os.path.dirname(path))
        return f"<style>\n{css}\n</style>"

    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css_repl, html)

    # local assets referenced in markup or JS strings
    assets = asset_map(base_dir)

    # scripts
    def js_repl(m):
        path = os.path.normpath(os.path.join(base_dir, m.group(1)))
        with open(path, encoding="utf-8") as f:
            js = f.read()
        js = js.replace("</script", "<\\/script")
        return "<script>\n" + js + "\n</script>"

    html = re.sub(r'<script src="([^"]+)"></script>', js_repl, html)

    # Runtime resolver: JS builds asset paths dynamically (e.g. `${ASSET_ROOT}icons/app/${c}.svg`),
    # so we also ship a path -> data URI table and patch <img src> as elements appear.
    table = {k.replace(os.sep, "/"): v for k, v in assets.items()}
    resolver = (
        "<script>(function(){var A=" + json_dumps(table) + ";"
        "function norm(s){if(!s||s.indexOf('data:')===0||/^https?:/.test(s))return null;"
        "var p=s.replace(/^\\.\\//,'');return A[p]||null;}"
        "function fix(img){var s=img.getAttribute('src');var d=norm(s);if(d)img.setAttribute('src',d);}"
        "new MutationObserver(function(ms){ms.forEach(function(m){"
        "if(m.type==='attributes'){fix(m.target);return;}"
        "m.addedNodes.forEach(function(n){if(n.nodeType!==1)return;"
        "if(n.tagName==='IMG')fix(n);n.querySelectorAll&&n.querySelectorAll('img').forEach(fix);});});})"
        ".observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});"
        "})();</script>"
    )
    html = html.replace("<head>", "<head>\n" + resolver, 1)

    # static <img src="..."> in the markup
    def img_repl(m):
        ref = m.group(1)
        key = os.path.normpath(ref).replace(os.sep, "/")
        return f'src="{table.get(key, ref)}"'

    html = re.sub(r'src="(\.\./[^"]+)"', img_repl, html)

    # panel banners / images (remote) -> inline so it works offline
    html = inline_remote_images(html)
    return html


def json_dumps(obj):
    import json

    return json.dumps(obj, ensure_ascii=False)


def inline_remote_images(html):
    # data.js holds relative keys like "superapp/xxx.webp" + IMAGE_URL; inline them
    m = re.search(r'window\.IMAGE_URL = "([^"]+)";', html)
    if not m:
        return html
    base = m.group(1)
    keys = sorted(set(re.findall(r'"image":\s*"(superapp/[^"]+)"', html)))
    if not keys:
        return html
    table = {k: remote_data_uri(base + k) for k in keys}
    patch = (
        "<script>(function(){var R=" + json_dumps(table) + ";"
        "var d=window.SECTION_DATA;if(!d)return;"
        "d.sections.forEach(function(s){s.items.forEach(function(i){"
        "if(i.image&&R[i.image])i.image=R[i.image];});});})();</script>"
    )
    # run right after data.js is defined
    idx = html.find("window.SECTION_DATA")
    end = html.find("</script>", idx) + len("</script>")
    return html[:end] + "\n" + patch + html[end:]


def main():
    os.makedirs(DIST, exist_ok=True)
    for out_name, (src, variant, title) in PAGES.items():
        if variant:
            base_dir = os.path.join(ROOT, src)
            html = FULL_SHELL.format(title=title, desc=DESC[variant], variant=variant)
        else:
            path = os.path.join(ROOT, src)
            base_dir = os.path.dirname(path)
            with open(path, encoding="utf-8") as f:
                html = f.read()
        out = bundle(html, base_dir)
        dest = os.path.join(DIST, out_name)
        with open(dest, "w", encoding="utf-8") as f:
            f.write(out)
        print(f"{out_name}: {len(out) // 1024} KB")


if __name__ == "__main__":
    main()
