import * as T from 'three/webgpu'
import {positionGeometry,cameraPosition,cameraViewMatrix,cameraWorldMatrix,cameraProjectionMatrix,positionPrevious,positionLocal,screenSize,instanceIndex,modelViewMatrix,varying,vec2,uniform,Fn,vec4,varyingProperty,property,attribute,step,add,mul,ceil,div,fract,sqrt,mix,mat3,vec3,clamp,max,sin,sub,smoothstep,dot,select,length,abs,float,If,normalize,floor,pow,mod} from 'three/tsl'
import {iceField} from './waterIce.js'
import {swell} from './lakeWaves.js'
import {frames} from './land.js'
import {inputs,painted,read} from './water.js'

// WebGPU has one-pixel points. A quad per drop keeps the former
// screen-space diameter at every distance and resolution.
export function cloud(count){
 const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
 geo.instanceCount=count
 return geo
}
const corner=varying(positionGeometry.xy.mul(vec2(1,-1)).add(.5))

// Sample the very same path twice for velocity. Write the varyings for
// the current frame last, leaving them in place for the colour pass.
function drift(name,fly,colour,cells,diameter,coverage){
 const m=painted(name,{transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 const past=cells.map(cell=>{
  if(typeof cell.value==='number')return frames(cell).y
  const saved=cell.value.clone()
  return uniform(saved.clone()).onFrameUpdate(({},{value})=>{
   value.copy(saved)
   saved.copy(cell.value)
  })
 })
 const now=cells.map(read)
 m.vertexNode=Fn(builder=>{
  const prev=builder.needsPreviousData()?fly(...past).toVar():null
  const eye=fly(...now)
  positionLocal.assign(cameraWorldMatrix.mul(vec4(eye,1)).xyz)
  if(prev){
   // A nearly transparent streak should not drag the sky behind it.
   const was=coverage?mix(eye,prev,coverage):prev
   positionPrevious.assign(cameraWorldMatrix.mul(vec4(was,1)).xyz)
  }
  const clip=cameraProjectionMatrix.mul(vec4(eye,1)).toVar()
  if(diameter)clip.xy.addAssign(positionGeometry.xy.mul(2,diameter,clip.w).div(screenSize))
  return clip
 })()
 m.outputNode=colour
 return m
}

export function bowMist(u){
 const {airflow,plumes,jets,breaks,pointScale,radiance,day,storm,turbulence}=inputs(u,'airflow plumes jets breaks pointScale radiance day storm turbulence')
 const opacity=varyingProperty('float')
 const seed=attribute('seed','vec3'),jet=attribute('jet','vec2'),shine=varyingProperty('float')
 const fleck=varyingProperty('vec3')
 const id=instanceIndex.div(u.plumeSize).toUint()
 const fly=time=>{
  const ship=plumes.element(id),size=jets.element(id),impact=breaks.element(id)
  const slam=impact.z,head=slam.mul(impact.w)
  const side=step(.5,seed.x).mul(2).sub(1).toVar()
  const mist=step(.78,jet.x).toVar()
  const fan=mist.mul(smoothstep(.14,.75,slam)).toVar()
  fleck.assign(vec3(seed.xy,fan))
  const scale=smoothstep(.7,4.5,size.y)
  const power=size.z.mul(.74).add(slam.mul(.93)).toVar()
  // Keep the frequency fixed for each droplet. Changing its frequency
  // with every impact would also change its age by time * deltaRate.
  const spray=seed.z.mul(2.2).add(2.55,scale.mul(4.7))
  const v=mix(add(1.04,mul(2.75,seed.z),step(.55,jet.y).mul(3.45)),spray,mist).toVar()
  const rate=ceil(div(256 * 4.905,v)).div(256).toVar()
  const t=fract(seed.y.add(time.mul(rate))).toVar()
  const age=t.div(rate).toVar()
  const high=max(mist,step(.55,jet.y))
  const h=v.mul(age).sub(mul(4.905,age).mul(age)).mul(add(.44,mul(.41,power))).toVar()
  // A stem first sends a fan sideways. If it drifts aft at hull
  // speed from the start it is already behind the oars at its peak.
  const aft=mix(add(.057,mul(.34,jet.y)),jet.y.mul(.16).add(.035),mist).toVar()
  const normal=vec2(ship.w.negate(),ship.z).mul(side).toVar()
  const width=size.y.mul(add(.074,mul(1.1,sqrt(aft))).add(mul(.43,aft))).toVar()
  const back=mix(size.w.min(17).mul(.68).add(1,head.mul(3.6)),size.w.mul(.18).add(.35),mist)
  const out=mix(jet.x.mul(3.72).add(.72),seed.z.mul(1.24).add(.61,scale.mul(2.4)),mist).mul(power)
  const bend=high.mul(head,rate,1.28,mist.oneMinus()),gust=airflow.xy.mul(airflow.z,add(.43,mul(.36,mist)))
  const xz=ship.xy.add(ship.zw.mul(size.x.mul(aft.oneMinus()).sub(age.mul(back)))).toVar()
  xz.addAssign(normal.mul(width.add(age.mul(out)),bend.mul(age).oneMinus()))
  xz.addAssign(gust.mul(age,age))
  const y=mix(impact.x,impact.y,step(0,side)).add(mul(.11,power)).add(h).toVar()
  const eye=mat3(cameraViewMatrix).mul(vec3(xz.x,y.sub(cameraPosition.y),xz.y)).toVar()
  // Project the tangent of the flight onto the glass. A fast drop
  // crossing the eye makes a short stroke, even on the way down.
  const lateral=out.sub(bend.mul(width.add(age.mul(out,2))))
  const speed=normal.mul(lateral).sub(ship.zw.mul(back)).add(gust.mul(age,2))
  const up=v.sub(age.mul(9.81)).mul(power.mul(.41).add(.44))
  const view=mat3(cameraViewMatrix).mul(vec3(speed.x,up,speed.y))
  const depth=max(.5,eye.z.negate()),line=view.xy.add(eye.xy.mul(view.z.div(depth)))
  const along=normalize(line.add(vec2(.0001))),across=vec2(along.y.negate(),along.x)
  // Project a tuft in metres, so it remains readable from the side.
  // Keep individual drops clear and narrow as they reach the eye.
  const tuft=screenSize.y.mul(cameraProjectionMatrix[1][1],scale.mul(.37).add(.105),seed.y.mul(.83).add(.55)).div(depth)
  const widthPx=tuft.min(32).mul(fan)
  const thin=clamp(seed.z.mul(4).add(2).div(depth),.88,1.8).mul(pointScale).add(widthPx.mul(.48))
  const reach=clamp(length(line).mul(4).div(depth),1,13).mul(pointScale)
  const streak=across.mul(positionGeometry.x,thin).add(along.mul(positionGeometry.y,thin.add(reach,widthPx.mul(.85))))
  eye.xy.addAssign(streak.mul(depth,2).div(screenSize.y.mul(cameraProjectionMatrix[1][1])))
  opacity.assign(sin(mul(3.14159,t)).mul(power,mix(1,slam,high),mix(add(.12,mul(.13,jet.x)),.34,mist),smoothstep(.32,1.3,depth)).min(.44))
  shine.assign(mist.oneMinus().mul(seed.z,seed.z))
  return eye
 }
 const paint=Fn(()=>{
  const uv=corner.sub(.5).mul(vec2(1,.88)).toVar()
  const fade=sub(1,smoothstep(0,.236,dot(uv,uv))).toVar()
  If(fleck.z.greaterThan(.01),()=>{
   const grain=turbulence.sample(fleck.xy.add(uv.mul(vec2(.17,.09)))).level(0)
   fade.mulAssign(smoothstep(.29,.71,grain.r.mul(.7).add(grain.b.mul(.3))).mul(1.36))
  })
  const c=vec3(.69,.73,.75).mul(add(.12,mul(.88,day))).mul(sub(1,mul(.44,storm))).add(radiance.mul(add(.32,shine.mul(.54)))).toVar()
  return vec4(c,opacity.mul(fade))
 })
 return drift('Windblown spray',fly,paint(),[u.time],null,opacity)
}

export function fallingRain(u){
 const {airflow,snowfall,flurry,canal,canalUV,quay,pierBasis,harbourFade,overhead,overheadAt,day,flash}=inputs(u,'airflow snowfall flurry canal canalUV quay pierBasis harbourFade overhead overheadAt day flash')
 const opacity=varyingProperty('float')
 const drop=attribute('seed','vec4'),seed=positionGeometry,st=varyingProperty('vec2')
 const overheadOf=Fn(([p])=>{
  const uv=p.sub(overheadAt.xy).div(overheadAt.z.max(.001))
  const d=overhead.sample(uv.mul(.5).add(.5)).level(0).r
  return select(overheadAt.z.greaterThan(0).and(uv.abs().x.max(uv.abs().y).lessThanEqual(.99)).and(d.lessThan(1)),overheadAt.w.sub(.5).sub(d.mul(75.5)),-1e4)
 })
 const fly=(rainOffset)=>{
  // Retain positions across turns. The soft edge of the moving volume
  // hides re-entry on the opposite face, including during fast travel.
  const p=fract(drop.xyz.add(rainOffset)).sub(.5).mul(vec3(34,24,34)).toVar()
  const edge=smoothstep(0,2,sub(17,length(p.xz))).mul(smoothstep(0,2,sub(12,abs(p.y)))).toVar()
  // Keep rainfall above tunnel roofs and solid buildings. Test each
  // drop individually so rain still falls outside an open entrance.
  const roof=float(0).toVar()
  If(canalUV.z.greaterThan(0),()=>{
   roof.assign(canal.sample(p.xz.add(canalUV.xy).mul(canalUV.z).add(.5)).b.mul(48))
  })
  If(harbourFade.greaterThan(0),()=>{
   const q=p.xz.add(pierBasis.xy).toVar()
   const uv=vec2(dot(q,pierBasis.zw),dot(q,vec2(pierBasis.w.negate(),pierBasis.z))).toVar()
   roof.assign(max(roof,quay.sample(uv.div(120).add(.5)).b.mul(255 / 9)))
  })
  roof.assign(max(roof,overheadOf(p.xz)))
  edge.mulAssign(smoothstep(-.09,.17,p.y.add(cameraPosition.y).sub(roof)))
  const dist=length(p).toVar()
  const velocity=vec3(airflow.x.mul(airflow.z,.34),-1,airflow.y.mul(airflow.z,.34)).toVar()
  const view=mat3(cameraViewMatrix).mul(p).toVar()
  const line=mat3(cameraViewMatrix).mul(velocity).toVar()
  const perpendicular=normalize(vec2(line.y.negate(),line.x).add(vec2(.00001))).toVar()
  const size=add(.022,mul(.053,drop.w)).toVar()
  const streak=line.mul(seed.y.sub(.5)).mul(add(.15,mul(.45,drop.w)))
  // In a squall turn the very same drops into short, broad flakes.
  view.addAssign(mix(streak,vec3(seed.x,seed.y.sub(.5).mul(2),0).mul(size),flurry))
  view.xy.addAssign(seed.x.mul(perpendicular).mul(add(.004,mul(.001,dist))).mul(flurry.oneMinus()))
  opacity.assign(smoothstep(.41,3,dist).mul(edge,snowfall).mul(add(.04,mul(.07,drop.w),mul(.74,flurry))))
  st.assign(seed.xy)
  return view
 }
 const paint=Fn(()=>{
  const fade=max(0,sub(1,abs(st.x))).mul(sin(mul(3.14159,clamp(st.y,0,1)))).toVar()
  const c=mix(vec3(.49,.626,.764),vec3(.91,.95,1),flurry).mul(add(.2,mul(.8,day)).add(flash)).toVar()
  return vec4(c,opacity.mul(fade))
 })
 return drift('Driving rain',fly,paint(),[u.rainOffset],null,opacity)
}

export function spindrift(u){
 const {quay,pierBasis,harbourFade}=inputs(u,'quay pierBasis harbourFade')
 const sample=swell(u),{iceStill,iceBelow}=iceField(u),iceLevel=read(u.iceLevel)
 const {detailWindow,coast,pointScale,airflow,seaPower,turbulence,day,flash,storm}=inputs(u,'detailWindow coast pointScale airflow seaPower turbulence day flash storm')
 const wind=airflow.xy,energy=airflow.z
 const opacity=varyingProperty('float'),diameter=property('float'),burst=varyingProperty('float'),flight=varyingProperty('vec2')
 const seed=attribute('seed','vec3'),life=attribute('life','float'),across=varyingProperty('vec2'),patchUV=varyingProperty('vec2')
 const fly=(time,pattern)=>{
  const p=fract(seed.xy.sub(pattern.div(64))).sub(.5).mul(64).toVar()
  const dist=length(p).toVar()
  const rate=floor(add(256,mul(145,life))).div(256).toVar()
  const age=fract(seed.z.add(time.mul(rate))).toVar()
  const t=age.div(rate).toVar()
  const sounding=coast.sample(p.mul(detailWindow.z).add(detailWindow.xy)).rg.mul(255).sub(84).mul(detailWindow.w).toVar()
  const depth=max(sounding.x,sounding.y)
  const {h,tip,gain,spill,direction,exposure}=sample(null,p,dist,sounding.y,t)
  // Read the rise of the ground in the oncoming wave's direction.
  // A steep windward rock or the foot of a pile throws the lip up.
  const strike=float(0).toVar()
  If(sounding.y.greaterThan(-.13).and(sounding.y.lessThan(1.1)),()=>{
   // Swell can still be striking a point after the local wind veers.
   const rock=coast.sample(p.add(direction.mul(2.6)).mul(detailWindow.z).add(detailWindow.xy)).level(0).g
   const rise=sounding.y.sub(rock.mul(255).sub(84).mul(detailWindow.w))
   strike.assign(smoothstep(.29,.65,rise).mul(smoothstep(.63,1.1,sounding.y).oneMinus(),smoothstep(.12,.78,spill)))
  })
  If(harbourFade.greaterThan(.01),()=>{
   const at=p.add(pierBasis.xy)
   const local=vec2(dot(at,pierBasis.zw),dot(at,vec2(pierBasis.w.negate(),pierBasis.z)))
   const post=quay.sample(local.div(120).add(.5)).level(0).r
   strike.assign(max(strike,smoothstep(.04,.59,post).mul(harbourFade,smoothstep(.055,.26,h),exposure)))
  })
  // A heavy sea can keep breaking on the point after the sky clears.
  const force=max(smoothstep(.25,.85,airflow.w),smoothstep(.76,1,seaPower))
  strike.mulAssign(smoothstep(.17,.54,gain).mul(force))
  burst.assign(smoothstep(0,.34,strike))
  const radius=smoothstep(1.4,4,dist).mul(sub(1,smoothstep(24,31,dist))).toVar()
  const exposed=smoothstep(.17,.36,tip).mul(smoothstep(1.2,4,depth)).toVar()
  const blow=smoothstep(1.19,1.83,energy).mul(exposed).add(strike.mul(3.8)).mul(radius).toVar()
  If(iceLevel.greaterThanEqual(.055),()=>{blow.mulAssign(iceStill(iceBelow(p)).div(.94).oneMinus())})
  // Leave space above the lip for spray. The drops separate as the
  // water spreads out sideways, then the breeze carries the mist away.
  const top=positionGeometry.y.add(.5)
  const arc=age.mul(age.oneMinus())
  const lip=arc.mul(life.mul(8).add(11),strike).add(h.max(0),.68)
  const drops=h.add(.11,arc.mul(add(1.08,mul(1.53,life))))
  h.assign(mix(drops,mix(h.max(-.18).sub(.12),lip,top),burst))
  p.addAssign(wind.mul(energy,t).mul(mix(add(1.02,mul(2.9,life)),top.mul(1.1),burst)))
  const view=mat3(cameraViewMatrix).mul(vec3(p.x,h.sub(cameraPosition.y),p.y)).toVar()
  view.x.addAssign(burst.mul(positionGeometry.x.mul(2.8),top.mul(.52).add(.94)))
  const drift=mat3(cameraViewMatrix).mul(vec3(wind.x,.39,wind.y)).toVar()
  flight.assign(vec2(age,drift.x))
  across.assign(normalize(vec2(drift.x,drift.y.negate()).add(vec2(.0001))))
  patchUV.assign(seed.xy.add(vec2(float(-.09).mul(age),0)))
  opacity.assign(sin(mul(3.14159,age)).mul(blow).mul(sub(.14,mul(.09,age))))
  const size=pointScale.mul(add(135,mul(460,age))).div(max(1,view.z.negate()))
  diameter.assign(select(opacity.greaterThan(.001),size.clamp(2,111),1).mul(burst.oneMinus()))
  return view
 }
 const paint=Fn(()=>{
  const p=corner.sub(.5).toVar()
  const air=vec2(dot(across,p),dot(vec2(across.y.negate(),across.x),p).mul(2.9))
  const st=mix(air,p.yx,burst).toVar()
  const wisp=turbulence.sample(patchUV.add(st.mul(vec2(burst.mul(.34).add(.28),burst.mul(.47).add(.4))))).toVar()
  const edge=max(0,sub(1,mul(4,dot(st,st)))).toVar()
  const mask=edge.pow2().mul(smoothstep(.21,.76,wisp.r.add(wisp.g.sub(.5).mul(.36)))).toVar()
  const base=float(0).toVar()
  If(burst.greaterThan(.001),()=>{
   const age=flight.x,y=corner.y.oneMinus(),x=p.x
   const noise=wisp.g.sub(.5).add(wisp.r.sub(.5).mul(.55)).toVar()
   // The same broad boil feeds several narrow tongues. Give each one
   // its own height and let the tips tear away before the quad ends.
   const jets=turbulence.sample(patchUV.add(vec2(x.mul(.63).add(noise.mul(.033)),y.mul(.044)))).level(0).toVar()
   const centre=smoothstep(.05,.46,abs(x)).oneMinus()
   const reach=jets.b.mul(.94).add(jets.r.mul(.31),centre.mul(.15),noise.mul(.31)).sub(.21).clamp(.17,.91)
   const finger=smoothstep(reach.sub(.18),reach,y).oneMinus().mul(smoothstep(-.14,.32,noise.add(jets.g.sub(.5))),centre)
   base.assign(smoothstep(.14,.4,y.sub(noise.mul(.24))).oneMinus().mul(smoothstep(.12,.48,abs(x)).oneMinus()))
   const trail=abs(x.sub(flight.y.mul(age,.21)))
   const mist=smoothstep(.4,.79,wisp.r).mul(smoothstep(.11,.56,age),smoothstep(.04,.35,trail).oneMinus(),smoothstep(.38,.96,y).oneMinus())
   // Fall behind the rising lip and drift across the face of the rock.
   const fall=age.sub(.28).max(0).pow2()
   const grid=vec2(x.sub(flight.y.mul(fall,.26)),y.add(fall.mul(.71))).mul(vec2(54,35)).toVar()
   const bits=turbulence.sample(patchUV.add(floor(grid).mul(.139),vec2(.09,0).mul(age))).level(0).toVar()
   const delta=fract(grid).sub(bits.rb.mul(.58).add(.21)).mul(vec2(1.7,1)).toVar()
   const bead=smoothstep(.013,.094,delta.dot(delta)).oneMinus().mul(smoothstep(.52,.8,bits.a),smoothstep(.13,.34,age))
   const spray=bead.mul(smoothstep(.1,.48,abs(x)).oneMinus(),smoothstep(.57,.97,y).oneMinus())
   const drop=base.mul(noise.mul(.9).add(.77)).add(finger.mul(.76),mist.mul(.32),spray)
   mask.assign(mix(mask,drop.mul(smoothstep(0,.17,y),smoothstep(.38,.5,abs(x)).oneMinus()),burst))
  })
  const light=day.mul(.94).add(.06).mul(storm.mul(.58).oneMinus(),base.mul(.58).add(1))
  return vec4(vec3(.56,.57,.58).mul(light).add(flash),opacity.mul(mask).min(.94))
 })
 return drift('Spindrift',fly,paint(),[u.time,u.pattern],diameter,opacity)
}

export function steam(u){
 const {gold,haze,storm,lightDir,turbulence,clouds,shear,air,radiance}=inputs(u,'gold haze storm lightDir turbulence clouds shear air radiance')
 const opacity=varyingProperty('float')
 const patch=attribute('seed','vec4'),seed=positionGeometry,st=varyingProperty('vec2'),scatter=varyingProperty('float')
 const fly=(vapourOffset)=>{
  const nearLayer=step(.59,patch.w).toVar()
  const span=mix(1280,320,nearLayer).toVar()
  const centre=fract(patch.xy.add(vapourOffset.div(span))).sub(.5).mul(span).toVar()
  const dist=length(centre).toVar()
  const direction=centre.div(max(.01,dist)).toVar()
  const width=span.mul(add(.074,mul(.093,patch.z))).toVar()
  const h=span.mul(add(.004,mul(.015,patch.z))).toVar()
  const p=centre.add(vec2(direction.y.negate(),direction.x).mul(seed.x,width)).toVar()
  const point=vec3(p.x,seed.y.sub(.159).mul(h).sub(cameraPosition.y),p.y).toVar()
  st.assign(seed.xy)
  st.y.addAssign(patch.x.mul(.03))
  opacity.assign(smoothstep(width.mul(.71),width.mul(1.65),dist).mul(sub(1,smoothstep(.32,.5,dist.div(span)))))
  opacity.mulAssign(add(.065,mul(.15,gold)).add(mul(.44,haze)).add(mul(.12,storm)))
  // A standing veil seen from above shows its straight intersection
  // with the water. Let the air pass carry the haze as the eye rises.
  const up=smoothstep(5,32,cameraPosition.y)
  opacity.mulAssign(sub(1,nearLayer.mul(.49)).mul(up.oneMinus()))
  scatter.assign(pow(max(0,dot(lightDir.xz,direction)),7))
  return mat3(cameraViewMatrix).mul(point)
 }
 const paint=Fn(()=>{
  const uv=st.mul(vec2(.53,.16)).toVar()
  const smoke=turbulence.sample(uv.add(clouds)).toVar()
  const lace=turbulence.sample(mul(2,uv).add(shear).add(mul(.033,smoke.bg))).toVar()
  const y=st.y.add(smoke.b.sub(.5).mul(.36)).toVar()
  const mask=max(0,sub(1,st.x.mul(st.x)).sub(mul(2.4,y.sub(.28)).mul(y.sub(.28)))).toVar()
  const density=smoothstep(.28,.78,mul(.71,smoke.r).add(mul(.29,lace.g))).toVar()
  const alpha=opacity.mul(mask,mask).mul(density).mul(sub(1,smoothstep(.76,1,st.y))).toVar()
  const colour=air.mul(add(.91,mul(.27,smoke.g))).add(radiance.mul(add(.025,scatter.mul(.22)))).toVar()
  return vec4(colour,alpha)
 })
 return drift('Lake steam',fly,paint(),[u.vapourOffset])
}

export function silt(u){
 const {day}=inputs(u,'day')
 const opacity=varyingProperty('float'),diameter=property('float')
 const seed=attribute('seed','vec3'),intensity=opacity
 const fly=(time)=>{
  const drift=vec3(mul(.18,time),mul(.072,time).add(mul(.07,sin(seed.x.add(time)))),mul(.06,time)).toVar()
  const rel=mod(seed.add(drift).sub(cameraPosition),11).sub(5.5).toVar()
  const dist=length(rel).toVar()
  diameter.assign(clamp(add(3,seed.z.mul(.97)).div(max(.5,dist)),1,6))
  intensity.assign(sub(1,smoothstep(2,5,dist)).mul(smoothstep(.23,.85,dist)))
  return mat3(cameraViewMatrix).mul(rel)
 }
 const paint=Fn(()=>{
  const weight=sub(1,smoothstep(0,.48,length(corner.sub(.5)))).toVar()
  return vec4(.95,.88,.58,weight.mul(intensity).mul(add(.16,mul(.52,day))))
 })
 return drift('Silt',fly,paint(),[u.time],diameter)
}

export function bubbles(){
 const m=painted('Air bubbles',{transparent:true,depthWrite:false})
 const centre=attribute('centre','vec3')
 m.vertexNode=Fn(()=>{
  const eye=modelViewMatrix.mul(vec4(centre,1))
  const diameter=float(instanceIndex).mul(4.3).sin().mul(12).add(23).div(eye.z.negate().max(.2)).clamp(1,36)
  const clip=cameraProjectionMatrix.mul(eye).toVar()
  clip.xy.addAssign(positionGeometry.xy.mul(2,diameter,clip.w).div(screenSize))
  positionLocal.assign(centre)
  positionPrevious.assign(attribute('before','vec3'))
  return clip
 })()
 m.outputNode=Fn(()=>{
  const p=corner.mul(2).sub(1),r=p.length()
  const rim=smoothstep(.48,.91,r).mul(smoothstep(.91,1,r).oneMinus())
  const shine=smoothstep(.04,.27,p.distance(vec2(-.38,-.48))).oneMinus()
  return vec4(.78,.96,1,rim.mul(.43).add(shine.mul(.85)))
 })()
 return m
}
