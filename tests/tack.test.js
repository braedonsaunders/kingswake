import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {coach} from '../src/carriages.js'
import {bringRides,fits,harnessPoint} from '../src/rides.js'

// Intersect the actual shaft triangles with a plane through the strap.
// A narrow set of shafts can miss both loops even with the right pivot.
function section(shafts,spec,s){
 const m=shafts.children[0],{index,attributes:{position}}=m.geometry
 const box=new T.Box3(),z=spec.horse+.06-spec.pivot
 const v=i=>new T.Vector3().fromBufferAttribute(position,index.getX(i)).applyMatrix4(m.matrix)
 for(let i=0;i<index.count;i+=3){
  const tri=[v(i),v(i+1),v(i+2)]
  for(let j=0;j<3;j++){
   const a=tri[j],b=tri[(j+1)%3]
   if(s*a.x>0&&a.z<=z&&b.z>z)box.expandByPoint(a.clone().lerp(b,(z-a.z)/(b.z-a.z)))
  }
 }
 assert.ok(!box.isEmpty())
 const centre=box.getCenter(new T.Vector3())
 assert.ok(Math.abs(centre.x-s*.3745)<.008&&Math.abs(centre.y-1.01)<.004)
 return centre
}

test('the packed tack follows the gait and both sets of shafts meet the moving tugs',async t=>{
 // Use the shipped meshes at all three distances, skipping texture decoding in Node.
 globalThis.self=globalThis
 t.after(()=>delete globalThis.self)
 const pending=[]
 t.mock.method(GLTFLoader.prototype,'loadAsync',function(url){
  const load=readFile('public'+url).then(bytes=>this.register(parser=>({
   name:'plain',beforeRoot(){parser.json.materials=parser.json.materials.map(()=>({}))}
  })).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),''))
  pending.push(load)
  return load
 })
 bringRides({extensions:{has:()=>false}})
 const p={id:1},kinds=['horse','buggy','carriage'],rides=kinds.map(k=>coach(k))
 const step=(c,d,i=0)=>c.update(p,i/60,1/60,{steer:.25*Math.sin(i/10),v:i?10:0},d,1,false)
 for(const c of rides)for(const d of [4,30,80])step(c,d)
 await new Promise(r=>setImmediate(r))
 await Promise.all(pending)
 // Let the loader publish the last decoded level to the shared shelf.
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(pending.length,15)
 for(const [k,c] of rides.entries()){
  const horse=c.root.getObjectByName('horse'),mesh=horse.children[0],spec=fits[kinds[k]]?.shafts
  mesh.visible=true
  const visible=name=>{let found;c.root.traverseVisible(o=>{if(o.name===name)found=o});return found}
  const distinct=new Set()
  for(const d of [4,30,80]){
   const centres={}
   for(let i=0;i<60;i++){
    step(c,d,i);mesh.visible=true;c.root.updateMatrixWorld()
    const kit=visible(k?'harness':'saddle')
    assert.equal(kit.children.length,2)
    distinct.add(kit)
    for(const m of kit.children)assert.equal(m.skeleton,mesh.skeleton)
    assert.ok(visible('bridle'))
    assert.equal(!!visible('blinkers'),!!k)
    const lines=c.root.children.find(o=>o.isInstancedMesh)
    const matrix=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3()
    for(const s of [-1,1]){
     lines.getMatrixAt(s<0?4:9,matrix)
     a.set(0,.5,0).applyMatrix4(matrix)
     b.set(0,-.083,0).applyMatrix4(c.root.getObjectByName('hand'+s).matrixWorld)
     assert.ok(a.distanceTo(b)<.001)
     if(!spec)continue
     const shafts=visible('shafts')
     a.copy(centres[s]??=section(shafts,spec,s)).applyMatrix4(shafts.matrixWorld)
     harnessPoint({mesh},b,s*.3745,1.01,.06)
     assert.ok(a.distanceTo(b)<.035)
     const traces=horse.parent.children.find(o=>o.isInstancedMesh)
     traces.getMatrixAt((s+1)/2,matrix)
     a.set(0,-.5,0).applyMatrix4(matrix).applyMatrix4(traces.matrixWorld)
     harnessPoint({mesh},b,s*.352,.975,.54)
     assert.ok(a.distanceTo(b)<.001)
    }
   }
  }
  assert.equal(distinct.size,3)
  c.dispose()
 }
})
