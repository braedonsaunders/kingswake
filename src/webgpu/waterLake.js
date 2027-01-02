import {insideDock} from './dryDock.js'
import {northWindows} from './stillReflection.js'
import * as T from 'three/webgpu'
import {attribute,cameraPosition,positionGeometry,positionLocal,positionPrevious,cameraProjectionMatrix,cameraViewMatrix,screenSize,PI2,Fn,vec4,float,If,texture,vec2,mix,smoothstep,varyingProperty,vec3,getDistanceAttenuation,abs,sub,max,dot,add,mul,sqrt,Loop,Break,length,cos,clamp,sin,div,min,select,exp,exp2,sign,step,floor,fract,atan,int,ivec2,pow,Discard,normalize,refract,saturate,reflect,uniform,mat3} from 'three/tsl'
import {cloudSun,cloudBand} from '../light.js'
import {pointLamps} from './lightPoints.js'
import {obstacles,advect} from './lakeCurrent.js'
import {frothTile} from './lakeFroth.js'
import {radius} from './lakeGrid.js'
import {windWaves,swell} from './lakeWaves.js'
import {inputs,painted} from './water.js'
import {iceField} from './waterIce.js'
import {skyLight} from './waterSky.js'
import {lastSkyMip} from './lakeMirror.js'
import {frothAt,reflections} from './waterFoam.js'

// At water level a single filtered depth comparison is enough. Only
// the near shadow reaches the lake, fading out over its last few metres.
function shadow(cast,relative,soft=false){
 return Fn(()=>{
  const {maps,matrix,settings}=cast
  const p=matrix.mul(vec4(cameraPosition.add(relative),1)).xyz
  const rim=p.xy.sub(.5).abs(),edge=rim.x.max(rim.y)
  const lit=float(1).toVar()
  If(edge.lessThan(.495).and(p.z.greaterThanEqual(0)).and(p.z.lessThanEqual(1)),()=>{
   const uv=vec2(p.x,p.y.oneMinus()),z=p.z.add(settings.x)
   const compare=at=>texture(maps.near.depthTexture,at).compare(z)
   const sample=compare(uv).toVar()
   if(soft){
    // From below the window of sky magnifies the shadow of a rope
    // into a row of squares. A tent two texels wide keeps it thin.
    const d=.87/maps.near.width
    sample.assign(compare(uv.add(vec2(d,d))).add(compare(uv.add(vec2(-d,d))),
     compare(uv.sub(vec2(d,d))),compare(uv.add(vec2(d,-d))),sample.mul(2)).mul(1/6))
   }
   lit.assign(mix(1,sample,settings.z.mul(smoothstep(.42,.495,edge).oneMinus())))
  })
  return lit
 })
}

// The reflection reads two azimuths at each of two depths. Sample the
// bank in the calling shader and share the calculation of its silhouette.
const shoreCover=Fn(([profile,rise,range,visibility])=>{
 const dist=profile.g.mul(profile.g,5000).toVar()
 const height=profile.r.mul(profile.r,dist).toVar()
 const hit=height.mul(.94).sub(rise.mul(max(0,dist.sub(range)))).toVar()
 const blur=min(add(3.1,dist.mul(.069)),add(1.5,height.mul(.7))).toVar()
 const fog=dist.mul(visibility).toVar()
 return smoothstep(blur.negate(),blur,hit).mul(smoothstep(.2,2,height)).mul(exp(fog.negate().mul(fog))).mul(sub(1,smoothstep(dist.sub(8),dist.add(18),range)))
}).setLayout({name:'lakeShoreCover',type:'float',inputs:[
 {name:'profile',type:'vec2'},...['rise','range','visibility'].map(name=>({name,type:'float'}))
]})

