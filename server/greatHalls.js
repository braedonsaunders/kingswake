import {maxHealth} from '../shared/growth.js'
import {give as credit} from './goods.js'
import {townAt} from '../shared/lakeside.js'
import {motionOf,candles,ladder} from '../shared/greatFolk.js'
import {DAY} from '../shared/quayRooms.js'

// What becomes of a visit to the hall at the head of the square.
const {abs,floor,min}=Math
const greatAt=(world,q)=>{
 const town=townAt(world.atlas,q.x,q.z),l=town?.lots.find(l=>l.great);if(!l)return null
 const at=town.local(q.x,q.z);return abs(at.x-l.x)<l.great.X+.6&&abs(at.z-l.z)<l.d/2+.6&&q.y>l.y-1&&q.y<l.y+4?{town,l,q:l.great,id:town.port.id}:null
}
export function greatAction(world,p,a){
 const {w}=world,q=p.travel;if(!q||q.swim||q.deck||p.flight||p.hp<=0||p.justice?.until>w.time)return
 const here=greatAt(world,q);if(!here)return
 const {id}=here,today=floor(w.time/DAY),all=w.province.great??={},mine=p.great??={}
 const say=(op,o={},only=p.id)=>{world.emit({type:'great',...(only?{only}:{}),id,op,...o});return true}
 if(a.op==='enter'){
  if(mine[id])return
  mine[id]=1;const n=visited(mine),gold=ladder[n]||0;credit(p,{gold});return say('enter',{n,...(gold?{gold}:{})})
 }
 if(!mine[id])return
 if(a.op==='mend'&&id==='saint'){const hurt=p.hp<maxHealth(p)-.5;p.hp=maxHealth(p);return say('mend',{hurt})}
 if(a.op==='brick'&&id==='kiln'){
  const pile=all.bricks??={n:0,by:[]};if(mine.brick===today)return say('brick',{n:pile.n,no:true})
  mine.brick=today;pile.n++;pile.by=[p.name,...pile.by.filter(k=>k!==p.name)].slice(0,5);return say('brick',{n:pile.n,by:p.id,name:p.name},null)
 }
 if(a.op==='candle'&&id==='veil'){
  const c=all.candles?.d===today?all.candles:all.candles={d:today,n:0};if(world.cool.get('candle'+p.id)>w.time)return
  world.cool.set('candle'+p.id,w.time+2);c.n=min(candles,c.n+1);return say('candle',{n:c.n,by:p.id,x:here.town.local(q.x,q.z).x-here.l.x},null)
 }
 if(a.op==='vote'&&id==='tarn'&&(a.v==='aye'||a.v==='no')){
  const v=all.vote?.d===today?all.vote:all.vote={d:today,by:{}};if(v.by[p.id]===a.v)return say('vote',{v:a.v,again:true,...count(v,today)})
  v.by[p.id]=a.v;return say('vote',{v:a.v,by:p.id,name:p.name,...count(v,today)},null)
 }
 if(a.op==='tune'&&id==='bell'){const first=mine.tune!==today;mine.tune=today;if(first)credit(p,{gold:5});return say('tune',{by:p.id,gold:first?5:0},null)}
}
// How many of them somebody has stood in: the rest of what is kept is days.
const visited=mine=>Object.keys(mine).filter(k=>k!=='brick'&&k!=='tune').length
// The House as it stands, with whoever has come in off the lake.
function count(v,day){const m=motionOf(day),b=Object.values(v?.by||{});return {ayes:m.ayes+b.filter(k=>k==='aye').length,noes:m.noes+b.filter(k=>k==='no').length}}
