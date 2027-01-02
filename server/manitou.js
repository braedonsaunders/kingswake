import {crowns,plusCoin} from '../shared/purse.js'
import {give as credit,pay as debit,reward as award} from './goods.js'
import {isleAt,hexes,spared,sources,pace,most,mishaps,room12} from '../shared/manitou.js'
import {roadThreat} from '../shared/marches.js'
import {townAt} from '../shared/lakeside.js'
import {siteAt} from '../shared/sites.js'
import {isNight} from '../shared/talk.js'

// Bad luck, on the minute. It leaves people alone who are talking, fighting,
// swimming or already having a bad day, and it never takes more than it can
// give back: whatever goes missing on the islands goes in at a crack, and turns
// up under the Speaking Holes with everything else.
const {hypot,floor,min,max,random}=Math
const between=([a,b])=>a+(b-a)*random(),any=l=>l[floor(random()*l.length)]
export const joinManitou=p=>{p.isle??={};p.isle.gold??=0;p.isle.food??=0;p.isle.n??=0;delete p.isle.next}
const book=w=>w.province.sites

// What could go wrong just now, for this one.
function choices(w,p,walking){
 const s={gold:p.gold,food:p.goods.food},o=p.isle,out=['trip','boot','branch','knock','fog','compass','name']
 if(s.gold>0&&o.gold<most.gold)out.push('pocket','pocket')
 if(s.food>1&&o.food<most.food)out.push('raven','raven')
 if(p.tool==='lantern')out.push('lamp','lamp','lamp')
 if(o.n<2)out.splice(out.indexOf('name'),1)
 const last=o.last||[]
 return out.filter(k=>!last.includes(k)&&(walking||!mishaps[k].moving))
}
function mishap(world,p,kind){
 const {w}=world,o=p.isle,m=mishaps[kind],line=floor(random()*m.lines.length);let n
 if(kind==='trip')p.hp=max(1,p.hp-2)
 if(kind==='pocket'){
  n=min(p.gold,1+floor(random()*3),plusCoin(most.gold,-o.gold))
  if(n<1||!debit(p,{gold:n}))return false
  o.gold=plusCoin(o.gold,n)
 }
 if(kind==='raven'){if(p.goods.food<1)return false;debit(p,{food:1});o.food++}
 o.n++;o.last=[kind,...o.last||[]].slice(0,3)
 world.emit({type:'isle',op:'mishap',only:p.id,kind,line,n})
 return true
}
export function tickManitou(world){
 const {w}=world,now=w.time
 if(floor(now)===floor(now-.1))return
 const feet=world.feet??=new Map()
 for(const p of world.active.values()){
  const q=p.travel,o=p.isle;if(!o)continue
  if(!q||q.deck||q.swim||p.flight||p.soar||p.resting||p.god||p.hp<=0){delete o.next;feet.delete(p.id);continue}
  const isle=isleAt(q.x,q.z),site=siteAt(q.x,q.z),town=townAt(world.atlas,q.x,q.z),hex=hexes(p).length>0,here=isle&&!town&&site?.id!=='nightglass'&&!spared(p,book(w))
  if(!here&&!hex){delete o.next;feet.delete(p.id);continue}
  const was=feet.get(p.id),walking=was&&hypot(was.x-q.x,was.z-q.z)>.7;feet.set(p.id,{x:q.x,z:q.z})
  const gap=()=>between(here?pace.next:pace.carried)*(isNight(now)?pace.night:1)
  o.next??=now+(here?between(pace.first):gap())
  if(now<o.next)continue
  // Not with steel out, not on somebody's last legs, and not underground.
  if(p.hp<30||roadThreat(w,q)||site?.id==='voices'&&q.y<8){o.next=now+12;continue}
  const list=choices(w,p,walking),kind=!o.n&&walking?'trip':list.length&&any(list)
  if(!kind||!o.n&&!walking){o.next=now+1.5;continue}
  if(mishap(world,p,kind))o.next=now+gap()
 }
}

// Every one of the four voices that can be stopped has been. The fifth goes quiet
// by itself, which nobody has explained.
export function hush(world,p){
 const b=book(world.w);if(b.open['voices.quiet']||!sources.every(k=>b.open[k]))return
 b.open['voices.quiet']=p.name
 world.msg('All five of the Speaking Holes have stopped talking','success');world.emit({type:'isle',op:'hush',id:p.id})
}
// Put it back, and say sorry. The money goes back as well.
export function giveBack(world,p,fail){
 const {w}=world,had=hexes(p),b=book(w)
 if(!had.length)return false
 if(had.includes('cashbox')){if(p.gold<60)return fail('It is short by '+crowns(60-p.gold)+', and it knows'),true;debit(p,{gold:60})}
 p.keeps=p.keeps.filter(k=>!had.includes(k))
 // By the time you look round, it is back where you found it.
 for(const [k,at] of [['cashbox','grand.cashbox'],['yellow','crater.stone'],['knob','lots.knob']])if(had.includes(k))delete b.found[at]
 delete p.isle.next;p.isle.sorry=(p.isle.sorry||0)+1
 world.emit({type:'isle',op:'sorry',only:p.id,n:had.length,sorry:p.isle.sorry})
 return true
}
export function findLost(world,p){
 const {w}=world,{gold,food}=p.isle
 credit(p,{gold});award(world,p,{food});p.isle.gold=p.isle.food=0
 world.emit({type:'isle',op:'lost',only:p.id,gold,food})
}
export const knocked=(world,p,n)=>world.emit({type:'isle',op:'room',only:p.id,text:room12[(n+room12.length-1)%room12.length]})
