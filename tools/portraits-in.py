#!/usr/bin/env python3
"""Slices 3-expression character sheets (or single expression files) into crisp 256x256 .webp portraits.

Usage (from the game folder):
  python3 tools/portraits-in.py                     # reads design/portraits/sheets (skips already-exported)
  python3 tools/portraits-in.py path/to/folder      # reads a custom folder
  python3 tools/portraits-in.py --force             # re-slice all sheets, overwriting existing .webp files

Accepts either:
  - 3-panel horizontal sheets named <id>.png / .webp / .jpg  (Left=neutral, Center=happy, Right=grumpy)
  - OR individual files named <id>-neutral.png, <id>-happy.png, <id>-grumpy.png

Outputs:
  - assets/portraits/<id>-neutral.webp, <id>-happy.webp, <id>-grumpy.webp (256x256, quality 88)
  - design/portraits/contact-sheet.png (labeled preview grid across all available portraits)

Requires Pillow (PIL) with WebP support. No other dependencies.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

GAME = Path(__file__).resolve().parent.parent
OUT = GAME / "assets" / "portraits"
CONTACT = GAME / "design" / "portraits" / "contact-sheet.png"

CAST = [
    "pip", "genzo", "hinata", "ren", "aya", "hiro", "mio", "tetsu", "haru",
    "kenta", "chiyo", "kichi", "kuro", "akari", "uo", "nagi", "mochi",
]
EXPRS = ["neutral", "happy", "grumpy"]
EXTS = [".png", ".webp", ".jpg", ".jpeg"]
PAPER = (252, 245, 232)  # matches existing assets/portraits/*.webp & --paper (#fbf5e6)
SIZE = 256
BG_TOL = 22  # Manhattan RGB distance tolerance from sampled corner background


def sample_bg(im):
    """Median-ish background color from the four corners of an RGB image."""
    w, h = im.size
    pts = [im.getpixel((x, y)) for x in (2, w - 3) for y in (2, h - 3)]
    return tuple(sorted(c[i] for c in pts)[1] for i in range(3))


def is_fg(px, bg, alpha=255):
    if alpha < 28:
        return False
    return abs(px[0] - bg[0]) + abs(px[1] - bg[1]) + abs(px[2] - bg[2]) > BG_TOL


def find_three_bands(im):
    """Find horizontal [x0, x1] bands for Left, Center, Right busts using column foreground density."""
    rgba = im.convert("RGBA")
    rgb = rgba.convert("RGB")
    bg = sample_bg(rgb)
    w, h = im.size
    step_y = max(1, h // 180)
    col_hits = [0] * w
    px_rgba = rgba.load()
    for x in range(w):
        hits = 0
        for y in range(0, h, step_y):
            r, g, b, a = px_rgba[x, y]
            if is_fg((r, g, b), bg, a):
                hits += 1
        col_hits[x] = hits

    # Smooth slightly and locate contiguous foreground runs wider than 8% of image width
    min_run = max(12, int(w * 0.08))
    thresh = max(2, int((h / step_y) * 0.015))
    runs = []
    start = None
    for x, c in enumerate(col_hits):
        if c >= thresh:
            if start is None:
                start = x
        elif start is not None:
            if x - start >= min_run:
                runs.append((start, x))
            start = None
    if start is not None and w - start >= min_run:
        runs.append((start, w))

    # Merge tiny internal gaps (< 2% width) inside a single bust
    merged = []
    for a, b in runs:
        if merged and a - merged[-1][1] < max(8, int(w * 0.02)):
            merged[-1] = (merged[-1][0], b)
        else:
            merged.append((a, b))

    if len(merged) == 3:
        return merged

    # Fallback: find the lowest-density cut near 1/3 and 2/3 of the sheet
    def best_cut(lo, hi):
        return min(range(max(1, lo), min(w - 1, hi)), key=lambda x: col_hits[x])

    c1 = best_cut(int(w * 0.24), int(w * 0.42))
    c2 = best_cut(int(w * 0.58), int(w * 0.76))
    return [(0, c1), (c1, c2), (c2, w)]


def trim_and_place(crop_im):
    """Tightly trim background around one bust, then frame cleanly on a 256x256 #fbf5e6 square."""
    rgba = crop_im.convert("RGBA")
    rgb = rgba.convert("RGB")
    bg = sample_bg(rgb)
    w, h = rgba.size
    px = rgba.load()

    x0, y0, x1, y1 = w, h, 0, 0
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if is_fg((r, g, b), bg, a):
                if x < x0: x0 = x
                if y < y0: y0 = y
                if x > x1: x1 = x
                if y > y1: y1 = y

    if x1 <= x0 or y1 <= y0:
        return Image.new("RGB", (SIZE, SIZE), PAPER)

    # Small safety pad around the tight bbox
    pad = max(2, int(max(x1 - x0, y1 - y0) * 0.015))
    x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
    x1, y1 = min(w, x1 + pad + 1), min(h, y1 + pad + 1)
    bust = rgba.crop((x0, y0, x1, y1))

    # Replace near-background outer pixels cleanly with exact #fbf5e6 so edges match --paper seamlessly
    bw, bh = bust.size
    bpx = bust.load()
    for y in range(bh):
        for x in range(bw):
            r, g, b, a = bpx[x, y]
            if a < 255:
                k = a / 255.0
                bpx[x, y] = (
                    int(r * k + PAPER[0] * (1 - k)),
                    int(g * k + PAPER[1] * (1 - k)),
                    int(b * k + PAPER[2] * (1 - k)),
                    255,
                )
            elif abs(r - bg[0]) + abs(g - bg[1]) + abs(b - bg[2]) <= BG_TOL:
                bpx[x, y] = (*PAPER, 255)

    # Fit inside 88% width x 90% height, centered horizontally, anchored 4% above bottom edge
    max_w = int(SIZE * 0.88)
    max_h = int(SIZE * 0.90)
    scale = min(max_w / bw, max_h / bh)
    nw, nh = max(1, int(round(bw * scale))), max(1, int(round(bh * scale)))
    resized = bust.convert("RGB").resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGB", (SIZE, SIZE), PAPER)
    ox = (SIZE - nw) // 2
    oy = max(int(SIZE * 0.06), SIZE - nh - int(SIZE * 0.03))
    canvas.paste(resized, (ox, oy))
    return canvas


