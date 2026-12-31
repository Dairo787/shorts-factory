"""python3 sheet.py out.png img img ...  contact sheet"""
import sys; from PIL import Image, ImageDraw
I = [Image.open(p).convert('RGB') for p in sys.argv[2:]]; I = [i.resize((360, 640), Image.LANCZOS) for i in I]; w, h = I[0].size; c = min(len(I), 4); o = Image.new('RGB', (w * c, h * ((len(I) + c - 1) // c)))
for i, (x, p) in enumerate(zip(I, sys.argv[2:])): o.paste(x, (i % c * w, i // c * h)); ImageDraw.Draw(o).text((i % c * w + 4, i // c * h + 4), p.split('/')[-1][:-4], fill=(0, 255, 0))
o.save(sys.argv[1], quality=90)
