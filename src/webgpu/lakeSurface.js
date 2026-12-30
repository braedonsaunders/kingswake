import * as T from 'three/webgpu'
import {Fn,Loop,vec2,vec3,vec4,float,texture,uniform,positionGeometry,cameraProjectionMatrix,cameraViewMatrix,cameraPosition,
 varyingProperty,normalize,abs,dot,max,min,mix,smoothstep} from 'three/tsl'
import {inputs,painted} from './water.js'
import {skyLight} from './waterSky.js'
import {cloudShade,haze} from './light.js'
import {bands} from './lakeSpectrum.js'
import {waveCount} from '../highseasFields.js'

// Concentric arcs concentrate vertices close to the eye. Leave some
// behind the eye too, so the wind can push a crest into the picture.
function net(quality,height,yaw){
 const cols={high:300,balanced:220,low:148}[quality],rows=Math.floor(cols*.72)
 const g=new T.BufferGeometry(),p=new Float32Array((cols+1)*(rows+1)*3),index=[]
 const cone=height>14?Math.PI:1.54
 for(let j=0;j<=rows;j++){
  const v=j/rows,r=(v*10+v**3*39+v**8*300+v**29*17700)*Math.min(6,Math.sqrt(Math.max(1,height*.5)))
  for(let i=0;i<=cols;i++){
   const k=j*(cols+1)+i,a=yaw+(i*2/cols-1)*cone
   p[k*3]=Math.sin(a)*r;p[k*3+2]=-Math.cos(a)*r
   if(j&&i)index.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)
  }
 }
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(index)
 return g
}

