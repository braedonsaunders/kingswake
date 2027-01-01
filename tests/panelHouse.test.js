import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {quote,roofRise,roofGuess,fitOf,lift,stepsDown,stepsFloor,inTheWay,houseCollision} from '../shared/joinery.js'
import {storeyOf,storeysOf,baseOf,anyFurniture,reach} from '../shared/workshop.js'
import {rooms} from '../shared/rooms.js'
import {boxesOf} from '../src/houseRooms.js'
import {panelField} from '../src/panelField.js'
import {lookingAt,removeTarget} from '../src/buildRemove.js'
import {layOn} from '../src/buildAim.js'

const deck=(id,joinery={})=>({id,x:3*id,z:0,y:3,kind:'deck',r:0,done:true,joinery})
const wall={kind:'wall',mat:'lime'},door={kind:'door',mat:'timber'},roof={kind:'slope',at:0,r:0,mat:'shake'}
test('a newly placed piece takes the place of a blocked preview, even in the room slot',()=>{
 const s={room:{kind:'table'},remove:{slot:'room',piece:{kind:'table'}},error:'Another piece is in the way'}
 assert.equal(lookingAt(s),true)
 assert.equal(lookingAt({...s,error:''}),false)
 assert.equal(lookingAt({...s,room:{from:'move'}}),false)
 assert.equal(lookingAt({...s,room:null,remove:{slot:'roof'}}),false)
})

test('a roof follows its neighbour and cuts the end wall, never a door',()=>{
 const b=deck(0,{roof,e03:wall}),q=deck(1)
 assert.equal(roofRise(roof,0,-1.5),lift)
 assert.equal(roofRise({...roof,kind:'corner'},1.5,-1.5),0)
 assert.equal(roofRise({...roof,kind:'valley'},1.5,-1.5),lift)
 assert.deepEqual(roofGuess([b,q],q,'dormer'),{at:0,r:0})
 assert.ok(fitOf([b],b).c.e03)
 assert.match(quote([b],b,{...door,slot:'e03'}).error,/slope/)
 assert.match(quote([b,q],q,{...door,slot:'e03'}).error,/slope/)
 delete b.joinery.roof
 q.joinery.e03=door
 assert.match(quote([b,q],b,{...roof,slot:'roof'}).error,/slope/)
 assert.match(quote([b],b,{...roof,at:5,slot:'roof'}).error,/storeys/)
})

test('adjoining steps share a walkable seam and doors cannot close on people',()=>{
 const steps={kind:'steps',n:stepsDown(deck(0),0,()=>2)}
 const b=deck(0,{e00:steps}),q=deck(1,{e00:steps})
 b.fit=fitOf([b,q],b)
 assert.equal(steps.n,4)
 assert.equal(stepsFloor(b,1.49,1.61),2.77)
 assert.equal(stepsFloor(b,-1.49,1.61),-Infinity)
 const open=deck(1,{e00:{...door,open:true}}),closed=deck(1,{e00:door})
 assert.ok(inTheWay(open,closed,'e00',{x:3,y:3,z:1.45}))
 assert.ok(!inTheWay(open,closed,'e00',{x:3,y:3,z:0}))
})

test('a glass wall encloses the room but the verandah stays outside its light box',()=>{
 const glass={kind:'lights',mat:'stone'}
 const b=deck(0,{e00:glass,e01:door,e02:wall,e03:wall,roof:{kind:'gable',r:0,at:1}})
 const q=deck(1,{roof:{kind:'porch',at:1,r:1}})
 assert.ok(houseCollision(b,0,3,1.45))
 const [room]=rooms([b,q])
 assert.ok(room.ready)
 assert.deepEqual(room.bays,[b])
 const [box]=boxesOf(room)
 assert.equal(box.x,0)
 assert.ok(box.gable>1&&box.w<1.5&&box.d<1.5&&box.pane>.2)
})

test('furniture and sockets belong to the floor a player can reach',()=>{
 const loft={kind:'loft'},b=deck(4,{loft,loft2:loft,loft3:{kind:'stairs',r:2},e31:wall})
 b.upper={3:[{kind:'seat'}]}
 assert.equal(storeysOf(b).length,4)
 const top=storeyOf(b,3)
 assert.deepEqual(baseOf(top.id),[4,3])
 assert.equal(top.joinery.e01,wall)
 assert.equal(top.joinery.well.r,2)
 assert.equal(top.furniture,b.upper[3])
 assert.ok(anyFurniture(b)&&reach(top,top)&&!reach(b,top))
 assert.equal(storeyOf(deck(5),1),undefined)
})

