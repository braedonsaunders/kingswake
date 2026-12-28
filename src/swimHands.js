import * as T from 'three'
import {whenReady} from './props.js'

const {sin,cos,PI,min,max}=Math
const {lerp,damp,smoothstep}=T.MathUtils
const tau=2*PI

// One breaststroke, in view decimetres. Lead with the fingertips, turn the
// palms out to catch, pull past the ribs, fold both elbows and shoot forward.
// Keys are [right palm x,y,z, pitch, yaw, roll from palm down].
const stroke=[
 [1.31,-1.69,-6.65, .38, .38,-.14],
 [1.51,-1.67,-6.78, .36, .26,-.29],
 [2.57,-1.69,-6.13, .16,-.13,-.54],
 [3.57,-1.8,-5.02,-.28,-.16,-.24],
 [3.68,-1.97,-3.83,-.64, .39, .07],
 [2.74,-2.31,-3.34,-.26, .88, .62],
 [1.69,-2.24,-4.26, .28, .6, .81],
 [1.38,-1.9,-5.76, .43, .33, .47],
]
function sample(phase,pose){
 const n=stroke.length,t=phase*n,i=Math.floor(t),u=t-i
 const a=stroke[(i+n-1)%n],b=stroke[i%n],c=stroke[(i+1)%n],d=stroke[(i+2)%n]
 for(let j=0;j<6;j++){
  const v=(c[j]-a[j])*.5,w=(d[j]-b[j])*.5,h=c[j]-b[j]
  pose[j]=b[j]+u*(v+u*(3*h-2*v-w+u*(v+w-2*h)))
 }
}

// The arms draw after the world pass. Give them their own rippling water
// edge and reflected light while keeping the original stitches and grain.
function wetSurface(source,water){
 const mat=source.clone()
 mat.roughness*=.62
 mat.bumpScale*=.65
 mat.customProgramCacheKey=()=>'swim'+source.customProgramCacheKey()
 mat.onBeforeCompile=shader=>{
  source.onBeforeCompile(shader)
  shader.uniforms.swimWater=water
  shader.fragmentShader='uniform vec4 swimWater;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 p=-vViewPosition*10.;
    float t=swimWater.x;
    float a=sin(p.x*5.3+p.z*3.6+t*3.8);
    float b=sin(p.z*7.4-p.x*2.7-t*3.+a);
    float h=p.y+1.89+.064*a+.047*b;
    float water=mix(1.-smoothstep(-.045,.035,h),1.,swimWater.y);
    float crest=(1.-smoothstep(.005,.029,abs(h)))*(1.-swimWater.y);
    float lens=1.-smoothstep(.0,.26,abs(a+.69*b));
    float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    vec3 skyLight=vec3(.44,.84,1.)*swimWater.z;
    outgoingLight+=skyLight*(.09*fresnel+.1*crest);
    // Lake water, not glass: green, and thicker the further down they reach.
    vec3 under=outgoingLight*vec3(.42,.66,.6)*swimWater.w;
    under=mix(under,vec3(.1,.2,.175)*swimWater.z*swimWater.w,.62*smoothstep(0.,1.,-h)*(1.-swimWater.y));
    under+=skyLight*vec3(.8,1.,.8)*(.012+.06*lens*max(normal.y,0.));
    outgoingLight=mix(outgoingLight,under,water);
    #include <opaque_fragment>`)
 }
 return mat
}

// A single batch follows both hands. Drops fly in arcs from the catch,
// while trapped air trails off the cuff and rises away from a diver.
function spray(scene){
 const pool=Array.from({length:64},()=>({life:0}))
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{light:{value:1}},
  vertexShader:`
   varying vec2 disk;
   void main(){
    disk=uv*2.-1.;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 disk;
   uniform float light;
   void main(){
    float r=length(disk);
    float rim=smoothstep(.44,.95,r);
    float flash=1.-smoothstep(.09,.46,length(disk-vec2(-.33,.44)));
    float a=(.16+rim*.48+flash*.8)*(1.-smoothstep(.84,1.,r));
    vec3 col=mix(vec3(.23,.56,.72),vec3(1.),rim+flash);
    gl_FragColor=vec4(col*light,a);
    #include <colorspace_fragment>
   }`
 })
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(2,2),mat,pool.length)
 mesh.frustumCulled=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(mesh)
 const matrix=new T.Matrix4(),rand=Math.random
 let cursor=0
 function emit(arm,dt,rate,submerged){
  const {side,hand}=arm
  arm.drops+=dt*rate
  while(arm.drops>=1){
   arm.drops--
   const p=pool[cursor++%pool.length]
   p.bubble=submerged
   p.life=submerged?.36+.56*rand():.27+.19*rand()
   p.x=side*(hand.position.x+.94*(rand()-.5))
   p.y=submerged?hand.position.y:-1.86
   p.z=hand.position.z+.79*rand()
   p.dx=side*(rand()*4-.73)
   p.dy=submerged?1.6+1.5*rand():2.5+5.1*rand()
   p.dz=submerged?2.5:1+rand()*3
   p.size=.011+.048*rand()**2
  }
 }
 function update(dt,day){
  let count=0
  for(const p of pool){
   if(p.life<=0)continue
   p.life-=dt
   if(p.life<=0)continue
   if(!p.bubble)p.dy-=34*dt
   p.x+=p.dx*dt
   p.y+=p.dy*dt
   p.z+=p.dz*dt
   if(!p.bubble&&p.y< -1.91){p.life=0;continue}
   const r=p.size*min(1,8*p.life)
   const stretch=p.bubble?0:.15*r
   matrix.set(r,stretch*p.dx,0,p.x,0,r+stretch*Math.abs(p.dy),0,p.y,0,0,1,p.z,0,0,0,1)
   mesh.setMatrixAt(count++,matrix)
  }
  mat.uniforms.light.value=.23+day*.77
  mesh.count=count
  mesh.instanceMatrix.needsUpdate=true
 }
 return {emit,update}
}

