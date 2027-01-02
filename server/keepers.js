import {maxHealth,maxStamina} from '../shared/growth.js'
import {deedAt} from '../shared/lotDeeds.js'
import {lotShopAt} from '../shared/lotShops.js'
import {counterAt} from '../shared/shops.js'
import {signHands,partCompany} from './shipHands.js'
import {patrolTip} from './patrols.js'
import {crowns} from '../shared/purse.js'
import {walkDog} from '../shared/dogWalk.js'
import {absent,townKey,vendorsOf} from '../shared/citizens.js'
import {give as credit,pay as debit,reward as award} from './goods.js'
import {dogs,allDogs,gifts} from '../shared/dogs.js'
import {townAt} from '../shared/lakeside.js'
import {keeperOf,prices,wellFed,street} from '../shared/keepers.js'
import {sites} from '../shared/sites.js'
import {nextEcho} from '../shared/echoes.js'
import {roadThreat} from '../shared/marches.js'
import {hospitality} from '../shared/jobs.js'
import {tell} from './places.js'
import {wake} from './townLife.js'
import {about,homes,step} from '../shared/doors.js'

// Business at the bar. What it costs is taken here, and nowhere else.
const {hypot,min,max,floor,round}=Math,DAY=2400
export const barOf=town=>{const l=town.lots.find(l=>l.room);if(!l)return null;const {x,z}=town.world(l.x+l.room.host.x,l.z+l.room.host.z);return {x,z,y:l.y,lot:l}}
// The trainer stands at the staffed bar. Check again when silver changes hands.
export function trainerAt(world,p){
 const q=p.travel
 if(!q||p.down||p.flight||p.soar||p.justice?.level||q.row||q.ride||q.deck)return
 const d=townAt(world.atlas,q.x,q.z),bar=d&&barOf(d)
 if(!bar||!(hypot(q.x-bar.x,q.z-bar.z)<=6.5&&Math.abs(q.y-bar.y)<=3))return
 const at=d.local(q.x,q.z),l=bar.lot
 if(Math.abs(at.x-l.x)>l.w/2||Math.abs(at.z-l.z)>l.d/2+.3)return
 if(!absent(world.w,townKey(d.port.id,d.npc.length+d.paths.length+vendorsOf(d).findIndex(s=>s.host))))return keeperOf(d.port.id)?.name
}
// The same night clock serves a harbour inn, an upstairs room on a
// trade street and a bed held by deed. No charge until the stay is valid.
function turnIn(world,p,a,id,pay,fail,k){
 const {w}=world
 if(p.resting)return true
 if(roadThreat(w,p.travel))return fail('Not with steel drawn on you')
 const s=((w.time%DAY)+DAY)%DAY,to=a.till==='dusk'?1300:34,left=((to-s)%DAY+DAY)%DAY
 if(left<120)return fail(a.till==='dusk'?'It is as good as dark already':'It is as good as morning already')
 // Whoever has done the town a good turn sleeps once for nothing.
 const guest=k&&p.jobs&&hospitality(p.jobs,k.id)
 if(guest){(p.jobs.stays??=[]).push(k.id);p.jobs.rev++;p.food=100;world.msg('A night on the house · '+k.name+' would not hear of money','food',p.id)}
 else if(!pay(prices.bed))return true
 p.hp=maxHealth(p)
 p.resting='inn:'+id
 const up=[...world.active.values()].filter(o=>!o.resting&&!world.still?.has(o.id))
 if(up.length)world.msg(p.name+' has turned in. The night will pass when '+up.map(o=>o.name).join(' and ')+' does the same.','')
 else{world.rest={till:w.time+left,hold:p.resting};world.emit({type:'rest',on:true,till:world.rest.till,from:w.time,hold:p.resting})}
 return true
}
export function innAction(world,p,a){
 const {w}=world,q=p.travel,fail=text=>{world.msg(text,'',p.id);return true}
 if(a.op==='up'){delete p.resting;if(world.rest)wake(world,true);return true}
 if(!q||q.swim||p.flight||p.hp<=0||p.justice?.until>w.time)return
 const pay=n=>{if(p.gold<n){fail('That is '+crowns(n)+'. You have '+crowns(p.gold));return false}debit(p,{gold:n});return true}
 if(a.op==='deed'||a.op==='lodging'){
  if(q.deck||q.row||q.ride||p.resting||p.down)return
  if(p.justice?.level)return fail('Settle with the watch first.')
  const home=deedAt(world.atlas,q)
  if(home&&home.id===a.id){
   const owner=w.deeds?.[home.id]?.owner
   if(a.op==='deed'){
    if(owner!=null)return fail('The deed is already signed.')
    if(a.price!==home.price||roadThreat(w,q)||!pay(home.price))return
    ;(w.deeds??={})[home.id]={owner:p.id,name:home.name,x:home.x,z:home.z}
    world.msg('Deed signed  ·  Find your door under Places on the map.','coin',p.id)
    return true
   }
   if(owner===p.id)return turnIn(world,p,a,home.id,()=>true,fail)
   return
  }
  if(a.op!=='lodging')return
  const here=lotShopAt(world.atlas,q)
  if(!here?.s.inn||here.s.lot!==a.id||!counterAt(here.s,here.x,here.z))return
  if(w.shops?.[here.s.id]?.until>w.time||absent(w,here.s.counters[0].key))return fail('No beds tonight.')
  return turnIn(world,p,a,a.id,pay,fail)
 }
 if(a.op==='sill')return sill(world,p,q,a)
 if(a.op==='tip')return tip(world,p,q)
 if(a.op==='pet')return pet(world,p,q)
 if(a.op==='bite')return bite(world,p,q,a.k)
 const town=townAt(world.atlas,q.x,q.z),bar=town&&barOf(town),k=town&&keeperOf(town.port.id);if(!bar||!k)return
 if(absent(w,townKey(town.port.id,town.npc.length+town.paths.length+vendorsOf(town).findIndex(s=>s.host))))return fail('The innkeeper is recovering. Come back tomorrow.')
 // Supper is carried to a table. Everything else is said across the counter.
 const at=town.local(q.x,q.z),l=bar.lot
 if(Math.abs(at.x-l.x)>l.w/2||Math.abs(at.z-l.z)>l.d/2+.3||hypot(bar.x-q.x,bar.z-q.z)>(a.op==='meal'?15:6.5)||Math.abs(q.y-bar.y)>3)return fail('Come up to the bar')
 if(p.justice?.level)return fail('“Not in here,” says '+k.name+'. “Settle it with the watch first.”')
 const today=floor(w.time/DAY),book=p.inns??={},me=book[k.id]??={n:0},say=(op,o={})=>{world.emit({type:'inn',only:p.id,op,id:k.id,...o});return true}
 if(a.op==='hello'){me.n=min(999,me.n+1);return true}
 if(a.op==='hands'){signHands(world,p);return true}
 if(a.op==='farewell'){partCompany(world,p,a,k.id);return true}
 if(a.op==='meal'){
  if(p.hp>=maxHealth(p)&&p.food>99&&(p.fed||0)>w.time+30)return fail('You could not eat another thing')
  if(!pay(prices.meal))return true
  p.hp=maxHealth(p);p.food=100;p.fed=max(p.fed||0,w.time+wellFed);p.stamina=maxStamina(p)
  return say('meal',{till:round(p.fed)})
 }
 if(a.op==='bed')return turnIn(world,p,a,k.id,pay,fail,k)
 if(a.op==='news'){
  patrolTip(world,p,k.name)
  if(me.d===today&&me.t>=2)return say('dry')
  if(me.d!==today){me.d=today;me.t=0}
  const id=hear(world,p,q);if(!id)return say('dry')
  me.t++;return say('news',{news:id})
 }
 if(a.op==='round'){
  if(me.r===today)return fail('They are still drinking the last one')
  if(!pay(prices.round))return true
  me.r=today;me.d=today;me.t=0;p.rounds=(p.rounds||0)+1
  for(const o of world.active.values())if(o.travel&&hypot(o.travel.x-bar.x,o.travel.z-bar.z)<16){o.fed=max(o.fed||0,w.time+wellFed);o.stamina=maxStamina(o)}
  world.emit({type:'inn',op:'cheer',id:k.id,by:p.id});return say('round',{news:hear(world,p,q)})
 }
}
// A loaf on the window sill, for whoever knocks three times. One a day in each town.
function sill(world,p,q,a){
 const {w}=world,town=townAt(world.atlas,q.x,q.z),l=town?.lots.find(l=>l.seed===a.seed&&l.type==='house');if(!l||about(l)!==homes.gran)return
 const s=step(l),at=town.world(s.x,s.z),today=floor(w.time/DAY),had=p.sills??={}
 if(hypot(at.x-q.x,at.z-q.z)>9||had[town.port.id]===today)return
 had[town.port.id]=today;award(world,p,{food:1});world.msg('One loaf, still warm  ·  +1 ration','food',p.id)
}
// A crown for the musician. The next song is about somewhere, and he will say where if asked nicely.
function bite(world,p,q,k){
 const {w}=world,o=typeof k==='string'&&Object.hasOwn(street,k)&&street[k],town=townAt(world.atlas,q.x,q.z);if(!o||!town||w.time-(p.bitten||-99)<3)return
 if(p.hp>=maxHealth(p)&&p.food>96)return world.msg('You could not eat another thing','',p.id),true
 if(p.gold<o.n){world.msg('That is '+crowns(o.n)+'. You have '+crowns(p.gold),'',p.id);return true}
 p.bitten=w.time;debit(p,{gold:o.n});p.food=min(100,p.food+o.food);p.hp=min(maxHealth(p),p.hp+o.hp);if(o.fed)p.fed=max(p.fed||0,w.time+o.fed)
 world.emit({type:'inn',only:p.id,op:'bite',id:town.port.id,k});return true
}
function tip(world,p,q){
 const {w}=world,town=townAt(world.atlas,q.x,q.z);if(!town||w.time-(p.tipped||-99)<4)return
 if(p.gold<1){world.msg('You need '+crowns(1)+' to give','',p.id);return true}
 p.tipped=w.time;debit(p,{gold:1})
 const today=floor(w.time/DAY),sung=p.sung??={},fresh=sung[town.port.id]!==today;sung[town.port.id]=today
 world.emit({type:'inn',only:p.id,op:'song',id:town.port.id,news:fresh?hear(world,p,q):null});return true
}
// A town's dog, and how many days running it has known somebody.
function pet(world,p,q){
 const {w}=world,town=townAt(world.atlas,q.x,q.z),id=town?.port.id;if(!dogs[id])return
 walkDog(town,w.province.justice,w.time,[],p)
 const known=p.dogs??={},today=floor(w.time/DAY),was=known[id];if(was&&was.d===today)return true
 const n=(was?.n||0)+1,kinds=Object.keys(gifts),gift=n%3===0?kinds[(n/3+id.charCodeAt(0))%kinds.length]:null;known[id]={n,d:today}
 if(gift==='crown')credit(p,{gold:1});if(gift==='bun')award(world,p,{food:1});if(gift==='stick')award(world,p,{wood:1});if(gift==='button')credit(p,{gold:3})
 const all=n===1&&allDogs.every(k=>known[k]);if(all)credit(p,{gold:60})
 world.emit({type:'inn',only:p.id,op:'dog',id,n,...(gift?{gift}:{}),...(all?{all}:{})});return true
}
// The nearest thing they have not heard of, on this lake or the older one.
function hear(world,p,q){
 const near=sites.filter(s=>s.rumour&&!s.secret&&!p.heard.includes(s.id)&&!p.sights.includes(s.id)).map(s=>[hypot(s.x-q.x,s.z-q.z),s]).sort((a,b)=>a[0]-b[0])[0],old=nextEcho(p,q,14000)
 const pick=old&&(!near||p.heard.filter(k=>k[0]==='~').length*2<=p.heard.length||old[0]<near[0]*.5)?'~'+old[1].id:near?.[1].id
 if(!pick)return null
 p.heard.push(pick);tell(world,p);return pick
}
