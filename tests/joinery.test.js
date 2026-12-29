import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3,Raycaster} from 'three'
import {World} from '../server/world.js'
import {loadAtlas} from '../server/atlas.js'
import {at,floorAt} from '../shared/foundation.js'
import {structureCollision} from '../shared/rules.js'
import {realmLand,stride,walkable} from '../shared/lakeside.js'
import {panelModel} from '../src/carpentry.js'
import {structure,disposeBuild} from '../src/foundation.js'
import {panels,quote,lift,opposite,nearestDoor,furnishingClear} from '../shared/joinery.js'

const deck=(props={})=>({kind:'deck',id:4,r:0,x:0,z:0,y:4,done:true,paid:{wood:3},owner:1,...props})
const point=(b,u,v,h=0)=>({...at(b,u,v),y:b.y+h})
const frame=(b,r)=>({...b,r:(b.r+r)%4})
const edit=(world,p,b,slot,kind,extra={})=>world.action(p,{type:'joinery',id:b.id,slot,kind,r:0,mat:slot==='roof'?'shake':'timber',rev:b.joinRev||0,...extra})

test('wall sockets, walk-through openings and paired faces match all deck and panel turns',()=>{
 for(let turn=0;turn<4;turn++)for(let r=0;r<4;r++){
  const b=deck({r:turn}),slot='e0'+r,local=frame(b,r)
  const other=deck({...at(local,0,3),id:5,r:(turn+1)%4})
  const builds=[b,other],far=opposite(builds,b,slot)
  assert.equal(far.b,other)
  assert.equal(opposite(builds,other,far.slot).slot,slot)
  const hit=(x,z,y=0)=>structureCollision(b,point(local,x,z,y))
  for(const kind of ['window','wall','door','rail','arch']){
   b.joinery={[slot]:{kind,mat:'stone'}}
   assert.equal(hit(0,1.36),kind!=='arch')
   assert.equal(hit(0,-1.36),false)
   assert.equal(hit(1,1.36),true)
   assert.equal(hit(0,1.36,1.16),kind!=='rail')
   assert.equal(hit(0,1.36,3.2),false)
   assert.match(quote(builds,other,{slot:far.slot,kind,mat:'timber'}).error,/adjoining/)
  }
  b.joinery[slot]={kind:'door',open:true}
  assert.equal(hit(0,1.36),false)
  assert.equal(hit(.74,1.36),true)
  assert.equal(nearestDoor(builds,point(local,0,2.2)).slot,slot)
  assert.equal(nearestDoor(builds,point(local,0,2.2,3)),undefined)
 }
})

test('stairs, floor below and loft seams support all turns without a jump or a ceiling teleport',()=>{
 for(let turn=0;turn<4;turn++)for(let r=0;r<4;r++){
  const b=deck({r:turn,joinery:{loft:{kind:'stairs',r}}}),axis=frame(b,r)
  const neighbor=deck({...at(axis,3,0),joinery:{loft:{kind:'loft'}}})
  let y=b.y
  function step(u,v,expected){
   const p=point(axis,u,v)
   const floor=Math.max(...[b,neighbor].map(a=>floorAt(a,p.x,p.z,y)))
   assert.ok(Math.abs(y-floor)<=.501,JSON.stringify({u,v,y,floor}))
   y=p.y=floor
   assert.equal(structureCollision(b,p),false)
   if(expected!==undefined)assert.equal(y,b.y+expected)
  }
  for(let i=0;i<=30;i++)step(.65+i*.08,0,0)
  for(let i=0;i<=23;i++)step(-.68,-1.38+i*.1)
  step(-.68,.98,lift)
  for(let i=0;i<=34;i++)step(-.68+i*.1,.98,lift)
  for(let i=0;i<=23;i++)step(-.68,.92-i*.1)
  assert.equal(y,b.y)
  const blocked=at(axis,-.67,-.2),clear=at(axis,.68,0)
  assert.equal(furnishingClear(b,blocked.x,blocked.z,.21),false)
  assert.equal(furnishingClear(b,clear.x,clear.z,.21),true)
 }
})

