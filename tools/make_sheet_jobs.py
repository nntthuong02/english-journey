#!/usr/bin/env python3
"""Đóng gói danh sách ảnh cần tạo thành các "job" sprite sheet: mỗi job = 1 lần gọi tạo ảnh.

Đọc data/words.json (hoặc file JSON khác cùng cấu trúc), lấy các mục có image.kind != "none",
xếp lần lượt vào lưới, sinh cho mỗi sheet:
  assets-src/manifests/<job>.json   -> manifest cho tools/sprite_slicer.py
  assets-src/prompts/<job>.txt      -> prompt tạo ảnh (style chung + danh sách ô đánh số theo hàng)
  assets-src/jobs.md                -> bảng theo dõi (job, số ô, trạng thái)

  py -I tools/make_sheet_jobs.py --words data/words.json --style docs/style/IMAGE_STYLE.txt \
      --prefix w --grid 4 3 --size 384 --out-img public/img/words

Mỗi mục words.json cần: {"id": "pencil", "word": "pencil",
  "image": {"kind": "object|scene|none", "hint": "a yellow wooden pencil", "file": "pencil"}}
Mục đã có ảnh trong --out-img sẽ được bỏ qua (trừ khi --all) để chỉ sinh job cho ảnh còn thiếu.
"""
import argparse
import json
import sys
from pathlib import Path


def main():
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--words", required=True, type=Path)
    ap.add_argument("--style", required=True, type=Path, help="file text: đoạn mô tả style chung đặt đầu mọi prompt")
    ap.add_argument("--prefix", default="w", help="tiền tố tên job, vd w (từ vựng), s (sticker)")
    ap.add_argument("--grid", nargs=2, type=int, default=[4, 3], metavar=("COLS", "ROWS"))
    ap.add_argument("--canvas", default="1536x1024", help="kích thước ảnh yêu cầu AI tạo")
    ap.add_argument("--size", type=int, default=384, help="cạnh ảnh đầu ra sau khi cắt")
    ap.add_argument("--mode", default="flat", choices=["flat", "alpha"])
    ap.add_argument("--kind", nargs="*", default=["object", "scene"], help="chỉ lấy các image.kind này")
    ap.add_argument("--out-img", type=Path, default=Path("public/img/words"))
    ap.add_argument("--jobs-dir", type=Path, default=Path("assets-src"))
    ap.add_argument("--all", action="store_true", help="sinh cả mục đã có ảnh")
    a = ap.parse_args()

    words = json.loads(a.words.read_text("utf-8"))
    if isinstance(words, dict):
        words = words.get("words", [])
    style = a.style.read_text("utf-8").strip()
    cols, rows = a.grid
    per = cols * rows

    todo = []
    for w in words:
        img = w.get("image") or {}
        if img.get("kind", "object") not in a.kind:
            continue
        name = img.get("file") or w["id"]
        if not a.all and any((a.out_img / f"{name}{ext}").exists() for ext in (".webp", ".png")):
            continue
        todo.append((name, w.get("word", w["id"]), img.get("hint", w.get("word", w["id"])), img.get("kind", "object")))

    if not todo:
        print("Không còn ảnh nào cần tạo.")
        return
    mdir, pdir = a.jobs_dir / "manifests", a.jobs_dir / "prompts"
    mdir.mkdir(parents=True, exist_ok=True)
    pdir.mkdir(parents=True, exist_ok=True)

    existing = sorted(mdir.glob(f"{a.prefix}_*.json"))
    start = 1 + max((int(p.stem.split("_")[-1]) for p in existing if p.stem.split("_")[-1].isdigit()), default=0)
    rows_md = []
    for k in range(0, len(todo), per):
        chunk = todo[k:k + per]
        job = f"{a.prefix}_{start + k // per:03d}"
        items = [c[0] for c in chunk] + [None] * (per - len(chunk))
        manifest = {"grid": [cols, rows], "mode": a.mode, "size": a.size, "pad": 0.08,
                    "format": "webp", "out": a.out_img.as_posix(), "items": items}
        (mdir / f"{job}.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), "utf-8")

        bg = "a transparent background (alpha channel), no background color" if a.mode == "alpha" \
            else "one flat pure white background #FFFFFF everywhere"
        lines = [style, "",
                 f"Make ONE image, {a.canvas} px, laid out as an invisible grid of {cols} columns x {rows} rows "
                 f"({per} equal cells). Put exactly one illustration centered in each cell, in this exact order "
                 "(left to right, then next row):", ""]
        for i, (name, word, hint, kind) in enumerate(chunk):
            r, c = i // cols + 1, i % cols + 1
            lines.append(f"{i + 1}. row {r}, column {c}: {word} — {hint}")
        for i in range(len(chunk), per):
            lines.append(f"{i + 1}. row {i // cols + 1}, column {i % cols + 1}: leave EMPTY")
        lines += ["",
                  f"Rules: {bg}. Do NOT draw grid lines, borders, frames, labels, letters, numbers or any text. "
                  "Each object stays fully inside its own cell with at least 12% empty margin on every side; "
                  "nothing touches or crosses into a neighbouring cell; no cast shadow outside the object. "
                  "Same scale and same viewing angle for every object. Child-safe, friendly, original design "
                  "(no existing cartoon characters, brands or logos)."]
        (pdir / f"{job}.txt").write_text("\n".join(lines) + "\n", "utf-8")
        rows_md.append(f"| `{job}` | {len(chunk)} | {', '.join(c[0] for c in chunk)} | TODO |")

    jobs_md = a.jobs_dir / "jobs.md"
    head = "" if jobs_md.exists() else ("# Sprite sheet jobs\n\nTrạng thái: TODO → GENERATED → SLICED → REVIEWED.\n\n"
                                        "| Job | Ô | Ảnh | Trạng thái |\n|---|---|---|---|\n")
    with jobs_md.open("a", encoding="utf-8") as f:
        f.write(head + "\n".join(rows_md) + "\n")
    print(f"{len(todo)} ảnh -> {len(rows_md)} job ({cols}x{rows}) trong {a.jobs_dir}")


if __name__ == "__main__":
    main()
