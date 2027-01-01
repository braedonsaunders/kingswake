import test from 'node:test'
import assert from 'node:assert/strict'
import {hulls,sinkingTime} from '../shared/navy.js'
import {form} from '../shared/hullDeck.js'
import {Scene,PerspectiveCamera,Vector4} from 'three'
import {yard} from '../src/shipwright.js'
import {sinkingHulls,wreckField,lakeBattle,fromShore} from '../src/navyEffects.js'
import {makeIceHulls} from '../src/iceHulls.js'
import {makeTrails} from '../src/trails.js'
import {bowStrike,greenWater} from '../src/webgpu/lakeWake.js'

test('The hidden sailing pass prepares real splinters and shot without firing',t=>{
 yard()
 const paper={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}}
 globalThis.document={createElement:()=>({getContext:()=>paper})}
 t.after(()=>{delete globalThis.document})
 const late={all:true},g={view:{renderer:{late}},p:{},w:{time:660,fleet:{shots:[],events:[]}}}
 const fx=lakeBattle(new Scene(),g),camera=new PerspectiveCamera()
 const draw=()=>fx.update(.016,camera,{x:0,z:0,yaw:0},5,[])
 draw()
 const samples=fx.group.children.filter(m=>m.userData.approach)
 assert.deepEqual(samples.map(m=>m.material.name).sort(),['Path of a shot','Round shot','Ship · hull'])
 assert.ok(samples.every(m=>m.visible&&m.count===0))
 assert.ok(samples.find(m=>m.material===yard().hull).instanceColor)
 late.all=false
 draw()
 assert.ok(samples.every(m=>!m.visible&&m.count===0))
 fx.dispose()
})

test('A foundering row-skiff has no falling mast to splash',t=>{
 yard()
 const paper={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}}
 globalThis.document={createElement:()=>({getContext:()=>paper})}
 t.after(()=>{delete globalThis.document})
 const g={p:{},w:{time:604.2,fleet:{shots:[],events:[]}}}
 const fx=lakeBattle(new Scene(),g),camera=new PerspectiveCamera()
 t.after(()=>fx.dispose())
 const boat={id:7,hull:'skiff',fit:{},hp:0,lost:600,mastAt:602,x:0,z:0,yaw:0,speed:0}
 const mark={gone:4.2}
 fx.marks.set(boat.id,mark)
 fx.update(.016,camera,boat,5,[boat])
 assert.equal(mark.wet,undefined)
 boat.hull='swift'
 fx.update(.016,camera,boat,5.1,[boat])
 assert.ok(mark.wet>0)
})

test('A shore observer sees and hears the volley just once, even when boarding',t=>{
 // Build ship materials headlessly. Only the smoke needs a canvas.
 yard()
 const paper={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}}
 globalThis.document={createElement:()=>({getContext:()=>paper})}
 t.after(()=>{delete globalThis.document})
 const scene=new Scene(),camera=new PerspectiveCamera(),ear={x:0,z:0,yaw:0},heard=[]
 const gun={kind:'gun',n:17,x:550,y:2,z:0,id:8,yaw:1,bank:'right'}
 const g={p:{},clock:5,w:{time:600,fleet:{shots:[],events:[gun]}},sound:{sea:k=>heard.push(k)}}
 const look=()=>fromShore(scene,g,ear,.016,camera)
 look()
 assert.equal(scene.children.length,0)
 gun.x=140
 look();look()
 const fx=lakeBattle(scene,g)
 assert.ok(fx.busy&&fx.group.visible)
 fx.update(.016,camera,ear,g.clock,[])
 assert.deepEqual(heard,['cannon'])
 fx.dispose()
})

test('A new observer sees the hull once until the same end of the plunge',()=>{
 const here={x:20,z:8},lost={...here,id:7,hull:'swift',lost:40}
 const fleet={foundering:[lost,{...lost,x:1050,id:8}]},ships=[]
 const see=t=>sinkingHulls(fleet,here,t,ships,s=>ships.push(s))
 see(42);see(49)
 assert.equal(ships.length,1)
 assert.equal(ships[0].lost,lost.lost)
 assert.equal(ships[0].hp,0)
 assert.equal(ships[0].crew,0)
 assert.equal(ships[0].active,true)
 ships.length=0
 see(lost.lost+sinkingTime)
 assert.equal(ships.length,0)
})

