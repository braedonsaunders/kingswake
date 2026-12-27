"""A young white pine for the herb sheet, put together from one photographed shoot."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageEnhance
Image.MAX_IMAGE_PIXELS=None
work=Path(sys.argv[1]);sheet=Image.open(work/'herbs.png').convert('RGBA');W=sheet.width//4
c=lambda i:sheet.crop(((i%4)*W,(i>>2)*W,(i%4)*W+W,(i>>2)*W+W)).transpose(Image.FLIP_TOP_BOTTOM)
s=c(15);a=np.asarray(s).copy();a[a[...,3]<20]=0;s=Image.fromarray(a);s=s.crop(s.getbbox())
S=2;N=512*S;out=Image.new('RGBA',(N,N),(0,0,0,0))
rng=np.random.default_rng(4)
def shoot(x,y,ang,l,shade,w=1.):
 h=int(l*S);im=s.resize((int(s.width*h/s.height*w),h),Image.LANCZOS)
 im=ImageEnhance.Brightness(im).enhance(shade)
 # keep the foot of the shoot on (x,y), leaning ang degrees from upright
 can=Image.new('RGBA',(2*h+4,2*h+4),(0,0,0,0));can.paste(im,(h+2-im.width//2,2));can=can.rotate(-ang,Image.BICUBIC,center=(h+2,h+2))
 out.alpha_composite(can,(int(x*S)-h-2,int(y*S)-h-2)) if int(x*S)-h-2>=0 and int(y*S)-h-2>=0 else paste(can,int(x*S)-h-2,int(y*S)-h-2)
def paste(can,x,y):
 big=Image.new('RGBA',(N,N),(0,0,0,0));big.paste(can,(x,y));out.alpha_composite(big)
d=ImageDraw.Draw(out);d.line([(256*S,508*S),(256*S,120*S)],fill=(92,70,50,255),width=7*S)
for back in (1,0):
 for y,l,n in ((430,205,5),(335,180,5),(240,140,4),(165,98,4)):
  for k in range(n):
   if (k%2)!=back:continue
   t=(k/(n-1)-.5)*2;ang=t*82+rng.normal(0,5);L=l*(.82+.18*abs(t))*rng.uniform(.9,1.08)
   shoot(256,y-6*(1-abs(t)),ang,L,.62 if back else .95+.1*rng.random(),1.05)
shoot(256,170,2,160,1.08)
out=out.resize((512,512),Image.LANCZOS)
# Into cell 15 of the sheet, packed like the others: python sapling.py <work dir> <gltfpack>
root=Path(__file__).resolve().parents[2]
src=(root/'tools/forest/build.py').read_text().split("part=os.environ.get('PART'")[0]
argv=sys.argv;sys.argv=['x',argv[1],argv[2],argv[1]]
ns={'__file__':str(root/'tools/forest/build.py')};exec(compile(src,'build','exec'),ns)
sheet=np.asarray(sheet).astype(float).copy()
t=np.asarray(out).astype(float).copy();t[...,:3]*=np.array([.92,.9,.84]);t[:3]=0;t[:,:3]=0;t[:,-3:]=0
x,y=(15%4)*512,(15>>2)*512;sheet[y:y+512,x:x+512]=ns['fill'](t)[::-1]
ns['picture'](sheet).save(work/'herbs.png');ns['ktx'](work/'herbs.png','herbs')
