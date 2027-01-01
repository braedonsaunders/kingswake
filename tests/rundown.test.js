import {roadCompany} from '../shared/roadPeople.js'
import {roadLines} from '../shared/roads.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {vehicle} from '../shared/transport.js'
import {journeys,station,placement,travelling} from '../shared/wayfarers.js'
import {villagePoses} from '../shared/villager.js'
import {sites,toWorld} from '../shared/sites.js'
import {reach} from '../shared/fling.js'
const {hypot,sin,cos,atan2,abs}=Math
function behind(kind,at,yaw,v,gap=9){
 const w=new World(),p=w.add('rowan','Rowan');p.shipless=false
 const x=at.x-sin(yaw)*gap,z=at.z+cos(yaw)*gap,o=vehicle(++w.w.serial,kind,p.id,{x,z,yaw,y:w.atlas.height(x,z)})
 w.w.province.vehicles[o.id]=o
 p.travel={x,z,y:o.y,yaw,pitch:0,steps:0}
 w.action(p,{type:'transport',op:'take',id:o.id});assert.equal(p.travel.ride,o.id)
 const heard=[],emit=w.emit.bind(w);w.emit=m=>{heard.push(m);emit(m)}
 return {w,p,o,heard}
}
// The lake hears of the wagon twelve times a second and turns ten times.
function run(w,p,o,yaw,v,secs){
 const steps=Math.round(secs*10);let x=o.x,z=o.z
 for(let i=0;i<steps;i++){
  x+=sin(yaw)*v*.1;z-=cos(yaw)*v*.1
  w.action(p,{type:'transport',op:'move',id:o.id,x,y:w.atlas.height(x,z),z,yaw,v});w.tick(.1)
 }
}
const bandit=(w,at,id=91)=>{const e={id,kind:'bandit',wild:true,group:'test',name:'Bandit',x:at.x,z:at.z,y:w.atlas.height(at.x,at.z),angle:0,hp:80,next:1e9};w.w.province.enemies.push(e);return e}
const open=station(journeys.find(j=>roadLines[j.road].class==='king'),420,0)
test('a wagon throws whoever stands in front of it, and is not stopped by them',()=>{
 const yaw=open.yaw,{w,p,o,heard}=behind('wagon',open,yaw,12)
 const e=bandit(w,open),was={x:e.x,z:e.z}
 run(w,p,o,yaw,12,1.4)
 const hits=heard.filter(m=>m.kind==='ram')
 assert.equal(hits.length,1,'one blow, not one for every wheel')
 assert(hits[0].fatal);assert.equal(hits[0].id,p.id)
 const b=w.w.province.bodies.at(-1)
 const far=hypot(b.x-was.x,b.z-was.z)
 assert(far>3&&far<reach(12)+.5,'thrown '+far)
 assert(((b.x-was.x)*sin(yaw)-(b.z-was.z)*cos(yaw))/far>.8,'the way the wagon was going')
 assert(hypot(b.from[0]-was.x,b.from[2]-was.z)<1.5)
 assert(hypot(o.x-open.x,o.z-open.z)>6,'she went on')
})
test('a slow wagon only knocks somebody aside, and a horse is lighter than a wagon',()=>{
 for(const [kind,v,dead] of [['wagon',3.2,false],['horse',5,false],['wagon',9,true]]){
  const {w,p,o,heard}=behind(kind,open,open.yaw,v,5),e=bandit(w,open)
  run(w,p,o,open.yaw,v,2.2)
  const hit=heard.find(m=>m.kind==='ram');assert(hit,kind+' at '+v)
  assert.equal(!!hit.fatal,dead,kind+' at '+v+' did '+hit.n)
 }
})
test('a traveller on the road is thrown clear of the wagon that is still on top of them',()=>{
 const w=new World(),p=w.add('rowan','Rowan');p.shipless=false;w.w.time=750
 const j=journeys.find(j=>{const v=placement(j,750);return j.kind==='walk'&&roadCompany(j).length===1&&travelling(j,750,v)&&v.end>150&&!v.bridge}),v=placement(j,750),a=placement(j,750-14/j.speed)
 const o=vehicle(++w.w.serial,'wagon',p.id,{x:a.x,z:a.z,yaw:a.yaw,y:a.y});w.w.province.vehicles[o.id]=o
 p.travel={x:a.x,z:a.z,y:a.y,yaw:a.yaw,pitch:0,steps:0};w.action(p,{type:'transport',op:'take',id:o.id})
 let hit;for(let i=0;i<30&&!hit;i++){
  const t=w.traffic?.get(j.id)?.v||v,yaw=atan2(t.x-o.x,o.z-t.z)
  const x=o.x+sin(yaw)*1.5,z=o.z-cos(yaw)*1.5
  w.action(p,{type:'transport',op:'move',id:o.id,x,y:w.atlas.height(x,z),z,yaw,v:15});w.tick(.1)
  hit=w.w.province.bodies?.at(-1)
 }
 assert(hit,'nobody was hit');assert(hit.from,'and nobody flew')
 assert(hypot(hit.x-hit.from[0],hit.z-hit.from[2])>4)
 assert.equal(w.w.roadBook[j.id].hp,0)
})
test('a villager run down lies where they were thrown, and the village knows who did it',()=>{
 const w=new World(),p=w.add('rowan','Rowan');p.shipless=false
 w.w.time=12*100-620+2400
 const outside=s=>[...villagePoses(s,w.w)].filter(([,q])=>!q.hidden&&!q.indoors)
 const s=sites.find(s=>s.settle&&!s.settle.floating&&!s.settle.ruin&&outside(s).length>3)
 assert(s,'a settlement with people out on the street')
 const who=outside(s)
 let tried=0
 for(const [id,q] of who){
  const at=toWorld(s,q.x,q.z)
  for(let a=0;a<6.28&&tried<3;a+=.4){
   const x=at.x-sin(a)*6,z=at.z+cos(a)*6,y=w.atlas.height(x,z)
   if(abs(y-w.atlas.height(at.x,at.z))>.7)continue
   const o=vehicle(++w.w.serial,'wagon',p.id,{x,z,yaw:a,y});w.w.province.vehicles[o.id]=o
   p.travel={x,z,y,yaw:a,pitch:0,steps:0};w.tick(.1);w.action(p,{type:'transport',op:'take',id:o.id})
   if(p.travel.ride!==o.id){delete w.w.province.vehicles[o.id];continue}
   run(w,p,o,a,11,.9);tried++
   delete w.w.province.vehicles[o.id];break
  }
  if(tried>=3)break
 }
 assert(tried>=1)
 const cases=Object.entries(w.w.province.casualties||{}).filter(([k,c])=>k.startsWith(s.id+'.')&&c.back)
 assert(cases.length>=1,'nobody was hurt')
 assert(w.w.province.bodies.length>=1,'somebody lies there')
 assert(p.justice?.level>=1,'and it is known')
})
