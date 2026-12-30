import * as T from 'three/webgpu'
import {Fn,Loop,vec2,vec3,vec4,float,texture,uniform,positionGeometry,cameraProjectionMatrix,cameraViewMatrix,cameraPosition,
 varyingProperty,normalize,abs,dot,max,min,mix,smoothstep} from 'three/tsl'
import {inputs,painted} from './water.js'
import {skyLight} from './waterSky.js'
import {cloudShade,haze} from './light.js'
import {bands} from './lakeSpectrum.js'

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
 const {ripples,train,coast,bed,surveyWindow,detailWindow,day,radiance,lightDir,turbulence,drift}=inputs(u,
  'ripples train coast bed surveyWindow detailWindow day radiance lightDir turbulence drift')
 const {vault}=skyLight(u)
 const heading=vec2(Math.sin(sea.direction),-Math.cos(sea.direction))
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
  // Match the hull probes, including the distance filter and second harmonic.
  Loop(u.train.value.length,({i})=>{
   const q=train.element(i),phase=dot(q.xy,p).add(q.z),s=phase.sin(),k=q.xy.length()
   const a=q.w.mul(gain,smoothstep(64,235,r.mul(k)).oneMinus())
   h.addAssign(a.mul(s.add(s.pow2().mul(.18).sub(.09))))
   gradient.addAssign(q.xy.mul(a,phase.cos(),s.mul(.36).add(1)))
   peak.addAssign(a.mul(s,k))
  })
  const shift=vec2(0).toVar()
  for(let i=0;i<Math.min(2,axes.length);i++){
   const {local,world}=axes[i],fade=smoothstep(20,92,r.mul(i?4:1)).oneMinus()
   const swell=field.sample(local(p)).depth(i*2).level(0).mul(fade,gain)
   shift.addAssign(world(swell.xz));h.addAssign(swell.y);peak.addAssign(swell.w.mul(i?.21:.75))
  }
  at.assign(vec3(p.x.add(shift.x),h,p.y.add(shift.y)))
  slope.assign(gradient);height.assign(h);tip.assign(peak)
  return cameraProjectionMatrix.mul(vec4(cameraViewMatrix.mul(vec4(at.x,h.sub(cameraPosition.y),at.z,0)).xyz,1))
 })
 const fragment=Fn(()=>{
  const p=at.xz,eye=vec3(at.x,at.y.sub(cameraPosition.y),at.z),v=normalize(eye.negate()),r=eye.length()
  const gradient=vec2(slope).toVar(),foam=float(0).toVar(),variance=float(0).toVar()
  const gust=turbulence.sample(p.div(49).sub(drift.mul(vec2(.003,.001)))).r
  const chop=mix(smoothstep(.35,.67,gust),gust.mul(.48).add(.79),smoothstep(.05,.43,power))
  const footprint=max(.0001,p.fwidth().length())
  for(let i=0;i<axes.length;i++){
   const {local,world}=axes[i],lod=footprint.mul(fft.texture.image.width*.73/bands[i].span).log2().max(0)
   const q=field.sample(local(p)).depth(i*2+1).level(lod)
   const far=smoothstep(85,820,r.mul([1,4,16][i])).oneMinus()
   gradient.addAssign(world(q.xy).mul(far,chop))
   foam.addAssign(q.z.mul(far,[1,.62,.2][i]))
   variance.addAssign(q.w.sub(dot(q.xy,q.xy).mul(far,far)).max(0))
  }
  // Where a mesh triangle covers many waves, bring back the long slopes
  // as filtered normals. Blend two unrelated scales to hide their period.
  const beyond=smoothstep(25,135,r).mul(smoothstep(.035,.26,power))
  const coarse=field.sample(axes[0].local(p.mul(.136))).depth(1).level(footprint.mul(.82).max(1).log2())
  const broad=field.sample(axes[1%axes.length].local(p.mul(.029))).depth(1).level(footprint.mul(.91).max(1).log2())
  gradient.addAssign(axes[0].world(coarse.xy).mul(beyond,.82),axes[1%axes.length].world(broad.xy).mul(beyond,.51))
  foam.addAssign(beyond.mul(coarse.z.add(broad.z),.56))
  const fine=ripples.sample(p.mul(1.38).add(drift.mul(vec2(.041,.083)))).rg.sub(.5)
  gradient.addAssign(fine.mul(.49,chop,smoothstep(4,15,r).oneMinus()))
  const rough=variance.mul(24).add(footprint.mul(.15).min(.45).mul(power)).sqrt().saturate()
  const n=normalize(vec3(gradient.x.negate(),1,gradient.y.negate())),ray=v.negate().reflect(n)
  const bounce=normalize(vec3(ray.x,abs(ray.y),ray.z))
  const clip=project.mul(vec4(bounce,0)),uv=clip.xy.div(max(.001,clip.w)).mul(vec2(.5,-.5)).add(.5)
  const edges=abs(uv.sub(.5)),trust=smoothstep(.4,.5,max(edges.x,edges.y)).oneMinus()
  const reflected=mix(vault(bounce),mirror.sample(uv).level(0).rgb,trust.mul(rough.mul(.65).oneMinus()))
  const sun=max(0,dot(n,lightDir)),cloud=cloudShade(p.add(cameraPosition.xz))
  const face=mix(abs(dot(n,v)),abs(v.y).add(rough.mul(.1)),rough.mul(.68)).saturate()
  const fresnel=face.oneMinus().pow(5).mul(rough.mul(-.32).add(.63)).add(.021)
  const bright=dot(normalize(v.add(lightDir)),n).saturate(),width=mix(3650,145,rough)
  const glitter=bright.pow(width).mul(width,.0022).add(bright.pow(108).mul(.115))
  const deep=smoothstep(.12,6.9,sound.x.add(gust.sub(.5).mul(.87)))
  const body=mix(vec3(.062,.098,.052),vec3(.0045,.0215,.0275),deep).add(vec3(.009,.011,.001).mul(gust.add(.45)))
  const thin=smoothstep(.14,.89,tip.add(height.mul(.62))),back=max(0,dot(v.negate(),lightDir)).pow(3)
  const clear=body.mul(day.mul(.95).add(.05),cloud,sun.mul(.59).add(.67))
   .add(vec3(.049,.101,.032).mul(thin,back.mul(.83).add(.12),radiance,cloud))
  const c=mix(clear,reflected,fresnel).add(radiance.mul(glitter,cloud))
  const across=vec2(heading.y.negate(),heading.x)
  const windUV=vec2(dot(p,heading),dot(p,across))
  const lace=turbulence.sample(windUV.mul(vec2(.29,.7)).sub(vec2(drift.mul(.14),0))).gb
  const streak=turbulence.sample(windUV.mul(vec2(.019,.16)).sub(vec2(drift.mul(.04),0))).r
  const curling=smoothstep(.23,.64,tip.add(height.mul(.23),dot(slope,heading).mul(-.56)))
  const frothing=foam.mul(1.6).add(curling.mul(.82),streak.sub(.5).mul(.47)).mul(power.pow2())
  const white=smoothstep(.16,.55,frothing.add(lace.x.sub(.52).mul(.91),lace.y.sub(.5).mul(.46))).mul(smoothstep(.04,.18,frothing))
  const froth=vec3(.73,.83,.87).mul(day.mul(.5).add(.04)).add(radiance.mul(sun,.38,cloud))
  return vec4(haze(mix(c,froth,white),at.add(cameraPosition.mul(vec3(1,0,1)))),.2)
 })
 const m=painted('Wind on Lake Nipissing',{side:T.DoubleSide})
 m.vertexNode=vertex();m.outputNode=fragment()
 const mesh=new T.Mesh(net(quality,camera.position.y,yaw),m)
 mesh.frustumCulled=false
 return {mesh,project:project.value}
}
