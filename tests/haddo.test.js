import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from './sailors.js'
import {play} from './greatHunts.mjs'
import {dens,roosts,onHaddo} from '../shared/greatBeasts.js'
import {yearStartFor} from '../shared/season.js'
import {denSeason} from '../shared/encounters.js'
import {distance} from '../shared/rules.js'
import {nearbyGrove} from '../shared/grove.js'
import {reserveAt} from '../shared/reserves.js'
import {launch,ownId} from '../shared/skiffs.js'
import {hitAnimal} from '../server/hunt.js'
import {bloodAction,tickBlood,surveyDens} from '../server/greatBeasts.js'
import {tickField} from '../server/field.js'
import {decoy} from '../server/borrowedStep.js'
const den=dens.borrower,id='den:borrower/0'
function ridge(time=1440){
 const lake=new World(null,()=>{}),p=lake.add('hiker','Hiker'),w=lake.w,v=w.province
 w.time=time
 const x=den.x-4,z=den.z-3
 p.travel={x,z,y:lake.atlas.height(x,z),yaw:0,pitch:-1.15,steps:0}
 p.spell='light';p.awakened=true;p.will=100
 const tick=(n=1)=>{while(n-->0)lake.tick()}
 tick()
 return {lake,p,w,v,tick,e:v.tracks[id]}
}

test('Haddo follows the shore and wakes at dusk. Dawn leaves a fight alone.',()=>{
 const {lake,p,w,v,tick}=ridge(660)
 assert.ok(onHaddo(lake.atlas,den.x,den.z))
 assert.ok(!onHaddo(lake.atlas,-33564,2675))
 assert.ok(!v.tracks[id])
 w.time=1300;tick(8)
 assert.ok(!v.tracks[id])
 w.time=1440;tick(8)
 assert.ok(v.tracks[id]?.target)
 w.time=2340;surveyDens(lake.marches,[p.travel])
 assert.ok(v.tracks[id]?.target)
 p.travel.x=den.x+36;tick(9)
 assert.ok(!v.tracks[id])
 const january={time:1120,yearStart:yearStartFor(1120,1,6)}
 assert.ok(denSeason(lake.atlas,den,january.time,january))
})

test('the five forks are real trees on the high end of Haddo and the chase ends at the ridge',()=>{
 const {lake,p,v,tick,e}=ridge()
 const trees=nearbyGrove(lake.atlas,den.x,den.z,den.r)
 for(const o of roosts){
  assert.ok(trees.some(n=>n.id===o.id&&n.type==='tree'&&distance(o,n)<.01))
  assert.ok(!reserveAt(o.x,o.z)&&lake.atlas.height(o.x,o.z)>5)
 }
 tick(20)
 assert.equal(e.move,'longshadow');assert.ok(e.wind)
 p.travel.x=den.x+27
 tick(4)
 assert.ok(!e.target&&!e.wind&&!e.aim&&!e.arc)
 assert.ok(distance(e,den)<den.r)
 p.travel.x=den.x
 for(const kind of ['claim','cottage','harbour','wall']){
  v.builds=[{kind,x:den.x+(kind==='wall'?11:den.r+399),z:den.z}]
  surveyDens(lake.marches,[p.travel]);assert.ok(!v.tracks[id],kind)
 }
 v.builds=[];v.felled[roosts[0].id]=1
 surveyDens(lake.marches,[p.travel])
 const back=v.tracks[id]
 assert.ok(back&&back.y<9)
})
test('Light at the feet stops the fall, even one tick late. A visitor can return for the gift.',()=>{
 const {lake,p,w,v,tick,e}=ridge()
 tick(20)
 assert.ok(e.wind>w.time+1)
 lake.action(p,{type:'magic'})
 tick(9)
 assert.ok(e.open>w.time&&!e.wind&&!e.echo&&!e.arc)
 tick(17);assert.equal(p.hp,100)
 hitAnimal(lake.marches,e,p.travel,3000)
 assert.ok(p.gifts.borrowedstep)
 tick(130);assert.ok(!v.tracks[id])
 const other=lake.add('late','Late')
 other.travel={...p.travel}
 tick(7)
 assert.equal(v.tracks[id].hp,v.tracks[id].maxHp)
 assert.ok(!other.gifts?.borrowedstep)
})
for(const afloat of [false,true])test('Borrowed Step replays four seconds '+(afloat?'in a canoe':'on foot')+' and costs Will once',()=>{
 const {lake,p,w,v}=ridge(),game=lake.marches
 const use=()=>bloodAction(lake,p,{tap:true})
 p.blood='borrowedstep';use()
 assert.ok(!v.fields?.length)
 p.gifts={borrowedstep:{at:w.time}};p.will=100
 const boat=ownId(p)
 if(afloat){
  p.travel.row=boat
  v.skiffs[boat]=launch(-33564,2675,1)
 }
 const q=afloat?v.skiffs[boat]:p.travel,x=q.x
 for(let j=0;j<=40;j++){
  w.time+=.1;q.x=x+j*.18;tickBlood(lake)
 }
 use();use()
 const f=v.fields.find(f=>f.k==='borrowedstep')
 assert.equal(p.will,82)
 assert.equal(f.x,x);assert.equal(!!f.row,afloat)
 assert.equal(decoy(game,q,10),f)
 assert.ok(!decoy(game,q,2))
 w.time+=2;tickField(game)
 assert.equal(f.x,x+3.6);assert.ok(f.pace>1)
 assert.equal(q.x,x+7.2)
 w.time+=2.1;tickField(game)
 assert.ok(!v.fields.includes(f)&&!decoy(game,q,10))
})
for(const n of [1,2])test('a first bow, bare hands and Light, one tick late, '+n+' hunter(s)',()=>{
 const {seconds,crew,moves,stages,log}=play('borrower',n)
 assert.ok(seconds>=60&&seconds<=240)
 assert.deepEqual([...stages],[0,1,2])
 assert.deepEqual([...moves],den.moves)
 assert.ok(crew.every(o=>o.gifts.borrowedstep))
 assert.ok(log.some(m=>m.beast&&m.n>=20))
})