test('Only the rising face breaks over the rail and the scuppers run on after the wave',()=>{
 const wave=(x,z,t)=>t-z*.2
 assert.equal(bowStrike(wave,0,0,0,0,16,1),0)
 assert.equal(bowStrike(wave,0,0,Math.PI,8,16,1),0)
 assert.equal(bowStrike(wave,0,0,0,8,16,1),1)
 for(const name of Object.getOwnPropertyNames(hulls)){
  const f=form(name)
  const wash=greenWater({...f,outer:(side,t,y,pad)=>[side*(f.width(t)-f.inward(y)+pad),f.sheer(t)+y,t*f.half]})
  const {mesh,sheet,update}=wash,{site,seed}=mesh.geometry.attributes
  let rails=0,drains=0
  for(let i=0;i<site.count;i++){
   const t=site.getZ(i)/f.half
   assert.ok(t>-1&&t<0,name)
   if(seed.getW(i)){
    drains++
    assert.ok(Math.abs(site.getX(i))>f.width(t),name)
   }else{
    rails++
    assert.ok(Math.abs(site.getY(i)-f.sheer(t)-f.wall(t))<.001,name)
   }
  }
  assert.ok(rails&&drains)
  update(1,.1,1,.1,1,true)
  update(2,1,0,.1,1,true)
  assert.equal(mesh.visible,true)
  update(2,.01,0,.1,1,false)
  assert.equal(mesh.visible,false)
  update(9,7,0,.1,1,true)
  assert.equal(mesh.visible,false)
  const {position,flow}=sheet.geometry.attributes
  let lips=0
  for(let i=0;i<position.count;i++){
   if(flow.getZ(i)&&flow.getX(i)===0&&flow.getY(i)===0){
    lips++
    assert.ok(Math.abs(position.getX(i))>f.width(position.getZ(i)/f.half))
   }
  }
  assert.equal(lips,6)
  for(const m of [mesh,sheet]){m.geometry.dispose();m.material.dispose()}
 }
})

test('A second observer sees the same debris and a moving ship retrieves only the cargo',()=>{
 const q={id:-8,x:4,z:10,hull:'frigate',lost:1},ship={id:1,x:19,z:8,active:true}
 const loot={id:q.id,x:q.x,z:q.z,sunk:q.lost},fleet={foundering:[q],wrecks:[loot]}
 function observer(){
  const scene=new Scene(),draw=wreckField(scene,()=>0,()=>ship)
  return {scene,at:t=>draw(fleet,ship,t,t)}
 }
 const a=observer(),b=observer()
 a.at(40);a.at(41);b.at(41)
 const positions=o=>o.scene.children[0].children.filter(c=>c.visible).map(c=>c.position.toArray())
 assert.deepEqual(positions(a),positions(b))
 const count=positions(a).length
 assert.ok(count>=9)
 fleet.wrecks=[]
 q.hook={ship:1,x:ship.x,y:2,z:ship.z,at:41}
 ship.x+=10
 a.at(42.96)
 const cargo=a.scene.children[0].children.filter(c=>c.userData.drift?.cargo)
 assert.equal(cargo.length,2)
 for(const c of cargo){
  assert.ok(Math.abs(q.x+c.position.x-ship.x)<.1)
  assert.ok(c.position.y>q.hook.y+1,'both slings clear the rail')
 }
 a.at(43.1);b.at(43.1)
 assert.equal(positions(a).length,count-2)
 assert.deepEqual(positions(a),positions(b))
 fleet.foundering=[];a.at(78);b.at(78)
 assert.equal(a.scene.children.length,0)
 fleet.wrecks=[loot,{...loot,id:-9,x:9,sunk:undefined}]
 a.at(80)
 for(const group of a.scene.children)assert.equal(group.children.length,2)
 fleet.wrecks=[];a.at(81)
})

