import {setRank} from '../shared/growth.js'
// node tests/tideJourney.mjs. One veteran, one lake, no cut between acts.
// FROM=stair TO=mould, for example, isolates a stretch during development.
// Only the starting inventory, clock and completed chapters are fixtures.
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {huntPlan} from './greatHunts.mjs'
import {armour} from '../shared/armour.js'
import {BEST} from '../shared/ladder.js'
import {quests} from '../shared/orders/tidecallers.js'
import {stepTarget,readJob} from '../shared/jobs.js'
import {siteById,toWorld} from '../shared/sites.js'
import {walkable} from '../shared/lakeside.js'
import {ownId,floats,rowingPace} from '../shared/skiffs.js'
import {distance} from '../shared/rules.js'
import {dens,bell} from '../shared/greatBeasts.js'
import {fogAt} from '../shared/fog.js'
import {isNight} from '../shared/talk.js'
import {casting} from '../shared/spells.js'

const {sin,cos,atan2,min,max,round}=Math
const pool='still-pool',reef='reef-salvagers',keel='stop-barge-keel',lens='stop-lighthouse-lens'
const camp='herbarium-camp',rock='the-warm-rock',grove='listening-stone',pipes='stop-stump-organ',black='black-pool',tower='inland-light'
const xy=(x,z)=>({x,z}),at=(s,x,z)=>toWorld(siteById.get(s),x,z)
const bearing=(q,a)=>atan2(a.x-q.x,q.z-a.z)
const by=(q,yaw,d)=>xy(q.x+d*sin(yaw),q.z-d*cos(yaw))
const choices={thumb:1,wick:1,stop:0,press:0,nail:0,yards:1,walkers:0,other:1,coat:0,linen:1,plait:0}
const chapters=quests.map(j=>j.id.slice(5))
const from=chapters.indexOf(process.env.FROM||'kettle'),to=chapters.indexOf(process.env.TO||'plait')
assert.ok(from>=0&&from<=to)
const notices=[]
const world=new World(null,m=>{
 if(m.type==='notice'||m.correction){if(notices.length>=6)notices.shift();notices.push(m.text||m.correction)}
})
const {w,atlas}=world,v=w.province,p=world.add('reed','Rowan')
const start=from?at(pool,0,-4):at(reef,3,4)
w.time=1505
p.travel={...start,y:from?siteById.get(pool).y:atlas.height(start.x,start.z),steps:0,yaw:0,pitch:0}
p.district=''
setRank(p,'oneHanded',30)
Object.assign(p.gear,{skiff:1,bow:BEST,maul:BEST,steel:BEST,spear:BEST})
for(const [k,a] of Object.entries(armour))if(a.make==='parade'){p.gear[k]=BEST;p.worn[a.at]=k}
Object.assign(p.goods,{trailbread:65,dressing:24})
p.will=100;p.awakened=true;p.focus='hand';p.spell='light'
const act=a=>world.action(p,a)
const job=(op,id,choice)=>act({type:'job',op,id,choice,rev:p.jobs.rev})
job('joinOrder','tidecallers')
if(from){
 p.jobs.orders.tidecallers.standing=from
 for(const j of quests.slice(0,from))p.jobs.done[j.id]={e:j.steps.at(-1).options?.[choices[j.id.slice(5)]]?.end}
}
let previous=xy(start.x,start.z),id,ticks=0,foot=0,water=0,swim=0,low=100
const state=()=>readJob(id,p.jobs)
const target=()=>stepTarget(state(),w.time,w,p.id)
const mark=()=>[p.travel?.x,p.travel?.y,p.travel?.z].map(n=>n?.toFixed(1)).join(' ')
const report=(...s)=>console.log(ticks,'ticks',round(foot+water+swim)+'m',mark(),round(p.hp)+'hp',...s)
function tick(n=1){
 while(n-->0){
  const a=previous,mode=p.travel.row?'row':p.travel.swim?'swim':'foot'
  world.tick()
  ticks++
  assert.ok(p.travel&&!p.down&&p.hp>0,'lost traveller')
  const d=distance(a,p.travel);previous=xy(p.travel.x,p.travel.z)
  assert.ok(d<12,'lost the route at '+mark())
  if(mode==='row')water+=d
  else if(mode==='swim')swim+=d
  else foot+=d
  low=min(low,p.hp)
  if(ticks%20===0){
   if(p.food<38)act({type:'use',kind:'trailbread'})
   else if(p.hp<65)act({type:'use',kind:'dressing'})
  }
 }
}
function until(fn,limit=800){
 while(!fn()&&limit-->0)tick()
 assert.ok(fn(),'timeout '+fn)
}
const move=(to,yaw=bearing(p.travel,to),pitch=0,depth=0,tool='hands')=>act({type:'expedition',op:'move',...to,yaw,pitch,depth,tool})
const skiff=(op,rest={})=>act({type:'skiff',op,...rest})
const boat=()=>v.skiffs?.[p.travel.row]
function launch(yaw){
 const q=p.travel
 move(xy(q.x,q.z),yaw)
 skiff('launch')
 const id=ownId(p),b=v.skiffs?.[id]
 if(!b||distance(q,b)>7)return false
 for(let i=0;i<22&&!boat();i++){
  skiff('take',{id})
  if(boat())return true
  const a=by(q,bearing(q,b),.22)
  if(!walkable(atlas,{...q},a.x,a.z,v))break
  move(a);tick()
 }
 return false
}
function leave(yaw){
 skiff('leave',{yaw});tick()
 assert.ok(!boat())
}
function probe(q,a){
 const r={...q,depth:0}
 if(!walkable(atlas,r,a.x,a.z,v)||r.fall||q.y-r.y>2.3)return
 return r
}
// Find a way round a rock, a pier or a steep bank. Keep the same footing
// test as the client, including swimmer height when coming ashore.
function detour(q,goal,r){
 const open=[{q,path:[],cost:0}],seen=new Set()
 const d=distance(q,goal),yaw=bearing(q,goal)
 for(let i=0;open.length&&i<13000;i++){
  const node=open.pop(),o=node.q
  if(distance(o,goal)<r||distance(o,goal)<d-2.1)return node.path
  for(let k=0;k<8;k++){
   const a=by(o,yaw+k*Math.PI/4,o.swim?.24:.41)
   const key=round(a.x*3)+','+round(a.z*3)
   if(seen.has(key))continue
   const b=probe(o,a)
   if(!b)continue
   seen.add(key)
   const cost=node.path.length*.32+distance(a,goal)
   let lo=0,hi=open.length
   while(hi>lo){const mid=(lo+hi)>>1;if(open[mid].cost>cost)lo=mid+1;else hi=mid}
   open.splice(lo,0,{q:b,cost,path:[...node.path,a]})
  }
 }
 throw Error('blocked to '+JSON.stringify(xy(goal.x,goal.z)))
}
function go(goal,r=.4,afloat=false){
 const s=siteById.get(pool),inside=q=>Math.abs(q.x-s.x)<12&&Math.abs(q.z-s.z)<9
 if(inside(p.travel)!==inside(goal)){
  const porch=at(pool,-25,-5),door=at(pool,-10,-5)
  if(inside(goal)){march(porch,.4);march(door,.4)}
  else{march(door,.4);march(porch,.4)}
 }
 march(goal,r,afloat)
}
function march(goal,r,afloat=false){
 const travel=distance(p.travel,goal)>60
 let last=Infinity,stuck=0,queue=[],tried=0
 for(let i=0;i<260000;i++){
  const q=p.travel,d=distance(q,goal),yaw=bearing(q,goal)
  // Follow the speaker's rounds once in sight, even after a long crossing.
  if(goal.personKey&&d<30&&i%12===0&&distance(goal,target())>1.5)return
  if(d<=r){
   if(!boat()||afloat)return
   leave(yaw);continue
  }
  if(d<last-.2){stuck=0;last=d}
  if(stuck++>160)throw Error('no progress to '+JSON.stringify(xy(goal.x,goal.z)))
  if(boat()){
   const b=boat(),v=9*rowingPace(b,yaw),a=by(b,yaw,min(d,v*.1))
   if((!afloat&&d<4)||!floats(atlas,world.w.province,{...a,yaw,y:0})){
    leave(yaw);tried=i+25;continue
   }
   if(b.bilge>26)skiff('bail')
   skiff('move',{...a,v,yaw,look:yaw,l:1,r:1,pitch:-.1})
   tick();continue
  }
  if(travel&&!queue.length&&i>=tried&&!q.swim&&q.y<1.5&&d>28){
   tried=i+4
   const a=by(q,yaw,4),b=by(q,yaw,20)
   if(atlas.height(a.x,a.z)<-.16&&atlas.height(b.x,b.z)<-.5&&launch(yaw))continue
  }
  const a=queue.shift()||by(q,yaw,min(d,q.swim?.23:.44))
  if(!probe(q,a)){
   if(d<r+.35)return
   queue=detour(q,goal,r)
   continue
  }
  move(a);tick()
 }
 throw Error('route too long')
}
const here=(s,x,z,r=.24)=>go(at(s,x,z),r)
function talk(op='step',choice){
 for(let i=0;i<12;i++){
  go(target(),1.65)
  if(distance(target(),p.travel)<2.3)break
 }
 job(op,id,choice);tick(3)
}
function cast(key,to,y=atlas.height(to.x,to.z),pitch,n=24){
 until(()=>p.will>=casting(p,key,'hand').cost&&!(p.nextCast>w.time))
 const q=p.travel
 move(xy(q.x,q.z),bearing(q,to),pitch??atan2(y-q.y-1.52,distance(q,to)))
 act({type:'magic',choose:key,focus:'hand'})
 act({type:'magic'})
 assert.ok(p.cast,'start '+key)
 tick(n)
}
const use=(site,key)=>{act({type:'site',site,mark:'do.'+key});tick(4)}
const release=()=>act({type:'magic',stitch:'release',item:''})
function dive(){
 go(target(),.7)
 for(let i=1;i<=24;i++){
  const q=p.travel
  move(xy(q.x,q.z),q.yaw,-.6,min(i,24-i)*.14)
  tick()
 }
}
function hunt(kind){
 const h=dens[kind],key='den:'+kind+'/0',plan=huntPlan(kind,w)
 if(h.bell){
  go(bell,1.1)
  until(()=>isNight(w.time)&&fogAt(w.time,h.x,h.z).inside>=.42,120000)
 }else if(h.water){
  go(xy(15382,-1329));go(h,24,true)
  assert.ok(boat(),'need a skiff')
 }else go(h,12)
 report('hunt',h.name)
 const step=state().index
 let startHp,lowest=p.hp
 for(let i=0;i<5000&&step===state().index;i++){
  const e=v.tracks[key]
  startHp??=e?.hp
  lowest=min(lowest,p.hp)
  const packet=plan(p,0,i,e)
  // Circle clear of the marked needles and silk until the strike lands.
  if(kind==='pineweaver'&&e){
   const q=p.travel,a=packet[0]
   if(e.aim&&e.wind>w.time){
    const side=bearing(e.aim,e)+(e.move==='pin'?1:-1)*Math.PI/2
    const edge=by(e.aim,side,2.3)
    const next=by(q,bearing(q,edge),min(.41,distance(q,edge)))
    Object.assign(a,probe(q,next)?next:xy(q.x,q.z))
   }
  }
  tick();packet.forEach(act)
 }
 assert.ok(state().index>step,kind)
 report(h.name,'won',startHp,'hp, low',round(lowest))
 if(boat())leave(bearing(p.travel,target()))
}
function guards(){
 const s=state().index
 here(keel,8,19)
 for(let i=0;i<1500&&s===state().index;i++){
  const q=p.travel
  const e=v.enemies.filter(e=>e.hp>0&&e.jobSpawn?.jobId===id).sort((a,b)=>distance(a,q)-distance(b,q))[0]
  if(e){
   const yaw=bearing(q,e),d=distance(q,e)
   const a=by(q,yaw,min(.4,max(0,d-1.75)))
   move(probe(q,a)?a:xy(q.x,q.z),yaw,0,0,'sword')
   if(i%6===0&&d<2.75)act({type:'combat',move:'attack'})
  }
  tick()
 }
 assert.ok(state().index>s,'guards')
 report('three clamp guards defeated')
}
const Y=s=>siteById.get(s).y
const nail=xy(-20511,-7411),bank=xy(1480,5616)
function lesson(rite){
 switch(id.slice(5)+'.'+rite){
  case 'kettle.light':here(reef,3,4.6);return cast('light',at(reef,3,1))
  case 'crossing.light':here(pool,-49,-40);return cast('light',at(pool,-63,-40),0,-.19)
  case 'crossing.carry':here(pool,-49,-21);return cast('light',at(pool,-51,-21),0,-1.1)
  case 'crossing.window':return here(pool,-50,-13)
  case 'thumb.light':here(keel,0,20);return cast('light',at(keel,0,24))
  case 'thumb.frost':here(keel,0,23);return cast('frost',at(keel,0,30),0)
  case 'thumb.plate':return here(keel,0,30)
  case 'wash.borrow':here(pool,-1,4);return cast('borrow',at(pool,-.89,6.6),Y(pool)+2.19)
  case 'wick.wick':here(lens,0,2);return use(lens,'trim-beacon')
  case 'wick.borrow':return cast('borrow',at(lens,0,0),.93)
  case 'wick.sound':here(lens,0,3);return cast('sound',at(lens,0,14),0)
  case 'stop.mend':case 'stop.relief':here(pool,0,-4.5);return cast(rite,at(pool,0,-2.46),Y(pool)+1.03)
  case 'stop.release':case 'plait.release':return release()
  case 'press.ember':here(camp,4,3.6);return cast('ember',at(camp,4,0),Y(camp)+1)
  case 'shoe.ember':here(rock,3,5);return cast('ember',at(rock,3.2,7.8),Y(rock)+.29)
  case 'shoe.frost':case 'shoe.hold':here(rock,0,-26);return cast(rite,at(rock,3,-29),0)
  case 'here.hush':here(grove,2,5);return cast('hush',at(grove,2,3),Y(grove)+.56)
  case 'here.listen':return here(grove,2,7)
  case 'nail.ember':case 'nail.pin':case 'nail.ground':
   go(xy(-20508,-7411),rite==='ember'?.65:2);return cast(rite==='ground'?'bolt':rite,nail,atlas.height(nail.x,nail.z)+.76)
  case 'yards.pipes':
   for(const m of siteById.get(pipes).marks.filter(m=>m.doing?.order)){
    here(pipes,m.doing.x,m.doing.z,.86)
    act({type:'site',site:pipes,mark:m.id});tick(6)
   }
   return
  case 'yards.hush':here(pipes,2,13);return cast('hush',at(pipes,4.45,12.6),Y(pipes)+1)
  case 'yards.yards':return here(pipes,2,59)
  case 'walkers.fire':case 'walkers.breakwater':go(xy(1484,5616));return cast(rite,bank)
  case 'reed.pin':case 'reed.run':here(pool,9,-5);return cast(rite,at(pool,rite==='pin'?8:10,-7.7),Y(pool)+1.34)
  case 'stair.sound':until(()=>!v.tracks['den:drowned/0']?.tide);go(xy(24204,-3290));return cast('sound',xy(24200,-3294),0)
  case 'stair.watch':
   go(xy(24204,-3290));until(()=>p.will>=90)
   cast('mend',xy(24206,-3290),.4)
   return cast('watch',xy(24203.1,-3290),.22)
  case 'other.sit':here(black,0,4.5);use(black,'sit-pool');return tick(115)
  case 'other.skim':here(black,1.6,9.2);return use(black,'skim-stone')
  case 'other.borrow':case 'other.shore':return cast(rite,at(black,1.6,rite==='borrow'?15:19),0)
  case 'coat.climb':here(tower,0,-.12);return use(tower,'ascend')
  case 'coat.ember':case 'coat.homeward':return cast(rite,at(tower,1.32,-1.55),Y(tower)+20.93)
  case 'coat.shutter':return use(tower,'flash-shutter')
  case 'tender.hush':
   here(keel,8,21);until(()=>isNight(w.time)&&w.time%2400<2274,24000)
   return cast('hush',at(keel,8,24),.52)
  case 'tender.board':return here(keel,8,26.5)
  case 'tender.unclasp':return cast('unclasp',at(keel,8,29),1.12)
  case 'linen.light':here(pool,4.4,4.5);return cast('light',at(pool,4.4,6.6),Y(pool)+2.3)
  case 'plait.relief':here(pool,-49,-40);until(()=>p.will>=96)
  // falls through
  case 'plait.pin':case 'plait.unclasp':return cast(rite,at(pool,-51,-41.62),rite==='pin'?1.28:1.99,undefined,16)
  default:throw Error(rite)
 }
}
try{
 console.log(new Date().toString(),'Rowan',chapters[from],'through',chapters[to])
 for(const name of chapters.slice(from,to+1)){
  id='tide.'+name
  report(id,state().job.title)
  if(state().offer)talk('accept')
  assert.ok(state().record,'accept '+id)
  while(!state().done){
   const {index,step:s}=state()
   report(id,index,s.rite||s.do)
   if(s.do==='slay')hunt(s.beast)
   else if(s.do==='clear')guards()
   else if(s.rite==='dive')dive()
   else if(s.rite)lesson(s.rite)
   else{
    if(name==='coat'&&p.travel.y>20)use(tower,'descend')
    talk('step',s.do==='choose'?choices[name]:undefined)
   }
   tick(2)
   assert.ok(state().done||state().index>index,'advance '+id+' '+index)
  }
  report('completed',id,state().end)
 }
 assert.equal(p.jobs.orders.tidecallers.standing,to+1)
 if(to===20)assert.equal(p.ship.officers.mage.name,'Kit Broom')
 console.log(new Date().toString(),{foot,water,swim,low,ticks,standing:p.jobs.orders.tidecallers.standing})
}catch(err){
 console.error(notices,p.travel,p.tool,p.will,p.food,state()?.step?.label)
 throw err
}
