import {spotting,practice} from '../shared/life.js'
import {discover,learn,maxHealth} from '../shared/growth.js'
import {tendHouse} from './redwake.js'
import {pool,crossed} from '../shared/stillPool.js'
import {hush,giveBack,findLost,knocked} from './manitou.js'
import {meetOddities,listenForEcho,waterStop,doWonder,knockFirst,crossLine} from './wonders.js'
import {deal} from '../shared/talk.js'
import {speaker,earn} from '../shared/regard.js'
import {beside} from './together.js'
import {absent} from '../shared/citizens.js'
import {give as credit,pay as debit,reward as award} from './goods.js'
import {placeAt,ranks} from '../shared/places.js'
import {siteById,siteAt,reachMark,markAt,sites,toLocal} from '../shared/sites.js'
import {buildingSpec} from '../shared/settle/kit.js'
import {shopHours} from '../shared/shops.js'
import {wanted,jurisdiction,clear} from './justice.js'
import {peopleNear,witnesses} from './citizens.js'
import {newItem} from '../shared/kit.js'
import {roadThreat} from '../shared/marches.js'
import {herdById,roam,perchHeight,herdSize,activeHerd,habitat,roomForAnimal} from '../shared/wildlife.js'
import {clearSight,visualHeight} from '../shared/sight.js'
import {beastScale} from '../shared/hunt.js'
import {eyes} from '../shared/posture.js'
import {otherHalf} from '../shared/treasure.js'
import {grantMap} from './drift.js'
import {takeOff} from './flight.js'
import {enterShoot} from './archery.js'
import {giveCard} from './cards.js'
import {tickAdmirer,walkAdmirers} from './admirer.js'
import {townAt,belowRock} from '../shared/lakeside.js'
import {nextEcho} from '../shared/echoes.js'
import {loreKeys,lore,allowed,affords,spent,isNight} from '../shared/talk.js'

export function initPlaces(world){
 const v=world.w.province
 v.sites??={found:{},open:{},state:{}}
 for(const k of ['found','open','state'])v.sites[k]??={}
}
// There is one of a thing, and one of them has it. What it says, everybody who
// was standing there has read.
const share=(world,p,{flag,heard,maps})=>{if(flag||heard||maps)for(const o of beside(world,p,45)){reward(world,o,{flag,heard,maps});tell(world,o)}}
export const joinPlaces=p=>{for(const k of loreKeys)p[k]=[]}
// Only the owner reads these, and only when a line has been added.
export const tell=(world,p)=>world.emit({type:'lore',only:p.id,lore:lore(p)})
function reward(world,p,o){
 const {w}=world
 if(o.give)award(world,p,o.give)
 if(o.marks&&p.ship)credit(p,{gold:o.marks})
 for(const k of [o.keep].flat())if(k&&!p.keeps.includes(k))p.keeps.push(k)
 if(o.take)p.keeps=p.keeps.filter(k=>k!==o.take)
 for(const k of [o.flag].flat())if(k&&!p.tales.includes(k))p.tales.push(k)
 for(const k of [o.heard].flat())if(k&&siteById.has(k)&&!p.heard.includes(k)&&!p.sights.includes(k))p.heard.push(k)
 if(o.gear&&!p.gear[o.gear]){p.gear[o.gear]=true;newItem(p,o.gear)}
 for(const k of [o.maps].flat())if(k)grantMap(world,p,k)
 if(o.card)giveCard(world,p,o.card)
 if(o.mascot&&p.ship)(p.own||p.ship).mascot=o.mascot
 if(o.heal)p.hp=Math.min(maxHealth(p),p.hp+o.heal)
}

