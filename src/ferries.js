// The packet at the pier. A bell, the sails come down, a plank goes out, three
// people walk off with their luggage and go and find their supper, and three
// who have been standing about for the last few minutes get on. Who they are
// and where everybody is follows from the clock, like the boat herself.
import * as T from 'three'
import {seeded} from '../shared/rules.js'
import {headOf,nextIn,visit,wharves} from '../shared/ferries.js'
import {laneBoats} from '../shared/traffic.js'
import {outfit} from './wardrobe.js'
import {Mason,iron} from './portsMason.js'
import {yard} from './shipwright.js'
import {packetPlan} from '../shared/packetPeople.js'
const {sin,cos,hypot,atan2,floor,min,max,abs,PI}=Math
const gapZ=.82,shore=1.28
export const seats=[[-.7,-2.12],[.72,-2.1],[-.8,.12],[.1,.12],[.85,.14],[-.6,1.5],[.65,1.52],[-.2,2.9]]
export function makeFerries(g,chart,throng){
 const list=()=>laneBoats(chart)
 const {past,busy,placeAt,sitter:passenger}=packetPlan(chart)
 function sitter(o,k,m,h){
  const s=passenger(o,k,m,h),r=seeded(s.seed)
  r();r()
  return {...s,look:outfit(s.as,r)}
 }
 // --- The plank, and a coil of warp round a post at either end of her.
 let plank=null
 const board=()=>{if(plank)return plank;const b=new Mason();for(const x of [-.17,.17])b.box('deck',0xb89a72,x,-.025,0,.32,.05,3.7,.8);for(let i=0;i<8;i++)b.box('oak',0x8b6a47,0,.025,-1.6+i*.46,.6,.026,.05);for(const e of [-1.7,1.7])b.box('plain',iron,0,-.03,e,.7,.062,.05);plank=b.finish(yard());plank.name='Gangplank';plank.visible=false;return plank}
 let party=null
 const drop=()=>{party=null;if(plank)plank.visible=false}
 const V=new T.Vector3()
 function aboard(rig,x,z,y){V.set(x,y,z).applyMatrix4(rig.matrixWorld);return {x:V.x,y:V.y,z:V.z}}
 function update(dt,camera,time,live,root){
  const eye=camera.position
  let head=null,best=140
  for(const p of chart.ports.concat(wharves)){if(abs(p.x-eye.x)>420||abs(p.z-eye.z)>420)continue;const h=headOf(chart,p.id);if(!h)continue;const d=hypot(h.x-eye.x,h.z-eye.z);if(d<best){best=d;head=h}}
  const v=head&&nextIn(chart,list(),head.id,time)
  if(!v||v.began-time>75){drop();return}
  const {o,began}=v,h=Math.round((began+o.start-o.run)/(o.P/2)),l=live.get(o.id)
  if(party?.key!==o.id+':'+h)party={key:o.id+':'+h,head,rung:0}
  const t=time-began,rig=l?.rig?.root,D=head.D
  // The bell as she comes round, and once more before she goes.
  for(const [n,at] of [[1,13.5],[2,visit.out-7]])if(t>at&&party.rung<n){party.rung=n;if(t<at+2){const w={x:l?.x??head.x,y:2.4,z:l?.z??head.z};g.sound?.emit?.('bell-ship',{at:w});if(n===1)g.sound?.emit?.('bell-ship',{at:w,delay:.62});api.call?.(n===1?head.id:null,n===1?null:(placeAt(o,h)===o.a?o.b:o.a),w)}}
  const out=t>visit.in+1&&t<visit.out-1.5&&rig,k=out?min(1,(t-visit.in-1)/1.6,(visit.out-1.5-t)/1.6):0
  board();if(plank.parent!==root)root.add(plank);plank.visible=k>.02
  let foot,top
  if(rig){
   rig.updateMatrixWorld();foot=aboard(rig,.12,gapZ,.3);const p=D.world(gapZ,head.front-shore+.35);top={x:p.x,y:head.top+.05,z:p.z}
   if(k>0){const s=1-k*k*(3-2*k);plank.position.set((foot.x+top.x)/2+(top.x-foot.x)*s*.9,(foot.y+top.y)/2+.3*sin(PI*s)+.03+(top.y-foot.y)*s*.5,(foot.z+top.z)/2+(top.z-foot.z)*s*.9);plank.lookAt(top.x+(top.x-foot.x)*9,plank.position.y+(top.y-foot.y)*(1-s)*9.5,top.z+(top.z-foot.z)*9)}
  }
 }
 const api={update,sitter,past,busy,drop,call:null,head:()=>party?.head}
 return api
}
