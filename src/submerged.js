import {newGround} from './newGround.js'
import {vec2,vec3} from 'three/tsl'
import {matrix,moving} from './webgpu/land.js'
import * as T from 'three/webgpu'
import {seeded} from '../shared/rules.js'
import {portFinds} from '../shared/dives.js'
import {perchSchool,fishClearance,shyOfEye} from './atmosphereFish.js'
import {suspendedSilt} from './atmosphereDepth.js'
import {rockMaterial} from './wildRocks.js'

const {sin,cos,PI,floor}=Math
const tau=2*PI

// A rosette of curved ribbon leaves. Keep the roots fixed as the tips
// follow two overlapping currents. Shade the crowded centre more deeply.
function ribbons(clock){
 const rand=seeded(233),verts=[],colors=[],indices=[]
 const color=new T.Color(),tones=[[.05,.13,.035],[.085,.12,.03],[.12,.105,.035]]
 for(let i=0;i<9;i++){
  // Tape grass: long pleated blades that lie over at the tip.
  const a=i*2.4,length=.42+.58*rand(),spread=.16+rand()*.6,tone=tones[i%3],w0=.017+.014*rand(),twist=rand()*2-1
  for(let j=0;j<=8;j++){
   const t=j/8,h=length*(t-.12*t**3),w=w0*(.55+1.1*t-1.5*t**5)*(1+.16*sin(t*31+i))
   const r=.03+spread*t*t*length+.03*sin(t*7+a),q=a+PI/2+twist*t
   const v=verts.length/3
   for(const side of [-1,0,1]){
    verts.push(r*sin(a)+side*w*sin(q),h-(side?0:.006),r*cos(a)+side*w*cos(q))
    color.setRGB(...tone).multiplyScalar((.4+1.5*t)*(side?1:.72)*(t>.86?1.3:1)).toArray(colors,colors.length)
   }
   if(j)for(const k of [0,1])indices.push(v-3+k,v-2+k,v+k,v+k,v-2+k,v+1+k)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const origin=matrix().element(3).xz
 mat.kw={key:'tape grass',place:({position:p})=>moving(clock,time=>{
  const phase=origin.dot(vec2(1.3,.57)).add(p.y.mul(3))
  // The whole patch bows in the long surge. The tips trail a
  // little behind the stems and flutter independently in its wake.
  const surge=origin.dot(vec2(.26,.13)).add(time.mul(1.58)).sub(p.y.mul(.83)).sin()
  const bend=surge.mul(.24).add(time.mul(2.3).add(phase).sin().mul(.088))
  return p.add(vec3(bend,bend.pow2().mul(-.41),surge.mul(.13).add(time.mul(.91).add(phase).cos().mul(.11))).mul(p.y.pow2()))
 })}
 return new T.InstancedMesh(geo,mat,49*12)
}

// A stone rolled by the ice: round on the whole, with a few flats worn on it.
function cobble(){
 const g=new T.IcosahedronGeometry(1,3),p=g.attributes.position,n=new T.Vector3(),shade=[],rand=seeded(58)
 const flats=Array.from({length:9},()=>[new T.Vector3(rand()-.5,rand()-.5,rand()-.5).normalize(),.74+.2*rand()])
 for(let i=0;i<p.count;i++){
  n.fromBufferAttribute(p,i)
  let r=1+.05*sin(n.x*5+n.y*3)+.04*sin(n.z*7-n.y*4)
  for(const [q,d]of flats){const k=n.dot(q)*r;if(k>d)r*=1-.8*(k-d)/k}
  p.setXYZ(i,n.x*r,n.y*r,n.z*r)
  const l=.55+.45*Math.min(1,Math.max(0,n.y+.7));shade.push(l,l,l)
 }
 g.setAttribute('normal',p.clone())
 g.setAttribute('color',new T.Float32BufferAttribute(shade,3))
 return g
}

// Seed 4 m patches on the bottom, independent of the swimmer. Refill two
// bounded batches only when crossing a patch edge or editing the terrain.
function lakeBottom(scene,terrain,clock){
 const group=new T.Group()
 group.name='Submerged shoals'
 group.visible=false
 scene.add(group)
 const stones=new T.InstancedMesh(cobble(),rockMaterial(),49*20)
 const grass=ribbons(clock)
 for(const mesh of [stones,grass]){
  mesh.frustumCulled=false
  mesh.receiveShadow=true
  group.add(mesh)
 }
 const pose=new T.Object3D(),colour=new T.Color()
 const came=newGround((terrain.source||terrain).country)
 let col,row,revision
 return (eye,wet)=>{
  group.visible=wet
  if(!wet)return
  const x=floor(eye.x/4),z=floor(eye.z/4)
  if(!came()?.(eye.x-16,eye.z-16,32)&&x===col&&z===row&&terrain.version===revision)return
  col=x;row=z;revision=terrain.version
  grass.count=stones.count=0
  for(let a=x-3;a<=x+3;a++)for(let b=z-3;b<=z+3;b++){
   const rand=seeded(Math.imul(a,73856093)^Math.imul(b,19349663))
   const px=4*a+4*rand(),pz=4*b+4*rand()
   const plants=rand()<.78?12:0
   const height=.58+.77*rand(),radius=.22+.48*rand()
   for(let i=-plants;i<20;i++){
    const angle=tau*rand(),r=rand()*(i<0?1.35:2.2)
    const u=px+sin(angle)*r,v=pz+cos(angle)*r
    const size=radius*(i===0?1:.058+.34*rand()**3)
    const spin=rand()*tau,tone=rand(),scale=rand()
    const y=terrain.height(u,v)
    if(y>-.83||y< -14||!terrain.water(u,v))continue
    if(portFinds.some(s=>(s.x-u)**2+(s.z-v)**2<1.7))continue
    if(i<0){
     if(y< -8.2)continue
     pose.scale.setScalar(Math.min(-y-.24,height*(.41+.67*scale)))
     pose.position.set(u,y-.06,v)
     pose.rotation.set(0,spin,0)
     pose.updateMatrix()
     grass.setMatrixAt(grass.count++,pose.matrix)
    }else{
     pose.position.set(u,y-size*.08,v)
     pose.rotation.set(.13*scale,spin,.3*tone)
     pose.scale.set(size*1.32,size*(.35+.27*scale),size)
     pose.updateMatrix()
     stones.setMatrixAt(stones.count,pose.matrix)
     colour.setHex(tone>.4?0xe9e2cf:0xcdb394).multiplyScalar(.5+.8*scale)
     stones.setColorAt(stones.count++,colour)
    }
   }
  }
  for(const mesh of [stones,grass]){
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
 }
}

// Each school cruises an ellipse in a fixed 6 m patch. Jitter individual
// tracks, and fan out and dive as a swimmer approaches. One animated draw.
export function openShoals(scene,chart,uniforms,quality){
 // Swimming trajectories run continuously across the wave shader's 256s wrap.
 const time={value:0}
 const silt=suspendedSilt({time,day:uniforms.day},quality)
 scene.add(silt)
 const count=quality==='low'?4:7
 const fish=perchSchool(scene,time,25*count),near=perchSchool(scene,time,25*count,true)
 const pose=new T.Object3D()
 const bed=lakeBottom(scene,chart,time)
 return (eye,t)=>{
  time.value=t
  const wet=!!uniforms.submerged.value
  bed(eye,wet)
  silt.visible=fish.visible=near.visible=wet
  if(!wet)return
  const col=floor(eye.x/6),row=floor(eye.z/6)
  fish.count=near.count=0
  for(let a=col-2;a<=col+2;a++)for(let b=row-2;b<=row+2;b++){
   const rand=seeded(Math.imul(a,93111133)^Math.imul(b,85439243))
   const x=6*a+1+4*rand(),z=6*b+1+4*rand()
   const range=Math.hypot(x-eye.x,z-eye.z)
   if(range>15)continue
   const axis=tau*rand(),ux=sin(axis),uz=cos(axis)
   const phase=tau*rand(),depth=1.1+3.5*rand()
   const scatter=1-T.MathUtils.smoothstep(range,1.6,4.1)
   for(let i=0;i<count;i++){
    const t=phase+time.value*.34+.089*i+.13*rand()
    const r=1.42+1.7*rand(),w=.57+.87*rand()
    const u=r*cos(t),v=w*sin(t)+scatter*(2*rand()-1)
    const px=x+u*ux-v*uz,pz=z+u*uz+v*ux
    const bottom=chart.height(px,pz)
    const y=fishClearance(portFinds,px,pz,Math.max(bottom+.32+.36*rand(),-depth+.14*sin(4*t)-.57*rand()-scatter*.72))
    const size=.95+.72*rand()
    const p=pose.position.set(px,y,pz),d=shyOfEye(p,eye,size)
    if(p.y>-.4||!chart.water(p.x,p.z)||d<2&&p.y<chart.height(p.x,p.z)+.1)continue
    pose.rotation.set(0,-Math.atan2(uz,ux)-Math.atan2(w*cos(t),-r*sin(t)),.07*cos(t),'YXZ')
    pose.scale.setScalar(size*(1-T.MathUtils.smoothstep(range,10,15)))
    pose.updateMatrix()
    const school=d<4?near:fish
    school.setMatrixAt(school.count++,pose.matrix)
   }
  }
  fish.instanceMatrix.needsUpdate=near.instanceMatrix.needsUpdate=true
 }
}
