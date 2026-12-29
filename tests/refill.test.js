import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {loadAtlas} from '../server/atlas.js'
import {navyAction,settle} from '../server/navy.js'
import {newStore,emptyGoods} from '../server/goods.js'
import {harbourOf} from '../shared/harbours.js'
import {alongsideTargets} from '../shared/alongside.js'

const atlas=loadAtlas()

function makeWorld(){
 const log=[]
 const world=new World(atlas,m=>{if(m.type==='notice')log.push(m.text)})
 const p=world.add(1,'Ada')
 // Finish Osric's intro so yard actions work.
 p.first=null
 p.travel=null
 p.atYard=true
 p.gold=100
 return {world,p,s:p.ship,log}
}

function dockAt(world,p,port){
 const s=p.ship
 p.travel=null;s.active=true
 s.port=port.id
 s.x=port.x;s.z=port.z;s.yaw=port.yaw||0
 s.speed=0;s.anchor=false;s.pilotage=null
 navyAction(world,p,{type:'navy',op:'dock',port:port.id,rev:s.rev})
 settle(world,s)
}

test('docking in a port refills pack supplies from ship hold for free and prints one-line summary',()=>{
 const {world,p,s,log}=makeWorld()
 const port=atlas.ports.find(q=>q.id==='oak')
 s.known.push(port.id)
 p.goods={...emptyGoods(),food:1,oil:0,powder:2,shot:0}
 s.goods={...emptyGoods(),food:10,oil:6,powder:20,shot:15}
 s.mag={chain:4,grape:12,hot:9}
 p.gold=50
 log.length=0

 dockAt(world,p,port)

 assert.equal(p.goods.food,alongsideTargets.food)
 assert.equal(p.goods.oil,alongsideTargets.oil)
 assert.equal(p.goods.powder,alongsideTargets.powder)
 assert.equal(p.goods.shot,alongsideTargets.shot)
 assert.equal(s.goods.food,5)
 assert.equal(s.goods.oil,2)
 assert.equal(s.goods.powder,10)
 assert.equal(s.goods.shot,3)
 // Never spends crowns by default, even when cannon shot lockers are short.
 assert.equal(p.gold,50)
 assert.equal(s.mag.chain,4)
 const line=log.find(t=>t.startsWith('Taken from hold:'))
 assert.ok(line,'expected one-line summary, got: '+JSON.stringify(log))
 assert.match(line,/5 rations/)
 assert.match(line,/4 lamp oil/)
 assert.match(line,/10 powder/)
 assert.match(line,/12 shot/)
 assert.match(line,/free/)
 assert.ok(!line.includes('\n'))
})

test('docking at home refills from ship hold and home town stores while respecting kept reserve',()=>{
 const {world,p,s,log}=makeWorld()
 const v=world.w.province
 const homePort=atlas.ports[0]
 const b={id:901,kind:'harbour',x:homePort.x+40,z:homePort.z+40,y:0,r:0,done:true,owner:p.id}
 const h={id:900,name:'Home Cove',x:b.x,z:b.z,grade:1,owner:p.id,with:[]}
 v.builds.push(b)
 v.holds=[h]
 v.hearths={[h.id]:{stock:{...newStore(),food:10,oil:5,powder:8,shot:8},kept:{oil:3},lines:{},board:{},folk:[],wear:{}}}
 const own=harbourOf(v,b)
 s.known.push(own.id)
 p.goods={...emptyGoods(),food:0,oil:0,powder:0,shot:0}
 s.goods={...emptyGoods(),food:2,oil:0,powder:4,shot:0}
 p.gold=40
 log.length=0

 dockAt(world,p,own)

 assert.equal(p.goods.food,6)
 assert.equal(s.goods.food,0)
 assert.equal(v.hearths[h.id].stock.food,6)
 // Kept reserve of 3 oil leaves 2 available.
 assert.equal(p.goods.oil,2)
 assert.equal(v.hearths[h.id].stock.oil,3)
 assert.equal(p.goods.powder,12)
 assert.equal(p.goods.shot,8)
 assert.equal(p.gold,40)
 const line=log.find(t=>t.startsWith('Taken from hold & stores:'))
 assert.ok(line,'expected hold & stores summary, got: '+JSON.stringify(log))
 assert.match(line,/free/)
})

test('autoRefill setting turns off refilling completely, and refillBuy only spends crowns when allowed',()=>{
 const {world,p,s,log}=makeWorld()
 const port=atlas.ports.find(q=>q.id==='west')
 p.gear.musket=1

 // Turn off autoRefill via prefs action.
 world.action(p,{type:'prefs',autoRefill:false})
 p.goods={...emptyGoods()}
 s.goods={...emptyGoods(),food:10,oil:10}
 s.mag={chain:4,grape:12,hot:9}
 p.gold=80
 log.length=0

 dockAt(world,p,port)
 assert.equal(p.goods.food,0)
 assert.equal(p.goods.oil,0)
 assert.equal(p.gold,80)
 assert.ok(!log.some(t=>t.startsWith('Taken from')||t.startsWith('Restocked')))

 // Now explicitly allow spending crowns via prefs action.
 world.action(p,{type:'prefs',refillBuy:true})
 assert.equal(p.autoRefill,true)
 assert.equal(p.refillBuy,true)
 assert.equal(s.refill,true)
 p.goods={...emptyGoods(),food:4,oil:3,powder:6,shot:6}
 s.goods={...emptyGoods(),food:1}
 s.mag={chain:8,grape:12,hot:9}
 p.gold=80
 log.length=0

 dockAt(world,p,port)
 // Took 1 food from hold, bought 1 food (2), 1 oil (3), 6 powder (4), 6 shot (4), 4 chain (3) = 16 crowns.
 assert.equal(p.goods.food,6)
 assert.equal(p.goods.oil,4)
 assert.equal(p.goods.powder,12)
 assert.equal(p.goods.shot,12)
 assert.equal(s.mag.chain,12)
 assert.equal(p.gold,80-16)
 const line=log.find(t=>t.startsWith('Restocked (hold & port):'))
 assert.ok(line,'expected paid restock summary, got: '+JSON.stringify(log))
 assert.match(line,/16 crowns/)
})
