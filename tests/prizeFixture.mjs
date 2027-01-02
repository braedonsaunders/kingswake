import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tickNavy} from '../server/navy.js'
import {tickPatrols} from '../server/patrols.js'
import {huntById,patrolAt} from '../shared/patrols.js'
import {prizeOffer} from '../shared/seaPrizes.js'
import {yearStartFor} from '../shared/season.js'
import {iceClock} from '../shared/ice.js'
import {vessel,offset,plot} from '../shared/navy.js'
export function encounter(id,{distance=185,side=0,time,winter,hull='skiff'}={}){
 const w=new World(),p=w.add('one','Robin'),s=p.ship,r=huntById.get(id),f=w.w.fleet
 w.w.time=time??(id==='night'?1497:185)
 if(winter){
  w.w.yearStart=yearStartFor(w.w.time,1,7)
  iceClock(w.atlas,w.w,plot)
 }
 const start=r.stops?r:patrolAt(r,w.w.time),point={...start,yaw:start.yaw??0}
 Object.assign(p,{shipless:false,atYard:false,travel:null})
 Object.assign(s,vessel(p.id,{id:'west',...point},hull),offset(point,0,1900),{active:true,anchor:false,sail:3,canvas:1,grace:1e9,ambush:1e9,crew:1})
 if(id==='assize')p.justice={level:6}
 tickPatrols(w,[s])
 Object.assign(s,offset(point,side,distance))
 const e=f.enemies.find(a=>a.hunt===id&&!a.post)
 assert.ok(e)
 const act=(op,extra={})=>w.action(p,{type:'navy',op,id:e.id,rev:s.rev,...extra})
 const run=n=>{for(let i=0;i<n;i++){w.w.time+=.1;tickNavy(w)}}
 const offer=()=>prizeOffer(f,s,w.w.time)
 return {s,w,p,e,run,act,offer,f}
}
