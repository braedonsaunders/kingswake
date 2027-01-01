import {sides,soot,oak,honey,iron} from '../portsMason.js'
import {streetRandom} from '../../shared/streets.js'

const {PI,min,max,abs,floor,sin}=Math
export const bone=0xe2d2b1,ochre=0xd69042,char=0x392c28,hide=0x853728
const logs=[0x634435,0x79513a,0x583d30,0x684735,0x74503b]

// Adze the two shoulders off the face of each log. The chinking is deep
// and black and the last course stands a hand out beyond the first.
export function courses(b,w,h,seed,gap=0,high=0,lean=.23){
 const n=Math.round(h/.49),dy=h/n,rng=streetRandom(seed)
 for(let j=0;j<n;j++){
  const y=j*dy,z=.025+lean*j/n,r=.08+.045*rng(),tone=logs[floor(rng()*logs.length)]
  const lay=(l,x)=>{
   const strip=(a,u,c,v,shade)=>b.face('oak',tone,[l,y+a*dy,z+u],[x,y+a*dy,z+u],[x,y+c*dy,z+v],[l,y+c*dy,z+v],shade)
   strip(0,0,.23,r,.31)
   strip(.23,r,.81,r,.76)
   strip(.81,r,1,0,.94)
  }
  if(gap&&y<high){
   lay(-w/2,-gap/2)
   lay(gap/2,w/2)
  }else lay(-w/2,w/2)
 }
}

// Both rafters continue through the joint. The pale tips are the roots,
// cut back to the curve of a boar's tooth.
export function fork(b,size,stage,tint=bone){
 for(const f of sides){
  const pt=(x,y,z)=>[f*x*size,y*size,(z+f*.084)*size]
  if(!stage){
   b.tube('oak',tint,[pt(-.12,-.11,0),pt(.37,.29,.02),pt(.71,.71,.07),pt(.85,1.02,.13),pt(.91,1.42,.22)],t=>size*(.168*(1-t*t)+.004),5,(_,d)=>.53+.46*min(1,d/size))
  }else if(stage===1){
   b.tube('plain',iron,[pt(.19,.14,.01),pt(.35,.29,.02)],.184*size,7)
   b.tube('oak',ochre,[pt(.39,.32,.025),pt(.44,.38,.034)],.165*size,7)
  }
 }
}

// The ridge bows under wet turf. Raise the ends to carry the weight of
// the projecting gables and lay the poles over the seams of the hides.
export function roof(b,w,d,rise,col,seed,stage,{scale=1,skew=0,smoke=0,peak=1}={}){
 const X=w/2+.58*scale,Z=d/2+.83*scale,sag=min(.29*rise,.13*Z),rng=streetRandom(seed)
 const top=u=>rise-sag*(1-u*u)
 const point=(f,u,t,y=0)=>[X*f*(1-t)+skew*t,top(u)*t+y,u*Z]
 const size=min(2.1*scale,.45*X)*peak
 for(const f of sides){
  const end=b.at(0,0,f*Z,f<0?PI:0),x=f*skew
  fork(end.at(x,rise-.04,0),size,stage,peak<.9?honey:bone)
  if(!stage){
   end.face('oak',char,[-X,-.18,-.22],[X,-.18,-.22],[x,rise,-.22])
   for(const k of sides)end.beam('oak',oak,[k*X,-.1,0],[x,rise-.05,0],.33*scale,.34*scale)
   b.beam('oak',soot,[f*X,-.22,-Z],[f*X,-.22,Z],.36*scale,.34*scale)
   for(let i=-2;i<2;i++){
    const u=i/2,v=u+.5
    b.face('oak',col,point(f,f*v,0),point(f,f*u,0),point(f,f*u,1),point(f,f*v,1),.76)
    b.face('oak',soot,point(f,f*u,0,-.14),point(f,f*v,0,-.14),point(f,f*v,1,-.14),point(f,f*u,1,-.14))
   }
  }else if(stage===1){
   end.box('oak',char,0,-.26*scale,0,2*X+.34,.38*scale,.49*scale)
   end.beam('oak',oak,[x,0,-.08],[x,rise,-.08],.31*scale)
   for(const k of sides){
    end.beam('oak',honey,[k*X*.8,0,-.12],[x,.61*rise,-.12],.16*scale)
    end.beam('oak',char,[k*X*.42+x*.58,0,-.11],[k*X*.42+x*.58,rise*.57,-.11],.22*scale)
   }
   const n=max(2,floor(Z*1.37/scale))
   for(let i=1;i<n;i++){
    const u=2*i/n-1+.055*rng(),v=u+.032*rng()
    b.beam('oak',i%3?char:oak,point(f,v,-.05,.095*scale),point(f,u,1.09,.095*scale),(.14+.07*rng())*scale)
    const [x,y,z]=point(f,u+.13/n,.12+.61*rng())
    b.facets('rock',i%2?0x8d826c:0x605954,x,y-.09,z,.34*scale,.28*scale,.18*scale,5)
   }
  }
 }
 if(stage)return
 b.tube('oak',char,[-1,-.5,0,.5,1].map(u=>[skew,top(u),Z*u]),.23*scale,6)
 for(let j=0;j<smoke;j++){
  const u=smoke===1?(rng()-.5)*.64:(j/(smoke-1)-.5)*1.48,y=top(u)
  b.box('plain',iron,skew,y-.64*scale,Z*u,.91*scale,1.06*scale,.96*scale)
  b.box('oak',char,skew,y+.34*scale,Z*u,1.16*scale,.22*scale,1.19*scale)
  b.effect('smoke',skew,y+.6*scale,Z*u,.71*scale)
 }
}

// A split hide with the two ochre cuts of the gate. The heavy ends hang
// lower than the torn middle, even where the wind comes round the post.
export function colours(b,w,h,dye){
 const point=(u,t)=>[w*u,-h*t*(.78+.46*abs(u)),w*(.08+.069*sin(13*u+t)+.12*t*t)]
 b.box('oak',oak,0,-.06,0,w*1.24,.14,.17)
 for(let j=0;j<8;j++){
  const a=j/8-.5,c=a+.125
  for(const [u,v,col] of [[0,.22,dye],[.22,.29,ochre],[.29,.34,dye],[.34,.37,bone],[.37,1,dye]]){
   b.face('canvas',col,point(a,v),point(c,v),point(c,u),point(a,u),.8)
  }
 }
}
