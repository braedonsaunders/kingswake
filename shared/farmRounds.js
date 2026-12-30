import {stepAside} from './populationMoves.js'
import {streetTime,stopped} from './rounds.js'
import {weatherAt} from './skies.js'
import {family,indoors} from './farmFolk.js'
const {hypot,PI,atan2}=Math
// Places in the yard. at and to: where they stand and what they face. by: the way there.
export const B=(x,z)=>({barn:[x,z]}),W=(x,z)=>({well:[x,z]}),rounds={
 man:[
  {at:[-5.15,2.3],to:[-6.4,2.2],clip:'chop',prop:'axe',secs:26,by:[B(0,3.4),B(0,7.6),[4.6,1.3],[-2,.6]]},
  {at:[15.5,3.9],to:[17.6,2.5],clip:'lift',prop:null,secs:4.6,by:[[-2,.6],[4.6,1.3]]},
  {at:B(.4,-.2),to:B(-3,-.8),clip:'lift',prop:'hay',walk:'crate',secs:2.4,by:[B(0,7.6),B(0,3.4)]},
  {at:B(-1.2,1.2),to:B(-3,1.9),clip:'sweep',prop:'broom',secs:22,by:[]}
 ],
 wife:[
  {at:[-18.45,-.4],to:[-19.7,-.4],clip:'peg',secs:27,walk:'pail',prop:'handbasket',by:[[-2.6,2],[-6.9,.5]]},
  {at:[-18.45,2.6],to:[-19.7,2.6],clip:'peg',secs:18,by:[]},
  {at:W(1.2,.66),to:W(1.18,0),clip:'draw',secs:16,by:[[-17.6,.5],[-6.9,.5],[-1.2,1.3],W(1.7,-1.5),W(1.9,.5)]},
  {at:[-12.1,17.6],to:[-14,17.6],clip:'tend',walk:'pail',prop:'bucket',secs:19,by:[W(1.9,1.4),[-1.6,6],[-4.4,15.6]]},
  {at:[-4.5,-11.1],to:[-4.5,-13],clip:'stir',secs:17,by:[[-4.4,15.6],[-2.6,5],[-2.3,-2]]}
 ],
 kid:[
  {at:[-9.6,-4.8],to:[-13,-6.4],clip:'sow',prop:'seed',secs:17,by:[[-1.6,6],[-2.2,1]]},
  {at:[-8.4,-7.4],to:[-13,-6.4],clip:'gaze',secs:7,walk:'run',by:[[-4.6,-3.4]]},
  {at:[-2.4,25.4],to:[-2.4,40],clip:'gaze',secs:15,walk:'run',by:[[-2.2,1],[-1.6,6],[-1.8,16]]}
 ]
}

const plans=new WeakMap()
export function farmPlan(h,f=family(h)){
 if(plans.has(h))return plans.get(h)
 const at=p=>{const k=p.barn?'barn':p.well&&'well';if(k){const b=h.parts[k],[x,z]=p[k];return {x:b.x+h.c*x+h.s*z,z:b.z-h.s*x+h.c*z}}return h.at(h.m*p[0],p[1])}
 const house=(x,z)=>{const o=h.parts.house;return {x:o.x+h.c*x+h.s*z,z:o.z-h.s*x+h.c*z,y:o.y}}
 const door=house(0,4),step=house(0,6.9)
 const kinds={man:['docker','smith','rover','sailor'][h.seed%4],wife:['goodwife','maid','goodwife'][h.seed%3],elder:f.granny?'crone':'elder',kid:f.girl?'lass':h.seed&64?'lad':'cub'}

 const paths={}
 for(const [id,go] of Object.entries(rounds)){
  let span=0,from=at(go.at(-1).at)
  const parts=[]
  for(const s of go){
   for(const p of [...s.by,s.at]){
    const end=at(p),dist=hypot(end.x-from.x,end.z-from.z)
    if(dist>.001){
     const dt=dist/(s.walk==='run'?2.7:1.12)
     parts.push({from,end,dt,start:span,a:atan2(from.x-end.x,from.z-end.z),clip:s.walk||'walk',prop:s.walk==='crate'||s.walk==='pail'?s.prop:null})
     span+=dt
    }
    from=end
   }
   const to=at(s.to)
   parts.push({from,a:atan2(from.x-to.x,from.z-to.z),dt:s.secs,start:span,clip:s.clip,prop:s.walk==='pail'||s.prop==='hay'?null:s.prop})
   span+=s.secs
  }
  paths[id]={parts,span}
 }
 const plan={house,kinds,paths,at};plans.set(h,plan);return plan
}
export function farmAt(h,id,time,f){
 if(indoors(time,id==='elder'?130:id==='kid'?-60:0))return
 const {house,kinds,paths}=farmPlan(h,f)
 const as=kinds[id]
 if(id==='elder')return {...house(2.2,4),as,a:h.a+PI+.3,clip:'sit'}
 const {parts,span}=paths[id],t=(h.seed%97+time)%span
 const {from,end,a,dt,start,clip,prop}=parts.find(o=>t<o.start+o.dt)||parts[0]
 const k=(t-start)/dt
 return {x:from.x+(end?end.x-from.x:0)*k,z:from.z+(end?end.z-from.z:0)*k,as,a,clip,prop,moving:!!end,run:t-start}
}

export function familyPose(h,id,w,f,players){
 const law=w.province?.justice,key=h.id+'.'+id,time=streetTime(law,key,w.time)
 if(id!=='elder'&&weatherAt(time,h.x,h.z).rain>.42)return
 const p=farmAt(h,id,time,f),hold=stopped(law,key,w.time)
 if(players&&p?.moving&&!hold)for(const {travel:q} of players)if(q&&!q.swim&&!q.ride&&Math.abs(q.y-h.y)<2)stepAside(p,q,h.seed,.86)
 return p&&hold&&id!=='elder'?{...p,a:hold.a,moving:false,clip:'idle',prop:null}:p
}
