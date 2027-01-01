import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {checkIce} from '../server/ice.js'
import {tickTransport} from '../server/transport.js'
import {yearStartFor} from '../shared/season.js'
import {hulls,offset,vessel} from '../shared/navy.js'
import {form,hullPlan,shrouds,spars} from '../shared/hullDeck.js'
import {district} from '../shared/streets.js'
import {iceHeight} from '../shared/ice.js'
import {iceBerth} from '../shared/iceBerth.js'
import {rigs} from '../shared/iceFleet.js'
import {shipRoom} from '../shared/shipRooms.js'
import {vehicle} from '../shared/transport.js'
import {trunkAccess} from '../shared/trunks.js'
import {tackle} from '../src/iceHoist.js'
import {Group,Box3} from 'three'

test('Skids and folded equipment fit the eligible hulls, beginning with the Ironclad',()=>{
 const ships=['liner',...Object.keys(hulls).filter(k=>k!=='liner'&&!hulls[k].enemy&&hulls[k].tier>=6)]
 assert.equal(ships.length,8)
 for(const hull of ships)for(const [kind,r] of Object.entries(rigs)){
  const b=iceBerth(hull,kind)
  if(r.core&&hull!=='crown'){assert.equal(b,undefined);continue}
  const f=form(hull)
  for(let dz=-.5;dz<=.5;dz+=.05){
   const t=(b.z+dz*b.length)/f.half
   assert.ok(b.x+b.width/2<=f.width(t),hull+' '+kind+' crosses the rail')
   assert.ok(b.y-f.sheer(t)>2.25&&b.x-b.width/2>=.42)
  }
  for(const mast of spars(hull)){
   for(const [foot,head] of shrouds(hull,hulls[hull].masts[mast.i],mast.height)){
    for(let i=0;i<=250;i++){
     const [x,y,z]=foot.map((u,j)=>u+(head[j]-u)*i/250)
     if(y<b.y-.15||y>b.y+b.height+.07||Math.abs(z-b.z)>b.length/2+.07)continue
     assert.ok(Math.abs(x-b.x)>b.width/2+.055,hull+' '+kind+' fouls a shroud')
    }
   }
  }
  const root=new Group(),show=tackle(root,hull)
  show({iceLoad:{kind,tier:r.first+2,hut:true,side:1}},10)
  const box=new Box3().setFromObject(root.children[0].children[0],true)
  assert.ok(box.max.x<=b.x+b.width*.5+.1&&box.max.z<=b.z+b.length*.5+.1,JSON.stringify([hull,kind,b,box.max]))
  show({},10);assert.equal(root.children[0].visible,false)
 }
 assert.equal(iceBerth('brig','runner'),undefined)
})
function cut(){
 const game=new World(),{w}=game,p=game.add('rowan','Rowan'),s=p.ship
 w.time=680;w.yearStart=yearStartFor(w.time,1,7);checkIce(game)
 const port={id:'west',x:-21760,z:400,yaw:0}
 Object.assign(s,vessel(p.id,port,'liner'),{uid:1234,active:false,waiting:true,speed:0,anchor:true})
 const d=hullPlan(s.hull),b=iceBerth(s.hull,'steam'),x=1.23,z=-9.7
 p.travel={...offset(s,x,z),y:d.floors(x,z,0)[0][0],yaw:0,aboard:true}
 const v=vehicle(++w.serial,'steam',p.id,{...offset(s,10,b.z),yaw:0,y:iceHeight})
 v.onIce=true;v.tier=12;v.hut={id:++w.serial,hx:1.9,hz:2.8,bolted:false,furniture:[{kind:'cot',id:++w.serial}]}
 const land=w.province
 land.vehicles[v.id]=v
 ;(land.trunks??={})[v.id]={goods:{wood:7}}
 const act=(op,id=v.id)=>game.action(p,{type:'transport',op,id})
 const finish=()=>{w.time+=4.1;tickTransport(game)}
 return {game,w,p,s,land,v,act,finish,b}
}
test('A single furnished tow turns with the hull and lowers back onto January ice',()=>{
 const {game,w,p,s,land,v,act,finish,b}=cut()
 const contents=structuredClone(v.hut)
 act('hoist')
 assert.equal(v.lifting,s.uid)
 w.time+=2;tickTransport(game);assert.equal(s.iceLoad.motion.progress,.5)
 assert.equal(trunkAccess(land,p,v),false)
 finish()
 assert.equal(v.carrier,s.uid)
 const room=shipRoom(s,{x:1.23,z:-9.7,y:p.travel.y})
 assert.match(room.check({kind:'lamp',x:b.x,z:b.z,r:0},.1,.1),/skids/)
 s.x+=22;s.yaw=Math.PI*.5;Object.assign(p.travel,offset(s,1.23,-9.7))
 const save=JSON.parse(JSON.stringify({v,s}))
 Object.assign(s,save.s);land.vehicles[v.id]=save.v
 checkIce(game);act('lower');finish()
 const back=land.vehicles[v.id]
 assert.ok(back.onIce&&!back.carrier&&!s.iceLoad)
 assert.equal(back.yaw,s.yaw)
 assert.ok(Math.abs(back.z-s.z)>hulls.liner.B/2+v.hut.hx+3)
 assert.deepEqual(back.hut,contents)
 assert.equal(land.trunks[v.id].goods.wood,7)
 assert.equal(Object.values(land.vehicles).filter(o=>o.id===v.id).length,1)
})
test('Never lift an occupied rig, a bolted house or through existing fittings. A sudden departure cancels the lift',()=>{
 const {game,v,s,act,finish,b}=cut()
 const q=game.add('fern','Fern')
 q.travel={ride:v.id,passenger:1}
 act('hoist');assert.ok(!s.iceLoad);q.travel=null
 v.hut.bolted=true;act('hoist');assert.ok(!s.iceLoad);v.hut.bolted=false
 s.deckFurniture=[-1,1].map(x=>({x:b.x*x,z:b.z,kind:'lamp',r:0}))
 act('hoist');assert.ok(!s.iceLoad)
 s.deckFurniture=[];act('hoist');assert.ok(s.iceLoad)
 s.x+=4;finish();assert.ok(!v.lifting&&!s.iceLoad&&v.onIce)
})

