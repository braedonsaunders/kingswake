import {stillAir} from './stillAir.js'
import {BackSide} from 'three/webgpu'
import {cameraPosition,cameraViewMatrix,cameraProjectionMatrix,positionGeometry,screenUV,texture,screenCoordinate,screenSize,Fn,max,distance,dot,exp,smoothstep,add,mul,mix,vec3,sub,float,vec2,varyingProperty,varying,mat3,min,If,sqrt,vec4,sin,Loop,pow,abs,div,floor,fract,select,Continue,normalize,cos,cross,clamp,length,degrees,acos,atan,uniform} from 'three/tsl'
import {inputs,painted} from './water.js'
import {projectCloud as cloudPoint} from '../cloudShade.js'

// The reflection and the sky see the same cloud deck, sun and advancing front.
export function skyLight(u,auroraSteps=5){
 const {drift,turbulence,aurora}=inputs(u,'drift turbulence aurora')
 const {sunDir,moonDir,horizon,zenith,gold,day,storm,dusk,flash,strike,front,frontAxis,cloudiness}=inputs(u,'sunDir moonDir horizon zenith gold day storm dusk flash strike front frontAxis cloudiness')
 const vault=Fn(([d])=>{
  const up=max(0,d.y).toVar(),solar=distance(d,sunDir).toVar(),lunar=distance(d,moonDir).toVar()
  const face=dot(d,sunDir).toVar()
  const glow=exp(solar.negate().mul(3.9)).mul(smoothstep(-.23,.14,sunDir.y)).toVar()
  const warm=gold.mul(add(.26,mul(.74,max(0,face))),storm.oneMinus()).toVar()
  // Rose at first light, amber on the return crossing. Reflected rays
  // in the lake pass use this same horizon and bearing.
  const rim=mix(horizon,vec3(1.32,1.08,.74).add(vec3(.33,-.48,-.44).mul(dusk)),warm.mul(.72)).toVar()
  const sky=mix(zenith,rim,exp(up.negate().mul(sub(7.65,warm.mul(1.72))))).toVar()
  const flame=mix(vec3(1,.87,.67),vec3(1,.35,.09),gold).toVar()
  sky.addAssign(glow.mul(flame).mul(add(.22,gold.mul(.81)).add(mul(.84,exp(solar.negate().mul(6))))).mul(sub(1,mul(.91,storm))))
  const phase=dot(sunDir,moonDir).oneMinus().mul(.5)
  sky.addAssign(vec3(.08,.155,.31).mul(day.oneMinus(),phase,exp(lunar.negate().mul(4))))
  // A strip of grey cloud reflected at grazing angles in a night squall.
  sky.addAssign(vec3(.022,.025,.03).mul(day.oneMinus(),storm,exp(up.mul(-11))))
  return sky
 })
 const weatherAt=Fn(([uv])=>{
  return smoothstep(.04,.87,front.add(dot(uv,frontAxis)))
 })
 const densityFloor=Fn(([weather])=>{
  return sub(.613,mul(.149,cloudiness)).sub(mul(.154,weather))
 })
 const cloudLight=Fn(([heat])=>{
  const edge=mix(vec3(.09,.155,.265),vec3(1.32,1.29,1.22),day).toVar()
  edge.assign(mix(edge,vec3(1.87,.82,.29),heat))
  return mix(edge,vec3(1.36,.29,.162),dusk.mul(.76))
 })
 const cloudShade=Fn(()=>{
  const shade=mix(vec3(.008,.018,.046),vec3(.17,.224,.32),day).toVar()
  return mix(shade,vec3(.19,.061,.116),dusk.mul(.79))
 })
 // A broad cool reflection beneath the same patch of luminous cloud.
 const stormLight=Fn(([d])=>{
  const ray=vec3(strike.x,.156,strike.y).toVar()
  const miss=d.sub(ray).toVar()
  const r=dot(miss,miss).toVar()
  return vec3(.47,.675,1).mul(flash).mul(exp(float(-3.7).mul(r)).add(mul(1.43,exp(float(-43).mul(r)))))
 })
 // The lights. Folded curtains stood on end, looked at from underneath: each
 // step up the ray is the same folds a little higher and a little redder.
 const boreal=Fn(([d,jitter])=>{
  const sum=vec3(0).toVar()
  const mean=float(0).toVar(),slow=drift.mul(.0021).toVar(),beat=add(.72,mul(.28,sin(drift.mul(.21).add(d.x.mul(3))))).toVar()
  Loop(auroraSteps,({i})=>{
   const f=float(i).add(jitter).div(float(auroraSteps)).toVar(),h=add(.82,mul(.62,f)).div(d.y.mul(1.7).add(.23)).toVar()
   const p=vec2(d.x,d.z.mul(1.25)).mul(h).toVar()
   const bend=turbulence.sample(p.mul(.045).add(vec2(slow,slow.negate().mul(.6)))).level(0).toVar()
   const q=p.mul(.083).add(mul(.17,bend.rb.sub(.5))).add(vec2(slow.negate().mul(.8),slow.mul(.5))).toVar()
   const n=turbulence.sample(q).level(0).r.toVar()
   const fold=pow(max(0,sub(1,abs(mul(2,n).sub(1)).mul(1.25))),7).toVar()
   const reeds=turbulence.sample(q.mul(7.3).add(vec2(drift.mul(.0062),0))).level(0).g.toVar()
   const now=fold.mul(add(.3,mul(1.5,reeds).mul(reeds))).mul(smoothstep(.45,.7,bend.g.add(.12))).toVar()
   mean.assign(mix(mean,now,.62))
   const c=mix(vec3(.07,.95,.42),vec3(.05,.55,.62),smoothstep(.12,.45,f)).toVar()
   c.assign(mix(c,vec3(.52,.13,.86),smoothstep(.4,.95,f)))
   c.addAssign(vec3(.8,.12,.3).mul(sub(1,smoothstep(0,.09,f))))
   sum.addAssign(c.mul(mean).mul(exp(f.negate().mul(2.1))).mul(smoothstep(-.02,.05,f)))
  })
  const north=add(.3,mul(.7,smoothstep(.55,-.5,d.z))).toVar()
  return sum.mul(div(7.4,float(auroraSteps))).mul(beat,north).mul(aurora).mul(smoothstep(.01,.2,d.y))
 })
 return {boreal,vault,weatherAt,densityFloor,cloudLight,cloudShade,stormLight}
}

