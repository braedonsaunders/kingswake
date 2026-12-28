import {hallAction} from './quayRooms.js'
import {firstAction} from './firstLight.js'
import {admirerAction} from './admirer.js'
import {initRealm,tickRealm,realmAction} from './realm.js'
import {traveler} from '../shared/realm.js'
import {initAngling,joinAngling,leaveAngling,tickAngling,anglingAction} from './angling.js'
import {initMarches,leaveRoad,marchAction,tickMarches} from './marches.js'
import {loadAtlas} from './atlas.js'
import {initNavy,joinNavy,leaveNavy,tickNavy,navyAction} from './navy.js'
import {realmLand,townAt} from '../shared/lakeside.js'
import {attend} from '../shared/attend.js'
import {soarAction,tickSoar} from './soar.js'
import {rejoin} from './rejoin.js'
import {mateAction} from './mates.js'
import {doingAction,tickDoing} from './doing.js'
import {tidyLook} from '../shared/looks.js'
import {goDown,fallenAction,tickFallen,helpless} from './fallen.js'
import {expedition,workOutposts,shelterCrew,meetCrew} from './expedition.js'
import {away,localCrew} from '../shared/expedition.js'
import {initCombat,tickCombat,combatAction,resetCombat,raidDefend} from './combat.js'
import {initGuilds,tickGuilds,guildAction} from './guilds.js'
import {aimLog,treeStrikes,rockStrikes,settleTime,fell} from '../shared/woods.js'
import {kitAction} from './kit.js'
import {diveAction} from './dives.js'
import {questAction} from './quests.js'
import {fallOff} from './curios.js'
import {marbleAction} from './youngsters.js'
import {joinManitou,tickManitou} from './manitou.js'
import {initPlaces,joinPlaces,tickPlaces,siteAction,spotBeast,tell} from './places.js'
import {tickDrift} from './drift.js'
import {initRaces,tickRaces} from './races.js'
import {initArchery,tickArchery} from './archery.js'
import {initThieves,tickThieves,thiefAction} from './cutpurse.js'
import {skyAction,tickSkies} from './skies.js'
import {echoAction} from './echoes.js'
import {hailAction,tradeAction} from './afloat.js'
import {ferryAction} from './ferries.js'
import {steamAction,tickSteamers} from './steamers.js'
import {boardersAction,tickBoarders} from './boarders.js'
import {innAction} from './keepers.js'
import {holdAction,tickHolds} from './holds.js'
import {holdAt} from '../shared/holds.js'
import {tuneAction,tickTunes} from './tunes.js'
import {tickFlights,flightAction} from './flight.js'
import {cardAction,tickCards} from './cards.js'
import {justiceAction,justiceBlocked,strikeBody} from './justice.js'
import {initWorkshop,workshopAction} from './workshop.js'
import {joineryAction} from './joinery.js'
import {initKit,newItem,holdTool} from '../shared/kit.js'
import {Terrain} from '../shared/terrain.js'
import {pieces} from '../shared/carpentry.js'
import {footing,floorAt,approachFloor,nearestLadder,doorway,tieFloor} from '../shared/foundation.js'
import {landmark,sites} from '../shared/discover.js'
import {navigable,slip,reach,skiffLanding,structureCollision,spawn, destination, resources, distance, built, inside, size, placeError, plans, crafts, talents, afford, digTarget, fillTarget, spoilFor, brushAt, townSites, aimNode} from '../shared/rules.js'

const fresh=()=>({time:0,stock:{wood:0,stone:0,ore:0,food:4,gold:0},felled:{},damage:{},builds:[],guild:'',raid:false,secured:false,lit:false,trades:0,enemies:[],serial:0,route:false,marketAt:0})
const skill=(p,k,v=1)=>{p.skills[k]+=v}
const pay=(stock,cost)=>{for(const key in cost)stock[key]-=cost[key]}
const finite=(...a)=>a.every(Number.isFinite)
const known=(table,key)=>typeof key==='string'&&Object.hasOwn(table,key)
const initPlayer=(id,name,t)=>({id,name,...spawn,y:t.height(0,34),yaw:0,pitch:0,hp:100,food:100,boat:false,gear:{},perks:{},skills:{logging:0,mining:0,building:0,sailing:0,fighting:0},tool:'axe',guard:false})

// A skiff can see straight through a cut while the sill still catches its keel.
function excavation(t,p,tool,stroke,width){
 const target=digTarget(t,p,tool,stroke,width)
 if(target||!p.boat||stroke!==2)return target
 const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw)
 for(let i=1;i<=57;i++){
  const d=i/10
  if(!t.canBoat(p.x+dx*d,p.z+dz*d))
   return {x:p.x+dx*(d+.46),y:.35,z:p.z+dz*(d+.46),r:tool==='drill'?2.15:brushAt(stroke,width).r}
 }
}