test('a walker takes a complete flight into an enclosed landing on every bearing',()=>{
 for(let r=0;r<4;r++){
  const b=deck({r,joinery:{loft:{kind:'stairs',r:0},e00:{kind:'wall'},e10:{kind:'wall'}}})
  const p={...point(b,-.64,-1.39),yaw:Math.PI-r*Math.PI/2}
  const t=realmLand({...loadAtlas(),height:()=>3.8,water:()=>false,still:null}),w={builds:[b],felled:new Proxy({},{get:()=>-1})}
  const walk=(fwd,right)=>stride(t,p,4.8*(fwd*Math.sin(p.yaw)+right*Math.cos(p.yaw)),4.8*(right*Math.sin(p.yaw)-fwd*Math.cos(p.yaw)),1/60,w)
  for(let i=0;i<51;i++)walk(1,0)
  assert.equal(p.y,b.y+lift)
  assert.equal(structureCollision(b,p),false)
  for(let i=0;i<18;i++)walk(0,-1)
  assert.equal(p.y,b.y+lift)
 }
})

test('authority, shared stores, salvage credit, conflicting edits, door use and persistence',()=>{
 const w=new World(),p=w.add('aa','A'),crew=w.add('bb','B')
 const b=deck({x:-21000,z:383,owner:p.id,id:++w.w.serial}),land=w.w.province
 land.builds.push(b);p.travel=point(b,0,6);crew.travel=point(b,0,6)
 for(const extra of [{mat:'__proto__'},{rev:-1},{slot:'e20'},{kind:'constructor'},{kind:['wall']},{slot:'roof',kind:'shed',mat:'shake',r:9}])edit(w,p,b,'e00','wall',extra)
 assert.equal(b.joinRev,undefined)
 Object.assign(p.goods,{wood:10,stone:6,ore:2})
 edit(w,p,b,'e10','window')
 assert.equal(b.joinRev,undefined)
 edit(w,p,b,'e00','wall',{cost:{wood:-100}})
 edit(w,crew,b,'e00','strip')
 edit(w,crew,b,'e01','wall',{rev:0})
 assert.equal(b.joinRev,1)
 assert.equal(p.goods.wood,8)
 edit(w,crew,b,'e01','wall',{mat:'stone'})
 assert.equal(b.joinery.e01,undefined)
 edit(w,p,b,'e01','wall',{mat:'stone'})
 edit(w,p,b,'e00','door')
 assert.equal(p.goods.ore,1)
 assert.equal(p.goods.wood,6)
 edit(w,crew,b,'e00','toggle')
 assert.ok(!b.joinery.e00.open)
 Object.assign(crew.travel,point(b,0,2.24))
 edit(w,crew,b,'e00','toggle')
 assert.ok(b.joinery.e00.open)
 Object.assign(crew.travel,point(b,0,1.38))
 edit(w,p,b,'e01','strip')
 assert.equal(p.goods.wood,7)
 assert.equal(p.goods.stone,5)
 assert.deepEqual(b.paid,{wood:5,stone:0,ore:1})
 edit(w,crew,b,'e00','toggle')
 assert.ok(b.joinery.e00.open)
 const restored=new World(JSON.parse(JSON.stringify(w.save())))
 assert.deepEqual(restored.w.province.builds[0],b)
 const copy=restored.w.province.builds[0]
 edit(restored,restored.add('aa','A'),copy,'roof','hip')
 assert.equal(copy.joinery.roof.kind,'hip')
})