test('holding a panel lays once per empty bay, never across an existing wall',()=>{
 const action={id:1,slot:'e00'},s={first:true,house:{kind:'wall',target:{action}}}
 const g={mode:'survey',survey:s,w:{province:{builds:[deck(1),deck(2,{e00:wall}),deck(3)]}}}
 const placed=[],lay=id=>{
  action.id=id
  if(s.run)s.run.next=0
  layOn(g,true,()=>placed.push(id))
 }
 for(const id of [1,2,3,3,1])lay(id)
 assert.deepEqual(placed,[3])
 layOn(g,false,()=>assert.fail())
 assert.equal(s.run,null)
})

test('a whole street batches on the first idle frame of a refit',()=>{
 const scene=new T.Scene(),field=panelField(scene),eye=new T.Camera()
 const geometry=new T.BoxGeometry(),mat=new T.MeshBasicMaterial()
 geometry.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(geometry.attributes.position.count*3),3))
 for(const now of [0,32]){
  const row=[]
  for(let i=0;i<6;i++){
   field.remove(i,now)
   const root=new T.Group()
   root.add(new T.Mesh(geometry,mat))
   field.add(i,root,now)
   row.push(root)
  }
  field.update(eye,now+16)
  assert.ok(row.every(o=>!o.parent))
  assert.equal(scene.children.length,1)
 }
})

test('a batched bay can be cut away, edited and removed without a duplicate',()=>{
 const scene=new T.Scene(),field=panelField(scene),eye=new T.Camera()
 const geometry=new T.BoxGeometry(),mat=new T.MeshBasicMaterial(),root=new T.Group()
 geometry.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(geometry.attributes.position.count*3),3))
 root.add(new T.Mesh(geometry,mat))
 root.children[0].userData.band=2
 field.add(1,root,0)
 field.update(eye,2000)
 assert.equal(root.parent,null)
 const mesh=scene.children[0].children[0],index=mesh.geometry.index.array.slice()
 const buffer=mesh.geometry.index,initial=buffer.version
 assert.equal(buffer.usage,T.StaticDrawUsage)
 field.cut(1)
 assert.equal(mesh.geometry.drawRange.count,0)
 field.cut()
 field.hold(1)
 assert.equal(buffer.version,initial+1)
 assert.deepEqual(buffer.updateRanges,[{start:0,count:index.length}])
 assert.equal(root.parent,scene)
 assert.ok(mesh.geometry.index.array.every(n=>!n))
 field.hold(null)
 assert.equal(buffer.version,initial+2)
 assert.deepEqual(mesh.geometry.index.array,index)
 field.remove(1,2100)
 field.update(eye,4000)
 assert.equal(scene.children.length,0)
 geometry.dispose()
 mat.dispose()
})

test('batched houses block sun and rain without drawing a second house in colour',()=>{
 const scene=new T.Scene(),field=panelField(scene),eye=new T.Camera()
 const geometry=new T.BoxGeometry(),mat=new T.MeshBasicMaterial(),root=new T.Group()
 geometry.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(geometry.attributes.position.count*3),3))
 const roof=new T.Mesh(geometry,mat)
 roof.castShadow=true;roof.userData.band=2;root.add(roof)
 field.add(1,root,0);field.update(eye,2000);field.cut(1)
 const shade=scene.getObjectByName('House · shade')
 const depth=new T.MeshBasicMaterial({colorWrite:false})
 for(const material of [shade.material,depth,shade.material]){
  shade.onBeforeRender(null,scene,eye,shade.geometry,material)
  assert.equal(shade.geometry.drawRange.count,material===depth?geometry.index.count:0)
  shade.onAfterRender(null,scene,eye,shade.geometry,material)
  assert.equal(shade.geometry.drawRange.count,0)
 }
 field.remove(1,2100);field.update(eye,4000)
 geometry.dispose();mat.dispose();depth.dispose()
})

test('the panel hidden by a preview still wins the sight over a piece behind it',()=>{
 const b=deck(1,{e02:door,e00:wall}),model=new T.Group(),camera=new T.PerspectiveCamera()
 const geom=new T.BoxGeometry(3,2.7,.1),mat=new T.MeshBasicMaterial()
 for(const slot of ['e00','e02']){
  const mesh=new T.Mesh(geom,mat)
  mesh.userData.socket=slot
  mesh.visible=slot==='e00'
  mesh.position.set(b.x,4,slot==='e02'?-1.5:1.5)
  model.add(mesh)
 }
 camera.position.set(b.x,4,-4)
 camera.lookAt(b.x,4,0)
 camera.updateMatrixWorld()
 const survey={first:true,house:{target:{action:{id:b.id,slot:'e02'}}}}
 removeTarget({survey,walker:b,w:{province:{builds:[b]}}},camera,new Map([[b.id,model]]))
 assert.equal(survey.remove.name,'Double door')
 geom.dispose()
 mat.dispose()
})
