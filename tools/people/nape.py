#!/usr/bin/env python3
"""Paints the old sailor's hair at the back, where the scan had put a second face.

 nape.py <dir with sailor.c.png as shipped> <work dir> <gltfpack>"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
root=Path(__file__).resolve().parents[2];sys.path[:0]=[str(root/'tools'),str(root/'tools/people')]
import ktx,wardrobe
src,work,packer=Path(sys.argv[1]),Path(sys.argv[2]),sys.argv[3]
d=wardrobe.load('sailor',src);W,H=d['image'].size;im=np.asarray(d['image']).astype(float).copy();rng=np.random.default_rng(3);grain=rng.random((4096,));tone=rng.random((97,))
for level,(x,y,w,h,S) in enumerate(((0,0,1,W/H,W),(0,W/H,.25,.25*W/H,W//4),(.25,W/H,.25,.25*W/H,W//4))):
 p,n,z=wardrobe.raster(d,level,(x,y,w,h,S));X,Y,Zz=p[...,0],p[...,1],p[...,2]
 ramp=lambda v,a,b:np.clip((v-a)/(b-a),0,1)
 # Under the wool, above the collar, and behind the ears.
 k=ramp(Zz,.062,.078)*ramp(Y,1.612,1.624)*(1-ramp(Y,1.702,1.710))*(abs(X)<.09);k=np.nan_to_num(k*(z<255))
 # Locks that fall from under the cap and turn in at the neck.
 a=np.nan_to_num(X*46+3*np.sin(Y*38)*.12+Zz*9);fine=grain[(np.floor(a*34).astype(int))%4096];lock=.5+.5*np.sin(a*6.2+2.2*tone[np.floor(a).astype(int)%97]);low=ramp(np.nan_to_num(Y),1.70,1.62)
 v=(.80+.10*lock+.07*(fine-.5))*(1-.16*low);c=np.stack([v*214,v*207,v*196],-1)
 x0,y0=round(x*W),round(y*H);part=im[y0:y0+S,x0:x0+S];pad=nd.grey_dilation(k,5);seen=k>0;i=nd.distance_transform_edt(~seen,return_distances=False,return_indices=True)
 c=c[i[0],i[1]];part[...]=part*(1-pad[...,None])+c*pad[...,None];print('level',level,int(seen.sum()))
work.mkdir(parents=True,exist_ok=True);png=work/'sailor.c.png';Image.fromarray(im.clip(0,255).astype(np.uint8)).save(png)
ktx.encode(png,root/'public/people/sailor.c.ktx2','color',work,packer)
