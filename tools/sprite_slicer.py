#!/usr/bin/env python3
"""Cắt ảnh lưới (sprite sheet) do AI sinh thành từng ảnh nhỏ — tránh giới hạn số lần tạo ảnh.

Một lần sinh ảnh = 1 sheet chứa nhiều hình (vd 4x4 = 16 từ vựng). Script cắt theo lưới,
tự tìm vùng có hình trong từng ô (alpha-trim hoặc trim theo nền phẳng), căn giữa trên khung vuông,
resize LANCZOS, lưu đúng tên file trong manifest, rồi sinh ảnh preview để duyệt bằng mắt.

Cần: Pillow (pip install pillow). Chạy với -I để không nạp module lạ từ thư mục hiện tại.

  # cắt 1 sheet theo manifest
  py -I tools/sprite_slicer.py slice --sheet assets-src/sheets/t05_school_a.png \
      --manifest assets-src/manifests/t05_school_a.json --out public/img/words

  # cắt tất cả sheet có manifest cùng tên trong thư mục
  py -I tools/sprite_slicer.py batch --sheets assets-src/sheets --manifests assets-src/manifests

  # ghép preview (contact sheet) để duyệt
  py -I tools/sprite_slicer.py preview --dir public/img/words --out assets-src/preview/words.png

Manifest (JSON):
  {
    "grid": [4, 4],              # [số cột, số hàng]
    "mode": "flat",              # "flat" = nền phẳng một màu (khuyên dùng #FFFFFF) | "alpha" = nền trong suốt
    "size": 512,                 # cạnh ảnh đầu ra (px, vuông)
    "pad": 0.08,                 # khoảng trống quanh hình, tỉ lệ theo cạnh
    "format": "webp",            # webp | png
    "out": "public/img/words",   # (tuỳ chọn) thư mục đầu ra mặc định cho batch
    "items": ["pencil", "ruler", "...", null]   # theo hàng, trái→phải, trên→dưới; null = bỏ ô
  }
"""
import argparse
import json
import re
import sys
from pathlib import Path

try:
    from PIL import Image, ImageChops, ImageDraw, ImageStat
except ImportError:
    sys.exit("Thiếu Pillow: chạy `py -m pip install pillow` rồi thử lại.")

NAME_RE = re.compile(r"^[a-z0-9]+(_[a-z0-9]+)*$")
DEFAULTS = {"mode": "flat", "size": 512, "pad": 0.08, "format": "webp"}
INSET = 0.015       # bỏ 1.5% mép mỗi ô để tránh dính đường kẻ lưới / hình ô bên cạnh
ALPHA_MIN = 16      # pixel có alpha > ngưỡng này mới tính là hình
FLAT_TOL = 28       # độ lệch màu so với nền (0–441) để tính là hình
EDGE_PX = 2         # hình chạm mép ô trong phạm vi này => cảnh báo bị cắt/tràn


def load_manifest(path: Path) -> dict:
    m = {**DEFAULTS, **json.loads(path.read_text("utf-8"))}
    cols, rows = m["grid"]
    items = m["items"]
    errs = []
    if len(items) != cols * rows:
        errs.append(f"items có {len(items)} mục nhưng lưới {cols}x{rows} = {cols * rows} ô")
    names = [n for n in items if n]
    for n in names:
        if not NAME_RE.match(n):
            errs.append(f"tên '{n}' không phải snake_case chữ thường")
    dup = {n for n in names if names.count(n) > 1}
    if dup:
        errs.append(f"tên trùng: {sorted(dup)}")
    if m["mode"] not in ("flat", "alpha"):
        errs.append("mode phải là 'flat' hoặc 'alpha'")
    if errs:
        sys.exit(f"Manifest lỗi ({path}):\n  - " + "\n  - ".join(errs))
    return m


