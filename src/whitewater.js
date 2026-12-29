import {cascade} from './chaudiere.js'
import * as T from 'three'
import {rapids} from '../shared/rapids.js'
import {streetRandom} from '../shared/streets.js'
import {seedAt} from '../shared/grove.js'
import {weathered,rockMaterial} from './wildRocks.js'

// Surveyed rapids. The eight nearest marks churn whatever water lies there,
// lake level or river, and boulders break it. Positions are from the eye.
export const chuteGLSL=/* glsl */`
 uniform vec4 chutes[8];
 float whitewater(vec2 p){
  float f=0.;
  for(int i=0;i<8;i++){
   vec4 c=chutes[i];
   if(c.w<=0.)break;
   f=max(f,c.w*(1.-smoothstep(c.z*.3,c.z,length(p-c.xy))));
  }
  return f;
 }
`
export const chuteUniforms={chutes:{value:Array.from({length:8},()=>new T.Vector4())}}
const marks=rapids.filter(r=>!r.section).flatMap(r=>r.points.map(([x,z])=>({x,z,r:r.fall?15:20,force:r.fall?1:.82})))

export function whitewater(scene,chart,quality='balanced',uniforms){
 const land=(chart.source||chart).country,list=chuteUniforms.chutes.value
 if(!land)return ()=>{}
 const kettles=cascade(scene,chart,quality,uniforms)
 const stones=new T.InstancedMesh(weathered(377,false,5),rockMaterial(),220)
 stones.name='Rocks in the rapids';stones.frustumCulled=false;stones.receiveShadow=true;stones.castShadow=quality!=='low'
 stones.count=0;stones.visible=false;scene.add(stones)
 const pose=new T.Object3D(),tint=new T.Color(),level=(x,z)=>chart.water(x,z)?0:land.still(x,z)
 let near=[],px=Infinity,pz=Infinity
 function gather(x,z){
  px=x;pz=z
  near=marks.map(m=>({...m,d:(m.x-x)**2+(m.z-z)**2})).filter(m=>m.d<900*900).sort((a,b)=>a.d-b.d)
  stones.count=0
  for(const m of near.slice(0,16)){
   if(m.d>520*520)break
   const rnd=streetRandom(seedAt(m.x,m.z))
   for(let i=0;i<13&&stones.count<220;i++){
    const a=rnd()*6.28318,r=Math.sqrt(rnd())*m.r*.95,u=m.x+r*Math.sin(a),v=m.z+r*Math.cos(a),s=.3+1.15*rnd()**2,turn=rnd()*6.28,tone=rnd(),y=level(u,v)
    if(y===null)continue
    const bed=chart.height(u,v)
    if(y-bed>2.4)continue
    pose.position.set(u,Math.max(bed-.1,y-.24*s-.1*rnd()),v);pose.rotation.set(.3*(tone-.5),turn,.24*Math.sin(turn*3));pose.scale.set(s*1.25,s*.8,s)
    pose.updateMatrix();stones.setMatrixAt(stones.count,pose.matrix)
    stones.setColorAt(stones.count++,tint.setScalar(.6+.4*tone))
   }
  }
  stones.visible=stones.count>0
  stones.instanceMatrix.needsUpdate=true
  if(stones.instanceColor)stones.instanceColor.needsUpdate=true
 }
 return camera=>{
  kettles(camera)
  const {x,z}=camera.position
  if((x-px)**2+(z-pz)**2>1600)gather(x,z)
  for(let i=0;i<8;i++){const m=near[i];m?list[i].set(m.x-x,m.z-z,m.r,m.force):list[i].set(0,0,1,0)}
 }
}
