import {crowns} from '../shared/purse.js'
import {visitKetch,remember,summerLine} from './icebound.js'
import {aboard} from '../shared/icebound.js'
import {escapeTime,wreck} from '../shared/marine.js'
import {reward as award,exchange} from './goods.js'
import {boatById,whereAt,day,frozen} from '../shared/traffic.js'
import {merchant,boatPrices,barge,hailRange,lines,lots,wareNames} from '../shared/afloat.js'
import {sites} from '../shared/sites.js'
import {nextEcho} from '../shared/echoes.js'
import {tell} from './places.js'

// Calling over to a boat. Where she is follows from the clock, so it can be
// checked; what somebody gives away is given once a day.
const {hypot,floor}=Math
const vessel=(world,p,id)=>{
 const o=boatById(world.atlas,id),q=p.travel||(p.ship?.active?p.ship:null);if(!o||!q||p.hp<=0)return null
 const d=wreck(world.w.province,'t'+id);if(d?.sunk!=null||d?.seized||d?.plundered)return null
 const s=Object.assign(whereAt(o,escapeTime(d,world.w.time)),world.w.province.yielding?.[o.id])
 if(s.gone||frozen(s)&&!s.winterCamp)return null
 return hypot(s.x-q.x,s.z-q.z)<hailRange+45?{o,s,q}:null
}
export function hailAction(world,p,a){
 const {w}=world,b=vessel(world,p,a.id);if(!b)return
 if(b.s.winterCamp)return visitKetch(world,p,b.s.winterCamp,a.op)
 const {o,q}=b,today=floor(w.time/day);if(p.hailed?.d!==today)p.hailed={d:today,ids:[]}
 const met=p.hailed.ids.includes(o.id),k=o.line?'own':o.k,said=met&&k!=='own'?'again':k,list=lines[said],n=(o.seed+floor(w.time/30))%list.length,out={type:'hailed',only:p.id,id:o.id,line:said+'-'+n,text:list[n][0]}
 if(!met){
  const memory=summerLine(p,o.id)
  if(memory)world.msg(memory,'page',p.id)
  p.hailed.ids.push(o.id);if(p.hailed.ids.length>60)p.hailed.ids.shift()
  if(k==='yawl'||k==='punt'){const got=k==='yawl'?2:1;award(world,p,{food:got});out.got={food:got}}
  // Whoever goes from town to town has heard about somewhere.
  if(k==='packet'||k==='trader'||k==='canoe'||k==='pedlar'){
   const s=sites.filter(s=>!s.secret&&s.rumour&&!p.sights.includes(s.id)&&!p.heard.includes(s.id)).map(s=>({s,d:hypot(s.x-q.x,s.z-q.z)})).sort((a,b)=>a.d-b.d)[0]?.s
   const old=nextEcho(p,q,9000)
   if(old&&(!s||(o.seed+today)%2)){p.heard.push('~'+old[1].id);tell(world,p);out.news='~'+old[1].id}
   else if(s){p.heard.push(s.id);tell(world,p);out.news=s.id}
  }
 }
 if(boatPrices(o,barge(o)))out.trade=true
 if(merchant(o)&&!p.travel&&p.ship?.active)out.merchant=true
 if(k==='racer')out.race=true
 world.emit(out)
}
// A lot of something for crowns, or the other way about.
export function tradeAction(world,p,a){
 const {w}=world,fail=t=>world.msg(t,'',p.id);if(!Object.hasOwn(lots,a.what)||![1,-1].includes(a.n))return
 if(a.at==='town')return
 const b=vessel(world,p,a.id);if(!b)return fail('They are too far off now')
 const camp=b.s.winterCamp
 if(camp&&(p.preview||p.down||world.still.has(p.id)||aboard(w.province,p.travel)?.b!==camp))return fail('Come aboard by the plank first.')
 const prices=boatPrices(b.o,barge(b.o),camp)
 const q=prices?.[a.what];if(!q)return
 const name=wareNames[a.what].toLowerCase()
 if(a.n>0){if(p.gold<q.buy)return fail('Not enough coin');if(!exchange(p,{gold:q.buy},{[a.what]:q.n}))return fail('Make room in your pack.');world.msg('+'+q.n+' '+name+'  ·  '+crowns(q.buy),'coin',p.id)}
 else{if(!q.sell)return;if(p.goods[a.what]<q.n)return fail('Not enough '+name);exchange(p,{[a.what]:q.n},{gold:q.sell});world.msg('Sold '+q.n+' '+name+'  ·  +'+crowns(q.sell),'coin',p.id)}
 if(camp)remember(p,camp)
}
