import * as T from 'three/webgpu'
import {roomSource} from './lightRooms.js'
import {probeGrid} from './lightProbeGrid.js'
import {localFaces} from './lightBlockers.js'
import {lampShadows} from './lightLampShadows.js'
import {pointLamps} from './lightPoints.js'
import {If,Loop,Break,vec3,float,int,storage,uniform,renderGroup,smoothstep,cameraPosition} from 'three/tsl'

// World-space clusters stay put as the camera turns. Each cell holds the
// indices of its strongest lights. The distant, blurred field still carries
// the glow of a whole port, and keeps light from leaking through walls.
const width=32,height=8,cell=6,limit=512,slots=6,stride=1+Math.ceil(slots/4)
const cells=width*width*height,base=limit*2
export function lampClusters(){
 const table=new T.StorageBufferAttribute(base+cells*stride,4),a=table.array
 const strength=new Float32Array(cells*slots),lights=[]
 const origin=new T.Vector3()
 let previous
 function update(eye,list){
  const x=cell*(Math.floor(eye.x/cell)-width/2),z=cell*(Math.floor(eye.z/cell)-width/2)
  const y=cell*(Math.floor(eye.y/cell)-height/2)
  if(list===previous&&x===origin.x&&y===origin.y&&z===origin.z)return false
  previous=list;origin.set(x,y,z)
  lights.length=0;a.fill(0)
  const radius=width*cell/2+24
  for(const l of list){
   if(!l.I||Math.abs(l.x-eye.x)>radius||Math.abs(l.z-eye.z)>radius||Math.abs(l.y-eye.y)>height*cell/2+24)continue
   lights.push(l)
  }
  const distance=l=>(l.x-eye.x)**2+(l.z-eye.z)**2+(l.y-eye.y)**2
  lights.sort((a,b)=>distance(a)-distance(b))
  if(lights.length>limit)lights.length=limit
  for(let id=0;id<lights.length;id++){
   const l=lights[id],r2=Math.min(24*24,l.I/.09),r=Math.sqrt(r2)
   const u=l.x-x,v=l.y-y,w=l.z-z
   a.set([l.x,l.y,l.z,l.I,1/r2,-1,0,0],id*8)
   for(let j=Math.max(0,Math.floor((v-r)/cell));j<height&&j*cell<=v+r;j++)
    for(let k=Math.max(0,Math.floor((w-r)/cell));k<width&&k*cell<=w+r;k++)
     for(let i=Math.max(0,Math.floor((u-r)/cell));i<width&&i*cell<=u+r;i++){
      const dx=Math.max(0,Math.abs((i+.5)*cell-u)-cell/2)
      const dy=Math.max(0,Math.abs((j+.5)*cell-v)-cell/2)
      const dz=Math.max(0,Math.abs((k+.5)*cell-w)-cell/2)
      const d=dx*dx+dy*dy+dz*dz
      if(d>=r2)continue
      const index=(j*width+k)*width+i,offset=4*(base+stride*index),s=index*slots,n=a[offset]
      const score=l.I/(d+1.3)*(1-d/r2)**2
      let p=n
      while(p&&strength[s+p-1]<score)p--
      if(p===slots)continue
      for(let b=Math.min(slots-1,n);b>p;b--){
       strength[s+b]=strength[s+b-1]
       a[offset+4+b]=a[offset+3+b]
      }
      strength[s+p]=score;a[offset+4+p]=id*2
      a[offset]=Math.min(slots,n+1)
     }
  }
  table.needsUpdate=true
  return true
 }
 return {table,origin,lights,update}
}

let current
export function lampScene(scene){
 return current&&(current.scene===scene||scene.name==='Stage'&&scene.children.includes(current.hand))?current:null
}

export function nearbyLamps(g){
 if(!g.scene)return
 roomSource(g)
 current?.dispose();current=null
 if(g.options?.quality==='low')return
 const blockers=localFaces(g),shadows=lampShadows(g.options?.quality,blockers)
 const probes=probeGrid(g,blockers,g.options?.quality)
 const clusters=lampClusters(),{table,origin,lights}=clusters
 const grid=uniform(new T.Vector4()).setGroup(renderGroup)
 const data=storage(table,'vec4',table.count).toReadOnly()
 const hand=g.scene.children.find(m=>m.isPointLight&&m.distance===16&&!m.name)
 pointLamps.held=hand
 function update(eye,list,enabled){
  if(enabled)clusters.update(eye,list)
  grid.value.set(origin.x,origin.y,origin.z,enabled?lights.length:0)
 }
 function draw(renderer,eye,sun){
  blockers.update(eye)
  const redrawn=shadows.update(renderer,clusters,hand?.intensity>0?hand:null,grid.value.w>0)
  probes.update(renderer,eye,sun,lights,grid.value.w>0,redrawn)
 }
 function shade(at,N,q,sky,dusk,fill,add){
  const mixIn=smoothstep(45,66,at.distance(cameraPosition)).oneMinus().toVar()
  const f=at.sub(grid.xyz).div(cell).floor().toVar()
  const amount=float(0).toVar()
  If(grid.w.greaterThan(0).and(mixIn.greaterThan(0)).and(f.greaterThanEqual(vec3(0)).all())
   .and(f.lessThan(vec3(width,height,width)).all()).and(q.r.greaterThan(.0001)),()=>{
   const start=int(f.y.mul(width).add(f.z).mul(width).add(f.x)).mul(stride).add(base).toVar()
   const count=int(data.element(start).x)
   If(count.greaterThan(0),()=>{
    amount.assign(mixIn)
    Loop(g.options?.quality==='high'?slots:4,({i})=>{
     If(i.greaterThanEqual(count),()=>{Break()})
     const index=int(data.element(start.add(1).add(i.div(4))).element(i.mod(4))).toVar()
     const l=data.element(index),params=data.element(index.add(1))
     const d=l.xyz.sub(at).toVar(),r=d.dot(d).toVar()
     const fall=r.mul(params.x).oneMinus()
     If(fall.greaterThan(0),()=>{
      const energy=l.w.mul(fall.pow2(),dusk,sky.mul(-1.7).add(2.7),amount).div(r.add(1.3))
      const lit=shadows.visibility(N.mul(.045).sub(d),params.y).mul(.72).add(.28)
      add(energy.mul(lit).toVar(),d.div(r.add(.09).sqrt()),fill,1)
     })
    })
   })
  })
  return amount.oneMinus()
 }
 current={scene:g.scene,hand,update,shade,draw,clusters,shadows,probes,
  dispose(){shadows.dispose();probes.dispose();blockers.dispose();table.dispose()}}
 return current
}
