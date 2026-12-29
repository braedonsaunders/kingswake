// Step 1 prop builders for settlements: all 39 contract prop types rendered
// into the shared site Mason (plus optional bobbing rowboats / signs).
import {sides,oak,iron,brass,tau} from '../portsMason.js'
import {hash,lathe} from '../timbers.js'
import {log,boulder,dock,rowboat,campfire,bench,sign,grey,peeled} from '../backwoods.js'
import {well,singles} from '../farmYard.js'
import {each,rails,washing,woodstack,garden,wheelOff} from '../wayKit.js'

const {sin,cos,PI,hypot,atan2,round,max}=Math

export function drawProp(kit,pr,boats){
 const {b,ground,lights}=kit,t=pr.type,x=pr.x,z=pr.z,a=pr.a||0
 const y=pr.y??ground(x,z),m=b.at(x,y,z,a),seed=pr.seed??Math.abs(round(x*17+z*31+5))
 if(t==='canoe'){
  // Cedar-strip canoe hull resting on shore
  const L=4.2,W=.46
  for(const f of sides){
   const pts=[]
   for(let i=0;i<=8;i++){const u=i/8*2-1,w=W*(1-u*u);pts.push([f*w,.28+.12*u*u,u*L/2])}
   m.tube('oak',pr.paint??0xa9472b,pts,.045,6)
   for(let i=0;i<8;i++){
    const u0=i/8*2-1,u1=(i+1)/8*2-1,w0=W*(1-u0*u0),w1=W*(1-u1*u1)
    m.face('oak',pr.paint??0xa9472b,[f*w0,.28+.12*u0*u0,u0*L/2],[f*w1,.28+.12*u1*u1,u1*L/2],[0,.03,u1*L/2],[0,.03,u0*L/2],.85)
   }
  }
  for(const tz of [-.9,0,.9])m.box('oak',peeled[1],0,.26,tz,W*1.6,.04,.16)
  return
 }
 if(t==='rowboat'){
  const water=ground(x,z)<-.05
  const boat=rowboat(kit,x,z,a,{y:water?-kit.site.y:y,rest:!water,paint:pr.paint??0x2f6d5e})
  boats.push(boat)
  return
 }
 if(t==='jetty'&&Array.isArray(pr.to)){
  const jy=pr._y??max(.45-kit.site.y,y)
  dock(b,[x,z],pr.to,pr.w||2.2,jy,ground,{posts:2.6,seed,rail:0})
  // Mooring cleats at the far end
  const [x1,z1]=pr.to
  b.box('oak',grey[2],x1,jy-.1,z1,.16,.5,.16)
  return
 }
 if(t==='footbridge'&&Array.isArray(pr.to)){
  const fy=pr._y??max(y,ground(pr.to[0],pr.to[1]))+.15
  dock(b,[x,z],pr.to,pr.w||1.6,fy,ground,{posts:2.4,seed,rail:1})
  return
 }
 if(t==='fire'){
  campfire(b,x,y,z,pr.s||1,{lit:pr.lit!==false})
  lights.push({x,y:y+.6,z,power:11,colour:0xff9040})
  return
 }
 if(t==='kettle'){
  campfire(b,x,y,z,.8,{lit:pr.lit!==false})
  for(let i=0;i<3;i++){const q=i*tau/3;log(m,[.75*sin(q),-.05,.75*cos(q)],[0,1.45,0],.035,{tint:peeled[1],sides:6})}
  m.cord([[0,1.4,0],[0,.78,0]],.014,iron)
  m.put('cauldron',0,.34,0,0,.9)
  lights.push({x,y:y+.5,z,power:9,colour:0xff9040})
  return
 }
 if(t==='woodpile'){woodstack(b,x,y,z,a,pr.w||2.6,{seed});return}
 if(t==='well'){well(m);return}
 if(t==='garden'){garden(b,ground,x,z,pr.w||5.2,pr.d||4.0,{seed});return}
 if(t==='fence'){
  if(Array.isArray(pr.to))rails(b,ground,[[x,z],pr.to],{seed})
  else{
   const L=(pr.w||4)/2,dx=cos(a)*L,dz=-sin(a)*L
   rails(b,ground,[[x-dx,z-dz],[x+dx,z+dz]],{seed})
  }
  return
 }
 if(t==='washing'){
  if(Array.isArray(pr.to))washing(b,ground,[x,z],pr.to,{seed})
  else{
   const L=2.2,dx=cos(a)*L,dz=-sin(a)*L
   washing(b,ground,[x-dx,z-dz],[x+dx,z+dz],{seed})
  }
  return
 }
 if(t==='bench'){bench(b,x,y,z,a,pr.w||1.8);return}
 if(t==='table'){
  m.put('table',0,0,0,0,1)
  m.put('bench',0,0,.8,0,.9)
  return
 }
 if(t==='barrels'){
  m.put('barrel',-.35,0,-.2,0,1);m.put('barrel',.42,0,.1,.7,1);m.put('keg',0,0,.55,1.2,.9)
  return
 }
 if(t==='crates'){
  m.put('crate',-.4,0,0,.1,1);m.put('crate',.45,0,.2,-.3,.9);m.put('sack',0,0,-.5,.4,1)
  return
 }
 if(t==='trough'){m.put('trough',0,0,0,0,1);return}
 if(t==='grindstone'){m.put('grindstone',0,0,0,0,1);return}
 if(t==='stump'){m.put('stump',0,0,0,0,1);m.put('axe',0,.42,0,.5,1,null,0,-2.1);return}
 if(t==='scarecrow'){singles.scarecrow(m);return}
 if(t==='beehives'){
  for(const f of [-.75,0,.75])singles.skep(m.at(f,0,0,.15*f))
  return
 }
 if(t==='stones'){singles.stones(m);return}
 if(t==='trap'){m.put('trap',0,0,0,0,1.2);return}
 if(t==='sign'){
  log(m,[0,-.3,0],[0,2.2,0],.07,{tint:grey[1]})
  sign(kit,pr.text||kit.site.name,{x,y:y+1.85,z,a,w:2.2,h:.55,px:96,size:.55})
  return
 }
 if(t==='lantern'){
  log(m,[0,-.3,0],[0,2.5,0],.065,{tint:grey[1]})
  m.beam('oak',grey[1],[0,2.35,0],[0,2.35,.55],.06)
  m.lamp(0,2.32,.52,.85)
  lights.push({x:x+sin(a)*.52,y:y+2.1,z:z+cos(a)*.52,power:9})
  return
 }
 if(t==='hitch'){
  for(const f of sides)log(m,[f*1.3,-.3,0],[f*1.3,1.15,0],.075,{tint:peeled[2]})
  log(m,[-1.45,1.02,0],[1.45,1.02,0],.065,{tint:peeled[1]})
  return
 }
 if(t==='sawhorse'){
  for(const f of sides){
   m.beam('oak',peeled[0],[f*.55,0,-.35],[f*.55,.85,.08],.06)
   m.beam('oak',peeled[0],[f*.55,0,.35],[f*.55,.85,-.08],.06)
  }
  m.box('oak',peeled[1],0,.72,0,1.35,.08,.12)
  log(m,[-.95,.86,0],[.95,.86,0],.12,{tint:peeled[2]})
  return
 }
 if(t==='fishrack'||t==='nets'){
  for(const f of sides)log(m,[f*1.4,-.2,0],[f*1.4,1.9,0],.065,{tint:grey[1]})
  log(m,[-1.55,1.75,0],[1.55,1.75,0],.05,{tint:grey[2]})
  if(t==='nets'){
   m.face('canvas',0x6c6556,[-1.3,.3,.05],[1.3,.3,.05],[1.3,1.75,0],[-1.3,1.75,0],.75)
   m.put('netheap',0,0,.45,.3,1)
  }else{
   each(6,i=>m.put('herring',-1.05+i*.42,1.25,.05,PI/2,1.1))
  }
  return
 }
 if(t==='hides'){
  for(const f of sides)log(m,[f*.9,-.2,0],[f*.9,1.8,0],.055,{tint:peeled[1]})
  for(const h of [.35,1.7])log(m,[-.95,h,0],[.95,h,0],.045,{tint:peeled[2]})
  m.face('canvas',0x9a6d43,[-.68,.45,.03],[.68,.45,.03],[.62,1.62,.03],[-.62,1.62,.03],.85)
  m.put('pelt',0,0,.5,.2,1)
  return
 }
 if(t==='cart'){
  m.box('oak',grey[1],0,.72,0,1.4,.12,2.2)
  for(const f of sides){
   m.box('oak',grey[0],f*.68,.82,0,.08,.55,2.2)
   wheelOff(m,f*.78,.48,0,.48,{a:PI/2})
  }
  m.box('oak',grey[2],0,.82,-1.08,1.4,.55,.08)
  for(const f of sides)m.beam('oak',peeled[1],[f*.45,.68,1.0],[f*.4,.55,2.45],.06)
  return
 }
 if(t==='sledge'){
  for(const f of sides){
   m.box('oak',grey[1],f*.55,.05,0,.1,.14,2.5)
   m.beam('oak',grey[1],[f*.55,.12,1.2],[f*.55,.48,1.55],.08)
  }
  m.box('oak',peeled[1],0,.36,0,1.35,.09,2.2)
  return
 }
 if(t==='swing'){
  for(const f of sides){
   log(m,[f*1.3,-.2,-.6],[f*1.2,2.6,0],.075,{tint:peeled[1]})
   log(m,[f*1.3,-.2,.6],[f*1.2,2.6,0],.075,{tint:peeled[1]})
  }
  log(m,[-1.4,2.55,0],[1.4,2.55,0],.08,{tint:peeled[0]})
  for(const f of sides)m.cord([[f*.35,2.5,0],[f*.35,.65,0]],.014)
  m.box('oak',peeled[2],0,.62,0,.78,.06,.24)
  return
 }
 if(t==='pump'){
  m.box('oak',grey[1],0,0,0,.9,.16,.9)
  m.round('plain',iron,0,.16,0,.12,.95,.1,10)
  m.beam('plain',iron,[0,.85,0],[0,.78,.42],.05)
  m.beam('plain',iron,[0,.92,-.12],[0,1.25,-.52],.035)
  m.put('bucket',0,.16,.44,0,.95)
  return
 }
 if(t==='flag'){
  log(m,[0,-.4,0],[0,6.2,0],.065,{tint:0xefe6d0})
  m.face('flag',pr.paint??0xa93228,[.06,5.1,0],[1.45,5.1,0],[1.45,5.95,0],[.06,5.95,0],.95,[0,0,1,0,1,1,0,1])
  return
 }
 if(t==='raft'){
  each(7,i=>log(m,[-1.05+i*.35,.06,-1.6],[-1.05+i*.35,.06,1.6],.15,{tint:grey[i%4]}))
  for(const f of sides)log(m,[-1.15,.22,f*1.1],[1.15,.22,f*1.1],.08,{tint:peeled[1]})
  return
 }
 if(t==='still'){
  m.box('brick',0x7c4e38,-.4,0,0,.9,.65,.9)
  lathe(m,'brass',0xc87a42,-.4,.65,0,[[.36,0],[.42,.25],[.3,.55],[.14,.75],[.1,.95]],12)
  m.tube('brass',0xc87a42,[[-.4,1.55,0],[.1,1.62,0],[.45,1.2,0],[.45,.55,0]],.03,6)
  m.put('barrel',.48,0,0,0,1)
  return
 }
 if(t==='telescope'){
  for(let i=0;i<3;i++){const q=i*tau/3;m.beam('oak',0x5a3a22,[.42*sin(q),0,.42*cos(q)],[0,1.28,0],.035)}
  m.beam('brass',brass,[0,1.22,-.48],[0,1.56,.58],.065)
  return
 }
 if(t==='easel'){
  m.beam('oak',peeled[0],[-.4,0,.28],[0,1.75,-.08],.04)
  m.beam('oak',peeled[0],[.4,0,.28],[0,1.75,-.08],.04)
  m.beam('oak',peeled[0],[0,0,-.55],[0,1.75,-.08],.04)
  m.box('canvas',0xefe6d0,0,.78,.1,.82,.65,.04)
  return
 }
 if(t==='piano'){
  m.box('oak',0x3d2417,0,0,0,1.45,1.25,.62)
  m.box('plain',0xf4eee0,0,.72,.35,1.32,.08,.22)
  m.put('stool',0,0,.8,0,.9)
  return
 }
 // Fallback for any future prop name that exists in library.js
 m.put(t,0,0,0,0,1)
}
