import {warmLayout} from './webgpu/warmLayout.js'
import {Fn,If,vec2,vec3,mat3,attribute,varyingProperty,step,smoothstep,cameraWorldMatrix,atan,mix} from 'three/tsl'
import {moving} from './webgpu/land.js'
import * as T from 'three/webgpu'

// Whatever breaks the water: rings that spread and fade, and the drops that
// jump out of the middle. A fixed pool, so a hundred splashes cost two draws.
const {random,max,PI,sin,cos,sqrt}=Math
export function makeSplashes(scene,wave=()=>0,quality='balanced'){
 const clock={value:0},rings=28,drops=quality==='low'?96:220
 const pool=(n,corner)=>{
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(corner,3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,2,1,1,2,3])
  const a=new T.InstancedBufferAttribute(new Float32Array(n*4),4),b=new T.InstancedBufferAttribute(new Float32Array(n*4).fill(-99),4)
  for(const q of [a,b])q.setUsage(T.DynamicDrawUsage)
  g.setAttribute('splashOrigin',a);g.setAttribute('splashMotion',b);g.instanceCount=n;return {g,a,b,n,i:0,until:0}
 }
 const R=pool(rings,[-1,0,-1,1,0,-1,-1,0,1,1,0,1]),D=pool(drops,[-1,-1,0,1,-1,0,-1,1,0,1,1,0])
 const spin=varyingProperty('vec3')
 const bead=s=>s.xy.dot(s.xy).pow2().oneMinus().max(0).mul(.8,s.z)
 const ripple=s=>{
  // Light strokes barely break the surface. Disturb the rim and
  // let the secondary rings disappear before the outer one.
  const t=s.z,w=t.mul(.05).add(.05),strength=spin.y
  const r=s.xy.length().add(s.x.mul(9).add(s.y.mul(4),t.mul(3)).sin().mul(.038,strength.oneMinus()))
  const ridge=x=>r.sub(x).div(w).pow2().negate().exp()
  const a=ridge(.93).add(ridge(.66).mul(.7,strength,step(.12,t)),ridge(.4).mul(.5,strength,step(.25,t)))
  const splash=smoothstep(.5,0,r).mul(.8,t.mul(2.6).min(1).oneMinus().pow2())
  // Two broken curls unwind in opposite senses at the oars. Ducks
  // and swimming strokes leave the ordinary spreading rings.
  const angle=atan(s.y,s.x).mul(spin.x).sub(t.mul(4))
  const curl=angle.mul(2).add(r.mul(15),s.x.mul(8).sin()).cos()
  const eddy=smoothstep(.23,.97,curl).mul(smoothstep(.94,.39,r),angle.sin().mul(.21).add(.5))
  const shade=smoothstep(.96,.12,r).mul(.74,t.oneMinus().max(0))
  return strength.lessThan(0).select(shade,mix(a,eddy,spin.x.abs()).add(splash).mul(.62,strength,t.oneMinus().max(0).pow(1.4)).clamp())
 }
 const opacity=s=>Fn(()=>{
  const a=bead(s).toVar()
  // A breath breaking through the surface. Several small films
  // share one expanding ring in the pool, with no extra droplets.
  If(spin.y.greaterThan(1.5),()=>{
   const rim=(x,y,r)=>s.xy.sub(vec2(x,y)).length().sub(r).abs()
   const films=rim(-.14,.08,.19).min(rim(.21,.32,.094)).min(rim(.48,-.19,.14))
    .min(rim(-.54,-.28,.08)).min(rim(.02,-.4,.105))
   a.assign(smoothstep(.046,.009,films).mul(s.z.oneMinus().max(0),.92))
  }).ElseIf(spin.z.greaterThan(.5),()=>{a.assign(ripple(s))})
  return a
 })()
 const material=(name,place)=>{
  const m=new T.MeshStandardMaterial({name,color:0xffffff,roughness:.35,transparent:true,depthWrite:false,alphaTest:.004})
  const from=attribute('splashOrigin','vec4'),go=attribute('splashMotion','vec4'),splash=varyingProperty('vec3')
  m.kw={key:name,place:({position:p})=>moving(clock,t=>place(t,p,from,go,splash)),cut:()=>opacity(splash),
   colour:({colour})=>spin.y.lessThan(0).select(vec3(.006,.015,.009),colour),
   // Keep the glint above a submerged beast. Only the borrowed shadow
   // resting on the surface swallows the reflection of the sun.
   output:({colour})=>spin.y.lessThan(-1.5).select(colour.min(vec3(.004,.008,.012)),colour)}
  return m
 }
 // Rings and drops are two shapes cut from one surface.
 const turns=new T.InstancedBufferAttribute(new Float32Array(rings*2),2).setUsage(T.DynamicDrawUsage)
 R.g.setAttribute('spin',turns)
 const ring=new T.Mesh(R.g,material('Rings',(t,p,from,go,splash)=>{
  const age=t.sub(go.x).div(go.y)
  spin.assign(vec3(attribute('spin','vec2'),1))
  splash.assign(vec3(p.xz,age))
  const radius=age.clamp().sqrt().mul(.9).add(.22).mul(from.w,step(0,age),step(age,1))
  const delta=p.xz.mul(radius)
  return vec3(delta.x,delta.dot(go.zw),delta.y).add(from.xyz)
 }))
 const drop=new T.Mesh(D.g,material('Drops',(t,p,from,go,splash)=>{
  const age=t.sub(go.w),centre=from.xyz.add(vec3(go.x,go.y.sub(age.mul(4.9)),go.z).mul(age))
  const live=step(0,age).mul(step(age,1.6),step(from.y.sub(.05),centre.y))
  spin.assign(vec3(0))
  splash.assign(vec3(p.xy,live))
  return centre.add(mat3(cameraWorldMatrix).mul(vec3(p.xy.mul(vec2(.8,1.25),from.w,live),0)))
 }))
 for(const m of [ring,drop]){
  m.frustumCulled=false;m.renderOrder=5;m.visible=false;m.name=m.material.name;scene.add(m)
  // Compile both layouts on landing, before the first stroke of an oar.
  warmLayout(scene,new T.Mesh(m.geometry.clone(),m.material))
 }
 let epoch
 const drift=new Uint8Array(rings)
 const put=(P,a,b)=>{P.a.setXYZW(P.i,...a);P.b.setXYZW(P.i,...b);P.i=(P.i+1)%P.n;P.a.needsUpdate=P.b.needsUpdate=true}
 return {
  // size is about how far the rings run, in metres. wet: how many drops.
  at(x,z,size=1,{wet=1,y,spin=0,shade=false,bubbles=false}={}){
   drift[R.i]=y==null?1:0
   turns.setXY(R.i,spin,shade==='borrowed'?-2:shade?-1:bubbles?2:Math.min(1,max(.057,wet*wet)));turns.needsUpdate=true
   y??=wave(x,z)
   const t=clock.value,life=shade||bubbles?.64:1.3+.5*size
   put(R,[x,y+.045,z,size*1.25],[t,life,0,0]);R.until=max(R.until,t+life)
   if(shade||bubbles)return
   const n=Math.round((quality==='low'?6:13)*wet*sqrt(size))
   for(let i=0;i<n;i++){const a=random()*2*PI,v=(.4+random())*sqrt(size);put(D,[x+.1*size*sin(a),y+.03,z+.1*size*cos(a),(.012+.02*random())*(.6+.5*size)],[v*sin(a),1.4+2.4*random()*sqrt(size),v*cos(a),t])}
   if(n)D.until=t+1.6
  },
  update(world){
   // Keep the launch times small without integrating a second clock.
   epoch??=world
   const t=clock.value=world-epoch
   ring.visible=t<R.until;drop.visible=t<D.until
   if(!ring.visible)return
   // An oar puddle or a duck's rings heave and tilt with the passing
   // crest. Leave splashes with an explicit height on their own pond.
   for(let i=0;i<rings;i++){
    if(!drift[i]||t>R.b.getX(i)+R.b.getY(i))continue
    const x=R.a.getX(i),z=R.a.getZ(i),h=wave(x,z),r=R.a.getW(i)*.6
    R.a.setY(i,h+.034)
    R.b.setZ(i,(wave(x+r,z)-wave(x-r,z))/(2*r))
    R.b.setW(i,(wave(x,z+r)-wave(x,z-r))/(2*r))
   }
   R.a.needsUpdate=R.b.needsUpdate=true
  }
 }
}