export function makeSwimHands(swimArm){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,16/9,.035,24)
 const water={value:new T.Vector4()},materials=new Map()
 const drops=spray(scene)
 const arms=[1,-1].map(side=>{
  const arm=swimArm()
  const group=new T.Group()
  group.scale.x=side
  group.add(arm.hand,arm.sleeve)
  whenReady(()=>group.traverse(o=>{
   if(!o.isMesh)return
   const m=o.material
   if(!materials.has(m))materials.set(m,wetSurface(m,water))
   o.material=materials.get(m)
  }))
  scene.add(group)
  return {...arm,side,drops:0}
 })
 const heel=new T.Vector3(),pose=new Float32Array(6)
 let fast=0,bank=0,back=0,dive=0,under=0,last=-1
 function update(dt,game,aspect){
  const {phase,pace,sprint,submerged,depth,diving,rising,strafe=0,forward=0}=game.swimmer
  const day=game.day??1,t=game.clock
  const narrow=1-smoothstep(aspect,.55,1.48)
  if(camera.aspect!==aspect){
   camera.aspect=aspect
   camera.fov=56+11*narrow
   camera.updateProjectionMatrix()
  }
  const elapsed=t-last
  last=t
  if(elapsed>.5){
   fast=bank=back=dive=0
   under=submerged?1:0
  }
  // Stagger into the crawl over half a beat. Closing the gap more
  // slowly avoids playing the stroke in reverse when sprint is released.
  fast=sprint?min(1,fast+2.5*dt):max(0,fast-1.4*dt)
  bank=damp(bank,strafe,7,dt)
  back=damp(back,max(0,-forward),7,dt)
  dive=damp(dive,rising?1:diving?-1:0,7,dt)
  under=damp(under,submerged?1:0,14,dt)
  const light=1-.67*smoothstep(depth,0,9)
  water.value.set(t,under,(.18+.82*day)*light,light)
  const width=1-.5*narrow
  const drive=smoothstep(pace,0,.82)
  const pull=drive*(1-.69*back)
  drops.update(max(elapsed,dt),day)
  for(const arm of arms){
   const {hand,sleeve,plates,side,reach,heel:cuff}=arm
   const cycle=phase+(side===1?.015+.485*fast:0)
   sample(cycle,pose)
   const [x,y,z,pitch,yaw,roll]=pose
   const sweep=sin(cycle*tau),turn=cos(cycle*tau)
   const recover=fast*smoothstep(-sweep,0,.9)
   const bob=sin(t*2.63+side*.68)
   hand.position.set(
    width*(lerp(2.66+.65*sweep,x,pull)+.94*recover+.61*narrow+.18*side*bank),
    lerp(-2.13+.22*turn,y,pull)+.08*bob+.37*dive+.61*recover+.06*side*bank,
    lerp(-5.31-.4*turn,z,pull)-.18*fast-.2*side*bank)
   hand.rotation.set(
    lerp(.22+.22*turn,pitch,pull)+.25*dive+.06*bob,
    lerp(.75-.37*sweep,yaw,pull)-.16*side*bank-.16*narrow,
    PI/2+lerp(-.52*turn,roll,pull)+.17*recover,'YXZ')
   if(game.haul){
    const u=game.haul.t
    const reach=smoothstep(u,0,side>0?.16:.25),lift=smoothstep(u,.24,.82)
    hand.position.lerp(heel.set(width*(2.25+lift*.4),.45-4.95*lift,-6.4+2.15*lift),reach)
    hand.rotation.set(.44-.95*lift,.14*side,PI/2-.23,'YXZ')
   }
   heel.copy(cuff).applyQuaternion(hand.quaternion).add(hand.position)
   reach(sleeve,heel,width*(4.1+.28*sweep),-3.38+.21*dive+.7*recover,-1.72)
   sleeve.rotateY(-.72+roll*.32*pull)
   plates.visible=!!game.p.gear?.coat
   const caught=smoothstep(sweep,.58,.98)
   drops.emit(arm,min(.08,dt),5+drive*(8+61*caught+24*recover),submerged)
  }
 }
 return {scene,camera,update}
}
