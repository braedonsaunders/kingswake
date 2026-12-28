"""Make a single skin for a reconstructed figure, before the game rig is fitted.

The two views bundled with a figure can give the reconstruction several faces
one inside another. Trace the face in the front camera and use its landmarks
for depth. The eyes and lips then sit on one surface, even in profile.
"""
import numpy as np
from scipy import ndimage as nd
from scipy.interpolate import LinearNDInterpolator
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

def ramp(v,lo,hi):
 t=np.clip((v-lo)/(hi-lo),0,1)
 return t*t*(3-2*t)

class Portrait:
 def __init__(self,model,cam,v):
  import mediapipe as mp
  from mediapipe.tasks.python import vision,BaseOptions
  options=vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=model),num_faces=1,
      min_face_detection_confidence=.15,min_face_presence_confidence=.1)
  w=cam.px//3
  left=(cam.px-w)//2
  im=cam.im[:w,left:left+w]
  pixels=((im[...,:3]-120)*im[...,3:4]/255+120).astype('uint8')
  with vision.FaceLandmarker.create_from_options(options) as detector:
   found=detector.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.ascontiguousarray(pixels))).face_landmarks
  if not found:raise ValueError("No facial landmarks in the front view")
  points=np.array([[(p.x*w+left)/cam.px,p.y*w/cam.px,p.z*w/cam.px] for p in found[0][:468]])
  # Fit the depth of the whole face at once. An eyelash, hat or beard can
  # stand some way out in front of the skull. Anchor at the bridge of the nose.
  scale=2*cam.t*(cam.far-.05)
  xy=(points[:,:2]-.5)*[scale,-scale]
  dz=-points[:,2]*scale
  head=v[v[:,1]>.2]
  front=head[cKDTree(head[:,:2]).query(xy,16)[1],2].max(axis=1)
  self.z=np.median((front-dz)[[4,5,6,9,33,133,263,362,168,195,197]])+.002
  self.xy=(points[:,:2]-.5)*[1,-1]*(2*cam.t*(cam.far-self.z-dz))[:,None]
  self.depth=LinearNDInterpolator(self.xy,dz*.90+self.z)
  self.eye=self.xy[[33,133,263,362]].mean(axis=0)
  self.chin=self.xy[152,1]
  self.width=np.ptp(self.xy[:,0])
  self.top=self.xy[10,1]

 def blend(self,p):
  x,y,z=p.T
  return ((1-ramp(abs(x-self.eye[0])/self.width,.37,.54))*
           ramp(y,self.chin-.028,self.chin-.006)*(1-ramp(y,self.top+.001,self.top+.018))*
           ramp(z,self.z-.045,self.z-.021))

 def shade(self,p,colour):
  # The original mesh has folds and gaps in the cheeks. Its nearest
  # texel can be on the other side of the fold. Carry each cheek's
  # colour around the side of the jaw, leaving the features untouched.
  x,y,z=(p-[*self.eye,self.z]).T
  ix=np.flatnonzero((abs(x)<self.width*.68)&(y>self.chin-self.eye[1]-.018)&(y<.017)&(z>-.065))
  u,h,d=x[ix]/self.width,y[ix]/self.width,z[ix]/self.width
  low=(self.chin-self.eye[1])/self.width
  for side in (-1,1):
   col=colour[ix[(u*side>.24)&(u*side<.32)&(h>-.29)&(h<-.18)&(d>-.12)]]
   if len(col)<10:continue
   skin=np.median(col,axis=0)
   # Shade turns down and back. A little of the old colour comes through.
   cheek=ramp(u*side,.23,.39)*(1-ramp(u*side,.46,.58))
   cheek*=1-ramp(h,-.30,-.035)
   cheek*=ramp(h,low-.095,low+.09)*ramp(d,-.60,-.37)
   shadow=.95+.12*np.clip(d,-.6,0)+.15*np.clip(h,-1,0)
   colour[ix]+=(skin*shadow[:,None]-colour[ix])*(cheek*.72)[:,None]
  # Across the turn of the jaw a patch of the original shadow can cut
  # abruptly across the new surface. Blend in space, across UV seams.
  side=ramp(abs(u),.21,.32)*(1-ramp(abs(u),.49,.60))
  weight=side*ramp(h,low-.14,low+.025)*(1-ramp(h,-.27,-.04))*ramp(d,-.68,-.35)
  grid=np.c_[u,h,d]/.019
  grid-=grid.min(0)
  cells=tuple(grid.round().astype(int).T)
  size=tuple(grid.max(0).astype(int)+2)
  def smooth(values):
   a=np.zeros(size,np.float32)
   np.add.at(a,cells,values)
   return nd.map_coordinates(nd.gaussian_filter(a,2.4),grid.T,order=1)
  count=smooth(1.)
  average=np.stack([smooth(c) for c in colour[ix].T],1)/np.maximum(count[:,None],1e-6)
  colour[ix]+=(average-colour[ix])*weight[:,None]
  return colour

 def shell(self,v,k):
  # A little under three millimetres per cell. Close gaps left at the neck
  # and in the coat, keeping the fingers and the edges of the cloth.
  step=np.ptp(v,axis=0).max()/700
  low=v.min(0)-step*6
  size=np.ceil((v.max(0)-low)/step).astype(int)+7
  solid=np.zeros(size,bool)
  def mark(p):solid[tuple(np.rint((p-low)/step).astype(int).T)]=True
  mark(v)
  mark(v[k].mean(1))
  solid=nd.maximum_filter(solid,3)
  solid=nd.minimum_filter(nd.binary_fill_holes(solid),3)
  i,j=np.indices(size[:2]).reshape(2,-1)
  x,y=low[0]+i*step,low[1]+j*step
  near=(np.abs(x-self.eye[0])<self.width*.58)&(y>self.chin-.012)&(y<self.top+.012)
  i,j=i[near],j[near]
  xy=np.c_[x[near],y[near]]
  face=self.depth(xy)
  field=np.full(size[:2],np.nan)
  field[i,j]=face
  inside=np.isfinite(field)
  # Fade into the ears, hair and under the chin. Inside this boundary the
  # front of the head is solid all the way back to its centre.
  dist,nearest=nd.distance_transform_edt(~inside,return_indices=True)
  gap=dist*step
  back=np.arange(size[2])*step+low[2]
  boundary=field[tuple(nearest)]
  # Carry the jaw round underneath the chin into the neck, smoothing
  # the outside rim into the hair. This also removes false second chins.
  ny=low[1]+nearest[1]*step
  jaw=1-ramp(ny,self.chin+.013,self.eye[1]-.006)
  depth=boundary-gap*(1.2+jaw*1.55)
  reach=.007+.010*jaw
  rim=ramp(gap,0,reach)
  start=self.z-.046
  top=back[-1]-solid[:,:,::-1].argmax(axis=2)*step
  top=nd.gaussian_filter(np.where(solid.any(axis=2),np.clip(top,start,self.z+.04),start),1.6)
  outer=depth+(top-depth)*rim
  outer=np.minimum(outer,boundary+.004+gap*.22)
  outer=nd.gaussian_filter(outer,1.1)
  i,j=np.where(gap<reach)
  old=solid[i,j]
  filled=(back[None,:]<outer[i,j,None])&(back[None,:]>start)
  # Taper the back of the new surface into the old one at the temples.
  back_edge=start+.014*rim[i,j,None]
  solid[i,j]=(filled&(back[None,:]>back_edge))|(old&(back[None,:]<=back_edge))
  field=nd.gaussian_filter(solid.astype('f'),1.08)
  p,t,_,_=marching_cubes(field,.5)
  return (low+p*step,t[:,::-1].astype(np.int64))
