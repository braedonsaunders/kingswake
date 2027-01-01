import {pullUp,portOf} from './navy.js'
import {World} from './world.js'
import {checkIce} from './ice.js'
import {watchLake} from './iceLock.js'
import {yearStartFor} from '../shared/season.js'
import {iceHeight} from '../shared/ice.js'
import {freezeWatch} from '../shared/iceLock.js'
import {ahead} from '../shared/transport.js'
import {ownId,launch} from '../shared/skiffs.js'
import {storyStart,jobById,emptyJobs,allJobs,readJob,stepTarget} from '../shared/jobs.js'
import {dens,bell} from '../shared/greatBeasts.js'
import {regionTier} from '../shared/ladder.js'
import {armour} from '../shared/armour.js'

export const starts=new Map()
function card(group,id,title,line,minutes,options={}){
 starts.set(id,{id,group,title,line,minutes,picture:id,...options})
}
const beginning='The beginning',winter='Winter on the lake'
card(beginning,'july','Shanty Bay in July','Make a character and look for the missing villagers.',15,{opening:true})
card(beginning,'january','Shanty Bay in January','Start with a canoe in the snow.',15,{opening:true,month:1})
card(winter,'ice','Deep winter','Fish through the hut floor or sail a Runner Skiff.',10,{month:1,time:680,place:camp})
card(winter,'freeze','Freeze-up','Watch the November ice come in from Still Water.',5,{month:11,day:12,place:pier})
card(winter,'thaw','The thaw','Look for open water at the end of March.',5,{month:3,day:12,place:pier})

function pier(world,p){
 equip(p,3,'fur')
 p.travel=null
 world.action(p,{type:'expedition',op:'land',port:'west'})
}
function stand(world,p,x,z,y=world.atlas.height(x,z),yaw=0){
 p.travel={x,y,z,yaw,pitch:0,steps:0};p.district='';p.atYard=false
}
function camp(world,p,i){
 equip(p,3,'fur')
 const {w,atlas}=world,v=w.province
 if(!i){
  stand(world,p,-21760,400,iceHeight)
  p.workshop={runner3:1,plainHut:1}
  const act=(op,id)=>world.action(p,{type:'transport',op,id,tier:3})
  act('launch')
  const rig=Object.values(v.vehicles).find(o=>o.kind==='runner')
  act('hitch',rig.id)
  Object.assign(p.travel,ahead(rig,0,2))
  act('bolt',rig.id)
  if(!rig.hut?.bolted)throw Error('Cannot set up camp')
  // Put the hands through the ordinary last watch, so the ship has a
  // tent, winter orders and the same ice-out date as the rest of the bay.
  const s=p.ship
  Object.assign(s,{active:true,x:rig.x+19,z:rig.z-9,yaw:0})
  s.freezeWatch={...freezeWatch(atlas,w,s),stay:true}
  p.travel=null;world.staying=new Set([s]);watchLake(world)
  if(!s.winterCamp)throw Error('Cannot freeze the ship in')
 }
 const hut=Object.values(v.vehicles).find(o=>o.hut?.bolted).hut
 stand(world,p,hut.x+(i%2)*.73,hut.z+.69+Math.floor(i/2)*1.6,iceHeight)
}
function equip(p,tier,make='mail'){
 p.skills.fighting=4
 Object.assign(p.gear,{bow:tier,maul:tier,steel:tier,spear:tier})
 p.belt[5]='bow';p.belt[6]='maul'
 for(const [name,a] of Object.entries(armour))if(a.make===make){
  p.gear[name]=tier;p.worn[a.at]=name
 }
}
function track(p,id,s=0){
 p.jobs.open[id]={s,b:[],n:0};p.jobs.track=id;p.jobs.rev++
}
function story(world,p,until){
 p.jobs={...emptyJobs(),westWaters:1}
 for(let j=storyStart();j;j=jobById(j.next)){
  if(j.id===until){track(p,j.id);break}
  p.jobs.done[j.id]=1
  for(const step of j.steps)if(step.beast){
   const key=dens[step.beast].gift
   ;(p.gifts??={})[key]={at:world.w.time};p.blood=key
  }
 }
 if(p.jobs.done['shanty.cut'])Object.assign(p,{awakened:true,will:100,spell:'light',focus:'hand'})
 if(p.jobs.done['still.boat']){
  delete p.shipless;delete p.gear.skiff;delete world.w.province.skiffs[ownId(p)]
  p.ship.total=1
 }
 if(p.jobs.done['oak.stone'])p.jobs.warren=true
}
// Use the ordinary landing. Each invited hand starts beside the first
// speaker, with the same journal and their own boat and colours.
for(const [id,title,chapter,port,tier,line] of [
 ['chapter3','III · What the drum left out','thorn.oars','thorn',4,'Meet Lord Thorn in Tusk Water. Count the hired oars.'],
 ['chapter4','IV · A good lie','lamp.glass','lamp',6,'Ask Els at Stone Keel about the missing lights.'],
 ['chapter5','V · Who let go first','ash.nail','ash',8,'Take Old Kitto’s bet at Ashen Spit. Follow the iron ship east.']
])card('Main story',id,title,line,50,{chapter,port,tier,place:chapterStart,time:560})