test('a sentry follows the double, then a charge locks and can no longer turn',async()=>{
 const {fight,visible}=await import('../server/combat.js')
 const {tickHunt}=await import('../server/hunt.js')
 const {lake,p,v,w}=ridge(),game=lake.marches,q=p.travel
 const at=(dx,dz)=>({x:q.x+dx,z:q.z+dz,y:game.t.height(q.x+dx,q.z+dz)})
 const shade={...at(1,0),k:'borrowedstep',until:w.time+4}
 v.fields=[shade]
 const guard={id:12,target:p.id,kind:'bandit',...at(-2,0),wild:true,group:'camp',hp:100,full:100,angle:0,beat:0}
 const start=guard.x
 fight(game,guard,{id:'camp',...at(0,1)},[q])
 assert.ok(guard.x>start&&!guard.wind)
 const bear={...at(0,-3),kind:'bear',id:'bear',hp:166,scale:1,index:0,beast:true,
  target:p.id,wind:w.time+1,launch:w.time+1,move:'rush',yaw:0}
 game.hunt.animals={[bear.id]:bear}
 game.hunt.herds.set(bear.id,{...bear,r:28})
 const tick=()=>tickHunt(game,[q],{visible,stance:()=>({})})
 tick()
 assert.ok(bear.yaw>2&&bear.yaw<Math.PI)
 const locked=bear.yaw
 w.time+=.8;shade.x-=2
 tick()
 assert.equal(bear.yaw,locked)
})

test('the stolen shot stands clear of a still hunter and keeps the last spell after a sidestep',async()=>{
 const {borrow,borrowerHit}=await import('../server/borrower.js')
 const {lake,p,w,e}=ridge(),game=lake.marches,q=p.travel
 const refs={visible:()=>true,stance:()=>({}),defend:()=>assert.fail('the locked bolt turned')}
 Object.assign(e,{stage:2,phase:'rest',wind:0,next:0,move:'longshadow'})
 borrowerHit(e,q,19,w.time,false,'fire')
 borrow(game,e,q,refs)
 assert.equal(e.echo.kind,'fire')
 assert.ok(distance(q,e.echo)>2&&distance(e.echo,den)<den.r)
 q.x+=2
 w.time=e.launch+.01
 let hit
 borrow(game,e,q,refs,(_,__,caught)=>{hit=caught})
 assert.equal(hit,false)
})
