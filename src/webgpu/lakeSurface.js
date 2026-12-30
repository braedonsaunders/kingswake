import * as T from 'three/webgpu'
import {Fn,Loop,If,vec2,vec3,vec4,float,texture,uniform,positionGeometry,cameraProjectionMatrix,cameraViewMatrix,cameraPosition,
 perspectiveDepthToViewZ,varyingProperty,normalize,abs,dot,max,min,mix,smoothstep} from 'three/tsl'
import {inputs,painted} from './water.js'
import {skyLight} from './waterSky.js'
import {cloudShade,haze} from './light.js'
import {bands} from './lakeSpectrum.js'

// Concentric arcs concentrate vertices close to the eye. Leave some
// behind the eye too, so the wind can push a crest into the picture.
function net(quality,height,yaw){
 const cols={high:300,balanced:220,low:148}[quality],rows=Math.floor(cols*.72)
 const g=new T.BufferGeometry(),p=[],index=[]
 const cone=height>14?Math.PI:1.54
 let previous=0,last=cols
 // Beyond sixty metres halve both dimensions. Stitch the first coarse
 // ring to every point on the last fine one so the horizon has no cracks.
 for(let j=0;j<=rows;){
  const v=j/rows,r=(v*10+v**3*39+v**8*300+v**29*17700)*Math.min(6,Math.sqrt(Math.max(1,height*.5)))
  const step=Math.hypot(r,height)>60?2:1,n=cols/step,start=p.length/3
  for(let i=0;i<=n;i++){
   const k=start+i,a=yaw+(i*2/n-1)*cone
   p.push(Math.sin(a)*r,0,-Math.cos(a)*r)
   if(!j||!i)continue
   const right=previous+i*last/n,left=right-last/n
   index.push(left,k-1,k,left,k,left+1)
   if(right>left+1)index.push(left+1,k,right)
  }
  previous=start;last=n;j+=step
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index)
 return g
}