def bg_color(cell: Image.Image) -> tuple:
    """Màu nền = trung vị 4 góc ô (nền phẳng)."""
    w, h = cell.size
    k = max(4, min(w, h) // 20)
    corners = [cell.crop(b) for b in ((0, 0, k, k), (w - k, 0, w, k), (0, h - k, k, h), (w - k, h - k, w, h))]
    px = sorted(sum((list(c.getdata()) for c in corners), []))
    return px[len(px) // 2][:3]


def content_bbox(cell: Image.Image, mode: str):
    if mode == "alpha":
        mask = cell.getchannel("A").point(lambda a: 255 if a > ALPHA_MIN else 0)
        return mask.getbbox(), None
    rgb = cell.convert("RGB")
    bg = bg_color(rgb)
    diff = ImageChops.difference(rgb, Image.new("RGB", rgb.size, bg)).convert("L")
    mask = diff.point(lambda d: 255 if d > FLAT_TOL // 2 else 0)
    return mask.getbbox(), bg


def place(obj: Image.Image, size: int, pad: float, mode: str, bg) -> Image.Image:
    inner = max(1, round(size * (1 - 2 * pad)))
    obj = obj.copy()
    obj.thumbnail((inner, inner), Image.LANCZOS)
    if mode == "alpha":
        canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        canvas.paste(obj, ((size - obj.width) // 2, (size - obj.height) // 2), obj)
    else:
        canvas = Image.new("RGB", (size, size), tuple(bg))
        canvas.paste(obj.convert("RGB"), ((size - obj.width) // 2, (size - obj.height) // 2))
    return canvas


def slice_sheet(sheet_path: Path, manifest_path: Path, out_dir: Path, overwrite: bool) -> dict:
    m = load_manifest(manifest_path)
    cols, rows = m["grid"]
    sheet = Image.open(sheet_path).convert("RGBA")
    W, H = sheet.size
    report = {"sheet": str(sheet_path), "size": [W, H], "ok": [], "warn": [], "skip": []}

    if m["mode"] == "alpha" and sheet.getchannel("A").getextrema()[0] != 0:
        sys.exit(f"{sheet_path.name}: mode 'alpha' nhưng sheet KHÔNG có pixel trong suốt. "
                 "Sinh lại với nền trong suốt (không tự xoá nền), hoặc đổi mode sang 'flat'.")
    out_dir.mkdir(parents=True, exist_ok=True)
    cw, ch = W / cols, H / rows
    for i, name in enumerate(m["items"]):
        if not name:
            continue
        c, r = i % cols, i // cols
        ix, iy = cw * INSET, ch * INSET
        box = (round(c * cw + ix), round(r * ch + iy), round((c + 1) * cw - ix), round((r + 1) * ch - iy))
        cell = sheet.crop(box)
        bbox, bg = content_bbox(cell, m["mode"])
        tag = f"{name} (cột {c + 1}, hàng {r + 1})"
        if not bbox:
            report["warn"].append(f"{tag}: ô trống — không thấy hình")
            continue
        cwid, chei = cell.size
        if bbox[0] <= EDGE_PX or bbox[1] <= EDGE_PX or bbox[2] >= cwid - EDGE_PX or bbox[3] >= chei - EDGE_PX:
            report["warn"].append(f"{tag}: hình chạm mép ô — có thể bị cắt hoặc tràn sang ô khác, kiểm tra/sinh lại")
        bw, bh = bbox[2] - bbox[0], bbox[3] - bbox[1]
        if bw * bh < 0.04 * cwid * chei:
            report["warn"].append(f"{tag}: hình rất nhỏ so với ô ({bw}x{bh}px) — có thể là rác/nhiễu")
        dest = out_dir / f"{name}.{m['format']}"
        if dest.exists() and not overwrite:
            report["skip"].append(f"{dest.name} đã có (dùng --overwrite để ghi đè)")
            continue
        img = place(cell.crop(bbox), m["size"], m["pad"], m["mode"], bg)
        if m["format"] == "webp":
            img.save(dest, "WEBP", quality=88, method=6)
        else:
            img.save(dest, "PNG", optimize=True)
        report["ok"].append(dest.name)
    return report


def print_report(rep: dict):
    print(f"\n== {Path(rep['sheet']).name} {rep['size'][0]}x{rep['size'][1]}: "
          f"{len(rep['ok'])} ảnh, {len(rep['warn'])} cảnh báo, {len(rep['skip'])} bỏ qua")
    for w in rep["warn"]:
        print("  ⚠", w)
    for s in rep["skip"]:
        print("  ·", s)


def preview(src: Path, out: Path, cell: int = 160, cols: int = 10):
    files = sorted(p for p in src.iterdir() if p.suffix.lower() in (".png", ".webp", ".jpg"))
    if not files:
        sys.exit(f"Không có ảnh trong {src}")
    rows = (len(files) + cols - 1) // cols
    lab = 18
    im = Image.new("RGB", (cols * cell, rows * (cell + lab)), (236, 236, 236))
    d = ImageDraw.Draw(im)
    for i, f in enumerate(files):
        a = Image.open(f).convert("RGBA")
        a.thumbnail((cell - 10, cell - 10))
        x, y = (i % cols) * cell, (i // cols) * (cell + lab)
        # nền caro để lộ vùng trong suốt / viền nền thừa
        for yy in range(0, cell - 10, 10):
            for xx in range(0, cell - 10, 10):
                if (xx + yy) // 10 % 2:
                    d.rectangle([x + 5 + xx, y + 5 + yy, x + 14 + xx, y + 14 + yy], fill=(250, 250, 250))
        im.paste(a, (x + (cell - a.width) // 2, y + (cell - a.height) // 2), a)
        d.text((x + 4, y + cell), f.stem[:24], fill=(0, 0, 0))
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out)
    print(f"Preview {len(files)} ảnh -> {out}")


def main():
    for stream in (sys.stdout, sys.stderr):  # console Windows mặc định cp1252 không in được tiếng Việt
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("slice", help="cắt 1 sheet")
    s.add_argument("--sheet", required=True, type=Path)
    s.add_argument("--manifest", required=True, type=Path)
    s.add_argument("--out", type=Path, help="thư mục đầu ra (mặc định: trường 'out' trong manifest)")
    s.add_argument("--overwrite", action="store_true")
    b = sub.add_parser("batch", help="cắt mọi sheet có manifest cùng tên")
    b.add_argument("--sheets", required=True, type=Path)
    b.add_argument("--manifests", required=True, type=Path)
    b.add_argument("--out", type=Path, help="ghi đè trường 'out' của mọi manifest")
    b.add_argument("--overwrite", action="store_true")
    b.add_argument("--report", type=Path, help="ghi báo cáo JSON")
    p = sub.add_parser("preview", help="ghép ảnh đã cắt thành 1 ảnh duyệt")
    p.add_argument("--dir", required=True, type=Path)
    p.add_argument("--out", required=True, type=Path)
    p.add_argument("--cols", type=int, default=10)
    a = ap.parse_args()

    if a.cmd == "preview":
        preview(a.dir, a.out, cols=a.cols)
        return

    def out_of(manifest: Path) -> Path:
        if a.out:
            return a.out
        o = json.loads(manifest.read_text("utf-8")).get("out")
        if not o:
            sys.exit(f"{manifest.name}: thiếu --out và manifest không có trường 'out'")
        return Path(o)

    if a.cmd == "slice":
        print_report(slice_sheet(a.sheet, a.manifest, out_of(a.manifest), a.overwrite))
        return

    reports, missing = [], []
    for mf in sorted(a.manifests.glob("*.json")):
        sheet = next((a.sheets / f"{mf.stem}{ext}" for ext in (".png", ".webp", ".jpg")
                      if (a.sheets / f"{mf.stem}{ext}").exists()), None)
        if not sheet:
            missing.append(mf.stem)
            continue
        rep = slice_sheet(sheet, mf, out_of(mf), a.overwrite)
        print_report(rep)
        reports.append(rep)
    total = sum(len(r["ok"]) for r in reports)
    warns = sum(len(r["warn"]) for r in reports)
    print(f"\nTổng: {len(reports)} sheet, {total} ảnh, {warns} cảnh báo.")
    if missing:
        print("Chưa có sheet cho manifest: " + ", ".join(missing))
    if a.report:
        a.report.write_text(json.dumps(reports, ensure_ascii=False, indent=2), "utf-8")


if __name__ == "__main__":
    main()
