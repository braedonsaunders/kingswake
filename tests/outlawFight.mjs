import {setRank} from '../shared/growth.js'
// Two players in turn, same ground. Foot movement checks the shared walk
// collision, the lake decides range, shots, alarm, parries, wounds and loot.
import {World} from './sailors.js'
import {tickMarches} from '../server/marches.js'
import {waypoint} from '../server/outlaws.js'
import {visible} from '../server/combat.js'
import {hideouts,byRoad} from '../shared/marches.js'
import {campPoint} from '../shared/combat.js'
import {campSite} from '../shared/outlaws.js'
import {walkable} from '../shared/lakeside.js'
import {distance} from '../shared/rules.js'
import {ports} from '../shared/harbors.js'
const {sin,cos,atan2}=Math
if(!hideouts.length){
 const c=campSite(['test',0,'Test','Trial','Cloth','cloth','bandit outrider bandit',[],[[1,4,0,6],[5,2,6,4]]],[-20842,-1263,-.7211,10],ports)
 hideouts.push(c);byRoad.set(c.id,c)
}
function run(c,armed){
 const world=new World(),p=world.add('test','Traveller'),a=world.marches,v=a.w
 world.w.time=700
 const start=campPoint(c,0,c.kind==='toll'?25:c.radius+8),q=p.travel={...start,yaw:-c.facing,pitch:0,steps:0,y:a.t.height(start.x,start.z)}
 p.district='';p.tool='sword';p.stamina=100
 if(armed){
  Object.assign(p.gear,{steel:2,pistol:2});setRank(p,'oneHanded',75)
  if(c.size===2){
   p.worn={head:'helm',body:'coat',hands:'plates',feet:'greaves'}
   for(const k of Object.values(p.worn))p.gear[k]=1
  }
  p.loaded={pistol:c.size===2?6:5};p.goods.ammo=24
 }
 const step=()=>{world.w.time=+(world.w.time+.1).toFixed(2);tickMarches(world)}
 const act=move=>world.action(p,{type:'combat',move,seed:341})
 step()
 const state=v.encounters[c.id]
 if(!state.spawned)throw Error('No garrison at '+c.id)
 let count=0,next=0
 for(let t=0;t<1750&&p.hp>0&&!p.down&&!state.looted&&distance(q,c)<100;t++){
  const near=v.enemies.filter(e=>!e.fled&&e.hp&&e.group===c.id).sort((l,r)=>distance(q,l)-distance(q,r))
  count=Math.max(count,near.length)
  const foe=near.find(e=>e.id===state.runner&&!state.rang&&distance(e,q)<5)||near[0]
  const target=foe||campPoint(c,...(c.chest||[-.94,.28]))
  const d=distance(q,target),now=v.time
  q.yaw=atan2(target.x-q.x,q.z-target.z)
  p.guard=!!(foe?.wind>now&&foe.wind-now<.28&&foe.move!=='shot')
  const shot=armed&&foe&&p.loaded.pistol&&d>3.4&&visible(a,q,foe)
  if(shot){
   p.tool='pistol';p.aim=true;q.pitch=atan2(foe.y-q.y-.31,d)
   if(t>=next){act('attack');next=t+7}
  }else{
   p.aim=false;p.tool='sword';q.pitch=-.14
   if(d>1.84||Math.abs(q.y-target.y)>1.7){
    const to=waypoint(q,c,target)
    const angle=atan2(to.x-q.x,q.z-to.z)
    for(const turn of [0,.6,-.6,1.24,-1.24,1.7]){
     const x=q.x+.36*sin(angle+turn),z=q.z-.36*cos(angle+turn)
     if(!walkable(a.t,q,x,z,v))continue
     Object.assign(q,{x,z});break
    }
   }
   if(foe&&d<2.4&&t>=next&&!p.guard&&(!foe.wind||foe.wind-now>.6)){
    const high=foe.guard&&p.stamina>=26
    act(high?'heavy':'attack');next=t+(high?10:6)
   }
  }
  step()
 }
 console.log(c.kind,armed?'equipped':'starter',state.looted?'looted':state.cleared?'cleared':p.down||distance(q,c)>100||p.hp<=0?'defeated':'withdrew',Math.round(v.time-700)+'s',count+' seen',state.rang?'bell':'quiet',v.loot?.length||0,'bodies')
}
for(const c of hideouts)if(!process.argv[2]||process.argv.slice(2).includes(c.kind))for(const armed of [false,true])run(c,armed)
