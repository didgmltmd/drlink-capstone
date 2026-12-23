import glob, sys
from PIL import Image
fs = sorted(glob.glob('node_modules/.film/s*.jpg')); c = 4; w, h = 640, 360
S = Image.new('RGB', (c * w, -(-len(fs) // c) * h))
for i, f in enumerate(fs): S.paste(Image.open(f).resize((w - 6, h - 6)), (i % c * w, i // c * h))
S.save(sys.argv[1])
