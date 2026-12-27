# The photographs of catalogue.mjs, cut down to the size of a card.
import glob, os
from PIL import Image, ImageFilter
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(here, 'public/art/plans'); os.makedirs(out, exist_ok=True)
for f in sorted(glob.glob(os.path.join(here, 'shots/plans/*.png'))):
    im = Image.open(f).convert('RGB').resize((400, 276), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.8, 60, 2))
    im.save(os.path.join(out, os.path.basename(f)[:-3] + 'webp'), quality=80, method=6)
print(sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out)) // 1024, 'KB', len(os.listdir(out)))