// This band straddles the far clip plane. Draw it over land and water
// alike so neither the edge of a tile nor the last lake triangle shows.
// Test at the start of the distant survey. Its hoops keep their true w,
// while nearer opaque geometry (wings, gondolas, mountains) still wins.
export function distantShore(u,chart){
 const {day,ceiling,air,visibility,turbulence}=inputs(u,'day ceiling air visibility turbulence')
 const m=painted('Surveyed shore',{side:BackSide,depthWrite:false,depthTest:true,transparent:true})
 const ray=varyingProperty('vec3'),mask=texture(chart)
 // How far the eye is clear of the ground below it. A hill is not a flight.
 m.clear=uniform(0)
 m.vertexNode=Fn(()=>{
  // Project both hoops of an open cylinder onto the water plane. Keep
  // their true w so the survey follows the ground through a bank or turn.
  const r=mix(0,57000,positionGeometry.y.add(.5))
  ray.assign(vec3(positionGeometry.x.mul(r),cameraPosition.y.negate(),positionGeometry.z.mul(r)))
  const clip=cameraProjectionMatrix.mul(vec4(mat3(cameraViewMatrix).mul(ray),1))
  const plane=cameraProjectionMatrix.mul(vec4(0,0,-1400,1))
  return vec4(clip.xy,clip.w.mul(plane.z.div(plane.w)),clip.w)
 })()
 m.outputNode=Fn(()=>{
  const point=cameraPosition.xz.add(ray.xz).toVar(),r=length(ray.xz).toVar()
  const uv=point.add(vec2(51200,23040)).div(vec2(113600,46080))
  const survey=mask.sample(uv).toVar()
  // Blend the tops into a continuous canopy before the last individual
  // trees give out. Both scales of shade stay put as the camera moves.
  const patch=turbulence.sample(point.div(4800)).toVar()
  const tops=turbulence.sample(point.div(420)).toVar()
  const leaf=smoothstep(.05,.76,survey.r.add(patch.b.sub(.5).mul(.37)))
  const wood=mix(vec3(.021,.054,.036),vec3(.081,.108,.046),leaf)
  const bog=mix(wood,vec3(.084,.075,.039),smoothstep(.06,.48,survey.g).oneMinus())
  const fields=mix(bog,vec3(.24,.183,.083),smoothstep(.548,.90,survey.g))
  const shade=add(.93,patch.r.sub(.5).mul(.84),tops.r.sub(.5).mul(1.34),tops.g.sub(.5).mul(.55))
  const rock=smoothstep(.08,.45,survey.b).mul(smoothstep(.48,.84,survey.b).oneMinus())
  const land=mix(fields.mul(shade),vec3(.28,.25,.209),rock.mul(.32))
  const ground=mix(land,vec3(.023,.094,.188),smoothstep(.44,.72,survey.b))
  // Round the eastern end of the survey around the Mattawa valley.
  const edgeX=sub(51200,abs(point.x)),edgeZ=sub(23040,abs(point.y))
  const arm=sub(6200,length(vec2(point.x.sub(clamp(point.x,46000,56200)),point.y.add(6550))))
  const join=sub(7200,abs(edgeX.sub(arm))).max(0)
  const edge=min(edgeZ,max(edgeX,arm).add(join.mul(join).div(28800)))
  const light=day.mul(.94).add(.06).mul(ceiling.mul(-.6).add(1))
  const fog=length(ray).mul(visibility).toVar()
  const fade=smoothstep(0,8500,edge).mul(exp(fog.negate().mul(fog)))
  // Leave real water and its near rock face exposed under the eye.
  const close=smoothstep(110,990,cameraPosition.y).mul(smoothstep(.015,.36,survey.b).oneMinus(),.9,smoothstep(.61,.85,survey.g).mul(-.78).add(1))
  const alpha=mix(close,1,smoothstep(1800,6200,r)).mul(smoothstep(36000,56000,r).oneMinus(),smoothstep(60,300,cameraPosition.y),m.clear)
  return vec4(mix(air,ground.mul(light),fade),alpha)
 })()
 m.addEventListener('dispose',()=>chart.dispose())
 return m
}

