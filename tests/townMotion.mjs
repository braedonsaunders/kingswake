// Three ten-minute watches, from night into dawn, midday, and sunset.
// Report visible frames, reversals, spins, slides, jumps, maximum head rise.
// Only the paint on the cards in a card player's hands needs a canvas.
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
import {vendorsOf} from '../shared/citizens.js'
import * as T from 'three'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {attend} from '../shared/attend.js'
import {actor} from '../src/portsCitizens.js'
const chart=loadAtlas(),rate=+(process.env.FPS||60),dt=1/rate
for(const port of chart.ports.slice(+(process.argv[2]||0),+(process.argv[3]||18))){
 const d=district(chart,port),vendors=vendorsOf(d),site={d,root:new T.Group(),l:{},people:[],vendors},base=d.npc.length+d.paths.length
 const palette=new Proxy({},{get:()=>new T.MeshStandardMaterial()})
 const list=[...d.npc.map((n,i)=>i),...vendors.flatMap((v,i)=>v.rival||v.host?[i+base]:[])].map(i=>{
 const q=actor(site,i,palette);return {q,n:d.npc[i],head:q.group.getObjectByName('head'),h:new T.Vector3(),jitter:0,spin:0,slide:0,hop:0,steps:0,high:0}})
 const g={w:{}}
 for(const start of [2140,430,1200]){
 for(const o of list)o.old=false
 for(let frame=0;frame<600*rate;frame++){
 const t=start+frame/rate;attend(d,t);g.w.time=t
 for(const o of list){
 const {q,n,head,h}=o,loc=n?d.local(n.x,n.z):q.group.position
 // Watch from just at the edge of the distance where somebody notices you.
 const r=frame<rate*300?2.8:5+.025*Math.sin(14*t)
 q.animate(t,{x:loc.x,z:loc.z-r},null,g)
 if(!q.group.visible){o.old=false;continue}
 const {x,y,z}=q.group.position,a=q.group.rotation.y;head.getWorldPosition(h)
 if(o.old){
 const dx=x-o.x,dz=z-o.z,da=a-o.a,dh=h.y-o.hy,dist=Math.hypot(dx,dz)
 if(Math.abs(da)>dt*2&&da*o.da<0&&!n?.walk&&!o.walk||dh*o.dh<-.0004||dx*o.dx+dz*o.dz<-.0001){
  if(t-o.reversal<.5&&t>o.reversal)o.jitter++
  o.reversal=t
 }
 if(Math.abs(a-o.b)>Math.PI+.01)o.spin++
 if(!n?.walk&&dist>dt*2.4)o.slide++
 if(Math.abs(y-o.y)>.1||dist>dt*3)o.hop++
 o.high=Math.max(o.high,Math.abs(dh))
 Object.assign(o,{dx,dz,da,dh})
 }
 if(!o.old||frame%Math.ceil(rate*.55)===0)o.b=a
 Object.assign(o,{x,y,z,a,hy:h.y,old:true,walk:n?.walk});o.steps++
 }
 }
 }
 for(const o of list){console.log(port.id,o.q.group.name,o.steps,o.jitter,o.spin,o.slide,o.hop,o.high.toFixed(3));o.q.dispose()}
}
