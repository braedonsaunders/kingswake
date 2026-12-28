import {district} from '../shared/streets.js'
import {findBeach} from '../shared/expedition.js'
import {townAt,walkable,outpostError,pierLanding} from '../shared/lakeside.js'
import {footing,nearestLadder,doorway,tieFloor} from '../shared/foundation.js'
import {holdTool} from '../shared/kit.js'
import {nearbyGrove,aimGrove} from '../shared/grove.js'
import {aimLog,treeStrikes,rockStrikes,settleTime} from '../shared/woods.js'
import {digHoard} from './drift.js'
import {inside,distance,plans,reach,digTarget,fillTarget,spoilFor,structureCollision} from '../shared/rules.js'
import {found,tended,finishing} from './holds.js'
import {reserveAt} from '../shared/reserves.js'
import {holdAt} from '../shared/holds.js'
import {swath,malletReach} from '../shared/works.js'
import * as fleet from './navy.js'
import {signOff} from './mates.js'
import {beside} from './rejoin.js'
import {roadThreat} from '../shared/marches.js'
import {deckMove} from './steamers.js'
import {boardersMove} from './boarders.js'
import {harbour,planks} from '../shared/harbours.js'
import {clearSpot,wedged} from '../shared/unstuck.js'

// Only new characters can join at a partner's berth. Existing characters
// always keep their own route, position, freight and equipment.
const hinted=new WeakMap()
export function meetCrew(world,p){
 settle(world,p)
 // Somebody asked along sails in the ship of whoever asked them. Their own is
 // at the pier for the day they want it.
 const guide=world.active.values().next().value,lead=guide?.mate?world.active.get(guide.mate)||guide:guide
 if(lead&&(p.travel||p.atYard))Object.assign(p,{own:p.ship,ship:lead.ship,mate:lead.id})
}
function settle(world,p){
 const guide=world.active.values().next().value
 if(!guide||!guide.travel&&!guide.atYard&&!guide.ship.active)return
 const near=q=>world.atlas.ports.reduce((b,o)=>distance(o,q)<distance(b,q)?o:b)
 const port=world.atlas.ports.find(o=>o.id===guide.district)||(guide.travel?near(guide.travel):world.atlas.ports.find(o=>o.id===guide.ship.port)||near(guide.ship))
 if(!port)return
 Object.assign(p.ship,{port:port.id,x:port.x,z:port.z,yaw:port.yaw})
 if(!p.ship.known.includes(port.id))p.ship.known.push(port.id)
 if(!guide.travel){p.atYard=true;return}
 // Out in the country, the place to begin is next to whoever sent the letter.
 if(!guide.district&&!guide.flight&&!roadThreat(world.w,guide.travel)){p.travel=beside(world,guide.travel);p.district='';return}
 const districtAt=district(world.atlas.source,port),origin=districtAt.spawn
 p.travel={...origin,pitch:0,steps:0}
 p.district=port.id
 const valid=q=>![...world.active.values()].some(a=>a.travel&&distance(q,a.travel)<.86)
 if(valid(p.travel))return
 for(const d of [1,-1,2,-2,3,-3]){
  const x=origin.x+d*Math.cos(origin.yaw),z=origin.z+d*Math.sin(origin.yaw)
  const spot={...p.travel}
  if(valid({x,z})&&walkable(world.atlas,spot,x,z,world.w.province)&&!spot.swim){
   p.travel=spot;return
  }
 }
}