export function surface(u,sea,fft,reflection,quality,camera,yaw){
 const field=texture(fft.texture),mirror=texture(reflection.texture),project=uniform(new T.Matrix4())
 const {train,coast,bed,surveyWindow,detailWindow,day,radiance,lightDir,turbulence,drift}=inputs(u,
  'train coast bed surveyWindow detailWindow day radiance lightDir turbulence drift')
 const {vault}=skyLight(u)
 const power=uniform(Math.min(1,sea.speed/17)),at=varyingProperty('vec3'),slope=varyingProperty('vec2')
 const height=varyingProperty('float'),sound=varyingProperty('vec2'),tip=varyingProperty('float')
 const axes=bands.slice(0,fft.count).map(({span,turn})=>{
  const x=vec2(Math.cos(turn),Math.sin(turn)),z=vec2(-Math.sin(turn),Math.cos(turn))
  const local=p=>vec2(dot(p,x),dot(p,z)).div(span)
  const world=q=>x.mul(q.x).add(z.mul(q.y))
  return {local,world}
 })
 const vertex=Fn(()=>{
  const p=positionGeometry.xz,r=p.length()
  const bottom=(map,window)=>map.sample(p.mul(window.z).add(window.xy)).level(0).rg.mul(255).sub(84).mul(window.w)
  sound.assign(mix(bottom(coast,detailWindow),bottom(bed,surveyWindow),smoothstep(24,38,r)))
  const gain=smoothstep(-.03,4.2,sound.x).mul(.9).add(.1)
  const h=float(0).toVar(),gradient=vec2(0).toVar(),peak=float(0).toVar()
  // Match waveTrain.wave, including the distance filter and second harmonic.
  Loop(waveCount,({i})=>{
   const q=train.element(i),phase=dot(q.xy,p).add(q.z),s=phase.sin(),k=q.xy.length()
   const a=q.w.mul(gain,smoothstep(36,111,r.mul(k)).oneMinus())
   h.addAssign(a.mul(s.add(s.pow2().mul(.18).sub(.09))))
   gradient.addAssign(q.xy.mul(a,phase.cos(),s.mul(.36).add(1)))
   peak.addAssign(a.mul(s,k))
  })
  const shift=vec2(0).toVar()
  for(let i=0;i<Math.min(2,axes.length);i++){
   const {local,world}=axes[i],fade=smoothstep(20,92,r.mul(i?4:1)).oneMinus()
   const swell=field.sample(local(p)).depth(i*2).level(0).xyz.mul(fade,gain)
   shift.addAssign(world(swell.xz));h.addAssign(swell.y)
  }
  at.assign(vec3(p.x.add(shift.x),h,p.y.add(shift.y)))
  slope.assign(gradient);height.assign(h);tip.assign(peak)
  return cameraProjectionMatrix.mul(vec4(cameraViewMatrix.mul(vec4(at.x,h.sub(cameraPosition.y),at.z,0)).xyz,1))
 })
 const fragment=Fn(()=>{
  const p=at.xz,eye=vec3(at.x,at.y.sub(cameraPosition.y),at.z),v=normalize(eye.negate()),r=eye.length()
  const gradient=slope.toVar(),foam=float(0).toVar(),fold=tip.toVar()
  const gust=turbulence.sample(p.div(49).sub(drift.mul(vec2(.003,.001)))).r
  const chop=mix(smoothstep(.35,.67,gust),gust.mul(.48).add(.79),smoothstep(.05,.43,power))
  for(let i=0;i<axes.length;i++){
   const {local,world}=axes[i],q=field.sample(local(p)).depth(i*2+1).level(0)
   const far=smoothstep(24,140,r.mul([1,4,16][i])).oneMinus()
   gradient.addAssign(world(q.xy).mul(far,chop))
   foam.addAssign(q.z.mul(far,[1,.62,.2][i]))
   fold.addAssign(q.w.mul(far,[.78,.29,.07][i]))
  }
  const n=normalize(vec3(gradient.x.negate(),1,gradient.y.negate())),ray=v.negate().reflect(n)
  const bounce=normalize(vec3(ray.x,abs(ray.y),ray.z))
  const clip=project.mul(vec4(bounce,0)),uv=clip.xy.div(max(.001,clip.w)).mul(vec2(.5,-.5)).add(.5)
  const edges=abs(uv.sub(.5)),trust=smoothstep(.4,.5,max(edges.x,edges.y)).oneMinus()
  const reflected=mix(vault(bounce),mirror.sample(uv).level(0).rgb,trust)
  const sun=max(0,dot(n,lightDir)),cloud=cloudShade(p.add(cameraPosition.xz))
  const face=dot(n,v).saturate(),fresnel=face.oneMinus().pow(5).mul(.88).add(.025)
  const bright=dot(bounce,lightDir).saturate()
  const glitter=bright.pow(mix(2600,470,power)).mul(21).add(bright.pow(55).mul(.18))
  const body=mix(vec3(.007,.043,.053),vec3(.033,.144,.123),sun.mul(.74).add(height.mul(.27)).saturate())
  const thin=smoothstep(.17,.9,fold.add(height.mul(.48))),back=max(0,dot(v.negate(),lightDir)).pow(3)
  const clear=body.mul(day.mul(.95).add(.05),cloud).add(vec3(.062,.37,.26).mul(thin,back.mul(.83).add(.17),radiance,cloud))
  const c=mix(clear,reflected,fresnel).add(radiance.mul(glitter,cloud))
  const bubbles=turbulence.sample(p.mul(.48)).g
  const white=smoothstep(.17,.59,foam.mul(power).add(bubbles.sub(.51).mul(.42)))
  const froth=vec3(.73,.83,.87).mul(day.mul(.5).add(.04)).add(radiance.mul(sun,.38,cloud))
  return vec4(haze(mix(c,froth,white),at.add(cameraPosition.mul(vec3(1,0,1)))),.2)
 })
 const m=painted('Wind on Lake Nipissing',{side:T.DoubleSide})
 m.vertexNode=vertex();m.outputNode=fragment()
 const mesh=new T.Mesh(net(quality,camera.position.y,yaw),m)
 mesh.frustumCulled=false
 return {mesh,project:project.value}
}