// Village stores lock up for the night. Nobody is locked in: whoever is inside,
// or on the sill, keeps the door open until they have gone.
function lockUp(world){
 const {w}=world,book=w.province.sites
 if(shopHours(w.time)){if(book.shut){book.shut=false;book.forced={}}return}
 book.shut=true;const forced=book.forced??={}
 for(const k in forced)if(forced[k]<=w.time)delete forced[k]
 for(const p of world.active.values()){
  const q=p.travel;if(!q||p.flight||q.aboard||q.deck)continue
  const site=siteAt(q.x,q.z);if(!site?.settle)continue
  const at=toLocal(site,q.x,q.z)
  for(const o of site.solids){
   if(!o.lock)continue
   const {w:W,d}=buildingSpec(o._b),off=from=>{const c=Math.cos(from.a||0),n=Math.sin(from.a||0),x=at.x-from.x,z=at.z-from.z;return [Math.abs(c*x-n*z),Math.abs(n*x+c*z)]}
   const [u,v]=off(o._b),[s,t]=off(o),k=site.id+'.'+o.lock
   if((u<W/2&&v<d/2||s<o.w/2&&t<.2)&&!(forced[k]>w.time+12))forced[k]=Math.round(w.time+25)
  }
 }
}
const kicks=new WeakMap()
function forceDoor(world,p,site,mark){
 const {w}=world,book=w.province.sites,key=site.id+'.'+mark.force
 if(!kicks.has(world))kicks.set(world,new Map())
 const all=kicks.get(world),k=all.get(key),n=k&&w.time-k.at<20?k.n+1:1
 all.set(key,{n,at:w.time});world.cool.set('site'+p.id,w.time+.55)
 world.emit({type:'site',id:p.id,site:site.id,mark:mark.id,sound:'wood',n})
 if(n<4)return world.msg(n===1?'The door holds. Hit it again.':n===2?'The frame is cracking.':'Once more.','',p.id)
 all.delete(key);(book.forced??={})[key]=Math.round(w.time+((80-w.time%2400)+2400)%2400)
 world.msg('The door is broken open.','',p.id)
 const d=jurisdiction(world,p.travel),near=peopleNear(world,p.travel,26)
 if(witnesses(world,p,p.travel,d,[...near,...world.w.province.justice.guards],clear))wanted(world,p,1,'burglary')
}
export function tickPlaces(world){
 walkAdmirers(world)
 const {w}=world
 if(Math.floor(w.time)===Math.floor(w.time-.1))return
 lockUp(world)
 tendHouse(world)
 for(const p of world.active.values()){
  const q=p.travel||(p.ship?.active?p.ship:null)
  if(!q||p.hp<=0)continue
  if(p.travel&&belowRock(world.atlas,q))continue
  const at=placeAt(q.x,q.z)
  if(at&&!p.places.includes(at.id)){
   p.places.push(at.id);discover(world,p)
   const rank=ranks.find(r=>r.n===p.places.length)
   if(rank){
    credit(p,{gold:rank.gold})
    if(p.ship)credit(p,{gold:rank.marks})
    p.honor=rank.title
   }
   tell(world,p)
   world.emit({type:'place',only:p.id,id:at.id,n:p.places.length,rank:rank?.title,gold:rank?.gold,marks:rank?.marks})
  }
  if(p.travel&&!p.flight)overhear(world,p,q)
  if(p.course)crossLine(world,p,tell)
  const site=waterStop(q,w)||siteAt(q.x,q.z,p.travel?0:70,!p.travel)
  if(site?.settle?.roadside&&meetOddities(p,w,q,site))tell(world,p)
  if(site?.calls&&p.travel&&!p.flight)listenForEcho(world,p,site)
  if(site?.knocker&&p.travel&&!p.flight)knockFirst(world,p,site)
  tickAdmirer(world,p)
  if(site?.id===pool&&!crossed(p))continue
  if(site?.way){if(p.travel&&!p.flight&&!p.ways.includes(site.id)&&Math.hypot(site.x-q.x,site.z-q.z)<site.r+4){p.ways.push(site.id);discover(world,p);tell(world,p);world.emit({type:'way',only:p.id,id:site.id})}continue}
  if(site&&!p.flight&&!p.sights.includes(site.id)&&!site.secret){
   for(const o of [p,...beside(world,p,45)])if(!o.sights.includes(site.id)&&!o.flight){
    o.sights.push(site.id);discover(world,o)
    tell(world,o)
    world.emit({type:'sight',only:o.id,id:site.id,n:o.sights.length})
   }
  }
 }
}

