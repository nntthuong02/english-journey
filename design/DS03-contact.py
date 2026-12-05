from pathlib import Path
from PIL import Image, ImageOps, ImageDraw

root = Path('design/exports/DS03')
files = sorted(p for p in root.glob('S0*.png') if p.stat().st_size and p.stem.endswith('-Tablet'))
groups = {'S02': [], 'S03': [], 'S04': [], 'S05': [], 'S06': [], 'S07': []}
for p in files:
    with Image.open(p) as im:
        im.verify()
    with Image.open(p) as im:
        assert im.size == (1280, 800), (p.name, im.size)
    groups[p.name[:3]].append(p)

for group, paths in groups.items():
    if not paths:
        continue
    cols = 3 if group == 'S04' else 2
    tw, th, label = 400, 250, 30
    rows = (len(paths) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * tw, rows * (th + label)), '#e9edf3')
    d = ImageDraw.Draw(sheet)
    for i, p in enumerate(paths):
        x, y = (i % cols) * tw, (i // cols) * (th + label)
        with Image.open(p) as im:
            thumb = ImageOps.fit(im.convert('RGB'), (tw, th))
            sheet.paste(thumb, (x, y))
        d.text((x + 8, y + th + 5), p.stem, fill='#1f2a44')
    sheet.save(root / f'{group}-contact.png')
print(f'verified {len(files)} PNGs at 1280x800')
print({k: len(v) for k, v in groups.items()})