// On large displays the diffuse layers go to a smaller target. Its
// alpha carries the visible fraction of the sky behind the clouds.
export function skyMaterial(u,quality,{diffuse=false,behind,mirror=false}={}){
 const steps=quality==='low'?4:quality==='high'?8:6,auroraSteps=quality==='low'?7:quality==='high'?22:15
 const {boreal,vault,weatherAt,densityFloor,cloudLight,cloudShade,stormLight}=skyLight(u,auroraSteps)
 const {sunDir,moonDir,lightDir,day,gold,ceiling,flash,strike,cloudiness,turbulence,aurora,drift,meteors,bankDrift,shear,haze,air,clouds,radiance,rain,bow,submerged}=inputs(u,'sunDir moonDir lightDir day gold ceiling flash strike cloudiness turbulence aurora drift meteors bankDrift shear haze air clouds radiance rain bow submerged')
 const pixel=vec2(screenCoordinate.x,screenSize.y.sub(screenCoordinate.y))
 const sunOffset=varyingProperty('vec3'),ray=varying(positionGeometry)
 const skyVertex=Fn(()=>{
  const eye=mat3(cameraViewMatrix).mul(positionGeometry).toVar()
  // Undo the depression of the horizon before projecting the centre.
  const dip=min(.3,max(0,cameraPosition.y.sub(30)).div(34000)).toVar()
  const sun=sunDir.toVar()
  If(sun.y.lessThan(.6),()=>{
   const y=sun.y.mul(add(.6,dip)).div(.6).toVar()
   const A=sub(1,sun.y.mul(sun.y)).add(y.mul(y)).toVar()
   const k=dip.mul(y).add(sqrt(max(0,dip.mul(dip,y).mul(y).add(A.mul(sub(1,dip.mul(dip))))))).div(A).toVar()
   sun.assign(vec3(k.mul(sun.x),k.mul(y).sub(dip),k.mul(sun.z)))
  })
  const centre=mat3(cameraViewMatrix).mul(sun).toVar()
  sunOffset.assign(vec3(eye.xy.mul(centre.z).sub(centre.xy.mul(eye.z)),eye.z.mul(centre.z)))
  const clip=cameraProjectionMatrix.mul(vec4(eye,1)).toVar()
  return clip.xyww
 })
 function galaxy(d){
  const st=d.xz.div(add(1,d.y)).toVar()
  const dust=turbulence.sample(st.mul(.92)).toVar()
  const belt=abs(dot(d,vec3(.36,.21,-.91)).add(mul(.12,dust.r.sub(.5)))).toVar()
  const stars=sub(1,smoothstep(0,.26,belt)).toVar()
  return {st,dust,stars}
 }
 const starField=Fn(([d])=>{
  const {st,dust,stars}=galaxy(d)
  const grid=st.mul(164).toVar(),cell=floor(grid).toVar()
  const h=turbulence.sample(cell.add(.5).div(256)).bias(-6).a.toVar()
  const offset=add(.16,mul(.68,fract(vec2(97.17,52.66).mul(h)))).toVar()
  const uv=fract(grid).sub(offset).toVar()
  const bright=smoothstep(sub(.9,mul(.09,stars)),1,h).toVar()
  const core=exp(dot(uv,uv).negate().mul(mix(156,51,bright))).toVar()
  const sky=mix(vec3(.94,.72,.49),vec3(.53,.76,1),dust.g).mul(bright,bright,core)
  return sky.mul(smoothstep(.02,.33,d.y))
 })
 const borealis=Fn(([d])=>{
  const {dust,stars}=galaxy(d)
  const sky=vec3(.012,.021,.037).mul(stars,stars).mul(dust.g).toVar()
  const axis=vec2(d.x.div(add(.82,d.y)),fract(drift.div(2400)).add(mul(.21,d.y))).toVar()
  const fold=turbulence.sample(axis.mul(vec2(.58,1))).toVar()
  const y=d.y.sub(.16).sub(mul(.28,fold.r)).sub(mul(.051,fold.g)).toVar()
  const reeds=turbulence.sample(axis.mul(vec2(3.2,1)).add(vec2(mul(.06,y).add(mul(.04,fold.b)),mul(.10,y)))).g.toVar()
  const curtain=smoothstep(-.025,.048,y).mul(sub(1,smoothstep(.057,.38,y))).toVar()
  const colour=mix(vec3(.008,.196,.114),vec3(.071,.022,.21),smoothstep(.05,.22,y)).toVar()
  sky.addAssign(colour.mul(smoothstep(.17,.8,d.z.negate())).mul(fold.b,curtain).mul(curtain).mul(add(.24,mul(1.43,reeds).mul(reeds))))
  return sky.mul(smoothstep(.02,.33,d.y))
 })
 // Every few seconds, for less than one of them. The clock picks the place, so
 // two people on one dock point at the same star.
 const falling=Fn(([d])=>{
  const sum=vec3(0).toVar()
  Loop(2,({i})=>{
   const slot=drift.div(select(i.equal(0),5.3,8.9)).add(float(i).mul(.37)).toVar(),k=floor(slot).toVar(),t=fract(slot).mul(select(i.equal(0),5.3,8.9)).toVar()
   const h=fract(sin(vec3(k.mul(12.9),k.mul(78.2).add(float(i).mul(3.1)),k.mul(37.7))).mul(vec3(437.58,231.31,519.77))).toVar()
   const life=add(.55,mul(.7,h.z)).toVar()
   If(t.greaterThan(life.add(.35)).or(h.x.add(h.y.mul(.3)).greaterThan(add(.82,mul(.2,meteors)))),()=>{
    Continue()
   })
   const a=h.x.mul(37.7).toVar(),up=add(.35,mul(.6,h.y)).toVar()
   const from=normalize(vec3(sin(a),up,cos(a).negate())).toVar(),way=normalize(cross(from,normalize(vec3(.3,.9,-.6)).add(mul(.7,h.sub(.5))))).toVar()
   way.assign(select(way.y.greaterThan(0),way.negate(),way))
   const reach=add(.32,mul(.4,h.z)).toVar(),head=min(1,t.div(life)).mul(reach).toVar(),tail=max(0,t.sub(.28)).div(life).mul(reach).toVar()
   const q=d.sub(from).toVar()
   const s=clamp(dot(q,way),tail,head).toVar(),off=length(q.sub(way.mul(s))).toVar()
   const u=s.sub(tail).div(max(.001,head.sub(tail))).toVar(),glow=exp(off.negate().mul(off).mul(select(i.equal(0),1.6e5,6e4))).toVar()
   sum.addAssign(glow.mul(u,u).mul(sub(1,smoothstep(life,life.add(.35),t))).mul(mix(vec3(.7,.95,1),vec3(1,.9,.7),h.y)).mul(select(i.equal(0),2.2,4.8)))
  })
  return sum.mul(meteors)
 })
 const rainbow=Fn(([d])=>{
  const at=degrees(acos(clamp(dot(d,sunDir.negate()),-1,1))).toVar()
  // The inner half of each band has negative offsets. WGSL pow
  // does not accept them even when the exponent is two.
  const band=v=>exp(v.mul(v).negate()).toVar()
  const one=band(at.sub(vec3(42.3,41.35,40.45)).div(vec3(.62,.6,.66)))
  const two=band(at.sub(vec3(50.4,51.6,52.9)).div(1.1))
  const inner=smoothstep(39,42.6,at).oneMinus().mul(smoothstep(20,39,at).mul(.75).add(.25)).toVar()
  return one.mul(vec3(1,.82,.95)).add(two.mul(.2)).add(inner.mul(.085)).mul(smoothstep(-.02,.06,d.y))
 })
 // Stack two broken banks at different distances below the high deck.
 // Cylindrical coordinates give the distant columns an actual side view.
 // Every horizontal frequency closes around the seam behind the camera.
 const cloudBank=Fn(([base,d,up,glare,weather,farBank,veil])=>{
  const turn=atan(d.z,d.x).div(6.2831853).toVar()
  const uv=vec2(turn.mul(mix(5,11,farBank)),up.mul(mix(.99,2.07,farBank))).add(bankDrift).toVar()
  uv.addAssign(farBank.mul(vec2(.498,.265)))
  // Fixed LOD avoids the azimuth derivative spike at +/- pi.
  const broad=turbulence.sample(vec2(turn.mul(2).add(bankDrift.x),add(.534,mul(.256,up)).add(mul(.26,farBank)))).level(0).toVar()
  const lod=mix(.58,1.32,farBank)
  const cells=turbulence.sample(uv).level(lod).toVar()
  const fold=turbulence.sample(uv.mul(3).add(mul(.024,cells.bg)).add(shear)).level(lod.add(.84)).toVar()
  const rag=turbulence.sample(uv.mul(9).add(mul(.017,fold.gb))).level(lod.add(1.65)).toVar()
  const height=mix(.162,.073,farBank).toVar()
  const floorY=height.mul(sub(.51,mul(.34,weather)).add(mul(.12,cells.g.sub(.5))).add(mul(.23,broad.g.sub(.5)))).toVar()
  const y=up.sub(floorY).div(height).toVar()
  const profile=add(.07,mul(.64,weather)).add(mul(2.42,broad.r.sub(.5))).add(mul(.47,cloudiness)).toVar()
  const puff=cells.r.sub(.5).mul(1.63).add(fold.r.sub(.5).mul(.68)).add(fold.g.sub(.5).mul(.13)).add(rag.r.sub(.5).mul(.28)).toVar()
  const density=profile.add(puff).sub(mul(.81,max(0,y))).sub(mul(2.68,max(0,y.negate()))).toVar()
  const alpha=smoothstep(-.063,.187,density).mul(smoothstep(-.114,.093,y.add(mul(.19,puff)))).toVar()
  // Backlit silver shoulders and blue undersides receding into haze.
  const sunFace=dot(lightDir.xz,vec2(d.z.negate(),d.x)).toVar()
  const block=turbulence.sample(uv.add(vec2(mul(.014,sunFace),.018))).level(lod).r.toVar()
  const light=clamp(add(.34,mul(.72,y)).add(mul(2.4,cells.r.sub(block))).add(mul(.57,fold.g.sub(.5))).sub(mul(.57,density)),0,1).toVar()
  const rim=sub(1,smoothstep(-.035,.31,density)).toVar()
  const tint=mix(cloudShade(),cloudLight(gold.mul(add(.52,mul(.48,glare)))),light.mul(light)).toVar()
  tint.addAssign(rim.mul(add(.21,mul(.53,glare))).mul(cloudLight(gold)))
  tint.mulAssign(sub(1,weather.mul(.61)))
  tint.addAssign(flash.mul(vec3(.39,.54,.86)).mul(add(.42,fold.b)))
  tint.assign(mix(tint,air,mix(.26,.51,farBank).add(mul(.15,haze))))
  const weight=alpha.mul(mix(.94,.7,farBank)).mul(smoothstep(.008,.037,up)).toVar()
  veil.mulAssign(weight.oneMinus())
  return mix(base,tint,weight)
 })
 // A stationary channel is illuminated twice by the same discharge.
 // Evaluate just inside that narrow sector and only during a flash.
 const lightning=Fn(([d,cloud])=>{
  const spill=stormLight(d).mul(add(.53,cloud.mul(.69))).toVar()
  If(dot(d.xz,strike.xy).greaterThanEqual(.89).and(d.y.lessThanEqual(.32)),()=>{
   const t=clamp(sub(1,d.y.mul(3.55)),0,1).toVar()
   const x=dot(d.xz,vec2(strike.y.negate(),strike.x)).toVar()
   const st=vec2(mul(.32,t),strike.z).toVar()
   const path=turbulence.sample(st).level(0).toVar()
   const detail=turbulence.sample(st.mul(2.47)).level(0).toVar()
   x.addAssign(path.b.sub(.5).mul(.062).add(path.g.sub(.5).mul(.026)).add(detail.g.sub(.5).mul(.014)))
   x.addAssign(strike.z.sub(.5).mul(.114).mul(t.sub(.57)))
   const upper=max(0,t.sub(.189)).toVar(),lower=max(0,t.sub(.523)).toVar()
   const fork1=x.sub(upper.mul(add(.11,mul(.097,detail.r)))).toVar()
   const fork2=x.add(lower.mul(add(.16,mul(.12,path.r)))).toVar()
   const blur=float(.0013).toVar()
   const r=abs(vec3(x,fork1,fork2)).toVar()
   const glow=exp(r.negate().mul(113)).mul(.46).add(mul(2.39,exp(r.negate().mul(r).div(blur.mul(blur))))).toVar()
   const leader=glow.x.add(glow.y.mul(.35).mul(sub(1,smoothstep(0,.45,upper)))).add(glow.z.mul(.29).mul(sub(1,smoothstep(0,.33,lower)))).toVar()
   const veil=smoothstep(0,.39,t).mul(sub(1,smoothstep(.84,1,t))).toVar()
   spill.addAssign(vec3(.92,1.42,2.34).mul(leader,veil).mul(flash).mul(add(1.26,mul(.92,path.b))))
  })
  return spill
 })
 function upperSky(d,up,uv,p,shapes,ceiling){
  const solar=distance(d,sunDir).toVar()
  const lit=dot(sunDir,moonDir).oneMinus().mul(.5).clamp()
  const glare=pow(max(0,dot(d,lightDir)),9).mul(mix(lit,1,day)).toVar()
  const heat=gold.mul(add(.44,mul(.56,glare))).toVar()
  const base=vault(d).toVar()
  If(day.lessThan(.99).and(d.y.greaterThan(0)),()=>{
   base.addAssign(borealis(d).mul(day.oneMinus()).mul(day.oneMinus()))
   If(meteors.greaterThan(.01),()=>{
    base.addAssign(falling(d))
   })
  })
  If(aurora.greaterThanEqual(.01).and(d.y.greaterThanEqual(.01)),()=>{
   base.addAssign(boreal(d,fract(mul(52.9829189,fract(dot(pixel.add(mul(97,fract(drift.mul(13.71)))),vec2(.06711056,.00583715)))))).mul(day.oneMinus()))
  })
  const weather=max(ceiling,weatherAt(uv)).toVar()
  const flakes=turbulence.sample(p.mul(9).add(mul(.034,shapes.gb)).sub(shear)).toVar()
  const edge=cloudLight(heat).toVar(),shade=cloudShade().toVar()
  // High, wind-combed ice streaks. The lower bank has a flat, dark lifting
  // condensation level and rounded, rising columns above it.
  const veil=uv.mul(vec2(.63,1.47)).add(shear).toVar()
  const cirrus=turbulence.sample(veil.add(mul(.047,turbulence.sample(veil.mul(.45)).gb))).toVar()
  const ice=smoothstep(.50,.82,cirrus.r.add(mul(.085,cirrus.g))).toVar()
  base.addAssign(ice.mul(edge,.146).mul(smoothstep(.01,.39,up)))
  const transmission=float(1).toVar()
  If(up.lessThan(.52),()=>{
   const distant=weatherAt(d.xz.mul(1.07)).toVar()
   if(steps>4)  base.assign(cloudBank(base,d,up,glare,distant,1,transmission))
   base.assign(cloudBank(base,d,up,glare,distant,0,transmission))
  })
  const parallax=uv.mul(.162).add(vec2(.003,.005)).toVar()
  const toward=lightDir.xz.mul(.023).toVar()
  const cut=densityFloor(weather).sub(mul(.27,shapes.r.sub(.5))).sub(mul(.117,flakes.r.sub(.5))).sub(mul(.052,flakes.g.sub(.5))).toVar()
  const colour=vec3(0).toVar()
  const through=float(1).toVar()
  Loop(steps,({i})=>{
   const h=float(i).add(.5).div(float(steps)).toVar()
   const q=p.add(parallax.mul(h.sub(.39))).toVar()
   const field=turbulence.sample(q).toVar()
   const form=field.r.add(mul(.182,field.g.sub(.5))).add(mul(.086,shapes.g.sub(.5))).toVar()
   const mass=form.sub(cut).sub(mul(.485,h.sub(.29)).mul(h.sub(.29))).toVar()
   const opacity=smoothstep(-.018,.139,mass).mul(3.94).div(float(steps)).toVar()
   const above=turbulence.sample(q.add(toward).add(parallax.mul(.075))).r.toVar()
   const light=clamp(add(.39,mul(3.59,field.r.sub(above))).add(mul(.91,h)).sub(mul(2.85,mass)).add(mul(.23,flakes.g.sub(.5))),0,1).toVar()
   const fringe=sub(1,smoothstep(-.02,.124,mass)).toVar()
   const tint=mix(shade,edge,light.mul(light)).mul(add(.74,mul(.47,shapes.b))).toVar()
   tint.addAssign(edge.mul(fringe).mul(add(.054,mul(.52,glare))).mul(add(.64,mul(.67,flakes.g))))
   tint.addAssign(radiance.mul(glare,glare).mul(add(.053,mul(.28,fringe))))
   tint.mulAssign(sub(1,weather.mul(add(.38,mul(.32,h.oneMinus())))))
   tint.addAssign(vec3(.39,.54,.86).mul(flash).mul(add(.5,field.r)))
   colour.addAssign(tint.mul(opacity,through))
   through.mulAssign(opacity.oneMinus())
  })
  const low=smoothstep(.074,.314,up).toVar()
  const result=mix(base,colour.add(base.mul(through)),low).toVar()
  const clear=mix(1,through,low).mul(transmission).toVar()
  const sunup=smoothstep(-.069,.061,sunDir.y).toVar()
  // An angular disc projects to an ellipse near the edge of a wide
  // lens. Use distance on the image plane for the disc and inner glow.
  if(!mirror)If(sunOffset.z.greaterThan(.001).and(solar.lessThan(.55)),()=>{
   const radius=length(sunOffset.xy).div(sunOffset.z).toVar()
   solar.assign(mix(radius,solar,smoothstep(.13,.55,solar)))
  })
  result.addAssign(radiance.mul(add(.064,mul(.94,clear))).mul(sunup).mul(mul(.85,exp(solar.negate().mul(18))).add(mul(1.99,exp(solar.negate().mul(47))))))
  const mist=exp(up.negate().mul(sub(39,mul(21,haze)))).mul(sub(.85,mul(.63,glare))).toVar()
  const fog=clamp(mist.add(haze.mul(.43)),0,1)
  const visible=sunDir.y.greaterThan(-.069).select(clear.mul(.975).add(.025).mul(ceiling.oneMinus()),clear)
  return vec4(mix(result,air,fog),visible.mul(fog.oneMinus()))
 }
 // The stellar cores and both limbs remain at the resolution of the
 // main camera, even where a bank crosses the disc.
 function details(d,sky){
  const clear=sky.a,lit=dot(sunDir,moonDir).oneMinus().mul(.5).clamp()
  const result=sky.rgb.toVar(),lunar=distance(d,moonDir).toVar()
  If(day.lessThan(.99).and(d.y.greaterThan(.02)).and(clear.greaterThan(0)),()=>{
   result.addAssign(starField(d).mul(clear,day.oneMinus(),day.oneMinus()))
  })
  If(sunOffset.z.greaterThan(.001).and(sunDir.y.greaterThan(-.069)),()=>{
   const solar=length(sunOffset.xy).div(sunOffset.z)
   const sunup=smoothstep(-.069,.061,sunDir.y)
   const pin=sub(1,smoothstep(.019,.022,solar))
   result.addAssign(vec3(16,10,5).mul(pin,sunup,clear))
  })
  // The two bright patches of a 22 degree halo sit level with the sun.
  If(stillAir.greaterThan(.5).and(sunDir.y.greaterThan(0)),()=>{
   const edge=distance(d,sunDir).sub(.382).toVar(),alt=d.y.sub(sunDir.y)
   const halo=exp(edge.mul(edge,-1600)).mul(.12)
   const flare=exp(alt.mul(alt,-480).sub(edge.mul(edge,2200))).mul(3.2)
   result.addAssign(mix(vec3(1,.41,.12),vec3(.68,.86,1),smoothstep(-.015,.014,edge)).mul(halo.add(flare),clear))
  })
  // Ice crystals catch moonlight too. The ring fades on the unlit moon.
  If(stillAir.greaterThan(.5).and(moonDir.y.greaterThan(0)).and(day.lessThan(.9)),()=>{
   const rim=lunar.sub(.382).toVar()
   result.addAssign(vec3(.49,.73,1).mul(exp(rim.mul(rim,-1950)),.34,clear,lit,day.oneMinus()))
  })
  If(lunar.lessThan(.22).and(moonDir.y.greaterThan(-.03)),()=>{
   const east=normalize(cross(moonDir,vec3(0,1,0))).toVar()
   const st=vec2(dot(d,east),dot(d,cross(east,moonDir))).mul(35).toVar()
   const rock=turbulence.sample(st.mul(.23)).toVar()
   const maria=smoothstep(.41,.64,rock.r.add(mul(.16,rock.g))).toVar()
   // Light a sphere in the direction of the actual sun. The terminator
   // turns with the sky and the bright limb always faces the sun.
   const normal=east.mul(st.x).add(cross(east,moonDir).mul(st.y)).sub(moonDir.mul(sqrt(max(0,dot(st,st).oneMinus()))))
   const cosine=dot(normal,sunDir)
   const phase=smoothstep(-.045,.045,cosine).mul(cosine.clamp().mul(.38).add(.62))
   const moon=vec3(1.03,1.48,2.05).mul(phase).mul(add(.73,mul(.43,rock.g)).sub(mul(.54,maria))).toVar()
   result.addAssign(moon.mul(sub(1,smoothstep(.027,.029,lunar))).add(vec3(.21,.43,.86).mul(lit,exp(lunar.negate().mul(23)))).mul(clear))
  })
  return vec4(result,1)
 }
 function bankAt(d,up){
  const az=d.xz.div(max(length(d.xz),.001)).toVar()
  const approaching=weatherAt(az.mul(1.39)).toVar()
  return max(ceiling,smoothstep(.45,.96,approaching).mul(smoothstep(.055,.43,up).oneMinus()))
 }
 // The lower cloud tears across the brighter banks beyond it. Shade its
 // underside and lip at the eye's resolution, even over a smaller sky map.
 const squall=Fn(([d,up,p,sheet])=>{
  const billow=turbulence.sample(p.mul(2).add(shear)).level(.65).toVar()
  const q=p.mul(5).add(billow.rb.mul(.13),shear).toVar()
  const roll=turbulence.sample(q).level(.8).toVar()
  const wisp=turbulence.sample(p.mul(12).add(roll.br.mul(.079))).level(1.1).toVar()
  const fold=billow.r.sub(.5).mul(.95).add(roll.r.sub(.5).mul(.54),wisp.r.sub(.5).mul(.29)).toVar()
  const height=sheet.b.sub(.5).mul(.1).add(fold.mul(.246),wisp.g.sub(.5).mul(.023))
  const lip=up.sub(.151).add(height.mul(ceiling.mul(.37).add(.63))).toVar()
  const mass=smoothstep(-.028,.028,lip).toVar()
  const under=turbulence.sample(q.add(vec2(.023,-.035))).level(.8).r
  const light=add(.51,mul(1.48,roll.r.sub(under))).sub(fold.mul(1.55)).add(wisp.b.sub(.5).mul(.41)).clamp()
  const base=vec3(.097,.128,.182).mul(day.mul(.9).add(.1),rain.mul(-.28).add(1),light.mul(.82).add(.29)).toVar()
  If(lip.lessThan(.087),()=>{
   // A little light under the lip catches the broken cloud across the lake.
   const opening=smoothstep(.016,.21,up).mul(billow.b.mul(.55).add(.45))
   const gap=air.mul(mix(vec3(.93,.96,1.02),vec3(.32,.55,.88),opening)).toVar()
   const transmission=float(1).toVar()
   gap.assign(cloudBank(gap,d,up,.18,.39,1,transmission))
   const torn=turbulence.sample(p.mul(vec2(5,10)).add(shear.mul(2),billow.rb.mul(.068))).level(.8).toVar()
   const scud=smoothstep(.505,.645,torn.r.add(wisp.r.sub(.5).mul(.37),roll.b.sub(.5).mul(.23)))
   const skirt=smoothstep(-.113,-.025,lip.add(torn.b.sub(.5).mul(.08)))
   gap.assign(mix(gap,base.mul(1.22),scud.mul(skirt,.92)))
   // Gravity stretches the same wet cells down to the water. Wind
   // shears the fine streaks a little further than the rain core.
   const line=d.xz.normalize().add(vec2(.23,.11).mul(up)).toVar()
   const streak=turbulence.sample(line.mul(1.9).add(clouds.mul(4),shear)).level(.9).toVar()
   const wet=sheet.r.add(sheet.b.sub(.5).mul(.28),streak.r.sub(.5).mul(.33),streak.g.sub(.5).mul(.09))
   const shaft=smoothstep(.30,.69,wet).mul(rain.mul(.29).add(.49))
   gap.assign(mix(gap,vec3(.069,.093,.132).mul(day.mul(.9).add(.1)),shaft))
   base.addAssign(air.mul(.21,smoothstep(.087,-.014,lip),light))
   base.assign(mix(gap,base,mass))
  })
  return base.add(vec3(.25,.33,.57).mul(flash))
 })
 const skyColour=Fn(([d])=>{
  const up=max(0,d.y).toVar()
  // An opaque front hides the high clouds and stars. On large screens
  // keep the sky behind the advancing edge intact for interpolation.
  const bank=diffuse?float(0):bankAt(d,up).toVar()
  const upper=vec4(0).toVar()
  if(map)upper.assign(map)
  else If(bank.lessThan(1),()=>{
   const uv=cloudPoint(d).toVar(),p=uv.add(clouds).toVar()
   const shapes=turbulence.sample(p.mul(2).add(shear)).toVar()
   upper.assign(upperSky(d,up,uv,p,shapes,ceiling))
  })
  if(diffuse)return upper
  const result=upper.rgb.toVar()
  If(bank.greaterThan(0).or(bow.greaterThan(.004)).or(flash.greaterThan(.0004)),()=>{
   const az=d.xz.div(max(length(d.xz),.001))
   const sheet=turbulence.sample(az.mul(.49).add(clouds,vec2(.086,.045).mul(up))).level(.85).toVar()
   If(bank.greaterThan(0),()=>{
    result.assign(mix(result,squall(d,up,cloudPoint(d).add(clouds),sheet),bank))
   })
   If(bow.greaterThan(.004).and(dot(d,sunDir).lessThan(0)),()=>{
    result.addAssign(rainbow(d).mul(radiance.mul(.2).add(air.mul(.16))).mul(bow).mul(add(.5,mul(.7,sheet.r))))
   })
   If(flash.greaterThan(.0004),()=>{
    result.addAssign(lightning(d,sheet.g).mul(smoothstep(0,.035,up)))
   })
  })
  return vec4(result,upper.a.mul(bank.oneMinus()))
 })

 const map=behind?texture(behind,screenUV):null
 if(mirror){
  // Unfold the four upper faces of an octahedron onto a square.
  // Direct sun and moon glints are drawn on the lake itself.
  const m=painted('Sky over the lake',{depthTest:false,depthWrite:false})
  m.outputNode=Fn(()=>{
   const q=screenUV.mul(2).sub(1)
   const d=normalize(vec3(q.x.add(q.y),max(abs(q.x),abs(q.y)).oneMinus().mul(2),q.x.sub(q.y)))
   return skyColour(d)
  })()
  return m
 }
 const m=painted(map?'Sun, moon and stars':'Nipissing • lake effect sky',{side:BackSide,depthWrite:false})
 m.uniforms=u
 m.vertexNode=skyVertex()
 m.outputNode=Fn(()=>{
  const d=normalize(ray).toVar()
  // From above, lower the foot of the sky to the distant shoreline.
  const dip=cameraPosition.y.sub(30).max(0).div(34000).min(.3)
  If(d.y.lessThan(.6),()=>{d.assign(normalize(vec3(d.x,d.y.add(dip).mul(.6).div(dip.add(.6)),d.z)))})
  const colour=vec4(air,0).toVar()
  If(submerged.lessThanEqual(.5).and(d.y.greaterThanEqual(-.007)),()=>{colour.assign(skyColour(d))})
  if(diffuse)return colour
  // Let rain shafts and the underside of the bank dissolve into the air.
  const high=smoothstep(60,300,cameraPosition.y)
  colour.assign(mix(colour,vec4(air,0),high.mul(smoothstep(-.007,.1,d.y).oneMinus())))
  return details(d,colour)
 })()
 return m
}