test('A recalled Ironclad brings home the same stowed rig after a winter save',()=>{
 const {game,p,s,v,act,finish}=cut()
 act('hoist');finish();assert.equal(v.carrier,s.uid)
 const uid=s.uid,items=v.hut.furniture.map(f=>f.id)
 game.remove(p)
 const restored=new World(JSON.parse(JSON.stringify(game.save())))
 const player=restored.add('rowan','Rowan'),ship=player.ship
 const west=district(restored.atlas.source,restored.atlas.ports.find(p=>p.id==='west'))
 player.travel={...west.spawn,pitch:0,steps:0}
 restored.action(player,{type:'fleet',op:'send',uid})
 assert.ok(!ship.waiting&&!ship.eta&&!ship.active&&ship.port==='west')
 const rig=restored.w.province.vehicles[v.id]
 assert.equal(ship.iceLoad.id,v.id);assert.equal(rig.carrier,ship.uid)
 assert.deepEqual(rig.hut.furniture.map(f=>f.id),items)
 assert.equal(restored.w.province.trunks[v.id].goods.wood,7)
})

test('An interrupted lift reloads at its last settled end',()=>{
 const {game,act,v}=cut()
 act('hoist')
 const restored=new World(JSON.parse(JSON.stringify(game.save())))
 const p=restored.add('rowan','Rowan'),rig=restored.w.province.vehicles[v.id]
 restored.w.time+=6
 tickTransport(restored)
 assert.ok(!p.ship.iceLoad&&!rig.lifting&&!rig.carrier&&rig.onIce)
})