function chapterStart(world,p,i,{port,tier}){
 equip(p,tier)
 p.jobs.flags=['elf']
 pullUp(world,p.ship,portOf(world,port))
 p.travel=null
 world.action(p,{type:'expedition',op:'land',port})
}
function hunt(world,p,i,{id}){
 const {w}=world,h=dens[id],row=h.water&&!h.bell
 const job=allJobs().find(j=>j.steps.some(s=>s.beast===id))
 let at=h
 if(job){
  track(p,job.id,job.steps.findIndex(s=>s.beast===id))
  at=stepTarget(readJob(job.id,p.jobs),w.time,w,p.id)
 }
 if(h.ice)at=w.province.barrow
 if(h.bell)at=bell
 const x=at.x+i*1.7+(id==='quarrywarden'?4:0),z=at.z+(h.bell?2:h.fog?1:row?21:14)
 stand(world,p,x,z,h.ice?iceHeight:undefined)
 if(row){
  const key=ownId(p)
  w.province.skiffs[key]={...launch(x,z,0),at:w.time}
  Object.assign(p.travel,{row:key,seat:0,y:-.5})
 }
 if(h.bell)Object.assign(p.travel,{swim:true,y:-.59,depth:0})
 if(h.fog)p.tool='hands'
 if(id==='borrower'){track(p,'haddo.light',1);p.gear.bow=1;p.belt[5]='bow';return}
 const tier=({longcarry:5,galebreaker:7,ironjaw:9,cinderback:10,hollowking:15,frostking:15}[id]||regionTier(h.x,h.z))-1
 equip(p,Math.max(1,tier),h.ice?'warden':'mail')
}
for(const [id,time,line,chapter] of [
 ['borrower',1440,'Cast Light on the long shadow at Haddo.','haddo.light'],
 ['redthroat',1300,'Meet the pack in the grove at nightfall.','oak.stone'],
 ['frostking',510,'Face the king at the frozen ferry.','crown.keys']
])card('Great beasts',id,dens[id].name,line,5,{month:dens[id].ice?1:7,time,chapter,place:hunt})

export function placePlayer(world,p,i,point){
 if(point.opening)return
 const fifth=point.chapter==='ash.nail'
 story(world,p,fifth?'white.stair':point.chapter||'oak.stone')
 if(fifth)track(p,point.chapter)
 p.gold=80;Object.assign(p.goods,{food:8,bannock:3,salve:2})
 point.place(world,p,i,point)
}
export function buildStart(point,people,emit){
 const world=new World(null,emit),{w}=world
 w.time=point.time??480
 w.yearStart=yearStartFor(w.time,point.month||7,point.day||9)
 checkIce(world)
 for(const [i,{key,name,look}] of people.entries()){
  const p=world.add(key,name)
  if(look)p.look=look
  placePlayer(world,p,i,point)
 }
 return world
}