// Nobody is told where to go. But people talk, on the first quay and in every
// inn, and it is not hard to be standing near them when they do.
function overhear(world,p,q){
 if(p.soar||p.resting)return
 const {w,atlas}=world,town=townAt(atlas,q.x,q.z)
 const story=w.quarrel,atRoad=story?.verge
 if(atRoad&&story.until>w.time&&!q.cave&&p.heardRoad!==story.until&&Math.hypot(q.x-atRoad.x,q.z-atRoad.z)<8){
  p.heardRoad=story.until
  const news=world.readRumour(p,story.text)
  if(news)return world.emit({type:'outlaw',key:'news',only:p.id,news})
 }
 if(!town){p.quay=null;return}
 const at=town.local(q.x,q.z),inn=town.lots.find(l=>l.room),inside=inn&&Math.abs(at.x-inn.x)<inn.w/2&&Math.abs(at.z-inn.z)<inn.d/2&&Math.abs(q.y-inn.y)<3
 const known=k=>p.heard.includes(k)||p.sights.includes(k),first=!p.heard.length&&!p.sights.length
 if(p.quay?.port!==town.port.id)p.quay={port:town.port.id,at:w.time}
 if(!inside&&!((first||p.heard.length<2&&!p.echoes.length)&&w.time-p.quay.at>25)||world.cool.get('talk'+p.id)>w.time)return
 if(inside&&!first){
  const news=world.readRumour?.(p)
  if(news){
   world.cool.set('talk'+p.id,w.time+90)
   return world.emit({type:'outlaw',key:'news',only:p.id,news,inn:true})
  }
 }
 const near=sites.filter(s=>s.rumour&&!known(s.id)).map(s=>[Math.hypot(s.x-q.x,s.z-q.z),s]).sort((a,b)=>a[0]-b[0]),old=first?null:nextEcho(p,q,9000,inside?4:0)
 // Travellers in the inns know the nearest four, even on the sparsely settled west shore.
 if(old&&(!near[0]||p.heard.filter(k=>k[0]==='~').length*2<=p.heard.length||old[0]<near[0][0]*.5)){
  world.cool.set('talk'+p.id,w.time+240);p.heard.push('~'+old[1].id);tell(world,p)
  return world.emit({type:'rumour',only:p.id,id:'~'+old[1].id,inn:!!inside})
 }
 const s=near[0]?.[1]
 if(!s)return
 world.cool.set('talk'+p.id,w.time+(first?90:420))
 p.heard.push(s.id);tell(world,p)
 world.emit({type:'rumour',only:p.id,id:s.id,inn:!!inside})
}

