import * as T from 'three'
import {Mason,sides,iron,brass,oak,honey} from './portsMason.js'
import {yard} from './shipwright.js'
import {dispose} from './boatwright.js'
import {tap} from '../shared/rovers.js'

const tar=0x312426,green=0x126065,gold=0xfec66b,red=0x992e26
const {abs,sin,PI}=Math
// A ship that never puts to sea. Build the hull, rail and coach roof as a
// handful of batches. Everything is measured up from the waterline.
function hulk(b,paint){
 const width=t=>5.8*(1-(t<0?.98:.35)*abs(t)**3),rise=t=>1.8+1.25*t**4
 const plank=(t,f,j)=>[f*width(t)*(.68+.32*Math.sin(j*.157)),rise(t)*j/10-(1-j/10)*2,t*21]
 for(let i=-16;i<16;i++){
  const a=i/16,c=(i+1)/16
  for(const f of sides){
   for(let j=0;j<10;j++){
    const A=plank(a,f,j),B=plank(c,f,j),C=plank(c,f,j+1),D=plank(a,f,j+1)
    b.face('hull',j<5?tar:j===8?gold:j===9?paint:j%2?0x683a26:0x75462a,...(f===1?[B,A,D,C]:[A,B,C,D]))
    if(j===7||j===9)b.beam('oak',tar,D,C,.17)
   }
   const u=plank(a,f,10),v=plank(c,f,10),up=([x,y,z])=>[x,y+.92,z]
   if(abs(i+.5)>2){
    b.beam('oak',paint,u,up(u),.145)
    b.beam('oak',honey,up(u),up(v),.16)
   }
  }
  b.face('deck',honey,plank(a,-1,10),plank(c,-1,10),plank(c,1,10),plank(a,1,10))
 }
 for(const f of sides)b.box('oak',paint,0,-1,f*20.93,f>0?7.5:.45,4,.24)
}
function festoon(b,x,y,a,z,h,c){
 const n=18
 let last
 for(let i=0;i<=n;i++){
  const u=i/n,p=[x,y+(h-y)*u-1.7*sin(u*PI),a+(z-a)*u]
  if(last){
   b.beam('plain',tar,last,p,.048)
   const q=[x,(p[1]+last[1])*.5-.9,(p[2]+last[2])*.5]
   b.face('canvas',i%3===0?red:i%3===1?gold:c,last,p,q)
   b.face('canvas',i%3===0?red:i%3===1?gold:c,p,last,q)
  }
  last=p
 }
}
function board(b,name){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=176
 const c=canvas.getContext('2d')
 c.fillStyle='#172c30';c.fillRect(0,0,1024,176)
 c.strokeStyle='#da9e55';c.lineWidth=5;c.strokeRect(9,9,1006,158)
 c.fillStyle='#ffe8ac';c.textAlign='center';c.textBaseline='middle';c.font='bold 100px Cinzel, Georgia, serif'
 c.fillText(name.toUpperCase(),512,97,935)
 for(const f of sides){
  const a=b.at(f*4.13,5.56,0,f*PI/2)
  a.box('oak',tar,0,-.07,0,9.6,1.72,.25)
  a.face('letters',0xffffff,[-4.7,0,.13],[4.7,0,.13],[4.7,1.59,.13],[-4.7,1.59,.13],1,[0,0,1,0,1,1,0,1])
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x55361e})
}
function tavern(b){
 hulk(b,green)
 b.box('oak',green,0,1.75,0,7.6,5.42,19)
 for(const f of sides){
  const w=b.at(f*3.82,1.8,0,f*PI/2)
  w.box('oak',tar,0,3.36,0,20,.26,1.1)
  for(let i=-4;i<=4;i++){
   const x=i*2.08
   w.box('oak',tar,x-.99,0,.04,.17,5.4,.16)
   if(!i){
    w.box('oak',oak,0,0,.04,1.66,2.65,.14)
    for(const y of [.42,2.14])w.box('plain',iron,0,y,.13,1.57,.12,.05)
    w.round('brass',brass,.53,1.1,.23,.09,.16)
    continue
   }
   for(const y of abs(i)<3?[.85]:[.85,3.94]){
    w.box('oak',tar,x,y,.04,1.59,1.17,.14)
    w.panel('fire',i%3?0xffb75e:0xc96d35,x,y+.1,.12,1.38,.95)
    w.box('oak',honey,x,y+.54,.14,1.5,.075,.07)
    for(const u of [-.24,.24])w.box('oak',honey,x+u,y+.05,.14,.07,1.04,.07)
   }
   if(abs(i)%2)w.lamp(x-.94,2.87,.31,1.4)
  }
  for(let i=0;i<7;i++){
   const u=i/7
   b.beam('slate',i%2?0x43525a:0x3a464f,[f*4.52*u,9.35-u*2.13,-10],[f*4.52*u,9.35-u*2.13,10],.81,.42)
  }
  for(const z of [-12,12]){
   if(f>0)b.round('oak',tar,0,1.7,z,.31,z<0?17:13,.15)
   b.beam('oak',honey,[0,z<0?16:13,z],[f*4,z<0?16:13,z],.19)
   b.beam('plain',tar,[0,z<0?17:14,z],[f*4.6,2.42,z+f*3],.058)
   b.put('barrel',f*2.65,1.98,z,0,1.4)
   b.put('coil',f*3.24,2.13,z+1.44)
  }
  festoon(b,4*f,16,-12,12,13,green)
  for(const z of [-4,4]){
   b.round('oak',tar,f*5.84,-.15,z,.34,2.4)
   for(const y of [.65,1.22,1.93])b.round('brass',iron,f*5.84,y,z,.36,.12)
  }
 }
 b.round('brass',iron,1.6,8,5,.53,4.4)
 for(const y of [9,11.9,12.4])b.round('brass',brass,1.6,y,5,.58,.16)
 b.beam('oak',red,[-3,17.7,-12],[3,17.7,-12],.17)
 b.round('oak',red,0,18,-12,.55,1.9,.78)
 for(const y of [18.05,19.66])b.round('brass',gold,0,y,-12,.79,.19)
}
const shown=new WeakMap()
export function seaView(scene,eye){
 const old=shown.get(scene)
 if(!eye||(eye.x-tap.x)**2+(eye.z-tap.z)**2>2300**2){
  if(old){old.sign.map.dispose();old.sign.dispose();dispose(old.root);shown.delete(scene)}
  return
 }
 if(old)return
 const b=new Mason()
 tavern(b)
 const sign=board(b,tap.name),root=b.finish({...yard(),letters:sign})
 root.position.set(tap.x,0,tap.z)
 scene.add(root);shown.set(scene,{root,sign})
}
