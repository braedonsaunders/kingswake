#!/usr/bin/env python3
"""Pack the generated foam, flames, smoke and birch bark.

 build.py <work dir> <gltfpack> <pictures dir> [part,part]

foam.ktx2 tiles: fine lace in red, coarse lace in green, churned water in blue.
flame.ktx2 holds three flames and a puff of smoke side by side, foot first.
birch.{c,n}.ktx2 join the scanned surfaces, with relief read from the picture."""
import importlib.util,json,sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
work,packer,src=Path(sys.argv[1]),sys.argv[2],Path(sys.argv[3]);parts=(sys.argv[4] if len(sys.argv)>4 else 'foam,flame,birch').split(',')
work.mkdir(parents=True,exist_ok=True);root=Path(__file__).resolve().parents[2];out=root/'public/effects';out.mkdir(parents=True,exist_ok=True)
# Borrow the surface builder's encoder without running its downloads.
sys.argv=['build.py',str(work),packer,'']
code=(root/'tools/materials/build.py').read_text();space={'__file__':str(root/'tools/materials/build.py')};exec(code[:code.index('for name in sys.argv[3:]')],space)
def ktx(png,name,kind,where):
 space['out']=where;space['ktx'](png,name,kind)
def tile(a,rim=.16):
 """Cross-fade opposite edges with a ragged seam."""
 n=a.shape[0];k=int(n*rim);rng=np.random.default_rng(5)
 for axis in (0,1):
  a=np.moveaxis(a,axis,0);wob=nd.gaussian_filter(rng.random((k,a.shape[1])),6,mode='wrap');wob=(wob-wob.min())/np.ptp(wob)
  t=np.clip((np.linspace(0,1,k)[:,None]-.5)*2.6+.5+(wob-.5)*.9,0,1);t=t*t*(3-2*t)
  t=t.reshape(t.shape+(1,)*(a.ndim-2));a=np.concatenate([a[-k:]*(1-t)+a[:k]*t,a[k:-k]]);a=np.moveaxis(a,0,axis)
 return a
read=lambda n:np.asarray(Image.open(src/(n+'.png')).convert('RGB')).astype(float)
size=lambda a,w,h:np.asarray(Image.fromarray(a.clip(0,255).astype(np.uint8)).resize((w,h),Image.LANCZOS))
if 'foam' in parts:
 fine,coarse=[tile(read(n).mean(2)) for n in ('foam_1','foam_3')]
 churn=read('foam2_1').mean(2)[:,250:780];churn=tile(np.asarray(Image.fromarray(churn.astype(np.uint8)).resize((1024,1024),Image.LANCZOS)).astype(float),.24)
 grey=[size(np.clip((c-14)*1.12,0,255),1024,1024) for c in (fine,coarse,churn)]
 Image.fromarray(np.dstack(grey)).save(work/'foam.png');ktx(work/'foam.png','foam','attrib',out)
if 'flame' in parts:
 sheet=np.zeros((512,1024,3),np.uint8)
 for i in range(3):
  a=read(f'flame_{i+1}');lum=a.max(2);a=a[:900];on=np.where(lum[:900].max(1)>90)[0];top=on.min();foot=870;half=(foot-top)//4+8;mid=int((lum[top:foot].sum(0)*np.arange(1024)).sum()/lum[top:foot].sum())
  # Sink the logs. Only the clean part of each flame stays in the picture.
  c=a[max(0,top-6):foot-28,max(0,mid-half):mid+half];c=(c-10).clip(0)*1.05
  c=size(c,256,512).astype(float);x=np.abs(np.linspace(-1,1,256))[None,:,None];c*=np.clip((1-x)*7,0,1)
  # Leave the wood behind: near the foot only what glows may stay.
  y=np.linspace(0,1,512)[:,None,None];glow=np.clip((c.max(2,keepdims=True)-70)/90,0,1);c*=1-(1-glow)*np.clip((y-.62)*4,0,1)
  sheet[:,i*256:(i+1)*256]=c[::-1].clip(0,255)
 s=read('smoke_2').mean(2);on=np.where(s>16);s=s[on[0].min()-6:on[0].max()+6,on[1].min()-6:on[1].max()+6]
 s=size((s-8)*1.7,240,480);p=np.zeros((512,256));p[16:496,8:248]=s;sheet[:,768:]=p[::-1,:,None]
 Image.fromarray(sheet).save(work/'flame.png');ktx(work/'flame.png','flame','color',out)
if 'birch' in parts:
 a=tile(read('birch_2'),.14);a=size(a,1024,1024).astype(float);lum=a.mean(2)
 # Birch in shade is a warm grey, never paper white.
 lin=(a/255)**2.2;lin=lin*np.array([.62,.58,.5]);bump=nd.gaussian_filter(lum,1.2,mode='wrap')+.6*nd.gaussian_filter(lum,5,mode='wrap')
 dx=(np.roll(bump,-1,1)-np.roll(bump,1,1))*.055;dy=(np.roll(bump,-1,0)-np.roll(bump,1,0))*.055
 n=np.dstack([-dx,dy,np.ones_like(dx)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
 rough=np.clip(205+(150-lum)*.2,120,250);d=root/'public/materials'
 Image.fromarray(np.dstack([(lin**(1/2.2)*255+.5).astype(np.uint8),rough.astype(np.uint8)])).save(work/'bc.png')
 v=(n*127.5+127.5).astype(np.uint8);Image.fromarray(np.dstack([v[...,0]]*3+[v[...,1]])).save(work/'bn.png')
 ktx(work/'bc.png','birch.c','color',d);ktx(work/'bn.png','birch.n','attrib',d)
 book=space['book'];book['birch']={'size':[.9,.9],'mean':[round(float(x),4) for x in lin.mean((0,1))],'rough':round(float(rough.mean()/255),3),'source':'FLUX.2 klein'}
 space['manifest'].write_text(space['HEAD']+json.dumps(book,indent=1)+'\n')