// What lies at a site belongs to the lake. The first crew there finds it, and
// everyone after them can still see that it was found.
export function siteAction(world,p,a){
 const site=typeof a.site==='string'&&siteById.get(a.site),q=p.travel
 if(!site||!q||p.hp<=0||site.id===pool&&!crossed(p))return
 const {w}=world
 const mark=site.marks.find(m=>m.id===a.mark)
 // A person on the move is seen a few steps behind the hour.
 if(!mark||!reachMark(q,site,mark,(mark.reach||2.4)+(mark.personId||mark.talk?3.5:.5),w.time,w))return
 const book=w.province.sites,key=site.id+'.'+mark.id
 if(absent(w,key))return
 const fail=text=>world.msg(text,'',p.id)
 if(world.cool.get('site'+p.id)>w.time)return
 world.cool.set('site'+p.id,w.time+.3)
 if(roadThreat(w,q))return fail('Not with steel drawn on you')
 if(mark.when&&!mark.when(book,isNight(w.time),w))return
 if((mark.force||mark.go)&&(q.ride||q.row))return fail(q.ride?'Dismount first.':'Set foot on shore first.')
 if(mark.force)return forceDoor(world,p,site,mark)
 const known=k=>k.includes('.')?k:site.id+'.'+k
 if(mark.needs&&!p.tales.includes(mark.needs)||mark.after&&!mark.after.every(k=>book.open[known(k)]||book.found[known(k)]))return fail(mark.shut||'It will not move')
 const say=extra=>world.emit({type:'site',id:p.id,site:site.id,mark:mark.id,...extra})
 if(mark.doing)return doWonder(world,p,site,mark,{say,fail,tell,a})
 if(mark.talk&&a.op==='match'){
  const id=otherHalf(p,w,key)
  if(!id)return
  p.tales.push('joined.'+key)
  tell(world,p)
  return world.emit({type:'map',only:p.id,id,joined:true})
 }
 if(mark.talk){
  const node=mark.talk.nodes[a.node],c=Array.isArray(node?.choices)&&Number.isInteger(a.choice)?deal(site,mark,node.choices[a.choice],p):null
  if(!c)return
  const key=spent(site,mark,a.node,a.choice),night=isNight(w.time)
  if(!allowed(c,p,w,site,night)||c.once&&p.tales.includes(key))return
  if(!affords(c,p))return fail('The stores cannot spare it')
  if(c.bed){
   const left=((34-w.time)%2400+2400)%2400
   if(left<120)return fail('It is as good as morning already')
   p.hp=maxHealth(p)
   p.resting='inn:'+site.id
   if([...world.active.values()].some(o=>!o.resting&&!world.still?.has(o.id)))world.msg(p.name+' has turned in at '+site.name+'.','')
   else{world.rest={till:w.time+left,hold:p.resting};world.emit({type:'rest',on:true,till:world.rest.till,from:w.time,hold:p.resting})}
  }
  if(c.fly){const no=takeOff(world,p,site,c.fly);if(no!==true)return no&&fail(no)}
  if(c.shoot){const no=enterShoot(world,p);if(no!==true)return fail(no)}
  debit(p,c.cost||{})
  if(c.once||c.cost||c.gives||c.bed)learn(world,p,'speech',practice.talk,key)
  if(c.once)p.tales.push(key)
  for(const k of [c.open].flat())if(k){
   const id=site.id+'.'+k
   book.open[id]=p.name
  }
  reward(world,p,c);tell(world,p)
  if(mark.personId&&site.settle&&c.give?.gold&&c.cost)earn(p,{[speaker(site,mark)]:1})
  if(c.tells)world.msg(c.tells.replace('$',p.name),'success')
  if(c.go){
   const to=markAt(site,c.go)
   Object.assign(q,{x:to.x,y:to.y,z:to.z,depth:0,swim:false});p.walkAt=w.time;p.walkCredit=1
   world.emit({type:'expedition',only:p.id,travel:q,district:p.district,atYard:false})
  }
  return say({sound:c.sound,node:a.node,choice:a.choice})
 }
 // Something heard. The page is read where one stands, and remembered here.
 if(mark.hear){if(!p.tales.includes(mark.flag)){p.tales.push(mark.flag);tell(world,p)}return say({sound:mark.sound})}
 if(mark.returns){if(!giveBack(world,p,fail))say({sound:'page'});else tell(world,p);return}
 if(mark.lost)return findLost(world,p)
 if(mark.opens&&!mark.once){
  if(book.open[known(mark.opens)])return
  book.open[known(mark.opens)]=p.name;if(mark.tell)world.msg(mark.tell,'',p.id)
  say({sound:mark.sound,opened:mark.opens});return hush(world,p)
 }
 if(mark.go){
  if(mark.flag&&!p.tales.includes(mark.flag)){p.tales.push(mark.flag);tell(world,p)}
  // A ladder, a lift, a rope or a long drop. The whole plan is known here.
  const to=markAt(site,mark.go)
  Object.assign(q,{x:to.x,y:to.y,z:to.z,yaw:mark.go.yaw===undefined?q.yaw:mark.go.yaw-(site.yaw||0),depth:0,swim:false})
  p.walkAt=w.time;p.walkCredit=1
  world.emit({type:'expedition',only:p.id,travel:q,district:p.district,atYard:false})
  return say({sound:mark.sound||'wood'})
 }
 if(mark.steps){
  const n=book.state[key]=((book.state[key]??mark.start??0)+1)%mark.steps
  say({sound:mark.sound||'stone',n})
  if(mark.id==='room12')knocked(world,p,n)
  const done=site.solved
  if(done&&!book.open[site.id+'.'+done.gate]){
   const read=id=>book.state[site.id+'.'+id]??site.marks.find(m=>m.id===id).start??0
   if(done.test(read)){
    book.open[site.id+'.'+done.gate]=p.name
    if(site.id==='mine')(book.motion??={})['mine.heart']={from:0,at:Date.now(),ms:2600}
    world.msg(done.text,'success')
    reward(world,p,done);tell(world,p);share(world,p,done)
    say({sound:'success',opened:done.gate})
   }
  }
  return
 }
 if(mark.count){
  // Something everybody adds one of. It stops growing before it is a nuisance.
  book.state[key]=Math.min(mark.count,(book.state[key]||0)+1)
  if(mark.tell)world.msg(mark.tell,'',p.id)
  return say({sound:mark.sound||'page',n:book.state[key]})
 }
 if(mark.once==='player'){
  const tag='find.'+key
  if(p.tales.includes(tag))return fail(mark.empty||'Nothing left here')
  p.tales.push(tag)
  reward(world,p,mark);tell(world,p)
  return say({sound:'chest',found:true})
 }
 if(mark.once){
  if(book.found[key])return fail(mark.empty||'Nothing left here but the story')
  book.found[key]=p.name
  reward(world,p,mark);tell(world,p);share(world,p,mark)
  if(mark.opens)book.open[site.id+'.'+mark.opens]=p.name
  world.msg(p.name+' found '+(mark.prize||site.name),'success')
  return say({sound:'success',found:true})
 }
 say({sound:mark.sound||'page'})
}

