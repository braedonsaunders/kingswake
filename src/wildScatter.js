import * as T from 'three'
import {Terrain} from '../shared/terrain.js'
import {size} from '../shared/rules.js'

export function instances(scene,geometry,material,capacity,castShadow,name) {
  const mesh = new T.InstancedMesh(geometry,material,capacity)
  mesh.name=name
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.count=0
  mesh.castShadow=castShadow
  mesh.receiveShadow=true
  if(material.userData.windDepth)mesh.customDepthMaterial=material.userData.windDepth
  scene.add(mesh)
  return mesh
}

export function finish(mesh,bounds){
  for(const [attr,stride] of [[mesh.instanceMatrix,16],[mesh.instanceColor,3]]){
    if(!attr||!mesh.count)continue
    attr.clearUpdateRanges()
    attr.addUpdateRange(0,mesh.count*stride)
    attr.needsUpdate=true
  }
  mesh.visible=mesh.count>0
  if(bounds)mesh.boundingSphere=bounds
  else if(mesh.visible)mesh.computeBoundingSphere()
}

// Keep plant coordinates stable across edit / save / restore. Sampling the
// pristine surface also avoids scattering fresh flowers on an old excavation.
export function scatter(scene,t) {
  const base=new Terrain()
  const patches=[]
  // Stream a fraction of the meadow per frame as the player moves. Balance
  // by number of samples, with the short-range blade meshes first.
  const work=Array.from({length:6},()=>({patches:[],weight:0}))
  let cursor=work.length
  function addPatch(name,geometry,material,distance,cast){
    const matrices=[], colors=[], radii=[]
    patches.push({name,geometry,material,distance,cast,matrices,colors,radii})
    return {add(matrix,color,radius){
      matrix.toArray(matrices,matrices.length)
      color.toArray(colors,colors.length)
      radii.push(radius)
    }}
  }
  function init(){
    for(const g of patches.sort((a,b)=>b.radii.length-a.radii.length)){
      g.mesh=instances(scene,g.geometry,g.material,g.radii.length,g.cast,g.name)
      g.mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(g.colors.length),3)
      g.mesh.instanceColor.setUsage(T.DynamicDrawUsage)
      g.matrices=new Float32Array(g.matrices)
      g.colors=new Float32Array(g.colors)
      g.radii=new Float32Array(g.radii)
      g.strip=new Uint8Array(g.radii.length)
      g.built=new Uint8Array(g.radii.length)
      // Unlike a generic instanced model the patch occupies a known disk
      // on the original landscape. No per-instance bounds walk on movement.
      g.bounds=new T.Sphere(new T.Vector3(),Math.hypot(g.distance+2.5,14))
      const batch=work.reduce((a,b)=>a.weight<b.weight?a:b)
      batch.patches.push(g)
      batch.weight+=g.radii.length
    }
    work.sort((a,b)=>Math.min(...a.patches.map(g=>g.distance))-Math.min(...b.patches.map(g=>g.distance)))
    if(t.cuts.some(Boolean))adjust()
  }

  // Recheck both ends of a tuft on a dig or fill. Raised structures on
  // posts can still shelter reeds. A floor at grade clears its footprint.
  function adjust(e){
    const margin=e?e.r+2.72:Infinity
    function changed(x,z){
      return Math.abs(t.height(x,z)-base.height(x,z))>.036
    }
    for(const {radii,matrices:a,strip} of patches){
      for(let i=0,j=12;i<radii.length;i++,j+=16){
        const x=a[j],z=a[j+2],r=radii[i]
        if(e&&(Math.abs(x-e.x)>margin||Math.abs(z-e.z)>margin))continue
        const dx=a[j-12], dz=a[j-10]
        const k=r/(Math.hypot(dx,dz)||1)
        strip[i]=changed(x,z)||changed(x-dx*k,z-dz*k)||changed(x+dx*k,z+dz*k)
          ||(r>.31&&(changed(x+dz*k*.5,z-dx*k*.5)||changed(x-dz*k*.5,z+dx*k*.5)))
      }
    }
  }
  function build(builds){
    for(const {radii,matrices:a,built} of patches){
      built.fill(0)
      for(const b of builds){
        if(!b.done)continue
        const [w,d]=size(b)
        for(let i=0,j=12;i<radii.length;i++,j+=16){
          if(Math.abs(a[j]-b.x)<w*.5+.08&&Math.abs(a[j+2]-b.z)<d*.5+.08
            &&Math.abs(a[j+1]-b.y)<1.06)built[i]=1
        }
      }
    }
  }
  function tick(p){
    if(cursor>=work.length)return
    for(const {mesh,distance,matrices:a,colors,strip,built,bounds} of work[cursor++].patches){
      const m=mesh.instanceMatrix.array,c=mesh.instanceColor.array
      mesh.count=0
      for(let i=0,j=0;i<strip.length;i++,j+=16){
        if(strip[i]||built[i]||(a[j+12]-p.x)**2+(a[j+14]-p.z)**2>distance*distance)continue
        const slot=mesh.count++
        for(let k=0;k<16;k++)m[slot*16+k]=a[j+k]
        for(let k=0;k<3;k++)c[slot*3+k]=colors[i*3+k]
      }
      bounds.center.set(p.x,7,p.z)
      finish(mesh,bounds)
    }
  }
  function update(p,immediate){
    if(immediate||cursor===work.length)cursor=0
    if(immediate)while(cursor<work.length)tick(p)
  }
  return {base,addPatch,init,adjust,build,update,tick}
}