// There is one map, and it is the lake. Somebody who is neither at sea, in a
// yard nor on their feet is put ashore where their ship lies. (The cove is the
// first small map. Only its own tests still go there.)
export function ashore(world,p){
 if(world.cove||p.travel||p.atYard||p.ship?.active||p.flight)return false
 if(!fleet.portOf(world,p.ship.port))fleet.pullUp(p.ship,fleet.portOf(world,'west'))
 p.boat=p.swim=false;p.depth=0
 expedition(world,p,{op:'land'});return !!p.travel
}
export function expedition(world,p,a){
 const chart=world.atlas,s=p.ship
 const notify=text=>world.msg(text,'',p.id)
 const send=(haul=false)=>world.emit({type:'expedition',haul,only:p.id,travel:p.travel,district:p.district,atYard:p.atYard})
 if(a.op==='home'&&!world.cove)return void ashore(world,p)
 if(a.op==='home'){
  if(p.mate)signOff(world,p)
  if(p.ship.active)return notify('Moor the ship before returning to your homestead')
  p.district='';p.travel=null;p.atYard=false
  world.clearSite(p)
  if(p.boat&&!world.t.canBoat(p.x,p.z))world.rescue(p)
  send();return
 }
 if(a.op==='yard'){
  p.district='';p.travel=null;p.atYard=true;p.guard=false
  send();return
 }
 if(a.op==='land'){
  if(p.travel)return send()
  let point
  if(s.active){
   if(!fleet.canLand?.(world,p))return notify('Drop anchor clear of danger near a shore')
   point=findBeach(chart,s)
   if(!point)return notify('No sheltered landing here. Move within 60 m of shore.')
  }else{
   const port=fleet.portOf(world,s.port)
   if(!port||a.port&&a.port!==s.port)return notify('First sail to that port')
   point=port.own?planks(port):district(chart.source,port).spawn
  }
  if(!p.first&&!s.active&&s.port==='west'&&!(s.total>40)&&!world.w.province.holds?.length)p.first={s:0}
  p.travel={...point,pitch:0,steps:0}
  p.atYard=false
  p.district=townAt(chart,point.x,point.z)?.port.id||''
  // Nobody comes up a pier with a drawn sword, unless he means it.
  if(p.district){holdTool(p,'hands');p.guard=p.aim=false}
  send();return
 }
 if(!p.travel)return
 if(a.op==='stow'){holdTool(p,'hands');p.guard=p.aim=false;return}
 const q=p.travel,land=world.w.province
 if(q.deck){
  if(a.op!=='move')return
  holdTool(p,a.tool);p.guard=a.guard===true&&p.tool==='sword';p.aim=a.aim===true&&p.tool==='bow'
  return q.deck.hull?boardersMove(world,p,a):deckMove(world,p,a)
 }
 if(['priority','cancel','salvage'].includes(a.op)){
  const index=land.builds.findIndex(b=>b.id===a.id)
  if(index<0)return
  const b=land.builds[index]
  if(b.done!==(a.op==='salvage'))return
  if(a.op==='priority'){
   land.builds.splice(index,1)
   land.builds.unshift(b)
   return
  }
  if(b.furniture?.length)return notify('Pack up your furnishings before dismantling')
  if(b.owner!==p.id&&!holdAt(land,b.x,b.z))return notify('Only the builder can remove this plan')
  const seat=b.kind==='camp'&&land.holds?.find(h=>h.id===b.id)
  if(seat){
   if(land.hearths?.[b.id]?.folk.length)return notify('People live here. Their fire stays lit.')
   land.holds.splice(land.holds.indexOf(seat),1);delete land.hearths?.[b.id];world.emit({type:'hold',op:'gone',id:b.id})
  }
  if(b.kind==='harbour'&&b.done){const id=harbour(land,'own.'+b.id)?.id,lies=id&&Object.values(world.people).find(u=>[u.ship,u.own].some(s=>s&&!s.active&&s.port===id));if(lies)return notify((lies.id===p.id?'Your ship lies':lies.name+'’s ship lies')+' at this pier. Sail her out first.')}
  if(b.done&&Object.values(world.people).some(u=>u.travel&&inside(b,u.travel,.25)))return notify('Clear the building before dismantling')
  land.builds.splice(index,1)
  for(const [key,n] of Object.entries(b.paid))world.w.stock[key]+=b.done?Math.ceil(n*.7):n
  for(const n of nearbyGrove(chart.source,b.x,b.z,13)){
   if(land.felled[n.id]!==-1||!inside(b,n,swath(b,n))||land.builds.some(o=>inside(o,n,swath(o,n))))continue
   if(b.regrow?.[n.id]>world.w.time)land.felled[n.id]=b.regrow[n.id]
   else if(b.done)land.felled[n.id]=world.w.time+180
   else delete land.felled[n.id]
  }
  return world.msg(plans[b.kind].name+(b.done?' dismantled':' withdrawn')+' · Supplies returned','build')
 }
 if(a.op==='plan'){
  if(typeof a.kind!=='string'||!Object.hasOwn(plans,a.kind)||![a.x,a.z,a.r].every(Number.isFinite)||distance(q,a)>43)return
  const b={id:world.w.serial+1,kind:a.kind,x:Math.round(a.x*2)/2,z:Math.round(a.z*2)/2,r:Math.abs(Math.round(a.r))%4,owner:p.id,paid:{},count:0,done:false}
  if(a.trestle===true){
   b.trestle=true;b.rise=Number.isFinite(a.rise)?Math.max(0,Math.min(16,Math.round(a.rise))):0
  }
  tieFloor(b,land.builds,a.tie)
  const error=outpostError(land,chart,b)
  if(error)return notify(error)
  if([...world.active.values()].some(u=>u.travel&&inside(b,u.travel,.4)))return notify('Leave space for your crew')
  const site=footing(b,chart,plans[b.kind])
  if(b.kind==='camp'&&world.w.stock.wood<site.cost.wood)return notify('Two timber for the fire. Fell a tree first.')
  Object.assign(b,site)
  b.total=Object.values(b.cost).reduce((a,b)=>a+b,0)
  for(const n of nearbyGrove(chart.source,b.x,b.z,13))if(inside(b,n,swath(b,n))){
   if(land.felled[n.id]&&land.felled[n.id]!==-1)(b.regrow??={})[n.id]=land.felled[n.id]
   land.felled[n.id]=-1
  }
  land.builds.push(b);world.w.serial++
  // A fire needs no crew. It is lit, and the place exists.
  if(b.kind==='camp'){b.paid={...b.cost};for(const k in b.cost)world.w.stock[k]-=b.cost[k];b.count=b.total;b.done=true;return found(world,p,b)}
  return world.msg(p.name+' planned a '+plans[b.kind].name.toLowerCase()+''+(holdAt(land,b.x,b.z)?' in '+holdAt(land,b.x,b.z).name:' near '+chart.nearest(q.x,q.z).name),'build')
 }
 if(a.op==='haul'){
  const target=pierLanding(townAt(chart,q.x,q.z),q,land)
  if(!target||p.hp<=0)return send()
  Object.assign(q,target,{depth:0,swim:false})
  return send(true)
 }
 if(a.op==='free')return stepClear(world,p,a,notify,send)
 if(a.op==='climb'){
  const stair=nearestLadder(land,q)
  if(stair){Object.assign(q,doorway(stair,.42),{y:stair.y});send()}
  return
 }
 if(a.op==='attack')return workShore(world,p,a,notify)
 if(a.op!=='move')return
 holdTool(p,a.tool)
 p.guard=a.guard===true&&p.tool==='sword';p.aim=a.aim===true&&p.tool==='bow'
 const {x,z,yaw,pitch}=a
 if(![x,z,yaw,pitch].every(Number.isFinite))return send()
 const dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz)
 const allowance=Math.min(6,Math.max(0,(world.w.time-(p.walkAt??world.w.time))*(p.dodgeAt>world.w.time-.4?13:10))+(p.walkCredit??3))
 if(d>allowance+.12)return send()
 const steps=Math.max(1,Math.ceil(d/.23))
 const next={...q}
 // Resolve the requested swim depth against every crossed lake bed.
 const toDepth=q.swim&&Number.isFinite(a.depth)?Math.min(10,Math.max(0,a.depth)):0
 if(Math.abs(toDepth-(q.depth||0))>allowance+.6)return send()
 for(let i=0;i<steps;i++){
  next.depth=(q.depth||0)+(toDepth-(q.depth||0))*(i+1)/steps
  if(!walkable(chart,next,next.x+dx/steps,next.z+dz/steps,land))return send()
 }
 p.walkAt=world.w.time;p.walkCredit=Math.max(0,allowance-d)
 if(next.swim)p.guard=p.aim=false
 Object.assign(q,next,{yaw,pitch:Math.max(-1.45,Math.min(1.45,pitch)),steps:q.steps+d})
 p.district=townAt(chart,x,z)?.port.id||''
}