export function lakeMaterial(u,quality,cast){
 const {current:zone,back:spine,sounding}=inputs(u,'current back sounding'),billow=varyingProperty('float')
 const detailed=quality!=='low'
 const {time,drive,energy,wind,size,pattern,driftUV,gustDrift,surveyWindow,detailWindow,ship,hollow,intoBoat,coast,bed,rings,swimming}=inputs(u,'time drive energy wind size pattern driftUV gustDrift surveyWindow detailWindow ship hollow intoBoat coast bed rings swimming')
 const {banks,ripples,calm,bankMask,bankUV,canalUV,canal,impacts,impactCount,trailMap,trailNear,trailFar,trailCount,quay,roofs,pierBasis,lanterns,harbourFade,ringWash,canvas,spar,cloth,rigCount}=inputs(u,'banks ripples calm bankMask bankUV canalUV canal impacts impactCount trailMap trailNear trailFar trailCount quay roofs pierBasis lanterns harbourFade ringWash canvas spar cloth rigCount')
 const {visibility,storm,lightDir,air,rain,day,turbulence,aloft,radiance,submerged,iceLevel}=inputs(u,'visibility storm lightDir air rain day turbulence aloft radiance submerged iceLevel')
 const {sunDir,moonDir,deckCut,hold,sternRoom,intoHold}=inputs(u,'sunDir moonDir deckCut hold sternRoom intoHold')
 const {river,seaPower,sweep,mirrorMap,foamMap,chutes,bankBound}=inputs(u,'river seaPower sweep mirrorMap foamMap chutes bankBound')
 const openness=varyingProperty('float')
 const long=swell(u),short=windWaves(u),frothMap=texture(frothTile())
 const inRiver=smoothstep(.48,.81,calm),heightAt=varyingProperty('float'),surf=varyingProperty('vec4'),bottom=varyingProperty('vec3')
 const {iceBelow,iceStill}=iceField(u)
 const {vault}=skyLight(u,5)
 const {zenith,horizon,clearDay}=inputs(u,'zenith horizon clearDay')
 const aerial=smoothstep(6,37,cameraPosition.y).mul(day)
 const {whiteWind,front,frontAxis}=inputs(u,'whiteWind front frontAxis')
 const {whitewater,suds}=frothAt(u)
 const foot=obstacles(u),race=varyingProperty('vec4'),{downstream}=inputs(u,'downstream')
 const echoTrace=reflections(u,quality==='high'?10:detailed?6:0)
 const relative=varyingProperty('vec3'),slopeHeight=varyingProperty('vec3'),rise=varyingProperty('float'),frozen=varyingProperty('float')
 const lakeShadow=detailed?shadow(cast,relative):()=>float(1)
 const windowShadow=detailed?shadow(cast,relative,true):lakeShadow
 // Carried lanterns and cannon flashes also light the water below a roof.
 const lamps=Fn(([ray,normal,foam,deep])=>{
  const light=vec3(0).toVar()
  pointLamps.each(({near,cutoff:cutoffDistance,colour,decay:decayExponent})=>{
   const delta=near.sub(relative),d2=delta.dot(delta)
   If(colour.r.greaterThanEqual(.004).and(cutoffDistance.lessThanEqual(0).or(d2.lessThanEqual(cutoffDistance.pow2()))),()=>{
    const distance=d2.max(.001).sqrt(),dir=delta.div(distance)
    const flux=getDistanceAttenuation({lightDistance:distance.max(1.1),cutoffDistance,decayExponent})
    const glint=ray.dot(dir).max(0).pow(96)
    const lit=normal.dot(dir).max(0).mul(foam.mul(.124).add(.018,deep.oneMinus().mul(.021)))
    light.addAssign(colour.mul(flux,lit.add(glint.mul(.56))))
   })
  })
  return light
 })
 const depthAt=Fn(([p,r])=>{
  const wide=bed.sample(p.mul(surveyWindow.z).add(surveyWindow.xy)).rg.mul(255).sub(84).mul(surveyWindow.w).toVar()
  const fine=coast.sample(p.mul(detailWindow.z).add(detailWindow.xy)).rg.mul(255).sub(84).mul(detailWindow.w).toVar()
  return mix(mix(fine,wide,smoothstep(24,38,r)),vec2(14),smoothstep(1100,1530,r))
 })
 const localHull=Fn(([p])=>{
  const s=p.sub(ship.xy).toVar()
  return vec2(dot(s,vec2(ship.w.negate(),ship.z)),dot(s,ship.zw))
 })
 // A bow crest continues out into the outer pair of stern waves.
 const bowAt=Fn(([local])=>{
  const aft=sub(1,local.y.div(size.x)).toVar()
  const spread=add(.085,mul(1.12,sqrt(max(0,aft)))).add(mul(.525,aft)).mul(size.y).toVar()
  const front=abs(local.x).sub(spread).toVar()
  const ship=smoothstep(.92,1.84,size.y)
  const width=mix(.14,add(.36,mul(.31,max(0,aft))),ship)
  const ridge=sub(1,smoothstep(0,width,abs(front))).mul(ship.mul(.8).add(.2)).toVar()
  const breaker=smoothstep(-.06,.124,aft).mul(sub(1,smoothstep(.32,1.24,aft))).toVar()
  return vec2(ridge,front).mul(drive,breaker)
 })
 const cannonWash=Fn(([p])=>{
  const result=vec2(0).toVar()
  Loop(6,({i})=>{
   If(i.greaterThanEqual(impactCount),()=>{
    Break()
   })
   const hit=impacts.element(i).toVar()
   const t=hit.z.toVar()
   const r=length(p.sub(hit.xy)).div(hit.w).toVar()
   const x=r.sub(mul(3.88,t)).toVar()
   const weight=sub(1,smoothstep(.19,3.5,t)).mul(sub(1,smoothstep(0,1.44,abs(x.add(.39))))).toVar()
   const ridge=cos(mul(6,x)).toVar()
   result.addAssign(weight.mul(vec2(add(.82,mul(.34,ridge)),mul(.159,ridge).mul(hit.w))))
  })
  return result
 })
 const trailsAt=Fn(([p])=>{
  const c=vec4(0).toVar()
  If(trailCount.greaterThanEqual(1),()=>{
   const a=p.mul(trailNear.z).add(trailNear.xy).toVar(),m=abs(a.sub(.5)).toVar()
   const far=smoothstep(.43,.49,max(m.x,m.y)).toVar()
   If(far.lessThan(1),()=>{
    c.assign(trailMap.sample(vec2(a.x,clamp(a.y,.001,.999).mul(.5))).level(0).mul(far.oneMinus()))
   })
   If(far.greaterThan(0),()=>{
    a.assign(p.mul(trailFar.z).add(trailFar.xy))
    m.assign(abs(a.sub(.5)))
    c.addAssign(trailMap.sample(vec2(a.x,clamp(a.y,.001,.999).mul(.5).add(.5))).level(0).mul(far).mul(sub(1,smoothstep(.44,.49,max(m.x,m.y)))))
   })
  })
  return c
 })
 const bankSlope=Fn(([p])=>{
  const uv=p.mul(detailWindow.z).add(detailWindow.xy).toVar()
  const pixel=vec2(div(1,float(coast.size().x)),0).toVar()
  const sides=vec2(coast.sample(uv.add(pixel.xy)).g.sub(coast.sample(uv.sub(pixel.xy)).g),coast.sample(uv.add(pixel.yx)).g.sub(coast.sample(uv.sub(pixel.yx)).g)).toVar()
  const gradient=clamp(sides.mul(255,detailWindow.w).mul(detailWindow.z).div(mul(2,pixel.x)),-.45,.45).toVar()
  return gradient
 })
 const rest=varyingProperty('vec2'),power=varyingProperty('vec4')
 const waves=(p,cell,time,current,age)=>{
  const chill=float(0).toVar()
  const r=length(p).toVar()
  const soundings=depthAt(p,r).toVar()
  const depth=soundings.x.toVar(),shore=soundings.y.toVar()
  const w=long(river,p,r,shore,age,p.y,cell,!current)
  const shift=short.displace(p,r,w,inRiver)
  const {h,slope,tip}=w
  if(current){
   rest.assign(w.at);power.assign(w.power.mul(w.open))
   heightAt.assign(w.gain);bottom.assign(vec3(soundings,0));openness.assign(w.open)
   // The survey is coarser than the mesh. Follow the reflected ray
   // to the bank here, keeping the chart out of the fragment bindings.
   If(aerial.greaterThan(0).and(r.lessThan(610)),()=>{
    const path=p.div(cameraPosition.y.max(1))
    const bank=h=>bed.sample(p.add(path.mul(h)).mul(surveyWindow.z).add(surveyWindow.xy)).level(0).g.mul(255).sub(84).mul(surveyWindow.w)
    const low=smoothstep(-1.7,2.7,bank(9)).oneMinus()
    const high=smoothstep(-2.4,2.2,bank(19)).oneMinus()
    bottom.z.assign(low.mul(.46).add(high.mul(.2)))
   })
   surf.assign(vec4(vec3(w.spill,w.tilt,w.spent.mul(w.open)).mul(inRiver.oneMinus()),w.exposure))
   If(w.run.greaterThan(0),()=>{slope.subAssign(bankSlope(p).mul(w.tilt))})
  }
  If(inRiver.greaterThan(0),()=>{
   const gain=add(.1,mul(.9,smoothstep(-.03,4.2,depth))).toVar()
   const slope=vec2(0).toVar()
   const h=float(0).toVar(),tip=float(0).toVar()
   Loop(u.river.value.length,({i})=>{
    const q=river.element(i).toVar()
    const k=length(q.xy).toVar()
    const phase=dot(q.xy,p).add(q.z).toVar()
    if(!current)phase.addAssign(sqrt(k.mul(9.81)).mul(age))
    const s=sin(phase).toVar()
    const band=sub(1,smoothstep(36,111,r.mul(k))).toVar()
    const a=q.w.mul(gain).toVar()
    h.addAssign(a.mul(band).mul(s.add(mul(.09,mul(2,s).mul(s).sub(1)))))
    slope.subAssign(a.mul(cos(phase)).mul(add(1,mul(.36,s))).mul(q.xy,band))
    tip.addAssign(s.mul(band,k).mul(q.w))
   })
   // Shoaling wavelets turn parallel to the real beach. Their vertical
   // travel makes the waterline advance across the sloping ground.
   If(r.lessThan(38).and(abs(shore).lessThan(1.43)),()=>{
    const phase=mul(7,shore).add(time.mul(PI2,102 / 256)).toVar()
    const a=mul(.054,energy).mul(sub(1,smoothstep(.14,1.43,abs(shore)))).mul(sub(1,smoothstep(24,38,r))).toVar()
    h.subAssign(a.mul(sin(phase)))
    slope.addAssign(mul(7,a).mul(cos(phase)).mul(bankSlope(p)))
   })
   w.h.assign(mix(w.h,h.mul(w.open),inRiver))
   w.slope.assign(mix(w.slope,slope.mul(w.open),inRiver))
   w.tip.assign(mix(w.tip,tip.mul(w.open),inRiver))
  })
  // One local disturbance in the existing water pass. The short crest
  // travels with the pike, across the prevailing wave train.
  If(zone.w.notEqual(0),()=>{
   const delta=p.add(cameraPosition.xz.sub(zone.xy)).toVar()
   const d=length(delta).toVar()
   If(zone.w.greaterThan(2),()=>{
    const right=vec2(cos(zone.z),sin(zone.z)),ahead=vec2(right.y,right.x.negate())
    const beam=dot(delta,right).toVar(),a=dot(delta,ahead).add(beam.mul(beam,.34)).toVar()
    const peak=exp(a.mul(a,-1.15).sub(beam.mul(beam,.165))).mul(zone.w.sub(2)).toVar()
    if(current)billow.assign(peak.mul(3.7))
    h.addAssign(peak)
    slope.subAssign(ahead.mul(a,2.3).add(right.mul(beam,a.mul(1.564).add(.33))).mul(peak))
   }).Else(()=>{
    const influence=smoothstep(24,35,d).oneMinus()
    h.assign(mix(h,h.mul(.1).add(zone.z),influence))
    slope.mulAssign(sub(1,influence.mul(.9)))
    tip.mulAssign(influence.oneMinus())
   })
  })
  const obstruction=foot(p).toVar()
  if(current)race.assign(obstruction)
  const wake=trailsAt(p.add(slope.mul(1.25))).toVar()
  const bow=bowAt(localHull(p)).toVar()
  const raised=mul(.27,min(1,size.y.mul(.64))).mul(bow.x).add(wake.r.min(1).mul(.071).add(wake.a.negate().clamp(0,.32))).add(cannonWash(p).g,obstruction.z.mul(.124)).toVar()
  const crest=tip.toVar()
  const swell=vec3(slope,h).toVar()
  const relative=vec3(p.x.add(shift.x),h.add(raised).sub(cameraPosition.y),p.y.add(shift.y)).toVar()
  // Keep a thin film on the slope above the retreating sheet. The
  // depth in swell stays that of the free surface for the foam below.
  If(r.lessThan(33).and(shore.lessThan(.2)).and(shore.greaterThan(-.79)).and(inRiver.lessThan(.1)).and(submerged.lessThan(.5)),()=>{
   const reach=w.gain.mul(.68).clamp(.115,.62)
   const wet=smoothstep(reach,reach.add(.15),shore.negate()).oneMinus().mul(smoothstep(23,33,r).oneMinus())
   relative.y.addAssign(max(0,shore.negate().add(.059).sub(h).sub(raised)).mul(wet))
  })
  // No swell runs far under a frozen lake, and there it stands a hand lower.
  If(iceLevel.greaterThanEqual(.055),()=>{
   const still=select(r.lessThan(8000),iceStill(iceBelow(p)),.94).div(.94).saturate().toVar()
   relative.xz.assign(mix(relative.xz,p,still))
   swell.mulAssign(still.oneMinus())
   crest.mulAssign(still.oneMinus())
   relative.y.assign(mix(relative.y.add(cameraPosition.y),float(-.13).sub(mul(.0002,r)),still).sub(cameraPosition.y))
   chill.assign(still)
  })
  // Keep the first few facets on the correct side of the near clip
  // plane as a swimmer crosses the surface, without flattening the lake.
  If(swimming.greaterThan(.5).and(r.lessThan(2)),()=>{
   const y=cameraPosition.y.sub(h).toVar()
   const gap=select(submerged.greaterThan(.5),1,-1).mul(max(.075,abs(y))).toVar()
   relative.y.assign(mix(gap,relative.y,max(smoothstep(.3,2,r),smoothstep(.08,.61,abs(y)))))
  })
  if(current){rise.assign(crest);slopeHeight.assign(swell);frozen.assign(chill)}
  return relative
 }
 const portDirection=Fn(([p])=>{
  return vec2(dot(p,pierBasis.zw),dot(p,vec2(pierBasis.w.negate(),pierBasis.z)))
 })
 const quayAt=Fn(([p])=>{
  return quay.sample(p.div(120).add(.5))
 })
 const buildings=Fn(([mirror,az,r,rise,grain])=>{
  const roof=roofs.sample(vec2(az,.5)).toVar()
  const h=mul(85,roof.r).toVar(),dist=roof.g.mul(255 / .29).toVar()
  const height=rise.mul(max(0,dist.sub(r))).toVar()
  const side=smoothstep(0,4.2,h.sub(height)).mul(sub(1,smoothstep(dist.sub(7),dist.add(4),r))).toVar()
  const fog=dist.mul(visibility).toVar()
  const wall=mix(vec3(.106,.054,.021),vec3(.211,.176,.114),roof.b).toVar()
  const slate=smoothstep(.71,.89,height.div(max(1,h))).toVar()
  const colour=mix(wall,vec3(.028,.047,.089),slate).mul(add(.5,mul(.65,grain))).mul(add(.067,mul(.933,day))).toVar()
  const lamp=smoothstep(.48,.68,grain).mul(slate.oneMinus()).mul(smoothstep(0,3,height)).toVar()
  colour.addAssign(vec3(.65,.221,.035).mul(lamp).mul(sub(1,mul(.93,day))))
  return mix(mirror,colour,roof.a.mul(side).mul(exp(fog.negate().mul(fog))).mul(harbourFade,.86))
 })
 // Stationary lamp seen in a moving facet, with a much broader vertical
 // lobe. Even the bright reflections break up into individual wavelets.
 const lampLight=Fn(([d,xy,h])=>{
  const delta=vec3(xy.x,h,xy.y).toVar()
  const ray=delta.div(max(length(delta),.001)).toVar()
  const miss=d.sub(ray).toVar()
  const radius=dot(miss.xz,miss.xz).mul(390).add(miss.y.mul(miss.y,53)).toVar()
  return exp(radius.negate()).div(add(1,mul(.00039,dot(delta,delta))))
 })
 const waterfront=Fn(([mirror,local,d,grain])=>{
  const dir=portDirection(d.xz).toVar()
  const ray=dir.div(add(.19,abs(d.y))).toVar()
  const block=float(0).toVar(),glow=float(0).toVar()
  Loop(6,({i})=>{
   const h=mul(.65,exp2(float(i))).toVar()
   const edifice=quayAt(local.add(ray.mul(h))).toVar()
   const y=abs(d.y).mul(h).div(add(.19,abs(d.y))).toVar()
   const hit=smoothstep(0,.91,edifice.b.mul(255 / 9).sub(y)).toVar()
   block.assign(max(block,hit))
   glow.assign(max(glow,hit.mul(edifice.a)))
  })
  const shine=float(0).toVar()
  const r=vec3(dir.x,d.y,dir.y).toVar()
  Loop(5,({i})=>{
   const lamp=lanterns.element(i).toVar()
   shine.addAssign(lamp.w.mul(lampLight(r,lamp.xy.sub(local),lamp.z)))
  })
  const wood=vec3(.097,.062,.041).mul(add(.24,mul(.76,day))).mul(add(.66,mul(.64,grain))).toVar()
  const colour=mix(mirror,wood,mul(.91,block)).toVar()
  const light=add(.23,mul(.77,day.oneMinus())).toVar()
  const window=smoothstep(.49,.79,grain).mul(glow,.21).toVar()
  colour.addAssign(vec3(1,.416,.089).mul(window.add(shine.mul(1.65))).mul(light))
  return mix(mirror,colour,harbourFade)
 })
 // Intersect a reflected ray with the braced yards, accounting for heel.
 // The broad lobe keeps the reflected silhouette soft as the ray grazes
 // a bulging sail. At low quality only the hull and lanterns are traced.
 const reflectBoat=Fn(([mirror,local,dir,rise,grain])=>{
  const occlusion=float(0).toVar()
  If(dot(local,local).lessThanEqual(14400),()=>{
   const scaled=local.div(size.yx).toVar(),ray=dir.div(size.yx).toVar()
   const inv=div(1,max(.0001,dot(ray,ray))).toVar()
   const nearest=max(0,dot(scaled,ray).negate().mul(inv)).toVar()
   const point=scaled.add(nearest.mul(ray)).toVar()
   const d2=dot(point,point).toVar()
   const entry=max(0,nearest.sub(sqrt(max(0,d2.oneMinus().mul(inv))))).toVar()
   const y=entry.mul(abs(rise)).add(slopeHeight.z).toVar()
   const stern=sub(1,smoothstep(-.89,-.45,point.y)).toVar()
   const rail=spar.w.mul(add(1,mul(.31,point.y).mul(point.y))).add(.59).add(stern.mul(.98)).toVar()
   const hull=sub(1,smoothstep(.76,1.14,d2)).mul(sub(1,smoothstep(rail.sub(.61),rail.add(.27),y))).toVar()
   occlusion.assign(hull)
   if(detailed){
    If(rigCount.greaterThan(0).and(rise.greaterThan(.018)).and(hull.lessThan(.98)),()=>{
     const direct=dir.add(vec2(spar.z.mul(rise),0)).toVar()
     const normal=vec2(spar.y.negate(),spar.x).toVar()
     const denom=dot(normal,direct).toVar()
     const factor=sign(denom).div(max(.01,abs(denom))).toVar()
     const hit=float(0).toVar()
     Loop(3,({i})=>{
      If(i.greaterThanEqual(rigCount),()=>{
       Break()
      })
      const panel=canvas.element(i).toVar()
      const rel=local.sub(vec2(0,panel.x)).sub(normal.mul(panel.y.mul(.19))).toVar()
      const t=dot(rel,normal).negate().mul(factor).toVar()
      const across=abs(dot(rel.add(direct.mul(t)),spar.xy)).toVar()
      const h=rise.mul(t).add(slopeHeight.z).toVar()
      const edge=min(panel.y.sub(across),min(h.sub(panel.z),panel.w.sub(h))).toVar()
      hit.assign(max(hit,smoothstep(-.47,.45,edge).mul(step(0,t))))
     })
     hit.mulAssign(smoothstep(.02,.21,abs(denom)))
     const linen=cloth.mul(add(.071,mul(.43,day))).mul(sub(1,mul(.62,storm))).mul(add(.64,mul(.72,grain))).toVar()
     mirror.assign(mix(mirror,linen,hit.mul(.88)))
     occlusion.assign(max(hull,hit))
    })
   }
   const gilding=sub(1,smoothstep(0,.12,abs(y.sub(mul(.54,spar.w))))).toVar()
   const timber=vec3(.047,.029,.019).add(vec3(.38,.19,.024).mul(gilding)).toVar()
   mirror.assign(mix(mirror,timber.mul(add(.23,mul(.77,day))).mul(add(.61,mul(.63,grain))),mul(.96,hull)))
  })
  return occlusion
 })
 const capillary=Fn(([p,rough])=>{
  const crosswind=vec2(wind.y.negate(),wind.x).toVar()
  const uv=p.add(pattern).sub(driftUV).toVar()
  const a=ripples.sample(uv.div(32).sub(vec2(.00390625,.07421875).mul(time))).rg.toVar()
  const b=ripples.sample(uv.div(16).add(vec2(.02734375,-.08984375).mul(time))).ba.toVar()
  const c=ripples.sample(uv.div(8).sub(vec2(.01953125,.12890625).mul(time))).rg.toVar()
  const s=a.sub(.502).mul(.313).add(b.sub(.502).mul(.216)).add(c.sub(.502).mul(.143)).toVar()
  if(detailed){
   const d=ripples.sample(uv.div(2).sub(vec2(.03125,.22265625).mul(time))).ba.toVar()
   s.addAssign(d.sub(.502).mul(.102))
  }
  return s.x.mul(crosswind).add(s.y.mul(wind)).mul(rough)
 })
 // Depressions at impact, followed by two fading capillary rings.
 const rainRipple=Fn(([uv])=>{
  const grid=uv.mul(2).toVar()
  const seed=turbulence.sample(floor(grid).add(.5).div(256)).level(0).toVar()
  const d=fract(grid).sub(add(.27,mul(.46,seed.gb))).toVar()
  const r=length(d).toVar()
  const t=fract(time.mul(1.75).add(seed.a)).toVar()
  const wave=r.sub(mul(.36,t)).toVar()
  const ring=sin(mul(93,wave)).mul(exp(float(-676).mul(wave,wave))).toVar()
  return d.div(max(r,.001)).mul(ring).mul(t.oneMinus()).mul(smoothstep(0,.154,t))
 })
 // A ray aimed at the crown from below water points into empty sky
 // from a raised deck. Start it at the surveyed bank, then refine the
 // distance twice where a pine stands out in front of the rocks.
 const bankReflection=Fn(([from,way,reach])=>{
  const {echoFrom,echoClip,echoReady,echoDepth,echo,echoShift}=inputs(u,'echoFrom echoClip echoReady echoDepth echo echoShift')
  const hit=vec4(0).toVar()
  const project=v=>v.xy.div(v.w.max(.001)).mul(vec2(.5,-.5)).add(.5)
  const along=echoFrom.mul(vec4(way,0)).toVar()
  If(echoReady.greaterThan(0).and(along.w.greaterThan(.1)),()=>{
   const origin=echoFrom.mul(vec4(from,1)).toVar()
   const uv=project(origin.add(along.mul(reach))).toVar(),travel=float(0).toVar()
   const near=echoClip.x,far=echoClip.y
   for(let i=0;i<2;i++){
    const raw=echoDepth.sample(uv).level(0).r.toVar()
    const depth=near.mul(far).div(far.sub(raw.mul(far.sub(near))))
    travel.assign(depth.sub(origin.w).div(along.w))
    uv.assign(project(origin.add(along.mul(travel))))
   }
   const rim=min(uv,uv.oneMinus())
   const visible=smoothstep(.012,.115,min(rim.x,rim.y)).mul(smoothstep(.1,.35,along.w),smoothstep(.12,.62,travel),smoothstep(165,340,travel).oneMinus())
   // At the end of a ledge the last projection can land on the lake
   // beyond it. Check the height of that pixel, not the previous tap.
   const raw=echoDepth.sample(uv).level(0).r.toVar()
   const depth=near.mul(far).div(far.sub(raw.mul(far.sub(near))))
   const expected=origin.w.add(along.w.mul(travel)).max(.01)
   const ratio=depth.div(expected).toVar()
   const above=cameraPosition.y.add(from.y.add(way.y.mul(travel)).mul(ratio))
   const agrees=smoothstep(.08,.39,abs(ratio.sub(1))).oneMinus()
   hit.assign(vec4(echo.sample(uv.sub(echoShift)).level(0).rgb.min(4),visible.mul(echoReady,agrees,smoothstep(.07,.53,above))))
  })
  return hit
 })
 // The chart supplies the low continuous band of the shore. The
 // reflected trees above it reach further down the picture, with
 // their tips softened by the spread of slopes across each pixel.
 const canopy=Fn(([from,way,facet])=>{
  const {echoFrom,echoClip,echoReady,echoDepth}=inputs(u,'echoFrom echoClip echoReady echoDepth')
  const origin=echoFrom.mul(vec4(from,1)).toVar()
  const up=way.y.max(.12)
  const reach=echoFrom.mul(vec4(way,0)).div(up).toVar()
  const shade=float(0).toVar(),near=echoClip.x,far=echoClip.y
  for(const height of [5,11,18,26]){
   // Facets facing the shore project the crowns farther down the lake.
   const point=origin.add(reach.mul(add(height,facet),1.19)).toVar()
   const uv=point.xy.div(point.w.max(.1)).mul(vec2(.5,-.5)).add(.5).toVar()
   const z=echoDepth.sample(uv).level(0).r.toVar()
   const depth=near.mul(far).div(far.sub(z.mul(far.sub(near))))
   const rim=min(uv,uv.oneMinus())
   const hit=smoothstep(-2,7,point.w.sub(depth))
   shade.addAssign(hit.mul(step(.02,z),smoothstep(0,.03,min(rim.x,rim.y))))
  }
  // Draw gaps out along the sight line. Blend two fixed scales so
  // the reflected columns stay on the water as the camera turns.
  const at=from.xz.add(pattern,way.xz.mul(2))
  const width=vec2(1/128,1/16)
  const strip=mix(turbulence.sample(at.mul(width.yx)).level(1).b,turbulence.sample(at.mul(width)).level(1).b,way.x.pow2().div(way.xz.lengthSq().max(.001)))
  const gap=smoothstep(.39,.71,strip.add(facet.mul(.018)))
  const trees=smoothstep(.11,3.37,shade).mul(echoReady)
  // At the foot of a continuous wall of pines the next tree fills
  // most gaps. Leave the long streaks of open sky at the fringe.
  const cover=mix(bottom.z.mul(.93),1,trees).toVar()
  return cover.mul(gap.mul(mix(.57,.14,cover.pow2())).oneMinus())
 })
 // How much of a shore this ray meets, for the near bank and the one behind it.
 const profile=(i,j)=>banks.sample(ivec2(i,j)).setSampler(false).rgb.toVar()
 const reflection=Fn(([ray,eye,range,fleck,blur])=>{
  const d=vec3(ray).toVar()
  d.y.assign(abs(d.y))
  // A patch seen from high up reflects a broad swath of sky. Average
  // the clouds before putting the much nearer tree silhouettes back.
  const grazing=exp(eye.y.abs().mul(-5))
  // The silver band seen from a high survey belongs beyond the
  // islands. From a ship the same angle can be a hundred metres off.
  const survey=smoothstep(34,66,cameraPosition.y)
  // Only clear sunlight gives the far water a silver sheen. Let the
  // same haze that hides the sun bring it back to the colour of the sky.
  const silver=survey.mul(clearDay,smoothstep(.15,.55,sunDir.y))
  const sky=mix(zenith,horizon,grazing.mul(.54).add(.46)).mul(grazing.pow2().mul(1.45,silver).add(1)).toVar()
  const colour=mix(sky,vec3(sky.g),.1).toVar(),shade=float(0).toVar()
  If(aerial.lessThan(1),()=>{
   const uv=vec2(d.x.add(d.z),d.x.sub(d.z)).mul(.5).div(abs(d.x).add(d.y,abs(d.z)).max(.001)).add(.5)
   // Broaden the same reflection in the distance instead of replacing
   // it with a cloudless sky at the end of the screen trace.
   const lod=blur.mul(5.5).add(sweep.mul(2.7),smoothstep(50,200,range).mul(2.5)).min(lastSkyMip)
   const clouds=mirrorMap.sample(uv).level(lod).rgb.toVar()
   // Short facets facing the eye pick up the brighter part of the
   // sky. The bank and hull will cover it wherever their rays hit.
   const calm=smoothstep(.06,.34,seaPower).oneMinus().mul(smoothstep(.07,.42,sunDir.y),storm.oneMinus(),smoothstep(.18,.57,d.y))
   clouds.addAssign(vec3(.27,.71,1.24).mul(calm))
   colour.assign(mix(clouds,colour,aerial))
  })
  // At a grazing angle the far slopes hide one another. Average
  // in the bluer upper sky instead of reflecting only the white rim.
  const slopes=grazing.mul(aerial,survey.oneMinus(),storm.oneMinus())
  colour.assign(mix(colour,zenith,slopes.mul(.69)))
  if(detailed)If(aerial.greaterThan(.01).and(range.lessThan(550)).and(d.y.greaterThan(.06)),()=>{
   const facet=fleck.sub(.5).mul(6)
   shade.assign(canopy(relative,d,facet).mul(aerial,smoothstep(.06,.13,d.y),smoothstep(260,550,range).oneMinus()))
   colour.assign(mix(colour,vec3(.04,.047,.022),shade))
  })
  If(d.y.mul(range.mul(bankBound.y).oneMinus()).lessThanEqual(bankBound.x).or(harbourFade.greaterThan(0)),()=>{
   // Trace the bank in the reflected bearing. A slope disturbance moves
   // the point of reflection, but only distance beyond the water counts.
   const bearing=d.xz.mul(max(1,range.mul(.24))).sub(eye.xz.mul(range)).toVar()
   const az=atan(bearing.y,bearing.x).div(6.2831853).toVar()
   // Halfway between an island and the mainland there is no third shore, so
   // it is the two pictures that are mixed and not the distances.
   const columns=int(banks.size().x)
   // At a headland neighbouring bearings can be open sky and a whole
   // hillside. Spread the two existing taps over the rippled footprint
   // instead of painting one nearly solid stripe per bearing. The same
   // exposure which loses the screen trace also softens the chart.
   const column=fract(az.add(fleck.sub(.5).mul(.031))).mul(float(columns)).sub(.5).toVar(),between=fract(column).toVar()
   const one=int(floor(column)).add(columns).mod(columns).toVar(),two=one.add(1).mod(columns).toVar()
   // Bank distances on the chart are horizontal, even in a steep dive.
   const across=range.mul(length(eye.xz)).toVar()
   const grade=d.y.div(length(d.xz).max(.1)).toVar()
   const first=profile(one,0),next=profile(two,0)
   const at=p=>shoreCover(p.rg,grade,across,visibility)
   const cover=(a,b,row)=>max(mix(at(a),at(b),between),mix(at(profile(one,row)),at(profile(two,row)),between))
   const wood=cover(first,next,1).toVar(),sill=mix(first.b,next.b,between).toVar()
   If(bankBound.z.lessThan(1),()=>{
    // Blend the two silhouettes, never a fictitious bank halfway
    // between an island that has just gone by and the far shore.
    const a=profile(one,2),b=profile(two,2)
    wood.assign(mix(cover(a,b,3),wood,bankBound.z))
    sill.assign(mix(mix(a.b,b.b,between),sill,bankBound.z))
   })
   const treeline=wood.mul(smoothstep(90,250,range.mul(eye.y)).oneMinus()).toVar()
   const woods=vec3(.024,.029,.015).mul(add(.21,mul(.79,day))).mul(add(.75,mul(.56,fleck))).toVar()
   // The survey begins eight metres out. When looking down beside a
   // rock it misses the nearby face and can project a distant wood
   // right through it. Keep the actual reflection of the face below.
   const local=smoothstep(2,9,across).oneMinus().mul(smoothstep(.16,.47,d.y))
   colour.assign(mix(colour,woods,treeline.mul(sweep.mul(-.73).add(.87),shade.oneMinus(),local.oneMinus())))
   if(detailed){
    // A calm reach can show the opposite wood far beyond the near
    // ledges. Follow that narrow silhouette out to the far bank, so
    // the chart's flat shade never replaces the reflected trunks.
    const farBank=treeline.mul(smoothstep(150,365,range).oneMinus(),smoothstep(8,25,cameraPosition.y).oneMinus())
    const still=smoothstep(.09,.48,seaPower).oneMinus().mul(max(smoothstep(25,74,range).oneMinus(),farBank),smoothstep(.08,.3,sweep).oneMinus())
    If(still.greaterThan(.01).and(d.y.greaterThan(.004)),()=>{
     const distance=sill.pow2().mul(5000)
     // Over the ledge the first dry chart cell jumps from a nearby
     // rock to the opposite bank in one bearing. Start these steeper
     // rays just below eye level, where the face is actually visible.
     const surveyed=distance.sub(across).max(.4).div(length(d.xz).max(.1))
     const close=smoothstep(.07,.18,d.y).mul(smoothstep(15,30,range).oneMinus())
     const ledge=cameraPosition.y.mul(.72).clamp(.74,3.1).div(d.y.max(.07))
     const bank=bankReflection(relative,d,mix(surveyed,ledge,close)).toVar()
     const light=bank.rgb.mul(mix(1,1.62,smoothstep(.07,.38,d.y)))
     colour.assign(mix(colour,light,bank.a.mul(still,smoothstep(.004,.032,d.y))))
    })
   }
   If(harbourFade.greaterThan(0),()=>{
    colour.assign(buildings(colour,az,range,d.y,fleck))
   })
  })
  return vec4(colour,shade)
 })
 const hullDistance=Fn(([local])=>{
  const t=clamp(abs(local.y).div(size.x),0,1).toVar()
  const width=size.y.mul(.8).mul(select(local.y.greaterThan(0),pow(sub(1,pow(t,2.6)),.79),sub(1,mul(.39,t).mul(t)))).toVar()
  return max(abs(local.x).sub(width),abs(local.y).sub(size.x))
 })
 const lake=Fn(()=>{
  const result=vec4(0).toVar()
  const p=relative.xz.toVar()
  If(insideDock(p),()=>{Discard()})
  If(sternRoom.x.greaterThan(0),()=>{
   const q=intoHold.mul(vec4(relative,1)).xyz.toVar()
   const inside=abs(q.x).lessThan(hold.x).and(q.z.greaterThan(hold.y)).and(q.z.lessThan(hold.z))
   const aft=abs(q.x).lessThan(sternRoom.x).and(q.z.greaterThan(sternRoom.y)).and(q.z.lessThan(sternRoom.z))
   If(inside.and(q.y.greaterThan(hold.w)).or(aft.and(q.y.greaterThan(sternRoom.w))),()=>{Discard()})
  })
  // Clip against the gunwales, in the frame of the pitching skiff.
  // Use the same pointed bow and broad transom as openBoat.
  const local=localHull(p).toVar()
  const seam=vec2(hullDistance(local),0).toVar()
  If(hollow.greaterThan(1.5),()=>{
   // Stop the sea a plank inside the deck edge, in the tilted
   // ship's frame. A boarding sea comes over the rail as spray.
   const q=intoBoat.mul(vec4(relative,1)).xyz.toVar()
   // Leave the trough under a raised keel intact.
   If(abs(q.z).lessThan(size.x.mul(.98)),()=>{
    const t=abs(q.z).div(size.x)
    const w=select(q.z.lessThan(0),t.pow(deckCut.x).oneMinus().max(.0005).pow(deckCut.y),t.pow(2.3).mul(deckCut.z).oneMinus())
    const beam=size.y.mul(w).toVar()
    If(q.y.greaterThan(spar.w.mul(.52)).and(abs(q.x).lessThan(beam.sub(.14))),()=>{Discard()})
    // Follow the flared side as the water rises up the planks.
    // Leave the water undisturbed when the keel is clear of it.
    const height=q.y.div(spar.w.max(.1))
    const side=beam.mul(mix(.68,1,smoothstep(-.74,.49,height)))
    const gap=max(abs(q.x).sub(side),abs(q.z).sub(size.x)).add(smoothstep(-1,-.68,height).oneMinus().mul(size.y.add(1)))
    seam.assign(vec2(gap,smoothstep(-.19,.54,height)))
   })
  }).ElseIf(hollow.greaterThan(.5).and(dot(p,p).lessThan(30)),()=>{
   const q=intoBoat.mul(vec4(relative,1)).xyz.toVar()
   const t=abs(q.z).div(size.x).min(1)
   const width=select(q.z.lessThan(0),t.pow(2.25).oneMinus().pow(.74),t.pow(2.5).mul(.34).oneMinus())
   If(abs(q.z).lessThanEqual(size.x).and(abs(q.x).lessThan(width.mul(size.y).add(.025))),()=>{Discard()})
   seam.assign(vec2(max(abs(q.x).sub(width.mul(size.y)),abs(q.z).sub(size.x)),smoothstep(.07,.37,q.y)))
  })
  If(bankUV.z.greaterThan(0),()=>{
   const maskUv=p.add(bankUV.xy).mul(bankUV.z).add(.5).toVar()
   If(max(abs(maskUv.x.sub(.5)),abs(maskUv.y.sub(.5))).lessThan(.5).and(bankMask.sample(maskUv).r.lessThan(.5)),()=>{
    Discard()
   })
  })
  const range=length(relative).toVar()
  const eye=relative.negate().div(max(range,.001)).toVar()
  const r=length(p).toVar()
  const bedDepth=bottom.xy.toVar()
  // Under a hill, or under the floor of a pond, there is no lake.
  If(bedDepth.y.lessThan(-4.6),()=>{
   Discard()
  })
  const exposed=float(1).toVar()
  If(canalUV.z.greaterThan(0),()=>{
   const edit=canal.sample(p.add(canalUV.xy).mul(canalUV.z).add(.5)).toVar()
   const blend=edit.r.mul(sub(1,smoothstep(12,18,r))).toVar()
   bedDepth.assign(mix(bedDepth,edit.ga.mul(255).div(max(.001,edit.r)).sub(84).div(16),blend))
   exposed.subAssign(smoothstep(.1,.59,edit.b.mul(48)).mul(blend))
  })
  const depth=bedDepth.x.toVar(),shore=bedDepth.y.toVar()
  const hull=seam.x
  const bow=bowAt(local).toVar()
  const uv=p.add(pattern).toVar()
  const gust=turbulence.sample(uv.div(512).sub(gustDrift)).toVar()
  const film=uv.sub(driftUV).toVar()
  const cells=turbulence.sample(film.div(8)).toVar()
  const eddy=turbulence.sample(film.div(32)).toVar()
  const twist=eddy.gb.sub(.5).mul(1.87).add(cells.rg.sub(.5).mul(.82)).toVar()
  const fleet=trailsAt(p.add(slopeHeight.xy.mul(1.25),twist.mul(.23))).toVar()
  const blast=cannonWash(p.add(mul(.19,twist))).toVar()
  // The outer ripples still bend reflections after the foam is gone.
  const churn=fleet.r.sub(.027).mul(1.028).saturate().mul(frozen.oneMinus()).toVar()
  const fetch=smoothstep(0,3.8,depth).toVar()
  const rough=add(.69,mul(.69,gust.b)).mul(add(.57,mul(.43,fetch))).mul(add(.47,mul(.53,energy))).toVar()
  rough.mulAssign(sub(1,mul(.62,frozen)))
  // Let the wind riffles bend over the same patches as the bed.
  // Fixed levels keep their phase independent of distance and filter
  // out the sharp bends which could turn a ripple back on itself.
  const broad=turbulence.sample(uv.div(256).add(.37)).level(2).toVar()
  const narrow=turbulence.sample(uv.div(64).add(.11)).level(2).toVar()
  const chop=short.textureAt(rest,p,slopeHeight.z,power,gust.r,frozen,inRiver,broad.rg,narrow.rg)
  const slope=slopeHeight.xy.add(chop.slope).toVar()
  // Wind can ruffle a short reach even where there is no room for
  // swell. Let a little of the last band break the reflected branches.
  const ruffle=smoothstep(.4,.93,energy).mul(smoothstep(0,.12,heightAt).oneMinus(),aloft.oneMinus(),.084)
  slope.subAssign(wind.mul(chop.grain,ruffle))
  // Even a resolved crest carries spray and finer waves than the
  // smallest grid. Spread its glints as the sea begins to break.
  const gale=smoothstep(.53,1.55,heightAt).toVar()
  const blur=chop.rough.add(rain.mul(.17),gale.mul(.16)).saturate().toVar()
  If(inRiver.greaterThan(0),()=>{
   slope.addAssign(capillary(p,rough).mul(inRiver,openness.sqrt(),frozen.oneMinus()))
  })
  If(rain.greaterThan(.001).and(r.lessThan(31)),()=>{
   slope.addAssign(rainRipple(uv).mul(rain,.245).mul(exposed).mul(sub(1,smoothstep(6,31,r))))
  })
  // The lower Sturgeon and the French share the lake level. Let
  // the current die away gradually where each opens into the lake.
  const ribbon=float(0).toVar(),fall=float(0).toVar()
  const footprint=p.fwidth().length().toVar()
  const currentLod=footprint.mul(52).max(1).log2().toVar()
  If(chutes.element(0).w.greaterThan(0),()=>{fall.assign(whitewater(p))})
  If(range.lessThan(160).and(downstream.dot(downstream).greaterThan(.0001).or(race.w.greaterThan(0))),()=>{
   const fade=smoothstep(76,160,range).oneMinus().mul(frozen.oneMinus())
   const speed=downstream.mul(fall.mul(1.63).add(.87)).add(race.xy.mul(3))
   const run=advect(turbulence,uv,speed,time,.25,currentLod).toVar()
   const boil=race.w.mul(run.b.mul(1.12).add(.55))
   slope.addAssign(run.rg.sub(.5).mul(fade,downstream.length().mul(.13).add(fall.mul(.41),boil.mul(.61))))
   slope.addAssign(race.xy.mul(fade))
   ribbon.assign(boil.add(smoothstep(.31,.83,run.g).mul(fall,.74)).mul(fade))
  })
  const fine=turbulence.sample(film.div(2).add(slope.mul(.126))).toVar()
  const blow=churn.add(bow.x).add(blast.x).toVar()
  const landing=portDirection(p.add(pierBasis.xy)).toVar()
  const quayMask=vec4(0).toVar()
  If(harbourFade.greaterThan(0),()=>{
   quayMask.assign(quayAt(landing).mul(harbourFade))
  })
  const obstacle=min(hull.mul(mix(4.3,1,smoothstep(.92,1.84,size.y))),sub(.757,quayMask.r).mul(1.154)).toVar()
  const contact=sub(1,smoothstep(-.04,.76,obstacle)).toVar()
  const flicker=sin(mul(17,obstacle).sub(PI2.mul(163 / 256,time)).add(cells.g.mul(2))).toVar()
  slope.subAssign(fleet.yz.div(add(1,mul(6,length(fleet.yz)))).mul(sub(1,smoothstep(500,1200,r))))
  slope.addAssign(mul(.44,blow).add(mul(.13,contact)).mul(cells.gb.sub(.5)))
  slope.addAssign(vec2(ship.w.negate(),ship.z).mul(sign(local.x)).mul(mul(.45,bow.y).mul(bow.x).add(mul(.067,contact).mul(flicker))))
  // At grazing incidence a back-facing facet reflects the adjacent
  // water, never a copy of the sky below the horizon.
  const normal=normalize(vec3(slope.x,1,slope.y)).toVar()
  If(submerged.greaterThan(.5),()=>{
   // The critical angle of fresh water bounds the sky. Wave slopes
   // break up the rim and spread the refracted sun into gold glints.
   const bent=refract(eye.negate(),normal.negate(),1.333).toVar()
   const window=smoothstep(.643,.693,dot(eye.negate(),normal)).toVar()
   const light=max(0,dot(bent,lightDir)).toVar()
   const sky=vault(bent).mul(vec3(.94,1.01,.79)).toVar()
   sky.assign(mix(sky,vec3(.58,.66,.38).mul(add(.09,mul(.91,day))),.2))
   sky.mulAssign(add(.78,mul(.43,cells.g)))
   sky.addAssign(radiance.mul(mul(.34,pow(light,17)).add(mul(1.8,pow(light,455)))))
   const mirror=vec3(.058,.096,.047).mul(add(.2,mul(.8,day))).mul(add(.49,mul(.76,eddy.r)).add(mul(.29,cells.g))).toVar()
   mirror.mulAssign(add(.46,mul(.59,smoothstep(-.14,.08,dot(slope,lightDir.xz)))))
   const through=exposed.mul(windowShadow()).mul(sub(1,mul(.69,storm))).toVar()
   const c=mix(mirror,sky,window.mul(through)).toVar()
   c.addAssign(vec3(.29,.53,.47).mul(day).mul(saturate(blow)).mul(fine.g))
   result.assign(mix(vec4(air,1),vec4(c,1),exp(range.negate().mul(range,visibility).mul(visibility))))
  }).Else(()=>{
   const facing=mix(abs(dot(eye,normal)),abs(eye.y).add(blur.mul(.1)),blur.mul(.68)).saturate().toVar()
   const reflected=reflect(eye.negate(),normal).toVar()
   const reflectedLight=reflection(reflected,eye,range,cells.g,blur).toVar()
   const mirror=reflectedLight.rgb.toVar()
   If(harbourFade.greaterThan(0),()=>{
    mirror.assign(waterfront(mirror,landing,reflected,cells.g))
   })
   const sunlit=float(1).toVar()
   If(r.lessThan(86),()=>{
    sunlit.assign(mix(lakeShadow(),1,smoothstep(66,86,r)))
   })
   sunlit.mulAssign(exposed)
   sunlit.mulAssign(cloudSun(p,range,.62))
   // The hull cuts a broad, broken patch out of the reflected sky.
   const reflectedDir=vec2(dot(reflected.xz,vec2(ship.w.negate(),ship.z)),dot(reflected.xz,ship.zw)).toVar()
   const occlusion=reflectBoat(mirror,local,reflectedDir,reflected.y,cells.g).toVar()
   if(detailed){
    // Real ships, piles and people, traced in the last picture. The sky and
    // the far shore above still answer wherever the picture has nothing.
    // From the air the last picture has only the tops of things in it.
    // Only spend a ray where something nearby can intercept it. Its
    // contribution must be zero before leaving the trace footprint.
    const nearby=max(smoothstep(.01,.34,harbourFade),max(smoothstep(10,21,hull).oneMinus(),smoothstep(.02,.19,fleet.a)))
    const trust=nearby.mul(smoothstep(75,150,range).oneMinus(),smoothstep(-60,-25,relative.y)).toVar()
    If(trust.greaterThan(0),()=>{
     const smoothNormal=normalize(vec3(slope.x.mul(.7),1,slope.y.mul(.7))).toVar(),way=reflect(eye.negate(),smoothNormal).toVar()
     way.y.assign(abs(way.y).add(.004))
     // A changing random step on glass makes a pile blink in and
     // out even with the eye and the pile both perfectly still.
     const seen=echoTrace(relative,way,float(.5)).toVar()
     mirror.assign(mix(mirror,seen.rgb,seen.a.mul(trust)))
    })
   }
   // Schlick, eased off where unresolved waves turn facets towards the eye.
   const clearMirror=smoothstep(.09,.49,seaPower).oneMinus().mul(aloft.oneMinus())
   const fresnel=facing.oneMinus().pow(5).mul(blur.mul(-.32).add(.78,clearMirror.mul(.14))).add(.035).toVar()
   // The mean inclination carries the reflection from above. Keep a
   // little of each crest and the fine stipple of the short waves.
   const incidence=mix(facing,abs(eye.y),.77)
   const matte=incidence.oneMinus().pow(5).mul(.72).add(.045)
   // Cat's-paws pick up more sky and show the short waves first.
   // Reuse their filtered slopes so the texture dies with distance.
   const paws=smoothstep(.46,.68,gust.r.add(gust.b.sub(.5).mul(.46))).mul(energy.min(1),frozen.oneMinus())
   const grain=chop.grain.mul(energy.min(1),paws.mul(2.1).add(2.83)).clamp(-.47,.58)
   fresnel.assign(mix(fresnel,matte.mul(grain.add(1,paws.mul(.49))).min(.92),aerial))
   // The chart can put a sand bar a couple of metres above the
   // coarse terrain. Keep those sunny shoals, never a deep lake bed.
   const shoal=smoothstep(.35,.97,depth).mul(smoothstep(1.45,2.1,depth).oneMinus(),smoothstep(3.7,4.7,shore).oneMinus())
   // Close to the waterline the drawn granite is a better measure of
   // the first metre of water than a sounding out in the channel.
   const shelf=smoothstep(.6,1.42,shore).oneMinus().mul(smoothstep(12,26,r).oneMinus())
   fresnel.mulAssign(shelf.mul(smoothstep(.22,.59,facing),.63).oneMinus())
   const seen=mix(max(depth,shore.mul(smoothstep(2.3,3.7,shore),shoal.oneMinus())),max(0,shore),shelf).toVar()
   const deep=smoothstep(.12,6.9,seen.add(mul(.87,gust.r.sub(.5)))).toVar()
   // The light between reflected branches comes from the shallow
   // brown bed. Almost none returns from the deep water beneath it.
   const shallow=mix(vec3(.043,.035,.016),vec3(.082,.045,.012),shelf).toVar()
   const body=mix(shallow,vec3(.0028,.0046,.0062),deep).add(vec3(.0026,.0022,.0012).mul(gust.r.add(.45))).toVar()
   // Only the retreating edge stirs up the bottom. Carry the silt
   // through the gaps in the wash and let it settle in deeper water.
   const stirred=storm.mul(aloft.oneMinus(),inRiver.oneMinus(),frozen.oneMinus()).toVar()
   If(stirred.greaterThan(.02).and(shore.lessThan(7)),()=>{
    const clouds=eddy.b.mul(.53).add(eddy.r.mul(.35),cells.r.mul(.12),surf.z.mul(.19))
    const plume=smoothstep(.38,.72,clouds).mul(smoothstep(.14,1.24,shore.add(slopeHeight.z)).oneMinus())
    const water=mix(vec3(.015,.031,.029),vec3(.003,.008,.009),smoothstep(.27,4.6,shore))
    const suspension=mix(water,vec3(.088,.054,.023),plume)
    body.assign(mix(body,suspension,stirred.mul(smoothstep(4,7,shore).oneMinus())))
   })
   If(aloft.greaterThan(0),()=>{
    // Looking down, tea-coloured water over sand, stones and beds of weed,
    // each lost at its own depth.
    const a=broad,b=narrow,c=turbulence.sample(uv.div(16)).toVar()
    // The old soundings missed the rivers. Trust the shape of the bed there.
    const under=max(max(0,seen),min(shore.mul(.42),2.8).mul(sub(1,smoothstep(1,1.7,depth)))).add(mul(.9,b.r.sub(.5)).mul(smoothstep(.2,1.5,depth))).toVar()
    under.assign(max(0,under))
    const weed=smoothstep(.5,.6,a.g.mul(.5).add(b.g.mul(.36)).add(c.r.mul(.14))).mul(smoothstep(.35,1.4,depth)).toVar()
    const stones=smoothstep(.53,.62,a.b.mul(.42).add(b.b.mul(.3)).add(c.b.mul(.28))).toVar()
    const ground=mix(vec3(.31,.228,.112).mul(add(.72,mul(.56,c.g))),vec3(.105,.088,.06).mul(add(.45,mul(1.1,c.b))),stones.mul(.85)).toVar()
    ground.assign(mix(ground,vec3(.026,.034,.009).mul(add(.6,mul(.8,c.a))),weed.mul(.88)))
    // A distant sounding straddles rock and water. Avoid painting a
    // pale shelf over the channel when only part of that cell is dry.
    const through=exp(under.negate().mul(vec3(1.4,1.25,2.3),aerial.add(1))).mul(aerial.mul(.95).oneMinus()).toVar()
    const clear=ground.mul(through).add(vec3(.0038,.0051,.009).mul(through.oneMinus())).add(vec3(.012,.009,.004).mul(exp(under.negate().mul(.3))).mul(through.oneMinus())).toVar()
    // Under the forest little skylight reaches the bottom. What
    // comes back through the tannins has lost most of its blue.
    const shaded=mix(clear,vec3(.008,.011,.004),reflectedLight.a)
    body.assign(mix(body,shaded.mul(add(1,mul(2.2,dot(slope,lightDir.xz)))),aloft))
   })
   // Under a frozen lake it is dark: what little is seen of it is black slate.
   body.assign(mix(body,vec3(.006,.0145,.0175).add(body.mul(.035)),frozen))
   body.mulAssign(mix(vec3(.084,.183,.291),vec3(1),day))
   body.mulAssign(add(.41,mul(.59,sunlit)).mul(add(.83,mul(.34,gust.g))).mul(sub(1,mul(.56,storm))))
   body.mulAssign(add(.83,mul(.37,smoothstep(-.09,.11,dot(slope,lightDir.xz)))))
   const clearSky=smoothstep(.42,.85,storm).oneMinus().mul(rain.oneMinus(),frozen.oneMinus())
   const sand=smoothstep(.12,.45,seen).mul(smoothstep(1.34,2.18,seen).oneMinus(),smoothstep(19,48,range).oneMinus())
   const thin=smoothstep(.14,.89,rise.add(slopeHeight.z.mul(.62)))
   const back=max(0,dot(eye.negate(),lightDir)).pow(3)
   // On a steep face we see into the water. In full sun there is no
   // patch of bed showing through the crest out in the deep channel.
   const blue=clearSky.mul(deep,gale)
   body.addAssign(mix(vec3(.016,.021,.013),vec3(.004,.018,.029),blue).mul(day,gale,mix(thin.mul(.76).add(.46),.78,blue)))
   body.addAssign(vec3(.018,.053,.026).mul(gale,thin,back,sunlit,clearSky))
   mirror.assign(mix(mirror,vec3(mirror.g).mul(vec3(1.01,1,.89)),gale.mul(storm,.61)))
   body.addAssign(vec3(.042,.059,.043).mul(thin,back.mul(.83).add(.12),radiance,sunlit,storm.oneMinus()))
   // Sample along the drift as well as across it. The wake of a
   // broken crest lengthens downwind even when the bearing changes.
   const rows=film.add(twist.mul(.16)).toVar()
   const drift=rows.div(8).sub(wind.mul(.086))
   const line=cells.r.add(turbulence.sample(drift).r).mul(.5).toVar()
   const silver=day.mul(.48,rain.mul(.62).oneMinus(),smoothstep(.09,.42,seaPower),aloft.oneMinus()).add(1)
   const colour=mix(body,mirror.mul(silver),fresnel).toVar()
   // From above, gaps in the reflected canopy show tea-dark water.
   // Only a clear line to the open sky returns the blue of the channel.
   const cover=smoothstep(0,.71,reflectedLight.a)
   // A grazing ray sees the dark reflection itself, with very
   // little of the brown water behind it.
   const down=smoothstep(.19,.46,incidence).toVar()
   const loss=mix(vec3(.5,.52,.59),vec3(0,.22,.64),down)
   colour.mulAssign(vec3(1,1,aerial.mul(.12,down).oneMinus()).sub(loss.mul(cover)))
   // Look down the same moving front as the sky. The leading gusts
   // roughen a strip of water before the rain reaches this boat.
   const arrival=front.add(dot(p,frontAxis).mul(.001),gust.r.sub(.5).mul(.15))
   const squall=smoothstep(0,.18,arrival).mul(smoothstep(.32,.66,arrival).oneMinus())
   const cats=paws.mul(smoothstep(.045,.28,heightAt),smoothstep(.27,.65,heightAt).oneMinus())
   colour.mulAssign(squall.mul(.59,smoothstep(65,225,range)).add(cats.mul(.24,aloft.oneMinus())).oneMinus())
   const halfRay=normalize(eye.add(lightDir)).toVar()
   const gloss=saturate(dot(normal,halfRay)).toVar()
   const glitter=pow(gloss,mix(3650,145,blur)).mul(mix(8,.32,blur)).add(pow(gloss,108).mul(.162)).toVar()
   sunlit.mulAssign(cloudBand.z)
   glitter.mulAssign(sunlit.mul(occlusion.oneMinus(),rain.mul(.86).oneMinus()))
   // Let a broad unresolved highlight roll off before it washes out
   // an entire facet, especially when looking down from a moving eye.
   const sunlight=radiance.mul(glitter)
   const shoulder=max(aloft,smoothstep(.06,.58,sweep)).mul(blur.mul(1.8).add(.5)).add(aerial.mul(58))
   colour.addAssign(sunlight.div(sunlight.mul(shoulder).add(1)))
   // The light used for shade is raised above the horizon at dusk.
   // Follow the actual disc here. The long facets carry the broken
   // path and the capillaries pick out individual flashes within it.
   If(sunDir.y.lessThan(.46),()=>{
    const moon=smoothstep(-.1,.015,sunDir.y).oneMinus()
    const disc=mix(sunDir,moonDir,moon)
    const phase=dot(sunDir,moonDir).oneMinus().mul(.5)
    const tint=mix(vec3(1,.47,.14),vec3(.13,.22,.33).mul(phase.pow2()),moon)
    const across=dot(reflected.xz,vec2(disc.z,disc.x.negate()))
    const high=reflected.y.sub(disc.y)
    const glitter=across.pow2().mul(490).add(high.pow2().mul(39)).negate().exp()
    const glints=dot(reflected,disc).max(0).pow(680)
    const open=smoothstep(.5,.94,dot(reflected,disc)).mul(smoothstep(0,.082,disc.y),smoothstep(.24,.46,sunDir.y).oneMinus())
    const clear=sunlit.mul(occlusion.oneMinus(),storm.oneMinus(),frozen.oneMinus(),open)
    colour.addAssign(tint.mul(clear,glints.mul(3.1).add(glitter.mul(.74))))
   })
   colour.mulAssign(sub(1,mul(.54,contact)))
   colour.mulAssign(sub(1,mul(.56,quayMask.g)))
   colour.mulAssign(sub(1,mul(.78,fleet.a.saturate())))
   If(day.lessThan(1).and(hull.lessThan(240)),()=>{
    const lamp=lampLight(vec3(reflectedDir.x,reflected.y,reflectedDir.y),local.negate().sub(vec2(0,size.x)),size.y.mul(1.24)).toVar()
    colour.addAssign(vec3(.92,.37,.067).mul(lamp).mul(day.oneMinus()).mul(add(.61,mul(.61,cells.g))))
   })
   // The geometric slope is zero on open water. The short train in
   // the normal map still tears the lip off a compressed long crest.
   const lee=dot(mix(slopeHeight.xy,slope,gale.mul(.53)),wind)
   const lipHeight=rise.add(slopeHeight.z.mul(.23),lee.mul(-.56))
   const breaker=smoothstep(.23,.64,lipHeight.add(gale.mul(.092)))
   const beach=smoothstep(1.4,2.1,shore).oneMinus().mul(smoothstep(20,38,r).oneMinus(),inRiver.oneMinus(),frozen.oneMinus())
   const foam=float(0).toVar(),sheet=float(0).toVar(),washEdge=float(0).toVar()
   If(shore.lessThan(2.1).or(ribbon.greaterThan(0)).or(contact.greaterThan(0)).or(blast.x.greaterThan(0)).or(chutes.element(0).w.greaterThan(0)),()=>{
    const lap=sin(mul(7,shore).add(time.mul(PI2,102 / 256)).add(cells.r.mul(1.3))).toVar()
    washEdge.assign(lap.mul(.027,smoothstep(.04,.18,heightAt).oneMinus(),beach))
    const tide=shore.add(clamp(slopeHeight.z,-.37,.58)).sub(mul(.036,lap)).add(mul(.19,cells.r.sub(.5))).add(mul(.14,fine.g.sub(.5))).toVar()
    // The far soundings are coarse. Where they put land under open water beside
    // a steep shore there is no beach to break on.
    const froth=sub(1,smoothstep(0,.159,tide)).mul(smoothstep(-.5,-.12,tide)).toVar()
    froth.addAssign(mul(.65,sub(1,smoothstep(0,.068,abs(tide.sub(.215))))))
    // A steep wave leaves a broken wash as it runs back down the beach.
    const reach=heightAt.mul(.73).clamp(.09,.58)
    const run=smoothstep(-.09,.035,tide).mul(smoothstep(.04,reach,tide).oneMinus(),smoothstep(.09,.41,heightAt))
    froth.addAssign(run.mul(eddy.g.mul(.89).add(.28),smoothstep(14,32,r).oneMinus()))
    // One line over the shoal, then the remnants of another at the foot.
    froth.addAssign(surf.x.mul(eddy.b.mul(.65).add(.57),cells.r.mul(.65).add(.64)))
    froth.assign(mix(froth,min(1.02,froth.mul(.79)),beach))
    const quiet=smoothstep(.076,.43,heightAt).mul(surf.w).oneMinus().mul(beach)
    const lip=smoothstep(.009,.068,abs(tide.sub(.095))).oneMinus()
    froth.assign(mix(froth,lip.mul(.72),quiet))
    froth.addAssign(surf.z.mul(.77,eddy.g.mul(.72).add(.51)))
    // A gust in the channel can wrinkle its whole surface, but it
    // takes some fetch to leave foam round a sheltered point.
    froth.mulAssign(mix(smoothstep(12,33,r).oneMinus().mul(.4),1,smoothstep(.035,.18,heightAt)))
    // A lap against the stones is not seen from across the bay.
    froth.mulAssign(sub(1,mul(.86,smoothstep(70,330,range))).mul(inRiver.oneMinus()))
    // Nor does it lie in one white sheet, where only the coarse soundings know the beach.
    froth.mulAssign(sub(1,smoothstep(26,54,r).mul(clamp(sub(.85,mul(.5,energy)),.2,.85))))
    const slap=seam.y.mul(gale,smoothstep(.06,.6,hull).oneMinus(),cells.g.mul(.53).add(.49))
    froth.addAssign(contact.mul(add(.13,mul(.08,flicker)).add(mul(.44,drive)).add(mul(.13,quayMask.r),slap)))
    // Lace round the broken steps. Leave the open breaches dark and
    // let the wash die when the Warden has pulled them under.
    const surge=smoothstep(-.23,.22,slopeHeight.z.add(cells.g.mul(.42)).sub(quayMask.b.mul(255/9)))
    froth.addAssign(contact.mul(ringWash,surge.mul(.68).add(.39),eddy.g.add(.51),smoothstep(.4,1.1,slopeHeight.z).oneMinus()))
    // Rapids stand still while the water runs through them.
    If(fall.greaterThan(.01),()=>{
     froth.addAssign(fall.mul(.95).mul(smoothstep(.36,.68,cells.r.mul(.5).add(eddy.g.mul(.5)).add(mul(.1,sin(time.mul(PI2,166 / 256).add(cells.b.mul(9))))))))
    })
    froth.addAssign(blast.x.add(ribbon))
    sheet.assign(froth.mul(frozen.oneMinus()).saturate())
    foam.assign(suds(film.add(slope.mul(.5)),vec2(0),froth.mul(add(.52,mul(.3,eddy.b)).add(mul(.26,cells.r)))).mul(add(.44,mul(.56,smoothstep(.15,.85,froth)))).mul(sub(1,mul(.86,frozen))))
   })
   // The bubbles stretch downwind. An old streak wears into holes
   // while the lip of the crest is still throwing up dense white foam.
   const cluster=smoothstep(.26,.71,gust.r.add(line.sub(.5).mul(.51)))
   const patch=mix(1,smoothstep(.29,.72,gust.r.add(gust.b.sub(.5).mul(.26))).mul(1.52),smoothstep(65,245,range))
   // In a gale only the folding lip stays white. Between breaking
   // groups leave open water, with thin remnants in the wind rows.
   const active=mix(1,smoothstep(.02,.36,rise).mul(.38).add(.62),gale)
   const wash=chop.foam.mul(1.61,openness).add(breaker.mul(gale.mul(.61).add(.71))).mul(line.mul(.74).add(.68),active).toVar()
   const first=whiteWind.mul(smoothstep(.18,.4,heightAt),smoothstep(.5,1.05,heightAt).oneMinus())
   // A small sea can already have steep crests. Compare the height
   // of the lip with the local waves, so only the highest groups break.
   const peak=slopeHeight.z.div(heightAt.max(.22)).add(rise.mul(.52))
   // A short sea breaks in separate teeth along the ridge. A cap
   // drawn from height alone covers the whole top like a white lid.
   const teeth=line.sub(.5).mul(.35).add(cells.g.sub(.5).mul(.24),fine.g.sub(.5).mul(.28))
   const tips=smoothstep(.3,.66,peak.add(teeth)).mul(first,smoothstep(.33,.57,gust.r),smoothstep(.26,.74,line.add(teeth)).mul(.83).add(.15))
   If(gale.greaterThan(.01).and(range.lessThan(95)),()=>{
    // Wind stretches the spent wash along the face. Average along
    // its bearing so only the narrow crosswind gaps survive.
    const width=vec2(1/32,.5)
    const row=mix(turbulence.sample(rows.mul(width.yx)).level(1).r,turbulence.sample(rows.mul(width)).level(1).r,wind.x.pow2())
    const strings=smoothstep(.43,.68,row)
    const spent=smoothstep(.08,.33,rise).oneMinus().mul(gale,smoothstep(55,95,range).oneMinus())
    wash.mulAssign(mix(1,strings.mul(1.16).add(.1),spent))
   })
   // A bow wave breaks like any other crest. Use its coverage in the
   // same bubbles instead of drawing a second wash over the whole wake.
   const wake=churn.add(bow.x.mul(.78),billow).mul(cells.r.mul(.52).add(.82),frozen.oneMinus())
   // An occasional feather also lifts on a sunny sand bar. Keep
   // the water clear between these short patches of spent bubbles.
   const feather=shoal.mul(sand,smoothstep(.52,.76,eddy.g),smoothstep(.54,.73,cells.r),smoothstep(.14,.58,energy),clearSky,.44)
   const white=wash.mul(cluster.mul(.94).add(.48),patch,seaPower.pow2()).add(tips.mul(1.34)).mul(inRiver.oneMinus(),frozen.oneMinus(),heightAt.mul(3).min(1.3),surf.w).add(wake,feather).toVar()
   const net=foamMap.sample(rows.mul(112/256)).rgb.toVar()
   // Where the wash drains into gravel the bubbles open up and the
   // last centimetres of the sheet show the dark ground through them.
   const fringe=shore.add(slopeHeight.z,fine.r.sub(.5).mul(.07)).sub(washEdge).toVar()
   foam.mulAssign(mix(1,smoothstep(.09,.67,max(net.r,net.g)).mul(.78).add(.19),beach))
   const thickness=white.saturate()
   const web=mix(max(net.r.mul(.83),net.g),max(net.b,net.r.mul(.72)),thickness)
   const fresh=smoothstep(.62,1.38,web.add(thickness.mul(.91))).mul(thickness.mul(.49).add(.51))
   const cap=fresh.mul(smoothstep(.015,.19,white),smoothstep(42,380,range).mul(.71).oneMinus()).toVar()
   // Once the gaps between caps are smaller than a pixel, retain the
   // fraction covered. Cutting the filtered mask again leaves isolated dots.
   const distant=smoothstep(60,215,range)
   const coverage=chop.foam.mul(1.48).add(breaker.mul(gale.mul(.44).add(.39))).mul(gust.r.mul(.83).add(.31),patch,seaPower.pow2()).add(tips).mul(heightAt.mul(3).min(1),inRiver.oneMinus(),frozen.oneMinus()).add(wake)
   cap.assign(mix(cap,coverage.mul(smoothstep(210,850,range).mul(.58).oneMinus()).saturate(),distant))
   const old=chop.foam.mul(smoothstep(.1,.53,rise).oneMinus()).saturate()
   const strand=smoothstep(.29,.63,line.add(cells.g.sub(.5).mul(.24)))
   cap.mulAssign(mix(1,strand.mul(1.24),old.mul(1.5).add(distant.mul(.64)).saturate()))
   const spray=mix(vec3(.26,.3,.34),vec3(.71,.74,.78),mix(fresh,.64,distant))
    .mul(vec3(day.mul(.42).add(.035)).add(radiance.mul(sunlit,.118)),net.r.mul(.32).add(.83,wake.mul(.26))).toVar()
   // Measure bubbles in metres on the displaced face. The two
   // layers of froth slide past each other as the sheet drains.
   const close=smoothstep(9,17,range).oneMinus()
   If(range.lessThan(17).and(max(sheet,white).greaterThan(0)),()=>{
    // A grazing pixel can cover a long strip down a wave face.
    // Filter the bubbles over that strip, keeping the larger gaps
    // in separate, bent patches as the lip recedes.
    // Carry the lace with the Fourier grid as the face compresses.
    // Keep part of its motion in world metres where the lip folds.
    const follow=rest.sub(p).mul(gale,beach.oneMinus(),.68)
    const face=film.add(follow).sub(wind.mul(relative.y.add(cameraPosition.y),.18,gale.oneMinus())).toVar()
    const headOn=range.mul(230).div(screenSize.y).max(1)
    const lod=max(headOn,footprint.mul(mix(128,72,gale))).log2().min(5)
    const tile=face.mul(.5).toVar()
    const small=frothMap.sample(tile).level(lod).toVar()
    const tiny=frothMap.sample(face.yx.mul(vec2(-1.125,1.125))).level(lod.add(1)).toVar()
    const right=frothMap.sample(tile.add(vec2(.011,0))).level(lod).a
    const back=frothMap.sample(tile.add(vec2(0,.011))).level(lod).a
    const relief=vec2(right,back).sub(small.a).mul(1.86).add(small.rb.sub(.45).mul(.29))
    const top=normalize(normal.sub(vec3(relief.x,0,relief.y)))
    const sky=vec3(.46,.51,.56).mul(day.mul(.91).add(.09),storm.mul(.42).oneMinus(),top.y.mul(.74).add(.26))
    const sun=radiance.mul(sunlit,top.dot(lightDir).max(0),.28)
    // A narrow lip folds over the front of the roller. Threads of
    // falling water cut through the dark band immediately below it.
    const front=surf.y.add(small.a.sub(.5).mul(.44))
    const lip=surf.x.mul(smoothstep(-.51,.08,front),smoothstep(.46,.89,front).oneMinus())
    const falling=surf.x.mul(smoothstep(.18,1.17,front),tiny.a.add(small.r.mul(.32)))
    const spill=lip.add(falling)
    const depth=white.add(sheet.mul(beach.mul(.24).add(.88)),spill.mul(.72)).toVar()
    const thick=smoothstep(.56,1.46,depth)
    const bead=small.r.mul(.39).add(tiny.r.mul(.26),small.b.mul(.32),tiny.b.mul(.21)).toVar()
    // Fresh foam opens in round pockets. Stretch the older gaps
    // where the crest leans under the wind, then let them close.
    const stream=rows.add(follow).sub(wind.mul(slopeHeight.z,.32,gale.oneMinus())).mul(106/256)
     .add(vec2(surf.y.mul(.064).add(surf.z.mul(.12)),0))
    const torn=frothMap.sample(stream.add(tiny.ga.mul(.024),slopeHeight.xy.mul(beach,.22))).level(lod).toVar()
    const gaps=torn.g.mul(.78).add(small.g.mul(.47),tiny.g.mul(.24),cells.g.sub(.5).mul(.57))
    // Let the same small holes open onto sand at the water's edge.
    fringe.addAssign(sub(.72,gaps).mul(.105,close))
    const tornEdge=small.a.mul(.38).add(torn.a.mul(.29),bead.mul(.46)).sub(gaps.mul(mix(1.03,.39,thick)))
    const lace=smoothstep(.28,1.08,depth.mul(.76).add(tornEdge))
    const streak=smoothstep(.58,1.17,torn.a.add(bead.mul(.51),line.mul(.26)))
    const cover=mix(streak.mul(.43),lace,smoothstep(.04,.48,depth)).mul(smoothstep(0,.29,depth)).toVar()
    // The retreating water opens dark holes, leaving bubbles at
    // their rims even where the crest itself was solid white.
    const holes=torn.g.mul(.72).add(small.g.mul(.63),tiny.g.mul(.28),cells.g.sub(.5).mul(.38))
    const edge=depth.min(1.2).mul(.56).add(bead.mul(.85),torn.a.mul(.27)).sub(holes)
    const bubbles=smoothstep(.32,.64,edge).mul(smoothstep(.025,.34,depth))
    cover.assign(mix(cover,bubbles,gale.mul(beach.oneMinus(),.89)))
    const shade=depth.mul(.16).add(lip.mul(.25)).min(.38).mul(close)
    colour.mulAssign(shade.oneMinus())
    const flecks=bead.mul(.43).add(.44,small.a.mul(.27),thick.mul(.28),spill.mul(.16)).sub(gaps.mul(.18))
    spray.assign(mix(spray,sky.add(sun).mul(flecks),close))
    cap.assign(mix(cap,cover,close))
    foam.mulAssign(close.oneMinus())
   })
   colour.assign(mix(colour,spray,cap))
   If(sounding.greaterThan(.5),()=>{
    const dye=mix(vec3(.44,.25,.052),vec3(.028,.19,.136),smoothstep(.35,2.2,seen))
    colour.assign(mix(colour,mix(dye,vec3(.012,.049,.13),smoothstep(2,8,seen)),smoothstep(120,22,range).mul(.44)))
   })
   If(foam.greaterThan(0),()=>{
    const bubbles=vec3(.47,.55,.56).mul(add(.135,mul(.865,day))).mul(sub(1,mul(.42,storm))).add(radiance.mul(sunlit,.196)).toVar()
    // A heap of froth is never a sheet: it opens in holes and stands in little ridges.
    const heap=smoothstep(.52,.95,foam).mul(sub(1,smoothstep(120,420,range))).toVar(),lace=fine.r.mul(.6).add(cells.r.mul(.4)).toVar()
    foam.mulAssign(sub(1,heap.mul(.62).mul(smoothstep(.62,.3,lace))))
    bubbles.mulAssign(sub(1,heap.mul(sub(.3,mul(.52,fine.g.mul(.65).add(cells.g.mul(.35)))))))
    // Thin froth lets the water through and is greyer than a heap of it.
    bubbles.mulAssign(add(.62,mul(.46,smoothstep(.12,.82,foam)).mul(add(.72,mul(.42,fine.g)))))
    colour.assign(mix(colour,bubbles,saturate(foam)))
   })
   colour.assign(mix(vec3(.004,.026,.031).add(colour.mul(.077)),colour,exposed))
   If(r.lessThan(110),()=>{
    colour.addAssign(lamps(reflected,normal,foam,deep))
    northWindows(colour,relative,normal,foam,time,fine.g)
   })
   const fog=range.mul(visibility.add(gale.mul(storm,.0023))).toVar()
   colour.assign(mix(colour,air,sub(1,exp(fog.negate().mul(fog)))))
   // Blend against the actual bottom only where the light path is short.
   // Refraction bends a grazing ray down into the water. Even at
   // the horizon it travels less than twice the vertical depth.
   const angle=add(.438,mul(.562,facing,facing)).sqrt()
   const alpha=add(.21,mul(.79,smoothstep(0,2.06,max(0,seen).div(angle)))).toVar()
   // Creeks and river mouths are not in the soundings at all. Their bed is
   // drawn, so look through at that from the air instead of guessing.
   const unsounded=sub(1,smoothstep(.2,2.3,seen)).toVar()
   alpha.assign(mix(alpha,1,saturate(fresnel.mul(add(1,mul(2,unsounded))).add(cap).add(foam).add(clearSky.oneMinus().mul(.74,smoothstep(.04,.68,seen))).add(glitter).add(contact).add(smoothstep(mix(38,240,unsounded),mix(106,620,unsounded),range)))))
   // The chart cannot see the pike. Thin the film only where the ray
   // continues through its body. Opening a patch around it reveals sky
   // behind the lake wherever the bed has already been culled.
   If(spine.y.greaterThan(-4).and(range.lessThan(38)),()=>{
    const right=vec2(cos(spine.w),sin(spine.w)),ahead=vec2(right.y,right.x.negate())
    const delta=relative.add(cameraPosition.sub(spine.xyz)).toVar()
    const centre=vec3(dot(delta.xz,right),delta.y,dot(delta.xz,ahead).sub(.47)).toVar()
    const ray=vec3(dot(eye.xz,right),eye.y,dot(eye.xz,ahead)).toVar()
    const radii=vec3(.391,.52,2.76)
    const v=ray.div(radii),offset=centre.div(radii)
    const behind=dot(v,offset).div(dot(v,v)).max(0).toVar()
    const core=smoothstep(.27,1,length(offset.sub(v.mul(behind)))).oneMinus()
    const pass=core.mul(smoothstep(.18,.64,incidence),frozen.oneMinus(),foam.oneMinus(),cap.oneMinus(),smoothstep(16,38,range).oneMinus())
    alpha.mulAssign(pass.mul(.34).oneMinus())
   })
   const wet=heightAt.mul(.68).clamp(.115,.62).add(fine.g.sub(.5).mul(.042))
   const wetSand=beach.mul(smoothstep(.015,.085,fringe).oneMinus(),smoothstep(-.008,.081,shore.add(wet)),exposed)
   const shine=saturate(fresnel.mul(.24).add(.032))
   const sheen=mix(vec3(.006,.004,.002).mul(day),mirror,shine)
   // At a low angle the trees still cover the shallows. Looking
   // down over a ledge, let the actual granite show through.
   const ledge=aerial.mul(clearSky,smoothstep(.21,.59,facing),smoothstep(.08,1.16,shore).oneMinus(),smoothstep(100,205,range).oneMinus())
   const water=max(alpha,aerial).mul(ledge.mul(.43).oneMinus(),mix(1,smoothstep(-.032,.096,fringe),beach))
   result.assign(vec4(mix(colour,sheen,wetSand),max(water,wetSand.mul(.67))))
  })
  return result
 })

 const m=painted('Nipissing • open water',{transparent:true,
  // Water leaves the alpha of the picture empty, so that whoever puts the
  // frames together knows which part of it never holds still.
  blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.ZeroFactor,
  side:T.DoubleSide,forceSinglePass:true
 })
 m.uniforms=u
 const last=uniform(0),age=uniform(0)
 m.remember=(eye,dt)=>{
  age.value=dt
  last.value=u.time.value
 }
 m.vertexNode=Fn(()=>{
  const cellId=attribute('cell','vec3')
  const origin=rings.element(cellId.z.toInt())
  const spacing=positionGeometry.y
  const offset=positionGeometry.xz.add(origin.xy).toVar()
  // Every odd world index joins its lower even neighbour over the
  // outer eight cells. Zero velocity at both ends keeps the seam quiet.
  const distance=max(offset.x.abs(),offset.y.abs()).div(spacing)
  const t=distance.sub(radius(quality)-9).mul(.125).saturate().toVar()
  const join=t.pow3().mul(t.mul(t.mul(6).sub(15)).add(10)).toVar()
  const collapse=cellId.xy.sub(origin.zw).abs().mul(spacing,join)
  const p=offset.sub(collapse).toVar()
  const cell=spacing.mul(join.add(1))
  const flat=vec3(p.x,cameraPosition.y.negate(),p.y)
  const view=mat3(cameraViewMatrix).mul(flat).toVar()
  const side=abs(view.x.mul(cameraProjectionMatrix.element(0).x))
  const pad=length(positionGeometry.xz).mul(.38).add(7)
  relative.assign(flat)
  billow.assign(0)
  // The submerged camera ends at 32 m. Leave a few cells for the
  // moving edge of the grid and omit both wave sums beyond it.
  If(side.add(view.z).lessThan(pad).and(submerged.lessThan(.5).or(view.z.greaterThan(-41))),()=>{
   relative.assign(waves(p,cell,time,true,float(0)))
   if(detailed)positionPrevious.assign(waves(p,cell,last,false,age).add(cameraPosition))
  })
  positionLocal.assign(relative.add(cameraPosition))
  return cameraProjectionMatrix.mul(vec4(mat3(cameraViewMatrix).mul(relative),1))
 })()
 m.outputNode=lake()
 return m
}
