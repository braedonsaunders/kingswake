import * as T from 'three/webgpu'
import {makePerson} from './people.js'
import {Mason,sides,iron,brass,oak,honey} from './portsMason.js'
import {yard} from './shipwright.js'
import {dispose} from './boatwright.js'
import {nearPost} from '../shared/rovers.js'

const tar=0x312426,green=0x126065,gold=0xfec66b,red=0x992e26
const {abs,sin,cos,PI}=Math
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
function fort(b){
 // The stone foot follows the shoal. The upper works are timber.
 b.facets('rock',0x756f6a,0,-6.8,0,16,8.6,12,11)
 b.facets('stone',0xac9982,0,1.7,0,12,7.5,11.2,12)
 for(let i=0;i<12;i++){
  const w=b.at(0,0,0,(i+.5)*PI/6)
  w.box('stone',0xb0a594,0,9.15,10.15,5.67,1.05,1.3)
  w.box('oak',tar,0,5,11.05,2.4,2.3,.26)
  w.box('oak',honey,0,4.87,11.19,2.72,.25,.49)
  w.tube('plain',iron,[[0,6,11],[0,6.3,13.36]],.46,12)
  w.tube('brass',brass,[[0,6.26,13.03],[0,6.29,13.25]],.52,12)
  for(const x of [-1.9,1.9])w.box('stone',0xb0a594,x,10.16,10.15,1.66,1.17,1.3)
  if(i%2)w.lamp(0,9.06,10.96,2)
 }
 b.facets('oak',red,0,9,0,5,6.5,4.9,8)
 for(let i=0;i<8;i++){
  const w=b.at(0,0,0,(i+.5)*PI/4)
  w.panel('fire',0xe69846,0,12.6,4.62,2.4,1.5)
  for(const x of [-1.37,0,1.37])w.box('oak',tar,x,12.15,4.64,.13,2.4,.1)
 }
 b.facets('slate',0x394156,0,15.44,0,6.3,5.6,.48,8)
 b.round('oak',tar,0,20,0,.24,9,.13)
 b.box('canvas',red,3,25,0,6,3,.08)
 b.box('canvas',gold,3,26.3,0,6,.35,.12)
}
function market(b){
 hulk(b,0x462151)
 for(const f of sides){
  for(const z of [-13,13])b.round('oak',tar,f*2.8,1.8,z,.2,11,.12)
  festoon(b,f*2.8,12.6,-13,13,12.6,green)
  for(let i=-2;i<=2;i++){
   const w=b.at(2*f,1.8,i*4.34,PI*f/2),paint=[green,red,0x753060][Math.abs(i)]
   w.box('oak',oak,0,0,1,4,1,1.4)
   w.box('deck',honey,0,.98,1,4.2,.15,1.63)
   for(const x of [-2,2]){
    w.round('oak',oak,x,0,1.9,.1,3.42)
    w.lamp(x,3.15,2,1.2)
   }
   for(let k=-4;k<=4;k++){
    const x=k*.49,c=k%2?paint:0xffedc4
    w.beam('canvas',c,[x,4.46,-2],[x,3.39,2.46],.49,.14)
    w.box('canvas',c,x,2.98,2.46,.49,.46,.12)
   }
   for(let j=0;j<4;j++)w.put(['crate','fishbasket','sack','barrel','bolts'][(i+2+j)%5],j-.15-1.42,1.13,1,j*.35,.8)
  }
 }
}
function jail(b,open){
 hulk(b,0x344e69)
 b.box('oak',tar,0,1.74,0,4.72,4.9,23)
 b.box('oak',tar,0,6.39,0,7.86,.31,23)
 for(const f of sides){
  const w=b.at(f*3.65,1.8,0,PI*f/2)
  for(let i=-4;i<=4;i++){
   const x=i*2.54
   w.box('oak',0x4f3326,x,.01,-1.23,2.55,4.62,.15)
   w.box('oak',tar,x-1.22,.01,-.57,.18,4.62,1.54)
   w.box('oak',tar,x,3.28,-.57,2.54,1.34,1.54)
   w.panel('fire',0x613917,x,1.03,-1.12,1.37,1.13)
   for(const j of [-1,0,1])w.box('plain',iron,x+j*.39,1,-1.09,.08,1.22,.05)
   if(!open){
    for(let j=-4;j<=4;j++)w.round('plain',iron,x+j*.23,0,.21,.056,3.42)
    for(const y of [.06,1.63,3.23])w.box('brass',y===1.63?brass:iron,x,y,.19,2.35,.1,.14)
   }
  }
  for(const z of [-10,10]){
   b.box('oak',0x37405b,0,6.64,z,4.6,3.55,4)
   b.box('slate',tar,0,10.18,z,5,.4,4.6)
   b.box('fire',gold,2.32*f,8.62,z,.05,.87,2.2)
  }
 }
 b.round('oak',tar,0,6.5,0,.22,14,.12)
 b.box('canvas',open?0xffffff:0x244a85,2.5,17,0,5,3,.08)
}
function gate(b,open){
 for(const f of sides){
  const w=b.at(0,0,15*f)
  w.box('oak',tar,0,-1.9,0,9,3.9,10)
  for(let j=-3;j<=3;j++)for(const k of sides)w.round('oak',oak,4.5*k,-.6,j*1.38,.47,3.12)
  w.box('oak',red,0,2,0,6,7.7,6)
  w.box('oak',gold,0,8.2,0,6.3,.49,6.3)
  w.box('oak',tar,0,9.7,0,8,.5,8)
  for(const x of [-2.85,2.85])for(const z of [-2.85,2.85])w.box('oak',oak,x,10,z,.3,3,.3)
  w.facets('slate',0x3a4149,0,13,0,6,4,.12,4)
  w.round('fire',open?0x6fff47:red,0,10.35,0,.94,2.3)
  for(const k of sides)w.put('navalgun',k*3.48,2,2*f,PI*k/2,1.25)
 }
 if(!open)for(let i=-12;i<=12;i++){
  const z=i*.83,y=1.25+.02*z*z
  b.tube('brass',iron,Array.from({length:13},(_,k)=>[i%2?.34*cos(k*PI/6):0,y+(i%2?0:.34*cos(k*PI/6)),z+.69*sin(k*PI/6)]),.135,7)
 }
}
function wreck(b,open){
 hulk(b,red)
 b.beam('oak',tar,[0,2,-9],[3,13,-12],.49)
 b.beam('oak',honey,[-6,8,-10],[9,10,-11],.32)
 b.beam('oak',tar,[0,2,7],[-7,5,14],.45)
 for(const f of sides)for(let i=-5;i<=5;i++){
  const x=f*(3.6+.13*i)
  b.beam('oak',oak,[x,1.65,i*2],[x*1.28,3.82+sin(i*3.6+f),i*2+.6],.23)
 }
 for(let i=0;i<7;i++)b.put(i%2?'barrel':'crate',-2.6,2,i*1.4-4,i*.3,1.4)
 if(!open){
  b.put('case',1.2,1.95,-1,.17,2.6)
  b.put('gold',1.2,3,-1,.3,2)
 }
}
// The keeper and traders stay at their posts. When the cell doors open
// or the box is lifted there is nobody left to hail from that deck.
function watch(view,eye,time){
 const {post,root,open}=view
 if(post.id==='boom'||post.id==='keep'||open||time===view.at)return
 const near=(post.x-eye.x)**2+(post.z-eye.z)**2<190**2
 if(!near&&!view.folk)return
 if(!view.folk){
  const folk=view.folk=[]
  function add(as,x,y,z,face){
   const o=makePerson('settler',as,true)
   o.group.position.set(x,y,z)
   o.group.rotation.y=face
   o.actor={id:folk.length+1,tool:'hands'}
   folk.push(o);root.add(o.group)
  }
  for(const f of sides){
   if(post.id==='tap')add('cook',f*4.56,1.81,-2.1,-f*PI/2)
   if(post.id==='float')for(let i=-1;i<=1;i++)add(['docker','sailor','deckhand'][i+1],f*1.67,1.81,i*4.34,-f*PI/2)
   if(post.id==='gaol')for(let i=-1;i<=1;i++)add('sailor',f*3.03,1.81,i*5.08,-f*PI/2)
   if(post.id==='bones')add('raider',-.88,1.81,f*2.68,-PI/2)
  }
 }
 if(view.at>time-.12&&time>view.at&&near===view.near)return
 view.at=time;view.near=near
 for(const o of view.folk){
  o.group.visible=near
  if(near)o.update(time+o.actor.id,0,0,false,o.actor,time)
 }
}
const build={tap:tavern,keep:fort,gaol:jail,float:market,bones:wreck,boom:gate}
const shown=new WeakMap()
export function seaView(scene,eye,fleet,time){
 const old=shown.get(scene),post=eye&&nearPost(eye,2300)
 if(!post&&!old)return
 const open=!!post&&fleet?.posts?.[post.id]>time
 if(old){
  if(old.post===post&&old.open===open)return watch(old,eye,time)
  if(old.sign){old.sign.map.dispose();old.sign.dispose()}
  dispose(old.root);shown.delete(scene)
 }
 if(!post)return
 const b=new Mason()
 build[post.id](b,open)
 const sign=post.id==='tap'&&board(b,post.name),root=b.finish(sign?{...yard(),letters:sign}:yard())
 if(post.id==='bones'){root.position.y=-1.7;root.rotation.z=-.28;root.rotation.x=.09}
 root.position.x=post.x;root.position.z=post.z
 scene.add(root);shown.set(scene,{post,open,root,sign})
}