test('province action is scoped to the current shore, protects furnishings and supports walkable two-level floors',()=>{
 const w=new World(),p=w.add('aa','A'),land=w.w.province
 const b=deck({x:-21000,z:383,y:w.atlas.height(-21000,383)+1.4,owner:p.id,id:++w.w.serial})
 land.builds.push(b)
 Object.assign(p.goods,{wood:30,stone:2})
 p.travel=null
 edit(w,p,b,'loft','stairs')
 assert.ok(!b.joinery)
 p.travel=point(b,44,0)
 edit(w,p,b,'loft','stairs')
 assert.ok(!b.joinery)
 p.travel=point(b,.6,-.5)
 b.furniture=[{kind:'chest',x:b.x-.6,z:b.z,r:0}]
 edit(w,p,b,'loft','stairs')
 assert.ok(!b.joinery)
 b.furniture[0].x=b.x+.65
 edit(w,p,b,'loft','stairs')
 assert.equal(b.joinery.loft.kind,'stairs')
 Object.assign(p.travel,point(b,-.68,-1.36))
 for(let i=1;i<=23;i++){
  const q=point(b,-.68,-1.36+.1*i)
  assert.ok(walkable(w.atlas,p.travel,q.x,q.z,land))
 }
 assert.equal(p.travel.y,b.y+lift)
 edit(w,p,b,'loft','strip')
 assert.equal(b.joinery.loft.kind,'stairs')
 edit(w,p,b,'e12','window')
 Object.assign(p.travel,point(b,.5,-2))
 edit(w,p,b,'loft','strip')
 assert.equal(b.joinery.loft.kind,'stairs')
 edit(w,p,b,'e12','strip')
 edit(w,p,b,'loft','strip')
 assert.ok(!b.joinery.loft)
})

test('all panel meshes remain in their individual socket with shared, finite geometry and working sightlines',()=>{
 for(const [kind,[,group]]of Object.entries(panels)){
  for(let r=0;r<4;r++){
   const slot=group==='edge'?'e0'+r:group
   const part={kind,r,drop:5,n:4,mat:group==='roof'?'slate':'stone'}
   const bay=deck({joinery:{[slot]:part}}),a=panelModel(bay,slot),b=panelModel(bay,slot)
   const bounds=new Box3().setFromObject(a),far=Math.max(bounds.max.x,-bounds.min.x,bounds.max.z,-bounds.min.z)
   // Walls stand on the line between two bays. Only steps, a bay window and a stack go out beyond it.
   assert.ok(far<=(kind==='steps'?2.85:kind==='bay'||kind==='hearth'?2.75:1.85),kind+' '+far)
   assert.ok(a.children.length&&a.children.length<=9)
   const meshes=o=>{const out=[];o.traverse(m=>{if(m.isMesh)out.push(m)});return out},other=meshes(b)
   meshes(a).forEach((m,i)=>{
    assert.equal(m.geometry,other[i].geometry)
    for(const v of Object.values(m.geometry.attributes))assert.ok(v.array.every(Number.isFinite))
   })
  }
 }
 for(const [kind,open,solid]of [['door',false,true],['door',true,false],['arch',false,false],['window',false,false],['wall',false,true]]){
  const root=structure(deck({joinery:{e00:{kind,open,mat:'timber'}},joinRev:2}))
  assert.equal(root.userData.joinRev,2)
  root.updateMatrixWorld()
  const ray=new Raycaster(new Vector3(.12,1.45,2),new Vector3(0,0,-1))
  assert.equal(ray.intersectObject(root).length>0,solid,kind)
  disposeBuild(root)
 }
})

test('edge ladders climb onto the deck from water and cliff feet',()=>{
 const w=new World(),p=w.add('qa','Climber')
 p.goods.wood=100
 const b=deck({id:++w.w.serial,owner:p.id,posts:[4,5.2,6,6.4],r:3})
 w.w.province.builds.push(b)
 const q=p.travel=point(b,0,0)
 for(let r=0;r<4;r++){
  const axis=frame(b,r)
  Object.assign(q,point(axis,0,2,-4.55));Object.assign(q,{y:-.59,swim:true})
  edit(w,p,b,'e0'+r,'ladder',{drop:1000})
  assert.equal(b.joinery['e0'+r].drop,7)
  w.action(p,{type:'expedition',op:'climb'})
  assert.ok(q.rung&&q.y<b.y-3)
  for(let i=0;q.rung&&i<200;i++){w.w.time+=.1;const y=Math.min(q.rung.y1,q.y+.2);w.action(p,{type:'expedition',op:'move',x:q.x,z:q.z,yaw:0,pitch:0,rung:y,off:y===q.rung.y1?'top':undefined})}
  assert.deepEqual({x:q.x,y:q.y,z:q.z},point(axis,0,1.36))
  assert.equal(structureCollision(b,q),false)
  assert.equal(floorAt(b,q.x,q.z),q.y)
 }
})
