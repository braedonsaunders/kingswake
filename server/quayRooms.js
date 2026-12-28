import {give as credit} from './goods.js'
import {townAt} from '../shared/lakeside.js'
import {hallOf,shop,boatNames,loads,weighing,tilt,blowing,riddle,riddles,riddling,surveyor,DAY} from '../shared/quayRooms.js'

// What a visitor does in the room across from the inn. Hands and eyes are the
// player's own affair. What comes of it, and what it is worth, is settled here.
const {abs,floor,min,max,round}=Math
export const hallAt=(world,q)=>{
 const town=townAt(world.atlas,q.x,q.z),l=town?.lots.find(l=>l.hall);if(!l)return null
 const at=town.local(q.x,q.z);return abs(at.x-l.x)<l.w/2+.8&&abs(at.z-l.z)<l.d/2+1.4&&abs(q.y-l.y)<2.5?{town,l,h:hallOf(town.port.id)}:null
}
const known=p=>(p.places?.length||0)+(p.sights?.length||0)+(p.odd?.length||0)+(p.echoes?.length||0)
export function hallAction(world,p,a){
 const {w}=world,q=p.travel;if(!q||q.swim||q.deck||p.flight||p.hp<=0||p.justice?.until>w.time)return
 const here=hallAt(world,q);if(!here)return
 const {h}=here,book=p.halls??={},me=book[h.id]??={n:0},today=floor(w.time/DAY)
 const say=(op,o={})=>{world.emit({type:'hall',only:p.id,id:h.id,op,...o});return true},pay=n=>{credit(p,{gold:n});return n}
 // So many a day, and then somebody else has to have a go.
 const spare=n=>{if(me.d!==today){me.d=today;me.t=0}if(me.t>=n)return false;me.t++;return true}
 if(a.op==='hello'){me.n=min(999,me.n+1);return true}
 if(a.op==='print'&&h.kind==='press'){me.n=min(999,me.n+1);return say('print')}
 if(a.op==='report'&&h.kind==='lake'){
  const n=known(p),fresh=max(0,n-(book.told||0));if(!fresh)return say('report',{n:0})
  book.told=n;return say('report',{n:fresh,gold:pay(min(surveyor.most,fresh)*surveyor.each)})
 }
 if(a.op==='plank'&&h.kind==='boats'){
  if(!spare(shop.daily))return say('enough')
  const all=(w.province.halls??={})[h.id]??={n:0,boats:0};all.n++;let gold=shop.pay,last
  if(all.n>=shop.planks){all.n=0;all.boats++;last=all.last=boatNames[(all.boats*5+h.id.charCodeAt(0))%boatNames.length];gold+=shop.launch}
  pay(gold);world.emit({type:'hall',id:h.id,op:'plank',n:all.n,by:p.id,gold,...(last?{last}:{})});return true
 }
 if(a.op==='weigh'&&h.kind==='scales'){
  const l=loads[((me.w||0)+h.id.charCodeAt(1))%loads.length],at=Array.isArray(a.at)&&a.at.length===4?a.at.map(v=>[-1,0,1].includes(v)?v:0):null
  if(!at||tilt(l.n,at))return
  me.w=((me.w||0)+1)%9996;return say('weigh',{n:l.n,gold:spare(weighing.daily)?pay(weighing.pay):0})
 }
 if(a.op==='float'&&h.kind==='glass'){
  const r=+a.r;if(!(r>=blowing.fair[0]&&r<=blowing.fair[1]))return
  if(world.cool.get('glass'+p.id)>w.time)return;world.cool.set('glass'+p.id,w.time+4)
  const good=r>=blowing.good[0]&&r<=blowing.good[1],list=book.floats??=[],hue=floor(Math.random()*997);list.push(hue*2+(good?1:0));if(list.length>blowing.most)list.shift()
  return say('float',{good,hue,gold:spare(blowing.daily)?pay(good?blowing.pay:1):0})
 }
 if(a.op==='riddle'&&h.kind==='finds'){
  const r=riddle(a.k),list=book.knows??=[];if(!r||list.includes(r.id)||![0,1,2].includes(a.i))return
  if(a.i!==r.yes){(book.missed??=[]).includes(r.id)||book.missed.push(r.id);return say('riddle',{k:r.id,i:a.i,yes:false})}
  list.push(r.id);const all=list.length===riddles.length
  return say('riddle',{k:r.id,yes:true,n:list.length,gold:pay((book.missed?.includes(r.id)?1:riddling.pay)+(all?riddling.all:0)),...(all?{all}:{})})
 }
}