// Out of a corner. By itself only for somebody who truly cannot move. When asked
// for, a few steps, and further every time they ask again.
function stepClear(world,p,a,notify,send){
 const q=p.travel,land=world.w.province,now=world.w.time,chart=world.atlas
 if(p.hp<=0||p.down||p.flight||p.justice?.until>now||now<(p.freeAt??-1e9)+(a.auto===true?1:2.5))return
 p.freeAt=now
 const auto=a.auto===true
 if(auto&&!wedged(chart,q,land))return
 if(!auto&&roadThreat(world.w,q))return notify('Not with somebody after you')
 const asked=p.freed?.at>now-90?p.freed.n+1:0
 if(!auto)p.freed={at:now,n:asked}
 const town=townAt(chart,q.x,q.z)
 const to=asked<3&&clearSpot(chart,q,land,auto?{}:{from:1.2+asked*4,far:10+asked*8})||town&&{...town.spawn}||beside(world,q)
 if(!to)return notify('There is nowhere better to stand')
 Object.assign(q,{x:to.x,z:to.z,y:to.y,swim:false,depth:0});p.guard=p.aim=false;p.walkAt=now;p.walkCredit=3
 p.district=townAt(chart,q.x,q.z)?.port.id||''
 send()
}

function workShore(world,p,a,notify){
 const {w,atlas}=world,{time,province:v,stock}=w,q=p.travel,k=p.tool
 if(q.swim||k==='hands'||world.cool.get(p.id)>time)return
 world.cool.set(p.id,time+.36)
 const impact=(at,sound)=>world.emit({type:'shoreHit',at:{x:at.x,y:at.y,z:at.z},sound,id:p.id})
 if(k==='hammer'){
  const job=v.builds.filter(b=>!b.done&&inside(b,q,malletReach)).sort((a,b)=>distance(a,q)-distance(b,q))[0]
  if(job)world.work(job,p,true)
  else{
   const plain=v.builds.filter(b=>b.up&&inside(b,q,malletReach)).sort((a,b)=>distance(a,q)-distance(b,q))[0]
   if(plain){finishing(world,plain,p);impact({x:plain.x,y:plain.y+1,z:plain.z},'wood');p.skills.building++}
   else notify('Place a plan nearby with B')
  }
  return
 }
 if(k==='shovel'||k==='drill'){
  const stroke=k==='shovel'&&Number.isInteger(a.stroke)&&a.stroke>=0&&a.stroke<=3?a.stroke:2
  const fill=k==='shovel'&&a.fill===true
  if(fill&&!stock.stone)return notify('One stone needed for fill')
  const width=k==='shovel'?a.width:undefined
  const hit=fill?fillTarget(atlas,q,stroke,width):digTarget(atlas,q,k,stroke,width)
  if(!hit||hit.y-hit.r< -7.5)return notify('Aim at earth within reach')
  if(Number.isFinite(hit.level)&&(fill?hit.y>=q.y:hit.y<=q.y))return notify('Already at grade')
  const own=reserveAt(hit.x,hit.z);if(own)return notify(own+' is reserve land. The ground stays as it is.')
  const town=townAt(atlas,hit.x,hit.z)
  if(atlas.camps.some(c=>distance(c,hit)<hit.r+4&&!v.encounters[c.id].looted))return notify('Recover the camp chest first')
  if(town&&[-1,0,1].some(i=>[-1,0,1].some(j=>town.reserved(hit.x+i*hit.r,hit.z+j*hit.r)))||v.builds.some(b=>inside(b,hit,hit.r)&&hit.y+hit.r>b.y-3))return notify('Protected foundation')
  if([...world.active.values()].some(u=>
   fill&&u.travel&&distance(u.travel,hit)<hit.r+.33&&hit.y+hit.r>u.travel.y&&hit.y-hit.r<u.travel.y+1.8||
   distance(u.ship,hit)<11&&hit.y-hit.r<2))return notify('Keep the crew and hull clear')
  if(world.earth.length>=32768)return notify('Survey archive full')
  const changes=atlas.map.get(Math.floor(hit.x/16)+Math.floor(hit.z/16)*16384)
  if(changes?.length>470)return notify('Allow this bank to settle')
  if(fill)stock.stone--
  else{
   p.spoil=(p.spoil||0)+spoilFor(stroke,width)
   if(p.spoil>=8){p.spoil-=8;stock.stone++}
   p.skills.mining++
  }
  atlas.apply(hit);world.earth.push(hit)
  world.emit({type:'earth',e:hit,index:world.earth.length,id:p.id})
  if(!fill)digHoard(world,p,hit)
  return
 }
 if(k==='axe'){
  const log=aimLog(v,q,atlas)
  if(log){
   if(time-log.at<settleTime)return
   log.hits+=p.gear.axe?2:1
   impact(log,log.hits>=2?'split':'chop')
   if(log.hits>=2){
    const amount=log.wood+(p.perks.logger?6:0)
    stock.wood+=amount;p.skills.logging++
    delete v.logs[log.id]
    notify('+'+amount+' timber  ·  Split log')
   }
   return
  }
 }
 const n=aimGrove(atlas.source,q,v.felled)
 // A swing at the air is only worth a word to somebody who has never felled a tree.
 if(!n){if(!p.skills.logging&&!(hinted.get(p)>time)){hinted.set(p,time+60);notify('Face a tree or an outcrop')}return}
 const tree=n.type==='tree',own=reserveAt(n.x,n.z)
 if(own)return notify(own+' is reserve land. Not ours to '+(tree?'cut.':'break.'))
 if(k!==(tree?'axe':'pick'))return notify(reach(p,tree?'axe':'pick'))
 const hits=v.damage[n.id]=(v.damage[n.id]||0)+((tree?p.gear.axe:p.wedge)?2:1)+(p.workshop?.tools>time?1:0)
 if(!tree&&p.wedge)p.wedge--
 const done=hits>=(tree?treeStrikes(n):rockStrikes(n))
 impact(n,tree?(done?'fall':'chop'):(done?'shatter':'metal'))
 if(!done)return
 v.felled[n.id]=time+600
 delete v.damage[n.id]
 if(tree){
  const dx=Math.sin(q.yaw),dz=-Math.cos(q.yaw)
  const x=n.x+2.35*dx,z=n.z+2.35*dz
  v.logs[n.id]={id:n.id,at:time,dx,dz,x,y:Math.max(0,atlas.height(x,z)),z,hits:0,wood:w.found?.oak?9:6}
  notify('Timber down  ·  Split the trunk')
 }else{
  const factor=p.perks.mason?2:1
  stock.stone+=5*factor;stock.ore+=2*factor;p.skills.mining++
  notify('+'+5*factor+' stone  ·  +'+2*factor+' iron')
 }
}
export function workOutposts(world){
 const v=world.w.province
 if(Number.isInteger(world.w.time))for(const key in v.felled)if(v.felled[key]>0&&v.felled[key]<world.w.time&&!v.logs[key])delete v.felled[key]
 if(Math.floor(world.w.time*1.5)===Math.floor((world.w.time-.1)*1.5))return
 let crews=1+Math.min(4,v.builds.filter(b=>b.kind==='cottage'&&b.done).length)
 for(const job of v.builds){
  // Where people live, they do it themselves, with their own hands.
  if(job.done||tended(world,job)||!world.work(job,null,true))continue
  if(!job.done&&Object.values(world.people).some(p=>p.id===job.owner&&p.perks.artisan))world.work(job,null,true)
  if(!--crews)break
 }
}