export function surface(u,sea,fft,reflection,quality,camera,yaw,{swash,boat,cast,field:localSea,clock,foam:foamMap,mirrorCamera}){
 const bubbles=texture(foamMap),field=texture(fft.texture),mirror=texture(reflection.texture),project=uniform(new T.Matrix4())
 const {ripples,train,coast,bed,surveyWindow,detailWindow,day,radiance,lightDir,turbulence,drift}=inputs(u,
  'ripples train coast bed surveyWindow detailWindow day radiance lightDir turbulence drift')
 const seaMap=texture(localSea.map),window=uniform(localSea.window)
 const strength=varyingProperty('float'),shadeAt=varyingProperty('float')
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
  const state=seaMap.sample(p.mul(window.zw).add(window.xy)).level(0)
  const gain=state.x.div(Math.max(.001,sea.height)).min(2)
  strength.assign(gain)
  shadeAt.assign(cloudShade(p.add(cameraPosition.xz)))
  const shore=swash?smoothstep(.02,2.85,sound.y).oneMinus():float(0)
  const shoal=swash?p.add(heading.mul(shore.pow2(),2.4)):p
  const h=float(0).toVar(),gradient=vec2(0).toVar(),peak=float(0).toVar()
  // Match the hull probes, including the distance filter and second harmonic.
  Loop(u.train.value.length,({i})=>{
   const q=train.element(i),phase=dot(q.xy,shoal).add(q.z),s=phase.sin(),k=q.xy.length()
   const a=q.w.mul(gain,smoothstep(64,235,r.mul(k)).oneMinus())
   h.addAssign(a.mul(s.add(s.pow2().mul(shore.mul(.32).add(.18)).sub(shore.mul(.16).add(.09)))))
   gradient.addAssign(q.xy.mul(a,phase.cos(),s.mul(.36).add(1)))
   peak.addAssign(a.mul(s,k))
  })
  const shift=vec2(0).toVar()
  for(let i=0;i<Math.min(2,axes.length);i++){
   const {local,world}=axes[i],fade=smoothstep(20,92,r.mul(i?4:1)).oneMinus()
   const swell=field.sample(local(p)).depth(i*2).level(0).mul(fade,gain)
   shift.addAssign(world(swell.xz));h.addAssign(swell.y);peak.addAssign(swell.w.mul(i?.21:.75))
  }
  if(swash){
   const run=smoothstep(.03,.92,sound.y).oneMinus()
   h.assign(mix(h,swash.surge(p,sound.y.negate()),run))
   gradient.mulAssign(run.mul(.78).oneMinus())
   shift.mulAssign(run.oneMinus())
  }
  if(boat?.speed){
   const d=p.sub(boat.pose.xy),along=dot(d,vec2(boat.pose.z,boat.pose.w.negate()))
   const side=abs(dot(d,boat.pose.wz))
   const trail=side.sub(along.negate().mul(.34)).sub(.54)
   const wake=trail.mul(5.6).cos().mul(trail.abs().mul(-2).exp(),smoothstep(-12,-1,along),smoothstep(-1,1,along).oneMinus())
   h.addAssign(wake.mul(boat.speed*.036))
   gradient.addAssign(boat.pose.wz.mul(wake,.15))
  }
  at.assign(vec3(p.x.add(shift.x),h,p.y.add(shift.y)))
  slope.assign(gradient);height.assign(h);tip.assign(peak)
  return cameraProjectionMatrix.mul(vec4(cameraViewMatrix.mul(vec4(at.x,h.sub(cameraPosition.y),at.z,0)).xyz,1))
 })
 const fragment=Fn(()=>{
  const p=at.xz,eye=vec3(at.x,at.y.sub(cameraPosition.y),at.z),v=normalize(eye.negate()),r=eye.length()
  const gradient=vec2(slope).toVar(),foam=float(0).toVar(),variance=float(0).toVar()
  const across=vec2(heading.y.negate(),heading.x)
  const windUV=vec2(dot(p,heading),dot(p,across))
  const gust=turbulence.sample(windUV.mul(vec2(.007,.019)).sub(vec2(clock.mul(.012),0))).r
  const chop=mix(smoothstep(.19,.78,gust),gust.mul(.48).add(.79),smoothstep(.05,.43,power))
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
  If(r.greaterThan(25),()=>{
   const coarse=field.sample(axes[0].local(p.mul(.136))).depth(1).level(footprint.mul(.82).max(1).log2())
   const broad=field.sample(axes[1%axes.length].local(p.mul(.029))).depth(1).level(footprint.mul(.91).max(1).log2())
   gradient.addAssign(axes[0].world(coarse.xy).mul(beyond,.82).add(axes[1%axes.length].world(broad.xy).mul(beyond,.51)))
   foam.addAssign(beyond.mul(coarse.z.add(broad.z),.38))
  })
  const fine=ripples.sample(p.mul(1.38).add(drift.mul(vec2(.041,.083)))).rg.sub(.5)
  gradient.addAssign(fine.mul(.49,chop,smoothstep(4,15,r).oneMinus()))
  gradient.mulAssign(mix(1,strength.min(1.4),smoothstep(18,65,r)))
  const rough=variance.mul(17).add(footprint.mul(.15).min(.45).mul(power)).sqrt().saturate()
  const n=normalize(vec3(gradient.x.negate(),1,gradient.y.negate())),ray=v.negate().reflect(n)
  const bounce=normalize(vec3(ray.x,abs(ray.y),ray.z))
  const clip=project.mul(vec4(bounce,0)),uv=clip.xy.div(max(.001,clip.w)).mul(vec2(.5,-.5)).add(.5)
  const edges=abs(uv.sub(.5)),trust=smoothstep(.4,.5,max(edges.x,edges.y)).oneMinus()
  const reflected=vec3(0).toVar(),weight=trust.mul(smoothstep(76,150,r).oneMinus()).toVar()
  // A reflected ray starts at the surface. A ferry or pile that the
  // mirror camera met on its way there cannot appear behind itself.
  if(reflection.depthTexture){
   const depth=texture(reflection.depthTexture,uv).level(0).r
   const hit=perspectiveDepthToViewZ(depth,float(mirrorCamera.near),float(mirrorCamera.far)).negate()
   weight.mulAssign(smoothstep(-.35,.42,hit.sub(r.mul(clip.w))))
  }
  If(weight.greaterThan(0),()=>{reflected.assign(mirror.sample(uv).level(0).rgb)})
  If(weight.lessThan(1),()=>{reflected.assign(mix(vault(bounce),reflected,weight))})
  const sun=max(0,dot(n,lightDir)),cloud=float(shadeAt).toVar()
  if(cast){
   const q=cast.matrix.mul(vec4(at.add(cameraPosition.mul(vec3(1,0,1))),1)).xyz
   const shade=texture(cast.maps.near.depthTexture,vec2(q.x,q.y.oneMinus())).compare(q.z.sub(.0004))
   const edge=abs(q.xy.sub(.5))
   cloud.mulAssign(mix(.18,1,mix(shade,1,smoothstep(.43,.49,max(edge.x,edge.y)))))
  }
  const face=mix(abs(dot(n,v)),abs(v.y).add(rough.mul(.1)),rough.mul(.68)).saturate()
  const fresnel=face.oneMinus().pow(5).mul(rough.mul(-.32).add(.78)).add(.035)
  const bright=dot(normalize(v.add(lightDir)),n).saturate(),width=mix(3650,145,rough)
  const glitter=bright.pow(width).mul(width,.0022).add(bright.pow(108).mul(.115))
  const deep=smoothstep(.12,6.9,sound.x.add(gust.sub(.5).mul(.87)))
  const body=mix(vec3(.039,.058,.036),vec3(.0045,.0215,.0275),deep).add(vec3(.009,.011,.001).mul(gust.add(.45)))
  const thin=smoothstep(.14,.89,tip.add(height.mul(.62))),back=max(0,dot(v.negate(),lightDir)).pow(3)
  const clear=body.mul(day.mul(.95).add(.05),cloud,sun.mul(.59).add(.67))
   .add(vec3(.049,.101,.032).mul(thin,back.mul(.83).add(.12),radiance,cloud))
  const c=mix(clear,reflected,fresnel).add(radiance.mul(glitter,cloud)).toVar()
  if(swash){
   const depth=sound.y.add(height)
   const wet=vec3(.145,.087,.047).mul(day.mul(.91).add(.09),cloud,gust.mul(.7).add(.62))
   c.assign(mix(wet,c,smoothstep(-.025,.25,depth)))
  }
  const lace=bubbles.sample(windUV.mul(swash?vec2(.38,.63):vec2(.19,.43)).sub(vec2(clock.mul(.041),0))).rgb
  const streak=turbulence.sample(windUV.mul(vec2(.013,.18)).sub(vec2(clock.mul(.012),0))).r
  const curling=smoothstep(.23,.64,tip.add(height.mul(.23),dot(slope,heading).mul(-.56)))
  const broken=foam.mul(1.51).add(curling.mul(.72),streak.sub(.5).mul(.72))
  const cluster=smoothstep(.26,.71,gust.add(streak.sub(.5).mul(.51)))
  const frothing=broken.mul(power.pow2(),strength.min(1.3),cluster.mul(.94).add(.48)).toVar()
  if(swash){
   const depth=sound.y.add(height),edge=swash.surge(p,sound.y.negate(),.35).add(sound.y)
   const surge=smoothstep(-.042,.13,edge).mul(smoothstep(.08,.76,depth).oneMinus())
   const spill=smoothstep(.03,.29,height).mul(smoothstep(.22,1.5,sound.y).oneMinus())
   frothing.addAssign(surge.mul(.37).add(spill.mul(.29)).mul(Math.min(1,sea.height*4)))
  }
  if(boat?.speed){
   const d=p.sub(boat.pose.xy),along=dot(d,vec2(boat.pose.z,boat.pose.w.negate()))
   const side=abs(dot(d,boat.pose.wz))
   const stripe=abs(side.sub(along.negate().mul(.34)).sub(.54))
   const wash=smoothstep(0,.48,stripe).oneMinus().mul(smoothstep(-10,-1,along),smoothstep(-1,1,along).oneMinus())
   frothing.addAssign(wash.mul(boat.speed*.26))
  }
  // Thin strings of old foam keep the holes between the bubbles. At the
  // lip of a crest the denser sheet fills in, then tears apart again.
  const thickness=frothing.saturate()
  const web=mix(max(lace.r.mul(.83),lace.g),max(lace.b,lace.r.mul(.72)),thickness)
  const fresh=smoothstep(.62,1.38,web.add(thickness.mul(.91))).mul(thickness.mul(.49).add(.51))
  const white=fresh.mul(smoothstep(.015,.19,frothing),smoothstep(42,380,r).mul(.71).oneMinus())
  const froth=mix(vec3(.19,.28,.22),vec3(.68,.76,.72),fresh)
   .mul(vec3(day.mul(.35).add(.035)).add(radiance.mul(sun,.21,cloud)),lace.x.mul(.32).add(.83))
  const alpha=swash?smoothstep(-.02,.095,sound.y.add(height,lace.r.sub(.5).mul(.054))):float(1)
  return vec4(haze(mix(c,froth,white),at.add(cameraPosition.mul(vec3(1,0,1)))),alpha)
 })
 const m=painted('Wind on Lake Nipissing',{side:T.DoubleSide,transparent:!!swash,forceSinglePass:true})
 m.vertexNode=vertex();m.outputNode=fragment()
 const mesh=new T.Mesh(net(quality,camera.position.y,yaw),m)
 mesh.frustumCulled=false
 return {mesh,project:project.value}
}