test('The plunge leaves foam on both wake maps even after the last ship is gone',()=>{
 const eye={x:-30900,z:2630},u={}
 let wash,clears=0
 const trails=makeTrails({
  getRenderTarget(){},getClearAlpha(){},getClearColor(){},setClearColor(){},setRenderTarget(){},
  clear(){clears++},render(scene){if(this.autoClear)clears++;wash=scene.children.find(o=>o.material.name==='Wreck wash')}
 },'high',u,()=>0)
 const q={...eye,yaw:.4,id:-22}
 for(const age of [2,22,34,40]){
  trails.wreck(q,age,hulls.frigate)
  assert.deepEqual(trails.update(age,eye),[])
  assert.equal(u.trailCount.value,age===2||age===40?0:1)
  if(!u.trailCount.value)continue
  assert.equal(wash.geometry.instanceCount,2)
  assert.equal(wash.geometry.drawRange.count,6)
  const {site,fall}=wash.geometry.attributes
  assert.equal(fall.getX(0),age)
  assert.ok(Math.abs(site.getX(0))+Math.abs(site.getY(0))<110)
 }
 assert.equal(clears,3)
 assert.equal(wash.visible,false)
 trails.film.dispose()
})

test('Short wakes stop at their own stern without a strip between ships',()=>{
 let film
 const trails=makeTrails({
  getRenderTarget(){},getClearAlpha(){},getClearColor(){},setClearColor(){},setRenderTarget(){},
  render(scene){film=scene.children[0].geometry}
 },'high',{},()=>0)
 const eye={x:0,z:0}
 const pair=z=>{
  trails.pass(1,0,z,0,6,16,4)
  trails.pass(2,80,0,0,0,16,4)
 }
 pair(0)
 trails.update(0,eye)
 const check=rows=>{
  const {attributes,index,drawRange}=film
  assert.equal(drawRange.count,(rows-2)*6)
  assert.equal(index.updateRanges[0].count,drawRange.count)
  for(const a of Object.values(attributes))assert.equal(a.updateRanges[0].count,rows*2*a.itemSize)
  for(let i=0;i<drawRange.count;i+=3){
   const x=j=>attributes.track.getX(index.getX(i+j))
   assert.ok(Math.max(x(0),x(1),x(2))-Math.min(x(0),x(1),x(2))<60)
  }
 }
 check(16)
 pair(-6)
 trails.update(.2,eye)
 check(17)
 trails.film.dispose()
})

test('a kick leaves a short track along the swim, with no hull spray or wake across a jump',()=>{
 let film
 const trails=makeTrails({
  getRenderTarget(){},getClearAlpha(){},getClearColor(){},setClearColor(){},setRenderTarget(){},clear(){},
  render(scene){film=scene.children[0].geometry}
 },'high',{},()=>{throw Error('a swimmer has no bow')})
 const eye={x:0,z:0}
 const move=(t,x)=>{
  trails.swim(8,x,0,t)
  return trails.update(t,eye)
 }
 assert.equal(move(0,0).length,0)
 assert.equal(move(.1,0).length,0)
 for(let i=1;i<=35;i++)move(.1+i*.1,i*.29)
 const [track]=move(3.7,10.44)
 assert.ok(track.swimmer&&track.list.length>8)
 assert.equal(track.yaw,Math.PI/2)
 assert.ok(track.duration<=3.2)
 assert.equal(film.attributes.c.getY(0),-1)
 assert.equal(move(3.8,14)[0].x,10.44)
 assert.equal(move(3.9,14.28)[0].list.length,1)
 assert.equal(trails.update(7.5,eye).length,0)
 trails.film.dispose()
})

test('a surface swimmer parts loose ice even among a dozen moored boats',()=>{
 const skiffs=Array.from({length:12},(_,i)=>({x:i*2,z:0,yaw:0}))
 const g={walker:{x:1,z:3,depth:0},swimmer:{active:true},w:{province:{skiffs}}}
 const rows=()=>Array.from({length:12},()=>new Vector4())
 const hull=rows(),size=rows(),place=makeIceHulls(g)
 const draw=()=>place({ashore:true},hull,size,4,5)
 draw()
 assert.equal(size[0].w,1)
 assert.equal(size[0].z,0)
 assert.deepEqual([hull[0].x,hull[0].y],[-3,-2])
 g.walker.depth=1
 draw()
 assert.ok(size.every(q=>q.w===0&&q.x>0))
 g.walker.depth=0;g.swimmer.active=false
 draw()
 assert.ok(size.every(q=>q.w===0))
})
