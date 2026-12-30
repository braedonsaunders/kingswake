import * as T from 'three/webgpu'
import {Fn,vec3,vec4,float,max,uniform,attribute,positionGeometry,modelViewMatrix,positionPrevious,velocity,varying} from 'three/tsl'
import {sites,toWorld} from '../shared/sites.js'

function light(name,power,tint){
 const m=new T.NodeMaterial()
 m.name=name
 m.transparent=true;m.depthWrite=m.fog=false;m.blending=T.AdditiveBlending
 m.uniforms={power,tint}
 return m
}

// Express the offset of a camera-facing card in the object's frame, so
// three can apply both the current and previous transforms for motion.
function billboard(place){
 return Fn(builder=>{
  function at(view){
   const {centre,offset}=place(view)
   const along=v=>offset.dot(v).div(v.dot(v).max(1e-10))
   return centre.add(vec3(along(view.element(0).xyz),along(view.element(1).xyz),along(view.element(2).xyz)))
  }
  if(builder.needsPreviousData())positionPrevious.assign(at(velocity.previousCameraViewMatrix.mul(velocity.previousModelWorldMatrix)))
  return at(modelViewMatrix)
 })()
}

// Lights that carry. A lit tower is seen from the far shore long before any of
// its stone is, so these are drawn on their own at any distance.
// Two long fans of light through whatever haze is on the lake.
export function beacon({length=2600,colour=[.55,1,.92],spread=.028}={}){
 const g=new T.BufferGeometry(),v=[],s=[]
 // Cut fine enough that the soft edge survives being drawn in perspective.
 const long=18,wide=6,at=(f,i,j)=>{const t=(i/long)**1.6;v.push(f*(3+length*t),0,0);s.push(t,j/wide*2-1)}
 for(const f of [-1,1])for(let i=0;i<long;i++)for(let j=0;j<wide;j++)for(const [p,q] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])at(f,i+p,j+q)
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('along',new T.Float32BufferAttribute(s,2))
 const power=uniform(0),tint=uniform(new T.Color(...colour)),m=light('Beacon',power,tint)
 m.side=T.DoubleSide
 const q=attribute('along','vec2'),fan=uniform(Number(spread.toFixed(4))*Number(length.toFixed(1)))
 const axis=view=>view.element(0).xyz.normalize().mul(positionGeometry.x.sign())
 m.positionNode=billboard(view=>{
  const ray=view.mul(vec4(positionGeometry,1)).xyz.normalize(),side=axis(view).cross(ray).normalize()
  return {centre:positionGeometry,offset:side.mul(fan.mul(q.x).add(.9),q.y)}
 })
 const fade=varying(modelViewMatrix.element(3).xyz.negate().normalize().dot(axis(modelViewMatrix)).max(0).pow(24))
 const u=q.x.oneMinus(),a=q.y.pow2().oneMinus().pow2().mul(u.pow(2.2).mul(.5).add(u.mul(.02)),fade.mul(5).add(1),power)
 m.outputNode=vec4(tint.mul(a),1)
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=6;o.name='Beacon'
 return o
}
// A light that stays the size of a star however far off it is.
function halo(power,tint,size,centre){
 const m=light('Far light',power,tint),q=positionGeometry.xy
 m.positionNode=billboard(view=>{
  const v=view.mul(vec4(centre,1)).xyz,w=max(size,v.z.mul(-.011))
  const offset=vec3(q.mul(w,.985),0).sub(v.mul(.015))
  return {centre,offset:power.greaterThan(.0005).select(offset,vec3(0))}
 })
 m.outputNode=Fn(()=>{
  const d=q.dot(q).mul(4)
  d.greaterThan(1).discard()
  const a=float(.045).div(d.add(.03)).sub(.0437).max(0).mul(power)
  return vec4(tint.mul(a,1.6).add(a.pow2().mul(.8)),1)
 })()
 return m
}
export function glowball(hex,size=15){
 const m=halo(uniform(0),uniform(new T.Color(hex)),uniform(size),vec3(0))
 const o=new T.Mesh(new T.PlaneGeometry(1,1),m);o.frustumCulled=false;o.renderOrder=6;o.name='Far light'
 return o
}

export function makeBeacons(scene,g){
 const pairs=sites.flatMap(s=>[s.beacon||[]].flat().map(o=>[s,o])),n=pairs.length
 // All site halos share one instanced draw so distant lights cost a single call.
 const at=new Float32Array(n*3),tint=new Float32Array(n*3),size=new Float32Array(n),pow=new Float32Array(n),col=new T.Color()
 const list=pairs.map(([s,o],i)=>{
  const p=toWorld(s,o.x||0,o.z||0),y=s.y+o.y,beam=o.sweep?beacon({length:o.reach||2600,colour:col.set(o.colour).toArray()}):null
  at[i*3]=p.x;at[i*3+1]=y;at[i*3+2]=p.z
  col.set(o.colour);tint[i*3]=col.r;tint[i*3+1]=col.g;tint[i*3+2]=col.b
  size[i]=o.size||15
  if(beam){beam.position.set(p.x,y,p.z);scene.add(beam)}
  return {s,o,x:p.x,y,z:p.z,beam,lit:0}
 })
 const base=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry()
 geo.index=base.index;geo.setAttribute('position',base.attributes.position);geo.instanceCount=n;base.dispose()
 geo.setAttribute('at',new T.InstancedBufferAttribute(at,3))
 geo.setAttribute('tint',new T.InstancedBufferAttribute(tint,3))
 geo.setAttribute('size',new T.InstancedBufferAttribute(size,1))
 const powAttr=new T.InstancedBufferAttribute(pow,1);powAttr.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('power',powAttr)
 const mat=halo(attribute('power','float'),attribute('tint','vec3'),attribute('size','float'),attribute('at','vec3'))
 const halos=new T.Mesh(geo,mat);halos.frustumCulled=false;halos.renderOrder=6;halos.name='Far lights';halos.matrixAutoUpdate=false
 if(n)scene.add(halos)
 return (dt,eye)=>{
  const night=1-(g.day??1),open=g.w?.province?.sites?.open||{}
  let any=false,dirty=false
  for(let i=0;i<n;i++){
   const q=list[i]
   q.lit=T.MathUtils.damp(q.lit,!q.o.gate||open[q.s.id+'.'+q.o.gate]?1:0,.7,dt)
   const on=q.lit>.01,flicker=q.o.flame?1+.13*Math.sin(g.clock*9.1+q.s.index)+.08*Math.sin(g.clock*17.3):1
   // A flame seen from beside it is only as big as it is.
   const dist=eye?Math.hypot(q.x-eye.x,q.y-eye.y,q.z-eye.z):999
   const near=q.o.far?T.MathUtils.smoothstep(dist,120,260):q.o.flame?.14+.86*T.MathUtils.smoothstep(dist,14,95):1
   const val=on?q.lit*(q.o.night?night:.1+.9*night)*flicker*near:0
   if(val>.0005)any=true
   if(Math.abs(val-pow[i])>1e-4||(!val&&pow[i])){pow[i]=val;dirty=true}
   if(q.beam){
    const bp=on?q.lit*(.04+.96*night):0
    q.beam.visible=bp>.0005
    if(q.beam.visible){q.beam.rotation.y=g.clock*q.o.sweep;q.beam.material.uniforms.power.value=bp}
   }
  }
  halos.visible=any
  if(any&&dirty)powAttr.needsUpdate=true
 }
}