// A creature goes in the book when somebody has really been near enough to see it.
export function spotBeast(world,p,a){
 const q=p.travel||(p.ship?.active?p.ship:null),h=q&&typeof a.herd==='string'&&herdById(world.atlas,a.herd)
 if(!h||p.beasts.includes(h.kind)||!activeHerd(h,world.w)||p.travel&&roadThreat(world.w,p.travel))return
 // Reconstruct the walk from the survey. The glass sees 700 m.
 // Allow for a dash away from the player or the arc of a bird in flight.
 const onFoot=!!p.travel&&!a.scope
 const reach=spotting(p)*(onFoot?95:a.scope===false?40:h.kind==='eagle'?1100:h.kind==='heron'?930:765)
 const ey=(q.y??world.atlas.height(q.x,q.z))+eyes(q)
 let found=false
 for(let k=0;k<herdSize(h,world.w);k++){
  const id=h.id+'/'+k,v=world.w.province
  if(v.taken?.[id]>world.w.time)continue
  const tr=v.tracks?.[id],at=tr||roam(world.atlas,h,k,world.w.time)
  if(at.submerged||at.phase==='below')continue
  const {x,z}=at,d=Math.hypot(x-q.x,z-q.z)
  if(d>reach||!(tr?.flush||habitat(world.atlas,h,x,z))||!roomForAnimal(v.builds,x,z))continue
  const ay=at.y??perchHeight(world.atlas,h,x,z),vh=visualHeight(h.kind,beastScale(h,k))
  if(onFoot&&d>2&&!clearSight(world.atlas,q.x,ey,q.z,x,ay,z,vh,v.felled,v.builds))continue
  found=true;break
 }
 if(!found)return
 learn(world,p,'survival',practice.spot,'spot:'+h.kind)
 for(const o of [p,...beside(world,p)])if(!o.beasts.includes(h.kind)){
  o.beasts.push(h.kind)
  if(o.ship)credit(o,{gold:3})
  tell(world,o)
  world.emit({type:'creature',only:o.id,kind:h.kind,n:o.beasts.length})
 }
}
