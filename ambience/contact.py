import sys, glob, os
from PIL import Image, ImageDraw
fs = sorted(glob.glob(sys.argv[1] + '/*.jpg')); W = 200
im = Image.new('RGB', (W * 8, (W + 16) * ((len(fs) + 7) // 8))); d = ImageDraw.Draw(im)
for i, f in enumerate(fs):
    x, y = i % 8 * W, i // 8 * (W + 16)
    im.paste(Image.open(f).convert('RGB').resize((W - 4, W - 4)), (x, y + 14)); d.text((x + 2, y + 1), os.path.basename(f)[:-4], fill='yellow')
im.save(sys.argv[2], quality=88)