def find_file(folder, stem):
    for ext in EXTS:
        p = folder / f"{stem}{ext}"
        if p.is_file():
            return p
    return None


def make_contact_sheet(saved):
    if not saved:
        return
    rows = len(saved)
    cell = 128
    mini = 54
    pad = 10
    label_w = 100
    w = label_w + len(EXPRS) * (cell + mini + pad * 2) + pad
    h = rows * (cell + pad) + pad
    sheet = Image.new("RGB", (w, h), (43, 36, 48))
    draw = ImageDraw.Draw(sheet)

    for r, cid in enumerate(saved):
        y = pad + r * (cell + pad)
        draw.text((12, y + cell // 2 - 6), cid, fill=(251, 245, 230))
        for c, expr in enumerate(EXPRS):
            p = OUT / f"{cid}-{expr}.webp"
            if not p.is_file():
                continue
            im = Image.open(p)
            x = label_w + c * (cell + mini + pad * 2)
            sheet.paste(im.resize((cell, cell), Image.Resampling.LANCZOS), (x, y))
            sheet.paste(im.resize((mini, mini), Image.Resampling.LANCZOS), (x + cell + 6, y + cell - mini))
    CONTACT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(CONTACT)
    print(f"Contact sheet written to {CONTACT.relative_to(GAME)}")


def main():
    args = [a for a in sys.argv[1:] if a != "--force"]
    force = "--force" in sys.argv[1:]
    src = Path(args[0]).resolve() if args else GAME / "design" / "portraits" / "sheets"
    if not src.is_dir():
        print(f"Folder not found: {src}")
        print("Put generated sheets (<id>.png/.jpg) or single files (<id>-neutral.png) there and re-run.")
        sys.exit(1)

    OUT.mkdir(parents=True, exist_ok=True)
    done = []
    missing = []

    for cid in CAST:
        existing = all((OUT / f"{cid}-{e}.webp").is_file() for e in EXPRS)
        if existing and not force:
            done.append(cid)
            print(f"  {cid:8s}  already ready -> assets/portraits/{cid}-*.webp (kept; use --force to re-slice)")
            continue

        singles = [find_file(src, f"{cid}-{e}") for e in EXPRS]
        if all(singles):
            for expr, path in zip(EXPRS, singles):
                out_im = trim_and_place(Image.open(path))
                out_im.save(OUT / f"{cid}-{expr}.webp", "WEBP", quality=88, method=6)
            done.append(cid)
            print(f"  {cid:8s}  3 single files -> assets/portraits/{cid}-*.webp")
            continue

        sheet_path = find_file(src, cid)
        if sheet_path:
            im = Image.open(sheet_path)
            bands = find_three_bands(im)
            for expr, (x0, x1) in zip(EXPRS, bands):
                crop = im.crop((x0, 0, x1, im.height))
                out_im = trim_and_place(crop)
                out_im.save(OUT / f"{cid}-{expr}.webp", "WEBP", quality=88, method=6)
            done.append(cid)
            print(f"  {cid:8s}  sliced {sheet_path.name} bands={bands} -> assets/portraits/{cid}-*.webp")
        else:
            missing.append(cid)

    make_contact_sheet(done)
    print(f"\nDone: {len(done)}/{len(CAST)} characters ({len(done) * 3} .webp files).")
    if missing:
        print("Still missing:", ", ".join(missing))
    if done:
        files_js = ", ".join(f"{cid}: 1" for cid in done)
        print(f"\nPaste into assets/portraits.js:\n  FILES: {{ {files_js} }},")


if __name__ == "__main__":
    main()
