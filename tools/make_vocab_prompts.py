#!/usr/bin/env python3
"""Tạo prompt ảnh từ vựng (5 hình / ảnh, lưới 3x2, ô cuối trống) để dán vào Gemini web.
Chạy lại lúc nào cũng được: bỏ qua từ đã có ảnh trong public/img/words.  py -I tools/make_vocab_prompts.py"""
import json, shutil, string, sys
from pathlib import Path

NO_PICTURE = {"a","an","the","what","where","who","how","how_many","how_old","and","but","with","this","that","these","those","here","there"}
BASE = Path("prompts/vocab-images"); MAN = Path("assets-src/manifests/vocab"); IMG = Path("public/img/words")

hints = dict(l.split("|", 1) for l in (BASE / "hints.txt").read_text("utf-8").splitlines() if l and not l.startswith("#"))
words = json.loads(Path("data/words.json").read_text("utf-8"))
style = Path("docs/style/VOCAB_STYLE.txt").read_text("utf-8").strip()
ids = {w["id"] for w in words}
unknown = sorted(set(hints) - ids)
if unknown: print("CẢNH BÁO hint không khớp id:", unknown)

# ma sheet phu thuoc danh sach tu con thieu: khong sinh lai khi da co sheet (tranh lech ten)
if list(Path("assets-src/sheets").glob("v_*")) and "--force" not in sys.argv: sys.exit("Da co sheet v_*: khong sinh lai (them --force neu that su muon).")
if MAN.exists(): shutil.rmtree(MAN)
MAN.mkdir(parents=True)
topics = {}
for w in words:
    i = w["id"]
    if i in NO_PICTURE or any((IMG / f"{i}{e}").exists() for e in (".webp", ".png")): continue
    topics.setdefault(w["topic"], []).append(w)

titles = {t["id"]: t["title"] for t in json.loads(Path("data/topics.json").read_text("utf-8"))}
md = ["# Prompt ảnh từ vựng cho Gemini web", "",
      "Mỗi khối = 1 ảnh. Tải ảnh về, đặt đúng tên ghi ở tiêu đề (png/jpg/webp) vào `assets-src/sheets/`.", ""]
total = count = 0
import sys; sys.stdout.reconfigure(encoding="utf-8", errors="replace")
for t, ws in topics.items():
    for k in range(0, len(ws), 5):
        chunk = ws[k:k+5]; job = f"v_{t}_{string.ascii_lowercase[k//5]}"
        lines = [f"Create one image. {style}",
                 "Recurring characters when mentioned: Ben = 6-year-old boy, short black hair, yellow T-shirt, blue shorts; Lily = 6-year-old girl, black hair in two pigtails, pink dress.",
                 "Landscape 3:2, highest resolution available (at least 1536x1024). Each picture large, filling about 80% of its cell. Invisible grid of 3 columns x 2 rows. Exactly one picture centered in each of the first five cells; the bottom-right cell stays completely empty white.", ""]
        for n, w in enumerate(chunk):
            hint = hints.get(w["id"], f"one {w['word']}")
            lines.append(f"{'Top' if n < 3 else 'Bottom'} row, position {n % 3 + 1}: \"{w['word']}\" - {hint}")
        if len(chunk) < 5: lines.append("All other cells stay completely empty white.")
        lines += ["", "Pure white #FFFFFF background everywhere. No grid lines, no borders, no captions, no words, no letters, no digits. Wide white space between pictures; nothing touches or crosses into another cell."]
        items = [w["id"] for w in chunk] + [None] * (6 - len(chunk))
        (MAN / f"{job}.json").write_text(json.dumps({"grid":[3,2],"mode":"flat","size":512,"pad":0.08,"format":"webp","out":IMG.as_posix(),"items":items}), "utf-8")
        md += [f"## {job} — {titles.get(t, t)}: {', '.join(w['word'] for w in chunk)}", "", "```text", *lines, "```", ""]
        total += len(chunk); count += 1
(BASE / "PROMPTS.md").write_text("\n".join(md), "utf-8")
print(f"{total} từ -> {count} ảnh; manifest: {MAN}; prompt: {BASE/'PROMPTS.md'}")
