import {lotAt} from './lots.js'
import {lotBase,lotPlan} from './lotPlan.js'
import {aboard,living} from './icebound.js'
import {hutAt} from './iceRig.js'
import {manages,holdAt} from './stores.js'
import {inBank,winterRefuge} from './winter.js'
import {sitesNear,toLocal} from './sites.js'
import {buildingSpec} from './settle/kit.js'
import {chilled} from './armour.js'
import {shelter} from './combat.js'
import {nearWarmFire} from './cookFire.js'
// What can be the matter with somebody, and for how long.
export const ILLS={
 // A cut runs for twenty seconds a level, unless somebody ties it up.
 bleeding:{name:'Bleeding',most:3,fades:.05,floor:10,hurt:n=>.5+.35*n,says:'You are bleeding  ·  A dressing stops it at once',over:'The bleeding has stopped'},
 poison:{name:'Poisoned',most:100,fades:.9,floor:15,hurt:n=>.35+.006*n,says:'You are poisoned  ·  A charcoal draught clears it, and it wears off by itself',over:'The poison has worn off'}
}
// Everything that is the matter, worst first, for the screen: name, how long it
// will last without help, and what helps.
export function matter(p){
 const o=[]
 for(const k in p.ills||{})if(ILLS[k])o.push({key:k,name:ILLS[k].name,left:p.ills[k]/ILLS[k].fades,help:k==='bleeding'?'A dressing stops it':'A charcoal draught clears it'})
 if(chilled(p))o.push({key:'cold',name:'Cold',left:null,help:'A fire, a roof or warmer clothes'})
 return o
}
// By a fire that burns, under a roof, or in a town.
export const warmAt=(w,p,t)=>{
 const q=p.travel;if(!q)return !p.ship?.active||p.atYard||p.ship.boundUntil>w.time
 if(q.swim)return false
 const l=lotAt(q.x,q.z)
 if(l&&lotPlan(l).enter){
  const y=lotBase(t,l)
  if(q.y>=y-.2&&q.y<y+l.floors*lotPlan(l).h)return true
 }
 const v=w.province,ride=v.vehicles?.[q.ride]
 if((ride?.kind==='dread'||ride?.kind==='steam')&&ride.fuel>0)return true
 if(v.icebound&&!p.preview){
  const at=aboard(v,q)
  if(at&&living(at.b)&&at.z<1.45&&at.z> -5.2)return true
 }
 if(v.fields?.some(f=>f.spell==='ember'&&f.until>w.time&&Math.hypot(f.x-q.x,f.y-q.y,f.z-q.z)<3.6))return true
 if(hutAt(v,q)||q.room||p.district||q.cave||p.fishing?.ice||inBank(v,q)||shelter(v,q))return true
 if(manages(holdAt(v,q.x,q.z),p)||winterRefuge(t,w,q))return true
 if(v.builds.some(b=>b.done&&Math.abs(q.x-b.x)<(b.w||5)/2+.25&&Math.abs(q.z-b.z)<(b.d||5)/2+.25&&
  (b.kind==='room'||b.kind==='cabin'||b.kind==='deck'&&b.joinery)))return true
 for(const s of sitesNear(q.x,q.z))if(s.settle&&Math.hypot(q.x-s.x,q.z-s.z)<s.r){
  const at=toLocal(s,q.x,q.z)
  for(const b of s.settle.buildings||[]){
   const u=at.x-b.x,r=at.z-b.z,c=Math.cos(b.a||0),n=Math.sin(b.a||0)
   if(Math.abs(u)>16||Math.abs(r)>16||b.ruin>.5)continue
   const spec=buildingSpec(b)
   if(Math.abs(c*u-n*r)<spec.w/2&&Math.abs(n*u+c*r)<spec.d/2)return true
  }
  if(s.settle.props?.some(o=>o.type==='fire'&&Math.hypot(o.x-at.x,o.z-at.z)<4))return true
 }
 return nearWarmFire(w.province,q)
}
