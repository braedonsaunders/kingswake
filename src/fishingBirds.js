// Field marks, feeding and drying behaviour from the Cornell Lab.
// https://www.allaboutbirds.org/guide/Double-crested_Cormorant/lifehistory
// https://www.allaboutbirds.org/guide/Osprey/lifehistory
import {beastScale} from '../shared/hunt.js'
import * as T from 'three'
import {markers} from './animalPose.js'
import {Mason} from './portsMason.js'
import {birdPath} from '../shared/fishingBirds.js'
export {nest,birdPath} from '../shared/fishingBirds.js'
const {sin,cos,PI,max}=Math
const dark=0x242128,white=0xfff4d9,umber=0x52392a,ink=0x192026
function bird(palette,hunter){
 const root=new T.Group(),back=hunter?umber:0x29383e
 const part=fn=>{
  const m=new Mason(),tube=(c,p,r)=>m.tube('plain',c,p,r,9)
  const oval=(c,x,y,z,w,d)=>tube(c,Array.from({length:13},(_,i)=>[x,y,z-d*cos(i*PI/12)]),t=>w*sin(PI*t)+.0001)
  fn(tube,oval,m)
  const o=m.finish(palette);root.add(o);return o
 }
 part((tube,oval)=>{
  oval(hunter?white:ink,0,0,0,.105,.237)
  oval(back,0,.039,-.021,.087,.228)
  for(let j=-4;j<=4;j++)tube(j%2?back:dark,[[j*.009,.02,-.1],[j*.015,.03,-.25],[j*.024,.018,hunter?-.364:-.433]],t=>.004+.014*sin(t*2.6))
  for(const f of [-1,1]){
   const x=f*.047
   tube(hunter?0x92866d:ink,[[x,-.05,0],[x,-.15,-.06],[x,-.216,.012]],.014)
   for(let i=-1;i<=1;i++)tube(dark,[[x,-.207,.01],[x+.016*i,-.22,.052],[x+.022*i,-.226,.083]],.007)
  }
 })
 const head=part((tube,oval)=>{
  const h=hunter?.096:.31,z=hunter?.204:.257
  if(!hunter)tube(ink,[[0,0,.093],[0,.091,.185],[0,.18,.169],[0,.27,.188],[0,h,z]],t=>.074-.057*t+.026*t*t)
  oval(hunter?white:ink,0,h,z,.079,.106)
  tube(hunter?dark:0xc69c52,[[0,h-.005,z+.06],[0,h,z+.122],[0,h-.014,z+(hunter?.14:.20)],[0,h-.04,z+(hunter?.132:.20)]],t=>.031*(1-t)+.004)
  for(const f of [-1,1]){
   if(hunter)tube(dark,[[f*.045,h-.028,z-.126],[f*.076,h+.007,z],[f*.059,h+.012,z+.069]],.018)
   else oval(0xf19024,f*.049,h-.036,z+.044,.032,.057)
   oval(hunter?0xffd33a:0x31bcb4,f*.079,h+.012,z+.031,.012,.012)
   oval(0x100e0a,f*.088,h+.012,z+.033,.007,.007)
  }
 })
 const wings=[-1,1].map(f=>part((tube,oval,m)=>{
  // Bowed leading edge, pale underwing and long separated primary feathers.
  for(let j=0;j<20;j++){
   const t=j/19,x=.06+.59*t,tip=x+max(0,t-.62)*.64,y=.086*sin(t*PI),z=.126-.062*sin(t*PI*2)
   const c=hunter&&j<12?0xded3b7:j%2?dark:back
   tube(c,[[x*f,y,z],[(x+.025)*f,y-.016,z-.115],[tip*f,y-.034,z-.267-.051*sin(t*PI)]],v=>.025-.018*v**4)
   tube(j%3?back:dark,[[x*f,y+.013,z],[x*f,y+.014,z-.075],[(x+.06)*f,y+.006,z-.184]],v=>.023-.016*v**3)
  }
 }))
 const fish=hunter&&part((tube,oval,m)=>m.put('trout',0,-.25,0,PI/2,.84))
 return {root,head,wings,fish}
}

let plain
export function fisher(palette,hunter){
 const b=bird(palette||{plain:plain??=new T.MeshStandardMaterial({vertexColors:true})},hunter)
 b.root.name=hunter?'Osprey':'Cormorant'
 const bones=markers(b.root,hunter?.204:.257,hunter?.096:.31,.12,0,1)
 b.head.add(bones.head)
 return {group:b.root,bones,dispose(){b.root.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()})},
  update(t,height){
   const s=birdPath(hunter,t,height)
   b.root.rotation.set(-s.pitch,s.yaw,hunter?.17*sin(t*.52):0,'YXZ')
   b.head.rotation.set((hunter?.51:.12)+.14*sin(t*1.9),.25*sin(t*1.3),0)
   if(hunter)b.fish.visible=s.fish
   for(let j=0;j<2;j++){
    const flap=s.beat*(.72*sin(t*14)+.13)
    b.wings[j].rotation.set(hunter?0:.65*(1-s.beat),(2*j-1)*s.fold*1.5,(2*j-1)*(flap+.08+.06*sin(t*1.1+j)),'YZX')
   }
  }}
}
export function makeFisher(near,{palette,g}){
 const h=near.kind==='osprey',b=fisher(palette,h),group=new T.Group()
 if(!near.post&&!h){
  const rock=new Mason()
  rock.round('stone',0x7f7770,0,-.85,0,.83,.85,.26,7)
  rock.round('stone',0x605d5c,.52,-.7,.2,.59,.48,.27,6)
  const m=rock.finish(palette);m.position.set(near.x,near.y,near.z);group.add(m)
 }
 b.group.shotId=near.id+'/0';b.group.shotAs={kind:near.kind,scale:beastScale(near,0)}
 group.add(b.group)
 let last
 return {group,dispose(){group.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()})},
  tend(at,foe,gap,shy,t,dt,eye){
   b.update(t,near.y+.225);b.group.rotation.y+=near.yaw
   b.group.position.set(at.x,at.y+.12,at.z)
   if(last!=null&&t>last&&t-last<.4){
    const passed=u=>t%(h?36:47)>=u&&t%(h?36:47)<u+t-last
    if(passed(h?10.16:36.65)||!h&&passed(41)){
     g.ripple?.(at.x,at.z,h?1.6:.74);g.sound?.near('splash',at,eye,.47)
    }
    if(passed(h?10.8:33.4))g.sound?.near('wings',at,eye,.62)
   }
   last=t
   return {...at,d:Math.hypot(at.x-eye.x,at.z-eye.z),hidden:at.y<-.4}
  }}
}
