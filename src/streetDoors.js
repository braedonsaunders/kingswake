import * as T from 'three'
import {Mason} from './portsMason.js'
import {smallTown} from '../shared/smallHours.js'
import {eveningTown} from '../shared/streetEvening.js'

// Rounds snap each step to the walking grid. Match it to the actual
// threshold once. Two houses on opposite alleys can share a coordinate.
export function doorOf(d,q){
 if(!q.home||!eveningTown(d)&&!smallTown(d))return
 const [x,z]=q.home.points[0]
 for(const l of d.lots){
  if(l.type!=='house'||l.shop||l.inside&&!l.dwelling)continue
  const r=l.d/2+.75
  if(Math.hypot(x-l.x-Math.sin(l.a)*r,z-l.z-Math.cos(l.a)*r)<1.12)return {x,z,seed:l.seed}
 }
}

// The resident leaves the street plan at the threshold. Let them take
// one more step inside before the door swings to. The open houses use
// the same 3.1 m approach as the player, the chained doors only 2.1 m.
export const approach=3.1
export function stepInside(visits,dt){
 for(const [seed,r] of visits){
  const next=r+4*dt
  if(dt>0&&next<approach)visits.set(seed,next)
  else visits.delete(seed)
 }
}

// The chain stays on. Keep a leaf moving after the last person steps
// indoors. An answer to the player's knock takes precedence.
export function returning(fx,visits,answer,dt){
 const moving=fx.moving??=new Map()
 if(visits)for(const seed of visits.keys())if(fx.homes.has(seed)&&!moving.has(seed))moving.set(seed,0)
 for(const [seed,angle] of moving){
  const turn=fx.homes.get(seed)
  if(turn===answer){moving.delete(seed);continue}
  const aim=.71*(1-T.MathUtils.smoothstep(visits?.get(seed)??3,.38,2.1))
  const step=dt>0?Math.min(1,dt*(angle<aim?7:4)):1
  const next=T.MathUtils.lerp(angle,aim,step)
  if(next<.001&&!aim){turn(0);moving.delete(seed)}
  else if(next!==angle){turn(next);moving.set(seed,next)}
 }
}

// All boards and ledges remain. Beyond 32 metres the straps and latch
// still show, but their bevels, studs and the twisted ring are subpixel.
// Keep the original matrix array as the authority when a door swings.
export function hingeDetail(group,list,iron){
 const source=iron.instanceMatrix
 const b=new Mason()
 for(const y of [.17,.8])b.panel('brass',0x38383b,.69,2.43*y-.035,.094,1.34,.07)
 b.panel('brass',0x38383b,1.41,1.05,.098,.13,.15)
 const g=b.finish({brass:iron.material}).children[0].geometry
 const far=new T.InstancedMesh(g,iron.material,list.length)
 far.receiveShadow=true;far.release=()=>{far.dispose();g.dispose()}
 group.add(far);far.updateWorldMatrix(true,false);far.matrixAutoUpdate=false;far.matrixWorldAutoUpdate=false
 // Both sets use the full ward bounds even as their membership changes.
 iron.computeBoundingSphere();far.boundingSphere=iron.boundingSphere.clone()
 const close=new T.InstancedMesh(iron.geometry,iron.material,list.length)
 close.count=far.count=0;close.receiveShadow=true;close.castShadow=true
 close.boundingSphere=iron.boundingSphere.clone();close.release=()=>close.dispose()
 group.add(close);close.updateWorldMatrix(true,false);close.matrixAutoUpdate=false;close.matrixWorldAutoUpdate=false
 let x,z,version
 return eye=>{
  if(source.version===version&&Math.abs(eye.x-x)+Math.abs(eye.z-z)<.5)return
  x=eye.x;z=eye.z;version=source.version;iron.visible=false
  close.count=far.count=0
  for(let i=0;i<list.length;i++){
   const row=list[i],mesh=(row.x-x)**2+(row.z-z)**2<32**2?close:far
   mesh.instanceMatrix.array.set(source.array.subarray(i*16,i*16+16),mesh.count++*16)
  }
  for(const m of [close,far])m.instanceMatrix.needsUpdate=true
 }
}
