#!/usr/bin/env python3
"""Lay the woven and drawn pictures out on one sheet.

 prints.py <pictures dir> <work dir> <gltfpack>

The woven ones were painted by FLUX.2-klein, the charts are drawn by
wallcharts.py from the ground the game is played on. Where each one lies on the sheet is
written down in src/prints.js."""
import re,sys
from pathlib import Path
from PIL import Image
sys.path.insert(0,str(Path(__file__).resolve().parent))
from ktx import encode
pictures,work,packer=Path(sys.argv[1]),Path(sys.argv[2]),sys.argv[3]
root=Path(__file__).resolve().parents[1]
work.mkdir(parents=True,exist_ok=True)
sheet=Image.new('RGB',(2048,2048))
places=re.findall(r"(\w+):\['(\w+)',(\d+),(\d+),(\d+),(\d+)\]",(root/'src/prints.js').read_text())
for name,file,*box in places:
 x,y,w,h=map(int,box)
 im=Image.open(pictures/(file+'.png')).convert('RGB')
 # Trim the scanner's edge.
 m=0 if file.startswith('chart_') else im.width//90
 sheet.paste(im.crop((m,m,im.width-m,im.height-m)).resize((w,h),Image.LANCZOS),(x,y))
sheet.save(work/'prints.png')
encode(work/'prints.png',root/'public/materials/prints.ktx2','color',work,packer)
print(len(places),'pictures')