// Keep visitors on the same shore when a building finishes over them,
// including a crewmate who left their character at the construction site.
export function shelterCrew(world,b){
 const v=world.w.province,t=world.atlas
 for(const p of Object.values(world.people)){
  const q=p.travel
  if(!q||!inside(b,q,.35)||!structureCollision(b,q,.18))continue
  const next={...q}
  const clear=point=>{
   next.x=point.x;next.z=point.z
   next.y=Math.max(-.59,t.height(next.x,next.z))
   if(v.builds.some(o=>o.done&&structureCollision(o,next,.25)))return false
   if(nearbyGrove(t.source,next.x,next.z,4).some(n=>!v.felled[n.id]&&distance(next,n)<n.radius+.25))return false
   return walkable(t,next,next.x,next.z,v)
  }
  let moved=clear(doorway(b,1.1))
  for(let r=1;!moved&&r<=20;r++)for(let j=0;!moved&&j<20;j++){
   moved=clear({x:q.x+r*Math.sin(j*Math.PI*.1),z:q.z+r*Math.cos(j*Math.PI*.1)})
  }
  if(!moved)continue
  Object.assign(q,next)
  p.district=townAt(t,q.x,q.z)?.port.id||''
  if(world.active.has(p.id))world.emit({type:'expedition',only:p.id,travel:q,district:p.district,atYard:false})
 }
}
