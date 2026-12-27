"""Finds the eyes and the mouth of everybody in the cast.
  faces.py <pictures from faces.mjs> <face_landmarker.task> <src/faces.js> [sheet.jpg]
Everything is written in metres in the figure's own space: x to its left, y up, z backwards."""
import sys,json,glob,os
import numpy as np
from PIL import Image,ImageDraw
import mediapipe as mp
from mediapipe.tasks.python import vision,BaseOptions
src,model,out,*rest=sys.argv[1:]
find=vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=model),num_faces=1,min_face_detection_confidence=.15,min_face_presence_confidence=.1))
H,Y=.18,1.71
faces,cells={},[]
for f in sorted(glob.glob(src+'/*.png')):
 k=os.path.basename(f)[:-4]
 if k.endswith('.z'):continue
 im=np.asarray(Image.open(f).convert('RGB')).copy();z=np.asarray(Image.open(src+'/'+k+'.z.png').convert('RGB')).astype(float);z=(z[...,0]+z[...,1]/255)/255*.6-.3
 got=None
 for pad in (0,200,420):
  big=np.pad(im,((pad,pad),(pad,pad),(0,0)),constant_values=128);r=find.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.ascontiguousarray(big)))
  if r.face_landmarks:
   n=big.shape[0];got=np.array([[p.x*n-pad,p.y*n-pad] for p in r.face_landmarks[0]]);break
 if got is None:print('no face',k);continue
 P=lambda i:got[i] if np.isscalar(i) else got[list(i)].mean(0)
 def at(p):
  x,y=p;xi,yi=int(np.clip(x,2,897)),int(np.clip(y,2,897));return [round(float(-(x/900*2-1)*H),4),round(float(Y-(y/900*2-1)*H),4),round(float(np.median(z[yi-2:yi+3,xi-2:xi+3])),4)]
 eye=lambda a,b,t,l:dict(at=at((P(a)+P(b))/2*.5+(P(t)+P(l))/2*.5),w=round(float(np.linalg.norm(P(a)-P(b))/900*2*H/2),4),h=round(float(np.linalg.norm(P(t)-P(l))/900*2*H/2),4))
 # The colour of a closed lid is that of the skin just over the eye.
 def skin(p):
  x,y=map(int,p);q=im[y-3:y+4,x-5:x+6].reshape(-1,3);return np.median(q,0)
 lid=(skin(P((27,159,158,29))*.5+P((223,222))*.5)+skin(P((257,386,385,259))*.5+P((443,442))*.5))/2
 lip=(P(13)+P(14))/2
 faces[k]=dict(eyes=[eye(33,133,159,145),eye(263,362,386,374)],mouth=at(lip),lips=round(float(np.linalg.norm(P(61)-P(291))/900*2*H/2),4),chin=at(P(152)),jaw=at(P(172)),lid=[round(float(c)/255,3) for c in lid])
 d=Image.fromarray(im);w=ImageDraw.Draw(d)
 for i in (33,133,159,145,263,362,386,374,13,14,61,291,152,172,397):x,y=got[i];w.ellipse((x-5,y-5,x+5,y+5),fill=(255,40,40))
 cells.append(d.resize((270,270)))
open(out,'w').write('// Written by tools/people/faces.py\nexport default '+json.dumps(faces,separators=(',',':'))+'\n')
if rest:
 s=Image.new('RGB',(270*7,270*((len(cells)+6)//7)))
 for i,c in enumerate(cells):s.paste(c,(i%7*270,i//7*270))
 s.save(rest[0],quality=90)
print(len(faces),'faces')
