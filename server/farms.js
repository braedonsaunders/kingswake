import {maxHealth,learn,perk} from '../shared/growth.js'
import {give as credit,reward as award} from './goods.js'
import {homeNear} from '../shared/farms.js'
import {jobs,jobOf,pickings,mowPoint,hayBed,reach,ladder} from '../shared/farmFolk.js'
import {DAY} from '../shared/quayRooms.js'
import {isNight} from '../shared/talk.js'
import {roadThreat} from '../shared/marches.js'

// A morning's work on somebody else's farm, and a night in their hay.
const {hypot,floor,min,round}=Math
export function farmAction(world,p,a){
 const {w}=world,q=p.travel;if(!q||q.swim||q.deck||p.flight||p.hp<=0||p.justice?.until>w.time)return
 const land=world.atlas.source||world.atlas,today=floor(w.time/DAY),all=w.province.farms??={},mine=p.farms??={n:0,met:{},done:{}}
 const h=homeNear(land,q.x,q.z);if(!h||hypot(h.x-q.x,h.z-q.z)>130)return
 const say=(op,o={},only=p.id)=>{world.emit({type:'farm',...(only?{only}:{}),id:h.id,op,...o});return true},fail=text=>{world.msg(text,'',p.id);return true}
 let f=all[h.id];if(f&&f.d!==today){delete all[h.id];f=null}
 if(a.op==='meet'){if(mine.met[h.id])return;mine.met[h.id]=1;return say('met',{n:Object.keys(mine.met).length})}
 if(a.op==='help'){
  if(isNight(w.time))return fail('It is too dark to see your own feet')
  if(f?.over)return
  if(!f){for(const k in all)if(all[k].d!==today)delete all[k];f=all[h.id]={d:today,kind:jobOf(land,h,today,w),n:0,at:w.time,crew:[],gone:[]}}
  if(!f.crew.includes(p.id))f.crew.push(p.id)
  p.farm={id:h.id};return say('start',{kind:f.kind,by:p.id,n:f.n},null)
 }
 if(a.op==='bed'){
  const b=hayBed(h);if(hypot(b.x-q.x,b.z-q.z)>3.4)return
  if(roadThreat(w,q))return fail('Not with steel drawn on you')
  const s=((w.time%DAY)+DAY)%DAY,left=((34-s)%DAY+DAY)%DAY
  if(s<1180&&s>60)return fail('It is the middle of the day, and there is a cat in it')
  p.hp=maxHealth(p);p.resting='farm:'+h.id
  const up=[...world.active.values()].filter(o=>!o.resting&&!world.still?.has(o.id))
  if(up.length)world.msg(p.name+' has gone to bed in a barn. The night will pass when '+up.map(o=>o.name).join(' and ')+' turns in as well.','')
  else{world.rest={till:w.time+left,hold:p.resting};world.emit({type:'rest',on:true,till:world.rest.till,from:w.time,hold:p.resting})}
  return true
 }
 if(a.op==='eat'){
  if(mine.ate===today)return fail('She has already fed you once today. She counts')
  mine.ate=today;p.food=min(100,(p.food||0)+45);p.fed=Math.max(p.fed||0,w.time+240);return say('ate',{n:today})
 }
 if(!f||f.over||p.farm?.id!==h.id)return
 const job=jobs[f.kind]
 if(a.op==='take'&&f.kind==='sheaves'){
  if(p.farm.carry)return
  const t=pickings(land,h).find(t=>t.k===a.k);if(!t||f.gone.includes(t.k)||hypot(t.x-q.x,t.z-q.z)>reach.thing+1.2)return
  f.gone.push(t.k);p.farm.carry=t.kind;return say('take',{k:t.k,by:p.id},null)
 }
 if(a.op==='put'&&p.farm.carry){
  const m=mowPoint(h);if(hypot(m.x-q.x,m.z-q.z)>reach.barn+1.2)return
  delete p.farm.carry;return count()
 }
 if(a.op==='hen'&&f.kind==='hens'){
  const k=a.k|0;if(k<0||k>=job.need||f.gone.includes(k)||world.cool.get('hen'+p.id)>w.time)return
  world.cool.set('hen'+p.id,w.time+.8);f.gone.push(k);return count(k)
 }
 function count(k){
  learn(world,p,'gathering',12,'farm:'+h.id)
  if(perk(p,'fieldLunch'))p.food=min(100,(p.food||0)+12)
  f.n++
  if(f.n<job.need)return say('put',{n:f.n,k,by:p.id},null)
  // Everybody who carried is thanked, and paid out of the same apron.
  f.over=true;const quick=w.time-f.at<job.par*(f.crew.length>1?.7:1);let best=null
  for(const id of f.crew){
   const o=world.active.get(id);if(!o)continue
   const book=o.farms??={n:0,met:{},done:{}};delete o.farm
   if(!book.done[h.id])book.n++;book.done[h.id]=today
   const step=ladder[book.n];o.food=min(100,(o.food||0)+40);o.fed=Math.max(o.fed||0,w.time+240)
   const gold=job.gold+(quick?6:0)+(step&&book.done[h.id]===today&&book.top!==book.n?step.gold:0);if(step)book.top=book.n
   credit(p,{gold});award(world,p,{food:job.food});best={gold,food:job.food}
   say('over',{kind:f.kind,k,quick,gold,food:job.food,n:book.n,word:step?.text||'',secs:round(w.time-f.at)},id)
  }
  return !!best
 }
}
// Whoever walks off with an armful of somebody's wheat puts it down again.
export function tidyFarms(world){
 const all=world.w.province.farms,now=floor(world.w.time/DAY);if(all)for(const k in all)if(all[k].d!==now)delete all[k]
 for(const p of world.active.values()){const c=p.farm;if(!c)continue
  const f=world.w.province.farms?.[c.id],q=p.travel;if(!f||f.over||f.d!==floor(world.w.time/DAY)){delete p.farm;continue}
  const m=/^farm(-?\d+)\.(-?\d+)$/.exec(c.id);if(!q||p.hp<=0||!m){drop(p,f,c);continue}
  const h=homeNear(world.atlas.source||world.atlas,q.x,q.z);if(h?.id===c.id)continue
  // A lot is a hundred and eighty metres wide, and the next one is not his.
  if((c.away=(c.away||0)+1)>25){drop(p,f,c);world.emit({type:'farm',only:p.id,id:c.id,op:'left'})}
 }
}
function drop(p,f,c){if(c.carry)f.gone.pop();f.crew=f.crew.filter(id=>id!==p.id);delete p.farm}