// Search across the spur, excluding the two open-water routes around its ends.
// A curved or slightly off-center cut counts as long as a skiff fits.
function passage(t){
 const halfWidth=38,halfDepth=10,scale=4
 const width=halfWidth*2*scale+1,last=halfDepth*2*scale
 const seen=new Uint8Array(width*(last+1)),stack=[]
 function visit(i,j){
  if(i<0||i>=width||j<0||j>last)return
  const id=j*width+i
  if(seen[id])return
  seen[id]=1
  if(t.canBoat(i/scale-halfWidth,j/scale-halfDepth))stack.push(id)
 }
 for(let i=0;i<width;i++)visit(i,last)
 while(stack.length){
  const id=stack.pop(),i=id%width,j=Math.floor(id/width)
  if(!j)return true
  visit(i,j+1);visit(i-1,j);visit(i+1,j);visit(i,j-1)
 }
 return false
}

export const stepTime=.1
export class World{
 constructor(saved,emit=()=>{}){
  this.w=saved?.w||fresh()
  this.w.found??={}
  this.w.logs??={}
  this.people=saved?.people||{}
  this.edits=saved?.edits||[]
  this.t=new Terrain()
  this.nodes=resources(this.t)
  this.t.restore(this.edits)
  if(this.edits.length)this.w.route=passage(this.t)
  this.emit=emit
  this.cove=true;this.active=new Map();this.still=new Set();this.buried=new Map()
  this.cool=new Map()
  this.targets=new Map()
  initCombat(this)
  initGuilds(this)
  this.w.province??={builds:[],logs:{},felled:{},damage:{}}
  initWorkshop(this)
  initRealm(this)
  this.earth=saved?.earth||[]
  initNavy(this,realmLand(loadAtlas(),this.earth))
  initMarches(this)
  initAngling(this)
  initPlaces(this)
  initRaces(this,saved?.ghosts);initArchery(this);initThieves(this)
 }
 // Tests want to hear about it when something breaks. A lake with people on it
 // is given a guard instead.
 safe(name,fn){return fn()}
 save(){return {w:this.w,people:this.people,edits:this.edits,earth:this.earth,ghosts:this.ghosts}}
 add(key,name,meet=false){
  const fresh=!Object.hasOwn(this.people,key)
  if(fresh){
   Object.defineProperty(this.people,key,{value:initPlayer(++this.w.serial,name,this.t),writable:true,enumerable:true,configurable:true})
  }
  const p=this.people[key]
  initKit(p)
  joinNavy(this,p)
  joinAngling(this,p)
  joinPlaces(p);joinManitou(p)
  p.race=null;p.soar=false;delete p.resting;delete p.down;delete p.lifting;delete p.doing;if(p.ship)p.ship.racing=false
  p.realm??=traveler()
  if(fresh&&meet)meetCrew(this,p)
  this.active.set(p.id,p);this.still.delete(p.id)
  resetCombat(this,p)
  p.guard=false;p.name=name
  if(p.hp<=0||!finite(p.x,p.y,p.z)||Math.abs(p.x)>68||Math.abs(p.z)>68||
     (p.boat?!navigable(this.w,this.t,p.x,p.z):this.t.solid(p.x,p.y+.8,p.z)))this.rescue(p)
  else this.clearSite(p)
  return p
 }
 remove(p){leaveAngling(this,p);leaveRoad(this,p);leaveNavy(this,p);resetCombat(this,p);this.active.delete(p.id);this.still.delete(p.id);this.cool.delete(p.id)}
 // What a person has seen and carries home is theirs. It travels on its own.
 tell(p){tell(this,p)}
 // Who lives in a town and what they are at is told once, when it changes.
 snap(){return {w:this.w.province.hearths?{...this.w,province:{...this.w.province,hearths:undefined}}:this.w,players:[...this.active.values()].map(({places,sights,keeps,heard,tales,maps,beasts,cards,deck,beat,odd,skies,echoes,echoed,omen,hailed,own,...p})=>p),cuts:this.edits.length}}
 msg(text,sound='',only=0){this.emit({type:'notice',text,sound,only})}
 move(p,a){
  const {x,y,z,yaw,pitch}=a
  if(!finite(x,y,z,yaw,pitch)||Math.abs(x)>68||Math.abs(z)>68||y>40||y< -12)return this.relocate(p)
  const d=distance(p,a)
  if(d>5||!p.boat&&y>p.y+5)return this.relocate(p)
  if(!p.boat&&y>Math.max(p.y,this.t.height(x,z)+3,3)&&!this.w.builds.some(b=>b.done&&Math.max(approachFloor(b,x,z),floorAt(b,x,z,y))+2>=y))return this.relocate(p)
  // Check between reports as well. A single pose can span a whole bank.
  const steps=Math.max(1,Math.ceil(d/(p.boat?.125:.375)))
  for(let i=1;i<=steps;i++){
   const f=i/steps,px=p.x+(x-p.x)*f,pz=p.z+(z-p.z)*f
   if(p.boat?!navigable(this.w,this.t,px,pz):this.t.solid(px,p.y+(y-p.y)*f+.8,pz))return this.relocate(p)
  }
  holdTool(p,a.tool)
  p.yaw=yaw;p.pitch=pitch;p.guard=a.guard===true&&p.tool==='sword';p.aim=a.aim===true&&p.tool==='bow'
  p.swim=!p.boat&&y<=-.56&&this.t.water(x,z)&&this.t.floor(x,y,z)<-.59
  if(p.swim)p.guard=p.aim=false
  p.depth=p.swim?Math.min(10,Math.max(0,-.59-y)):0
  if(p.boat){
   p.miles=(p.miles||0)+d
   if(p.miles>=18){p.miles-=18;skill(p,'sailing')}
  }
  Object.assign(p,{x,y:p.boat?0:y,z})
 }
 relocate(p){this.emit({type:'move',only:p.id,x:p.x,y:p.y,z:p.z,boat:p.boat})}
 // The nearest place where a grown person has rock under them or water round
 // them, air over their head, and no wall in between.
 room(x,z,far){
  const {t,w}=this,fits=(x,z)=>{
   if(Math.abs(x)>67||Math.abs(z)>67)return null
   const f=t.floor(x,.35,z),deep=t.water(x,z)&&f<-.59,y=deep?-.55:f
   if(!deep&&(f<-.59||f>1.4))return null
   for(const h of [.3,.65,1.1,1.5,1.7])if(t.solid(x,y+h,z))return null
   return w.builds.some(b=>b.done&&structureCollision(b,{x,y,z}))?null:{x,y,z}
  }
  for(let r=0;r<=far;r+=.3)for(let i=0;i<(r?20:1);i++){
   const u=Math.sin(i*Math.PI/10),v=Math.cos(i*Math.PI/10),q=fits(x+u*r,z+v*r);if(!q)continue
   let open=true;for(let d=.2;d<r&&open;d+=.2)open=!t.solid(x+u*d,.45,z+v*d)
   if(open)return q
  }
  return null
 }
 clearSite(p){
  if(p.boat)return
  const b=this.w.builds.find(b=>b.done&&(structureCollision(b,p)||b.id===p.clearBuild&&inside(b,p)))
  delete p.clearBuild
  if(!b)return
  // Construction can finish while someone is working on site or offline.
  const [w,d]=size(b)
  const exits=[-1,1].flatMap(s=>[{x:b.x+s*(w/2+.6),z:p.z},{x:p.x,z:b.z+s*(d/2+.6)}])
  for(const q of exits.sort((a,b)=>distance(a,p)-distance(b,p))){
   const y=this.t.height(q.x,q.z)
   if(y<0||Math.abs(y-b.y)>3||this.w.builds.some(o=>o.done&&inside(o,q,.4)))continue
   Object.assign(p,q,{y})
   return this.relocate(p)
  }
  this.rescue(p)
 }
 fallen(p){return goDown(this,p)}
 // Ashore again, well away from whoever did it, with nobody in the way.
 haven(){
  const {w,t}=this,foes=w.enemies.filter(e=>e.hp>0);let best=null
  for(let r=0;r<=24;r+=2)for(let i=0;i<(r?16:1);i++){
   const x=spawn.x+r*Math.sin(i*Math.PI/8),z=spawn.z+r*Math.cos(i*Math.PI/8),y=t.height(x,z)
   if(Math.abs(x)>60||Math.abs(z)>62||y<.4||Math.abs(t.height(x+.8,z)-y)>.6||Math.abs(t.height(x,z+.8)-y)>.6||t.solid(x,y+1.48,z)||w.builds.some(b=>inside(b,{x,z},.5))||this.nodes.some(n=>!w.felled[n.id]&&distance(n,{x,z})<1.2))continue
   const near=Math.min(99,...foes.map(e=>distance(e,{x,z}))),n=Math.min(near,18)*3-r-([...this.active.values()].some(q=>q.hp>0&&distance(q,{x,z})<1.2)?9:0)
   if(!best||n>best.n)best={x,y,z,n}
  }
  if(best){delete best.n;return best}
  return {...spawn,y:t.height(spawn.x,spawn.z)}
 }
 rescue(p){
  resetCombat(this,p)
  const fallen=p.hp<=0
  Object.assign(p,this.haven(),{boat:false,guard:false,depth:0,swim:false});p.safe=this.w.time+4
  if(fallen){p.hp=75;p.food=70;this.msg('A ferryman carried you home. Your gear is safe.','toll',p.id)}
  this.relocate(p)
 }
 action(p,a){
  if(!p||this.active.get(p.id)!==p||typeof a?.type!=='string')return
  const {w,t}=this,s=w.stock,fail=text=>this.msg(text,'',p.id)
  // The people with names are wherever the hour and the weather have sent them.
  const near=p.travel&&townAt(this.atlas,p.travel.x,p.travel.z);if(near)attend(near,w.time,p.first?.s===0&&near.port.id==='west'?'market':'')
  if(a.type==='cards')return cardAction(this,p,a)
  if(flightAction(this,p,a))return
  if(a.type==='justice')return justiceAction(this,p,a)
  if(justiceBlocked(this,p,a))return
  if(a.type==='fallen')return fallenAction(this,p,a)
  if(p.down&&(a.type==='pose'||a.type==='expedition'&&a.op==='move')){for(const k of ['yaw','pitch'])if(Number.isFinite(a[k]))(p.travel||p)[k]=a[k];return}
  if(helpless(p,a))return
  if(a.type==='doing')return doingAction(this,p,a)
  if(a.type==='look'){const l=tidyLook(a);if(l)p.look=l;return}
  if(a.type==='dive')return diveAction(this,p,a)
  if(a.type==='quest')return questAction(this,p,a)
  if(a.type==='site')return siteAction(this,p,a)
  if(a.type==='marble')return marbleAction(this,p,a)
  if(a.type==='off')return fallOff(this,p)
  if(a.type==='fan')return admirerAction(this,p,a)
  if(a.type==='thief')return thiefAction(this,p,a)
  if(a.type==='rejoin')return rejoin(this,p,a)
  if(a.type==='mate')return mateAction(this,p,a)
  if(a.type==='soar')return soarAction(this,p,a)
  // Somebody has opened a book. The lake holds its breath once everybody has.
  if(a.type==='still'){a.value===true?this.still.add(p.id):this.still.delete(p.id);return}
  if(p.soar)return
  if(a.type==='spot')return spotBeast(this,p,a)
  if(a.type==='sky')return skyAction(this,p,a)
  if(a.type==='echo')return echoAction(this,p,a)
  if(a.type==='hail')return hailAction(this,p,a)
  if(a.type==='ferry')return ferryAction(this,p,a)
  if(a.type==='steam')return steamAction(this,p,a)
  if(a.type==='boarders')return boardersAction(this,p,a)
  if(a.type==='inn')return innAction(this,p,a)
  if(a.type==='hall')return hallAction(this,p,a)
  if(a.type==='swap')return tradeAction(this,p,a)
  if(a.type==='hold')return holdAction(this,p,a)
  if(a.type==='tune')return tuneAction(this,p)
  if(a.type==='first')return firstAction(this,p,a)
  if(a.type==='workshop')return workshopAction(this,p,a)
  if(a.type==='joinery')return joineryAction(this,p,a)
  if(a.type==='angling')return anglingAction(this,p,a)
  if(a.type==='realm')return realmAction(this,p,a)
  if(a.type==='combat'&&p.travel)return marchAction(this,p,a)
  if(a.type==='expedition'){
   if(a.op==='attack'&&p.travel&&['sword','bow'].includes(p.tool))return marchAction(this,p,{type:'attack',at:a.at})
   if(a.op==='attack'&&p.travel&&strikeBody(this,p))return
   const result=expedition(this,p,a)
   if(!p.travel)leaveRoad(this,p)
   return result
  }
  if(a.type==='navy'&&!p.travel)return navyAction(this,p,a)
  if(['belt','pack','use'].includes(a.type))return kitAction(this,p,a)
  if(away(p)&&!(p.travel&&['craft','talent'].includes(a.type)))return
  if(a.type==='council')return guildAction(this,p,a)
  if(a.type==='pose')return this.move(p,a)
  if(a.type==='rescue')return this.rescue(p)
  if(p.swim&&['attack','combat','pluck'].includes(a.type))return
  if(a.type==='climb'){
   const b=nearestLadder(w,p)
   if(!b)return
   Object.assign(p,doorway(b,.48),{y:b.y})
   this.relocate(p);return
  }
  if(a.type==='discover'){
   const site=landmark(a.id)
   if(!site||w.found[site.id]||distance(site,p)>3.2||Math.abs(t.height(site.x,site.z)-p.y)>2.8)return
   w.found[site.id]=p.name
   for(const [key,amount] of Object.entries(site.stock))s[key]+=amount
   this.msg(p.name+' found '+site.relic.toLowerCase()+'  ·  '+site.reward,'success')
   this.emit({type:'relic',id:site.id,only:p.id})
   return
  }
  if(a.type==='combat'||a.type==='attack'&&['bow','sword'].includes(p.tool))return combatAction(this,p,a)
  if(a.type==='pluck'){
   const n=aimNode(p,this.nodes,w,t)
   if(n?.type!=='berry'||this.cool.get(p.id)>w.time)return
   this.cool.set(p.id,w.time+.37)
   this.harvest(n,p)
   return
  }
  if(a.type==='attack'){
   if(this.cool.get(p.id)>w.time)return
   const k=p.tool
   if(k==='hands')return
   if((k==='drill'||k==='bow')&&!p.gear[k])return fail('Craft this at your workbench  ·  C')
   this.cool.set(p.id,w.time+(k==='bow'?.64:.37))
   this.emit({type:'swing',id:p.id,tool:k})
   if(k==='shovel'||k==='drill'){
    const fill=a.fill===true&&k==='shovel'
    if(fill&&s.stone<1)return fail('One stone needed to raise the ground')
    const stroke=k==='shovel'&&Number.isInteger(a.stroke)&&a.stroke>=0&&a.stroke<=3?a.stroke:2
    const width=k==='shovel'?a.width:undefined
    const e=fill?fillTarget(t,p,stroke,width):excavation(t,p,k,stroke,width)
    if(!e||e.y< -7||Math.abs(e.x)>66||Math.abs(e.z)>66)return fail('Aim at earth within reach')
    if(distance(e,spawn)<2.5||sites.some(site=>distance(e,site)<e.r+1&&e.y>t.height(site.x,site.z)-3)||w.builds.some(b=>inside(b,e,1)&&e.y>b.y-4))return fail('Protected foundation')
    if(fill){
     if(e.y+e.r>34)return fail('Too high to bank the earth')
     if(e.y+e.r>-.9&&(Math.abs(e.x+2.15)<2.2&&e.z>9&&e.z<16.5||Math.abs(e.x-2.1)<2.2&&e.z< -20.5&&e.z> -28))return fail('Keep the jetty clear')
     if([...this.active.values(),...w.enemies].some(q=>distance(e,q)<e.r+(q.boat?.92:.3)&&e.y+e.r>q.y-(q.boat?.9:0)&&e.y-e.r<q.y+1.85))return fail('Someone is in the way')
     if(Object.values(w.logs).some(q=>distance(e,q)<e.r+1&&Math.abs(q.y-e.y)<e.r))return fail('Clear the log before banking the earth')
    }
    if(townSites.some(b=>inside(b,e,e.r)&&e.y+e.r>t.height(b.x,b.z)-3))return fail('Protected foundation')
    if(this.edits.length>=32768)return fail('Excavation limit reached')
    if(t.edit(e)){
     this.edits.push(e)
     if(fill)s.stone--
     else{
      p.spoil=(p.spoil||0)+spoilFor(stroke,width)
      if(p.spoil>=8){s.stone++;p.spoil-=8}
      skill(p,'mining')
      if(p.skills.mining%3===0&&stroke===2&&e.r>=1)s.ore++
     }
     this.emit({type:'cut',e,id:p.id,index:this.edits.length})
     if(fill===w.route&&Math.abs(e.x)<41&&Math.abs(e.z)<13&&e.y-e.r<1.5&&e.y+e.r>-.75){
      const open=passage(t)
      if(open!==w.route){
       w.route=open
       if(open)this.msg('The Narrows opened  ·  A new waterway','success')
       else this.msg('The Narrows closed  ·  Skiffs must go around','toll')
      }
     }
    }
    return
   }
   if(k==='hammer'){
    const b=w.builds.find(b=>!b.done&&inside(b,p,3))
    if(!b)return fail('Plan a building with B, then work beside it')
    this.work(b,p);return
   }
   if(k==='axe'){
    const log=aimLog(w,p,t)
    if(log){
     if(w.time-log.at<settleTime)return
     log.hits+=p.gear.axe?2:1
     this.emit({type:'impact',pos:log,sound:log.hits>=2?'split':'chop'})
     if(log.hits>=2){
      const amount=log.wood+(p.perks.logger?6:0)
      s.wood+=amount;skill(p,'logging')
      delete w.logs[log.id]
      this.msg('+'+amount+' timber  ·  Log split','',p.id)
     }
     return
    }
   }
   const n=aimNode(p,this.nodes,w,t)
   if(!n)return fail('Move closer and face a resource')
   if(n.type!=='berry'&&k!==(n.type==='pine'?'axe':'pick'))return fail(reach(p,n.type==='pine'?'axe':'pick'))
   if(k==='lantern')return
   this.harvest(n,p)
  }else if(a.type==='plan'){
   if(!known(plans,a.kind)||!finite(a.x,a.z,a.r))return
   const b={id:w.serial+1,kind:a.kind,x:Math.round(a.x*2)/2,z:Math.round(a.z*2)/2,r:Math.abs(Math.round(a.r))%4,owner:p.id,paid:{},count:0,done:false}
   if(a.trestle===true){
    b.trestle=true
    b.rise=finite(a.rise)?Math.max(0,Math.min(16,Math.round(a.rise))):0
   }
   tieFloor(b,w.builds,a.tie)
   const err=placeError(w,b,t)
   if(err)return fail(err)
   if([...this.active.values()].some(u=>inside(b,u,.4)))return fail('Someone is standing there')
   const {error,cost,...site}=footing(b,t,plans[b.kind])
   if(error)return fail(error)
   Object.assign(b,site)
   if(b.trestle)b.cost=cost
   b.total=Object.values(cost).reduce((a,b)=>a+b,0)
   for(const n of this.nodes)if(!w.felled[n.id]&&inside(b,n,.15))w.felled[n.id]=-1
   w.serial++;w.builds.push(b);this.msg(plans[b.kind].name+' planned  ·  '+p.name,'build')
  }else if(a.type==='salvage'){
   const i=w.builds.findIndex(b=>b.id===a.id&&b.done)
   if(i<0)return
   const b=w.builds[i]
   if(b.furniture?.length)return fail('Pack up your furnishings before dismantling')
   if(b.owner!==p.id)return fail('Only the original builder can dismantle it')
   if(b.kind==='cottage'&&w.guild&&w.builds.filter(j=>j.kind==='cottage'&&j.done).length===1)return fail('Build another hall for the guild first')
   if(b.kind==='beacon'&&w.lit)return fail('The harbour light protects this passage')
   if(w.raid)return fail('Defend your home before dismantling')
   if([...this.active.values()].some(q=>inside(b,q,.15)))return fail('Clear the building before dismantling')
   w.builds.splice(i,1)
   for(const [k,v] of Object.entries(b.paid))s[k]+=Math.ceil(v*.7)
   for(const n of this.nodes)if(inside(b,n,.15)&&w.felled[n.id]===-1)w.felled[n.id]=w.time+180
   return this.msg('Salvaged '+plans[b.kind].name+'  ·  Supplies returned','build')
  }else if(a.type==='cancel'||a.type==='priority'){
   const i=w.builds.findIndex(b=>b.id===a.id&&!b.done)
   if(i<0)return
   const [b]=w.builds.splice(i,1)
   if(a.type==='priority')w.builds.unshift(b)
   else{
    for(const k in b.paid)s[k]+=b.paid[k]
    for(const n of this.nodes)if(inside(b,n,.15)&&w.felled[n.id]===-1&&!w.builds.some(other=>inside(other,n,.15)))delete w.felled[n.id]
    this.msg('Plan withdrawn  ·  Materials returned','page')
   }
  }else if(a.type==='guild'){
   if(w.guild||!['boatwright','glass'].includes(a.guild)||!w.builds.some(b=>b.done&&b.kind==='cottage'&&inside(b,p,5)))return
   w.guild=a.guild;s.wood+=4;s.ore+=2
   if(w.guild==='glass')s.stone+=6
   this.msg((w.guild==='glass'?'Glassmakers':'Boatwrights')+' settled  ·  The other guild sailed north',w.guild)
  }else if(a.type==='craft'){
   const k=a.kind
   if(!known(crafts,k)||p.gear[k]||k==='order'&&p.gear.steel)return
   const forge=built(w,'smithy')||p.travel&&w.province.builds.some(b=>b.done&&b.kind==='smithy'&&distance(b,p.travel)<30)
   if(['steel','coat','order'].includes(k)&&!forge)return fail('Build a forge first')
   if(k==='steel'&&p.skills.mining<3)return fail('Reach mining rank 3')
   if(k==='glass'&&!w.trades&&w.guild!=='glass')return fail('Trade with the northern guild first')
   if(k==='drill'&&!forge&&p.skills.mining<3)return fail('Reach mining rank 3 or build a forge')
   if(!afford(s,crafts[k].cost))return fail('Insufficient supplies')
   if(k==='meal'&&p.hp>=100&&p.food>99)return fail('Already well fed')
   pay(s,crafts[k].cost)
   if(k==='meal'){p.hp=Math.min(100,p.hp+32);p.food=Math.min(100,p.food+46)}
   else{p.gear[k==='order'?'steel':k]=true;newItem(p,k);skill(p,'building')}
   this.msg(crafts[k].name+'  ·  '+p.name,k==='steel'||k==='order'?'steel':k==='meal'?'food':'build')
  }else if(a.type==='talent'){
   if(!known(talents,a.key)||p.perks[a.key])return
   const [name,,skill,rank]=talents[a.key]
   if(p.skills[skill]<rank)return fail('More practice required')
   p.perks[a.key]=true;this.msg('Learned  ·  '+name,'success',p.id)
  }else if(a.type==='boat'){
   if(p.depth>.08)return fail('Surface to board a skiff')
   p.depth=0;p.swim=false
   if(p.boat){
    const landing=skiffLanding(p),out=landing||this.room(p.x,p.z,3.6)
    if(!out)return fail('No headroom here  ·  Row on to a higher stretch')
    p.boat=false
    if(landing){
     p.mooring={x:p.x,z:p.z}
    }
    Object.assign(p,out)
   }else{
    const spot=slip(w,t,p)
    delete p.mooring
    if(!spot)return fail('Move closer to open water')
    Object.assign(p,spot,{boat:true,y:0})
   }
   this.relocate(p)
  }else if(a.type==='trade'){
   if(distance(p,destination)>7||!w.guild)return fail('Found a guild and visit the north landing')
   if(w.marketAt>w.time)return fail('The merchants are preparing the next cargo')
   if(w.trades&&s.wood<4)return fail('Bring four timber')
   if(w.trades)s.wood-=4
   s.gold+=(built(w,'keep')?2:1)*(w.route?16:12)+(w.found.charter?4:0);s.ore+=4;s.stone+=10;s.food+=3;s.wood+=w.trades?0:8
   w.trades++;w.marketAt=w.time+45
   this.msg('Charter secured  ·  Cargo received','trade')
   if(w.trades===1)w.attackAt=w.time+8
  }else if(a.type==='light'){
   if(!w.secured||(!p.gear.glass&&!w.found.light)||w.lit||!w.builds.some(b=>b.done&&b.kind==='beacon'&&inside(b,p,4)))return fail('Secure the route and fit a beacon lens')
   w.lit=true;this.msg('The free harbour  ·  Beacon kindled','victory')
  }
 }
 harvest(n,p){
  const {w}=this,s=w.stock
  const improved=n.type==='pine'&&p.gear.axe||n.type==='rock'&&p.wedge
  const points=(improved?2:1)+(n.type!=='berry'&&p.workshop?.tools>w.time?1:0)
  if(n.type==='rock'&&p.wedge)p.wedge--
  w.damage[n.id]=(w.damage[n.id]||0)+points
  if(n.type==='berry'){
   s.food++
   this.msg('+1 ration  ·  Wild berries','',p.id)
  }
  const hit=n.type==='rock'?'metal':n.type==='pine'?'chop':'pluck'
  const done=w.damage[n.id]>=(n.type==='berry'?3:n.type==='pine'?treeStrikes(n):rockStrikes(n))
  this.emit({type:'impact',pos:n,sound:done&&n.type==='pine'?'fall':done&&n.type==='rock'?'shatter':hit})
  if(!done)return
  w.felled[n.id]=w.time+(n.type==='berry'?75:240)
  delete w.damage[n.id]
  if(n.type==='pine'){
   w.logs[n.id]=fell(n,p,w,this.t)
   this.msg('Timber down  ·  Split the trunk with your axe','',p.id)
  }
  if(n.type==='rock'){const v=p.perks.mason?2:1;s.stone+=v*5;s.ore+=v*2;skill(p,'mining');this.msg('+'+v*5+' stone   +'+v*2+' iron','',p.id)}

 }
 work(b,helper,remote=false){
  if(b.done)return false
  const {w}=this,cost=b.cost||plans[b.kind].cost
  const needs=Object.keys(cost).filter(k=>(b.paid[k]||0)<cost[k])
  const k=needs.find(k=>w.stock[k]>0)
  b.short=k?'':needs[0]
  if(!k)return false
  w.stock[k]--;b.paid[k]=(b.paid[k]||0)+1;b.count++
  if(b.count===b.total){
   b.done=true
   const owner=Object.values(this.people).find(p=>p.id===b.owner)
   if(owner)skill(owner,'building',2)
   if(helper&&helper!==owner)skill(helper,'building')
   if(remote){
    shelterCrew(this,b)
    const home=holdAt(this.w.province,b.x,b.z)
    this.msg(plans[b.kind].name+(home?' finished in '+home.name:' raised near '+this.atlas.nearest(b.x,b.z).name),'success')
    return true
   }
   for(const p of Object.values(this.people))if(inside(b,p)){
    if(!pieces[b.kind]&&p.y>b.y-3)p.clearBuild=b.id
    if(this.active.has(p.id))this.clearSite(p)
   }
   this.msg(plans[b.kind].name+' complete',b.kind==='cottage'&&!w.guild?'home':'success')
  }
  return true
 }
 strike(e,p,n){
  if(e.hp<=0)return
  e.hp-=n;e.flash=this.w.time+.18
  this.emit({type:'impact',pos:e,sound:'hit'})
  if(e.hp<=0){this.w.stock.gold+=3;skill(p,'fighting');this.msg((e.name||'Raider')+' defeated  ·  +3 crowns','coin')}
 }
 raidSpot(home,side){
  const {w,t}=this
  // Try the usual approach, then work around cliffs, water and occupied sites.
  for(let r=Math.hypot(5,4);r<22;r+=2)for(let i=0;i<24;i++){
   const a=Math.atan2(-4,5)+i*Math.PI/12
   const x=home.x+side*r*Math.cos(a),z=home.z+r*Math.sin(a),y=t.height(x,z)
   if(Math.abs(x)>67||Math.abs(z)>67||y<.1||Math.abs(y-home.y)>2.8)continue
   if(w.builds.some(b=>inside(b,{x,z},.6))||w.enemies.some(e=>distance(e,{x,z})<1.5))continue
   return {x,y,z}
  }
  return {...spawn,y:t.height(spawn.x,spawn.z)}
 }
 tick(){
  const {w,t}=this,players=localCrew(this)
  // Nobody may stop the clock on a ship that is already going down.
  const going=[...this.active.values()].some(p=>p.ship?.active&&p.ship.hp<=0)
  if(!this.active.size||!going&&[...this.active.keys()].every(id=>this.still.has(id)))return
  if(this.active.size===1&&!going){
   const p=this.active.values().next().value
   if(p.ship?.active&&!p.travel&&this.helms.get(p.id)?.paused)return
  }
  const prev=w.time
  w.time=Math.round((w.time+stepTime)*10)/10
  const now=w.time
  for(const part of [tickSoar,tickNavy,tickRealm,workOutposts,tickHolds,tickSteamers,tickBoarders,tickMarches,tickAngling,tickFlights,tickCards,tickPlaces,tickManitou,tickDrift,tickRaces,tickArchery,tickThieves,tickSkies,tickTunes,tickFallen,tickDoing])this.safe(part.name,()=>part(this))
  if(Math.floor(prev*1.5)!==Math.floor(now*1.5)){
   let crews=1+w.builds.filter(b=>b.done&&b.kind==='cottage').length
   for(const b of w.builds)if(!b.done&&crews&&this.work(b)){
    crews--
    if(!b.done&&Object.values(this.people).some(p=>p.id===b.owner&&p.perks.artisan))this.work(b)
   }
  }
  if(Math.floor(prev)!==Math.floor(now)){
   for(const p of players){
    // Whoever is stuck in the ground, however that came about, is dug out.
    if(!p.boat&&t.solid(p.x,p.y+1.48,p.z)&&t.solid(p.x,p.y+1.62,p.z)){
     const n=(this.buried.get(p.id)||0)+1;this.buried.set(p.id,n)
     if(n>2){this.buried.delete(p.id);const q=this.room(p.x,p.z,7);if(q){Object.assign(p,q);this.relocate(p)}else this.rescue(p)}
    }else this.buried.delete(p.id)
    p.food=Math.max(0,p.food-.14)
    if(p.food<=0&&p.hp>10)p.hp=Math.max(10,p.hp-1)
    if(p.food>65&&!w.raid&&!p.down)p.hp=Math.min(100,p.hp+1)
   }
   for(const id in w.felled)if(!this.nodes[id]||!w.logs[id]&&w.felled[id]>0&&w.felled[id]<=now&&!w.builds.some(b=>inside(b,this.nodes[id],.3)))delete w.felled[id]
  }
  const home=built(w,'cottage')
  if(!players.length){tickGuilds(this);return}
  if(w.attackAt&&now>=w.attackAt&&home){
   w.raid=true;w.attackAt=0;this.msg('Raiders are moving on the hall','warning')
   for(const i of [-1,1]){
    w.enemies.push({id:++w.serial,...this.raidSpot(home,i),hp:80,raid:true,next:now+3,wind:0})
   }
  }
  tickCombat(this)
  for(const e of w.enemies){
   if(e.hp<=0||e.wild)continue
   if(home&&(t.height(e.x,e.z)<-.5||w.builds.some(b=>b.done&&structureCollision(b,e)))){
    Object.assign(e,this.raidSpot(home,e.x<home.x?-1:1),{wind:0,next:now+3})
   }
   const p=players.sort((a,b)=>!!a.down-!!b.down||distance(a,e)-distance(b,e))[0],d=distance(p,e)
   if(p.down)continue
   if(now>=e.next&&d<2.6&&Math.abs(p.y-e.y)<3){
    if(!e.wind||this.targets.get(e.id)!==p.id){
     this.targets.set(e.id,p.id)
     e.wind=now+.8
    }
    if(now>=e.wind){
     raidDefend(this,p,e)
     e.next=now+1.35;e.wind=0
    }
   }else{
    e.wind=0
    if(d<16&&d>1.6){
     const x=e.x+(p.x-e.x)/d*.205,z=e.z+(p.z-e.z)/d*.205,y=t.height(x,z)
     if(y>-.5&&Math.abs(y-e.y)<1.1&&!w.builds.some(b=>b.done&&structureCollision(b,{x,y,z})))Object.assign(e,{x,y,z})
    }
    // They have to stand at the woodpile to take from it, and can only carry so much.
    if(d>16&&now>=e.next&&w.stock.wood>0&&(e.loot||0)<4&&w.builds.some(b=>b.done&&distance(b,e)<9)){w.stock.wood--;e.loot=(e.loot||0)+1;e.next=now+18;this.msg('A raider is at the woodpile  ·  Timber −1','toll')}
   }
   if(Number.isInteger(now)&&w.builds.some(b=>b.done&&b.kind==='watchtower'&&distance(e,b)<18))this.strike(e,p,7)
  }
  w.enemies=w.enemies.filter(e=>e.hp>0)
  if(w.raid&&!w.enemies.some(e=>e.raid)){this.targets.clear();w.raid=false;w.secured=true;this.msg('The road is safe  ·  Light the harbour','success')}
  tickGuilds(this)
 }
}
