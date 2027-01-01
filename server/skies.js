import {sawRaid} from '../shared/corkLine.js'
import {give as credit} from './goods.js'
import {skies,glassAt,auroraPower,meteorPower,weatherAt} from '../shared/skies.js'
import {fogAt} from '../shared/fog.js'
import {novemberAt} from '../shared/november.js'
import {tell} from './places.js'
import {beside} from './together.js'

// The clock is the same for everybody, so what somebody says they saw can be
// held up against it. The rest is a matter of having been out of doors.
const could={
 wall:(w,q)=>{const f=fogAt(w.time,q.x,q.z);return f.k>.5&&Math.min(Math.abs(q.x-f.front),Math.abs(q.x-f.back))<2600},
 inside:(w,q)=>fogAt(w.time,q.x,q.z).inside>.5,
 lantern:(w,q,p)=>p.omen>w.time-100,
 burning:(w,q)=>{const s=novemberAt(w.time,false);return !w.province.sites.open['fraser.lit']&&!!s&&Math.hypot(s.x-q.x,s.z-q.z)<1700},
 november:(w,q)=>{const s=novemberAt(w.time,true);return !!w.province.sites.open['fraser.lit']&&!!s&&Math.hypot(s.x-q.x,s.z-q.z)<800},
 aurora:w=>auroraPower(w.time)>.3,
 meteors:w=>meteorPower(w.time)>.3,
 thunder:(w,q)=>weatherAt(w.time,q.x,q.z).storm>.4
}
export function skyAction(world,p,a){
 const {w}=world,q=p.travel||(p.ship?.active?p.ship:null),o=typeof a.id==='string'&&Object.hasOwn(skies,a.id)&&skies[a.id]
 // A glimpse belongs to its witness. It neither pays a sky bounty
 // nor crosses to a friend who stayed inside.
 if(a.id==='iron'){
  if(q&&p.hp>0&&sawRaid(p)&&(w.time+110)%2400>900)p.sawIron=true
  return
 }
 if(!o||!q||p.hp<=0||p.skies.includes(a.id))return
 if(could[a.id]&&!could[a.id](w,q,p))return
 for(const o of [p,...beside(world,p,120)])if(!o.skies.includes(a.id)&&(o===p||!could[a.id]||could[a.id](w,o.travel||o.ship,o)))saw(world,o,a)
}
function saw(world,p,a){
 p.skies.push(a.id)
 if(p.ship)credit(p,{gold:3})
 const n=p.skies.length,glass=n>=glassAt&&!p.keeps.includes('weatherglass')
 if(glass)p.keeps.push('weatherglass')
 // Whoever has seen her burning has heard of the lamp.
 if(a.id==='burning'&&!p.heard.includes('fraser')&&!p.sights.includes('fraser'))p.heard.push('fraser')
 tell(world,p)
 world.emit({type:'sky',only:p.id,id:a.id,n,glass})
}

// Once in every bank of fog, a boat that has the right of way.
export function tickSkies(world){
 const {w}=world
 if(Math.floor(w.time)===Math.floor(w.time-.1))return
 world.fogged??=new Map()
 for(const p of world.active.values()){
  const s=p.ship,f=s?.active&&!p.mate&&!p.travel&&!s.passage&&!p.race?fogAt(w.time,s.x,s.z):null
  const been=world.fogged.get(p.id)
  if(!f||f.inside<.95){if(been&&been.id!==f?.id)world.fogged.delete(p.id);continue}
  if(been?.id!==f.id){world.fogged.set(p.id,{id:f.id,at:w.time,done:false});continue}
  if(been.done||w.time-been.at<34||Math.abs(s.speed)<1.2)continue
  // From one side or the other, across the bow, where there is water for her.
  const ahead=74+Math.abs(s.speed)*27,side=(Math.floor(w.time)%2)*2-1
  for(const f of [side,-side]){
   const yaw=s.yaw+f*(Math.PI/2+.22),x=s.x+Math.sin(s.yaw)*ahead,z=s.z-Math.cos(s.yaw)*ahead
   let deep=true
   for(let d=-230;d<=230&&deep;d+=23)deep=world.atlas.height(x+Math.sin(yaw)*d,z-Math.cos(yaw)*d)<-3.2
   if(!deep)continue
   been.done=true
   const all=[...world.active.values()].filter(o=>o.ship?.active&&Math.hypot(o.ship.x-s.x,o.ship.z-s.z)<400)
   for(const o of all){o.omen=w.time;const b=world.fogged.get(o.id);if(b)b.done=true;world.emit({type:'phantom',only:o.id,x,z,yaw,at:w.time,pace:4.7})}
   break
  }
 }
}
