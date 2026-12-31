import * as T from 'three/webgpu'
import {If,Loop,Break,float,vec2,vec3,vec4,mat4,uniform,texture,screenUV as st,screenCoordinate,screenSize,
 mix,min,max,abs,dot,length,normalize,fract,floor,smoothstep,refract,textureSize} from 'three/tsl'
import {inBeam} from './beaconLight.js'
import {casement,roomAt,roomExit} from './lightRooms.js'
import {row,noise,lightData,dither,rim} from './lightField.js'
import {sway,swayed} from '../../shared/fog.js'

const jitter=(point=screenCoordinate,size=screenSize)=>dither(vec2(point.x,size.y.sub(point.y)))
const tap=(t,q=st)=>t.sample(q).level(0)
const sun=u=>refract(u.lightDir.negate(),vec3(0,1,0),.75).negate()
const overhead=(q,s)=>q.xz.sub(s.xz.mul(q.y.div(s.y)))
const flip=q=>vec2(q.x,q.y.oneMinus())

export function airUniforms(u,weather){
 const direction=new T.Vector3()
 Object.assign(u,{room:uniform(0,'int'),at:uniform(new T.Vector3()),waterEye:uniform(new T.Vector3()),disk:uniform(new T.Vector3()),
  radiance:uniform(new T.Color()),wallTint:uniform(new T.Color()),wallWet:uniform(0),mist:uniform(0),wall:uniform(new T.Vector4()),
  drift:uniform(0),wander:uniform(0),gold:uniform(0),silt:uniform(0),field:texture(weather.turbulence.value)})
 return camera=>{
  const {x,y,z}=camera.position,m=camera.projectionMatrix.elements
  u.room.value=roomAt(camera.position,lightData)
  u.at.value.copy(camera.position);u.waterEye.value.set(x%128,y,z%128)
  // The surface already knows the river mouths and the reach of open
  // water through the reeds. A still day on the open lake stays clear.
  const river=weather.downstream?.value.length()??0,bay=weather.calm?.value??0
  u.silt.value=T.MathUtils.smoothstep(Math.max(river,bay),.38,.8)
  u.drift.value=weather.drift.value;u.wander.value=weather.wander?.value??0;u.gold.value=weather.gold.value
  u.radiance.value.copy(weather.radiance.value)
  if(weather.wall)u.wall.value.copy(weather.wall.value)
  const wet=Math.max(weather.storm.value*.76,weather.rain.value,weather.haze.value)
  u.wallWet.value=wet
  u.mist.value=Math.max(weather.inside?.value||0,weather.rain.value,weather.haze.value)
  // The top takes light from above the horizon. Rain cuts the direct
  // light and brings the bank towards the colour of the intervening air.
  u.wallTint.value.copy(weather.horizon.value).lerp(weather.zenith.value,.22).lerp(u.air.value,.24+.54*wet)
  direction.copy(weather.sunDir.value).transformDirection(camera.matrixWorldInverse)
  const along=Math.max(.1,-direction.z)
  u.disk.value.set(.5+.5*direction.x*m[0]/along,.5-.5*direction.y*m[5]/along,T.MathUtils.smoothstep(-direction.z,.7,.94)*u.day.value)
 }
}

// Both margins lean with the bank seen by the boat. The noise breaks the
// roof into heads and opens windows in it when looking down from the air.
function throughWall(c,p,raw,u,steps,point,size,transmission){
 const {wall,at,drift,wander,lightDir}=u
 const field=(q,lod)=>u.field.sample(q).level(lod)
 const lean=z=>sway.reduce((v,[a,b,k])=>v.add(z.mul(b).add(k).sin().mul(a)),float(0)).mul(wander)
 function heads(q,lod){
  const a=field(q.mul(.0013),lod).rg,mid=field(q.yx.mul(.0047).add(a.g.mul(.06),.37),lod).r
  const hill=n=>abs(n.mul(2).sub(1)).oneMinus()
  return hill(a.r).mul(42).add(hill(mid).mul(24)).sub(41)
 }
 function bank(q,lod){
  const front=wall.y.add(lean(q.z)),back=wall.x.add(lean(q.z.add(3100))),along=q.x.sub(front)
  const face=min(q.x.sub(back),front.sub(q.x)).toVar(),roof=wall.z.mul(.82).sub(q.y).toVar()
  const high=smoothstep(64,180,at.y).mul(wander)
  If(high.greaterThan(0),()=>{
   const uv=vec2(q.z,q.x.sub(wall.y).sub(drift.mul(.45))).mul(.00019)
   const curl=field(uv,lod).rg.sub(.5),cell=field(uv.mul(2.3).add(curl.mul(.045)),lod).g.sub(.5)
   const gaps=smoothstep(.03,.38,curl.x.add(cell.mul(.57)))
   face.subAssign(high.mul(gaps.mul(420).add(66,cell.mul(120))))
   roof.subAssign(high.mul(gaps.mul(87).add(8,cell.mul(31))))
  })
  const deep=min(face,roof).toVar(),heap=float(0).toVar()
  If(face.lessThan(roof.add(60)),()=>{
   heap.assign(heads(vec2(q.z,q.y.mul(1.3).sub(drift.mul(1.4))),lod))
   face.addAssign(heap)
  })
  If(roof.lessThan(deep.add(60)),()=>{
   const k=heads(vec2(q.z,along.sub(drift.mul(.6))).mul(.8),lod)
   heap.assign(face.lessThan(roof.add(k)).select(heap,k))
   roof.addAssign(k.mul(.8).add(field(vec2(q.z,along.mul(.3)).mul(.00031),0).r.sub(.52).mul(58),
    field(vec2(q.z,along.mul(.4)).mul(.00097).add(.3),0).g.sub(.5).mul(34)))
  })
  const h=roof.sub(face).mul(.5/16).add(.5).saturate()
  return vec2(mix(roof,face,h).sub(h.mul(16,h.oneMinus())),heap)
 }
 const d=u.viewTo.mul(normalize(p)),safe=x=>abs(x).lessThan(.00001).select(.00001,x)
 const room=wander.mul(swayed).add(34),a=wall.x.sub(room).div(safe(d.x)),b=wall.y.add(room).div(safe(d.x))
 const bottom=at.y.add(3).negate().div(safe(d.y)),top=wall.z.mul(1.5).sub(at.y).div(safe(d.y))
 const lo=max(max(0,min(a,b)),min(bottom,top)).toVar(),hi=min(min(min(length(p),16000),max(a,b)),max(bottom,top))
 If(u.room.greaterThan(0),()=>{lo.assign(max(lo,roomExit(at,d,row(u.room),row(u.room.add(1)))))})
 If(hi.greaterThan(lo),()=>{
  const up=normalize(lightDir.mul(vec3(1.1,.5,1.1)).add(vec3(0,.5,0)))
  const t=lo.toVar(),veil=float(1).toVar(),glow=vec3(0).toVar(),lod=lo.mul(.0011).log2().clamp(0,3)
  const halo=max(0,dot(d,lightDir)).pow(5),above=smoothstep(76,170,at.y).mul(wander)
  const sky=raw.greaterThanEqual(.999999).select(.48,.0)
  const ambient=mix(u.wallTint,c,sky).toVar()
  const damp=u.wallWet.mul(.76).oneMinus()
  Loop(steps,({i})=>{
   const q=d.mul(t).add(vec3(0,at.yz)).toVar(),shape=bank(q,lod).toVar(),s=shape.x,far=smoothstep(90,520,t)
   const stride=max(6,abs(s).mul(.62)).add(t.mul(.008)).mul(i.equal(0).select(jitter(point,size).mul(.65).add(.35),1))
   const step=min(stride,hi.sub(t)).toVar(),k=smoothstep(-12,32,s).mul(mix(.036,.047,far),wall.w).toVar()
   // Thin the heads before they meet the sky. A long grazing ray must
   // not turn a few metres of ragged mist into a solid white line.
   k.mulAssign(smoothstep(.43,1.21,q.y.div(wall.z)).oneMinus().pow2())
   If(above.greaterThan(0),()=>{
    const thick=smoothstep(0,330,min(q.x.sub(wall.x),wall.y.sub(q.x)).add(lean(q.z).mul(.48)))
    k.mulAssign(mix(1,thick.mul(.095).add(.028).mul(smoothstep(0,wall.z.mul(.95),q.y).oneMinus()),above))
   })
   If(k.greaterThan(.0002),()=>{
    const fold=smoothstep(-26,24,shape.y),away=s.sub(bank(q.add(up.mul(20)),lod).x)
    const lit=smoothstep(-8,30,away),tall=q.y.div(wall.z).saturate()
    const fog=mix(u.air,ambient,tall.mul(.74).add(.22))
     .mul(tall.mul(.16).add(.67,lit.mul(.33,damp)),fold.mul(.24).add(.88))
    const light=u.radiance.mul(lit.mul(.035).add(halo.mul(.1,smoothstep(10,60,s).mul(.7).oneMinus())))
    const pass=k.mul(step).negate().exp()
    const path=t.mul(u.visibility.add(u.wallWet.mul(.00034)))
    const trans=path.pow2().negate().exp()
    const distant=mix(u.air,c,sky)
    const colour=mix(distant,fog.add(light.mul(damp)),trans)
    glow.addAssign(colour.mul(veil,pass.oneMinus()));veil.mulAssign(pass)
    If(veil.lessThan(.015),()=>{Break()})
   })
   t.addAssign(step)
   If(t.greaterThanEqual(hi),()=>{Break()})
  })
  const fade=lo.mul(u.visibility.add(u.wallWet.mul(.00034))).mul(.67).pow2().negate().exp()
  transmission.assign(mix(1,veil,fade))
  c.assign(mix(c,glow.add(c.mul(veil)),fade))
 })
}

// Stop at the first surface. A ray samples both shadow cascades in the
// same coordinates as the surface shaders, including the feathered rim.
export function shafts(depthMap,u,shadows,high,viewZ){
 const z=viewZ(tap(depthMap).r),depth=z.lessThan(0).select(200,min(z,200))
 const p=vec3(st.mul(2).sub(1).mul(u.inverse,vec2(1,-1)),-1).mul(depth)
 const ray=normalize(p),dir=u.viewTo.mul(ray),len=length(p),turn=jitter(),out=vec4(0).toVar()
 If(u.under.greaterThan(.5),()=>{
  const s=sun(u),origin=overhead(u.waterEye,s).add(vec2(.137,-.081).mul(u.drift)),axis=overhead(dir,s)
  const n=high?13:9,distance=min(len,11),sum=float(0).toVar()
  Loop(n,({i})=>{
   const t=float(i).add(turn).mul(distance).div(n),q=origin.add(axis.mul(t))
   const field=u.field.sample(q.div(16)).level(.3)
   const focus=smoothstep(.52,.88,field.b.add(field.g.sub(.5).mul(.64))),y=u.waterEye.y.add(dir.y.mul(t))
   sum.addAssign(focus.mul(min(0,y).mul(.18).sub(t.mul(.23)).exp()))
  })
  out.a.assign(sum.mul(distance.div(n),max(0,dot(dir,s)).pow(2).mul(.51).add(.23)))
 }).Else(()=>{
  const light=vec3(0).toVar()
  if(shadows)If(u.room.greaterThan(0),()=>{
   // Short, sunlit shafts carry the dust. Shadowed air stays clear.
   const a=row(u.room),b=row(u.room.add(1)),e=row(u.room.add(2))
   If(e.z.abs().equal(1).or(e.z.abs().equal(2)).and(u.day.greaterThan(.1)),()=>{
    const n=high?10:6,reach=min(len,roomExit(u.at,dir,a,b)),sum=float(0).toVar()
    Loop(n,({i})=>{
     const t=float(i).add(turn).mul(reach).div(n),point=u.at.add(dir.mul(t))
     const dust=casement(point,a,b,e,u.lightDir,row(7).w)
     sum.addAssign(dust.x.mul(.64).add(dust.y.mul(.36)))
    })
    light.assign(u.radiance.mul(sum,reach,.012/n,u.day))
   })
  }).Else(()=>{
   const n=high?16:10,reach=min(len,85),face=max(0,dot(dir,u.lightDir)),sum=float(0).toVar()
   const phase=face.pow(7).mul(.5).add(.055,face.pow(2).mul(.3))
   const a=shadows.matrix.mul(vec4(u.at,1)),b=shadows.matrix.mul(vec4(dir,0)),wide=mat4(row(8),row(9),row(10),row(11))
   Loop(n,({i})=>{
    const f=float(i).add(turn).div(n),t=reach.mul(f,f),dt=reach.mul(f.mul(2).add(.02)).div(n)
    const q=a.add(b.mul(t)).xyz,edge=rim(q.xy.sub(.5)),lit=float(1).toVar()
    If(edge.lessThan(.495),()=>{lit.assign(texture(shadows.maps.near.depthTexture,flip(q.xy)).compare(q.z.sub(.0004)))})
    If(edge.greaterThan(.44),()=>{
     const w=wide.mul(vec4(q,1)),e=rim(w.xy.sub(.5)),far=float(1).toVar()
     If(e.lessThan(.495),()=>{far.assign(texture(shadows.maps.far.depthTexture,flip(w.xy)).compare(w.z.sub(.001)))})
     lit.assign(mix(lit,mix(far,1,smoothstep(.42,.495,e)),smoothstep(.44,.495,edge)))
    })
    const at=u.at.add(dir.mul(t)),grain=tap(noise,fract(at.xz.div(37).add(row(3).w.mul(.004)))).r
    const dust=at.y.sub(2).max(0).mul(-.05).exp().mul(grain.mul(.6).add(.7)).toVar()
    sum.addAssign(lit.mul(dust,dt,t.mul(-.012).exp()))
   })
   const gain=u.gold.mul(3.2).add(1,smoothstep(.1,.5,u.lightDir.y).oneMinus().mul(1.6))
   light.assign(u.radiance.mul(sum,.0014,gain,phase,4))
  })
  If(u.disk.z.greaterThan(.001).and(u.outside.greaterThan(.5)),()=>{
   const way=u.disk.xy.sub(st),far=length(way.mul(u.inverse)),streak=float(0).toVar()
   Loop(12,({i})=>{
    const f=float(i).add(turn).div(12)
    streak.addAssign(smoothstep(24,108,viewZ(tap(depthMap,st.add(way.mul(f,.86))).r)).mul(f.mul(.72).oneMinus()))
   })
   light.addAssign(u.radiance.mul(mix(.05,.11,u.gold),streak,u.disk.z,.13,far.mul(-4.1).exp(),smoothstep(.4,6,abs(z))))
  })
  out.assign(vec4(light.mul(z.lessThan(0).select(.035,1)),0))
 })
 return out
}

export function calm(lin,source,st,screenSize){
 const z=tap(lin,st).r,n=float(1).toVar(),sum=tap(source,st).toVar()
 for(let i=0;i<8;i++){
  const a=i*.785398,q=st.add(vec2(Math.cos(a),-Math.sin(a)).mul(i%2?2.7:1.5).div(screenSize))
  const w=max(.02,abs(tap(lin,q).r.sub(z)).div(abs(z).mul(.2).add(.2)).oneMinus())
  sum.addAssign(tap(source,q).mul(w));n.addAssign(w)
 }
 return sum.div(n)
}

function lightInAir(lin,air,z,st){
 const cell=vec2(2).div(vec2(textureSize(lin))),grid=st.div(cell).sub(.5),f=fract(grid),base=floor(grid).add(.5).mul(cell)
 const sum=vec4(0).toVar(),n=float(0).toVar(),far=min(z,90)
 for(let j=0;j<4;j++){
  const o=vec2(j&1,j>>1),q=base.add(o.mul(cell)),b=mix(f.oneMinus(),f,o),d=tap(lin,q).r
  const delta=d.lessThan(0).select(40,abs(min(d,90).sub(far)).div(far.mul(.12).add(.5)))
  const w=b.x.mul(b.y).add(.002).div(delta.add(.02))
  sum.addAssign(tap(air,q).mul(w));n.addAssign(w)
 }
 return z.lessThan(0).select(vec4(0),sum.div(n))
}

export function atmosphere(c,p,z,raw,lin,air,u,quality,st,point,size){
 If(u.under.greaterThan(.5),()=>{
  const path=u.viewTo.mul(p),ray=normalize(path),d=length(path),hit=u.waterEye.add(path),s=sun(u)
  const down=max(0,hit.y.negate()),deep=max(0,u.waterEye.y.negate())
  const day=u.day,clear=day.mul(min(1,u.radiance.r.mul(.76)))
  const sunbeam=mix(vec3(.94,1,.84),vec3(1,.58,.24),u.gold).mul(clear)
  // Two moving sheets focus the light into narrow, broken folds.
  // Modulate the light on the bed, never the suspended sediment.
  If(d.lessThan(10).and(down.lessThan(6)).and(clear.greaterThan(.012)),()=>{
   const uv=overhead(hit,s).div(4)
   const a=tap(u.field,uv.add(vec2(.014,-.009).mul(u.drift)))
   const b=tap(u.field,uv.yx.mul(.75).add(a.rb.mul(.067),vec2(-.007,.013).mul(u.drift)))
   const veins=abs(vec2(a.b.add(b.r.mul(.22)),b.b.add(a.r.mul(.29))).sub(vec2(.61,.645)))
   const caustic=smoothstep(.004,.052,min(veins.x,veins.y)).oneMinus().pow2()
   const bed=smoothstep(.08,.46,down).mul(smoothstep(6,10,d).oneMinus(),smoothstep(2,6,down).oneMinus())
   c.mulAssign(sunbeam.mul(bed,a.r.mul(.62).add(caustic.mul(3.4))).add(1))
  })
  If(z.greaterThan(0),()=>{
   const up=smoothstep(-.62,.88,ray.y),face=max(0,dot(ray,s))
   // Keep the first six metres clear even in a sheltered bay.
   const far=smoothstep(6,15,d)
   const clearWater=mix(vec3(.006,.062,.076),vec3(.077,.43,.39),up)
   const lake=mix(vec3(.002,.047,.063),vec3(.019,.36,.37),up)
   const silt=mix(vec3(.012,.056,.049),vec3(.17,.345,.215),up)
   const milk=mix(clearWater,mix(lake,silt,u.silt),far).mul(day)
   const scatter=milk.add(sunbeam.mul(.15,face.pow(5))).mul(deep.mul(-.19).exp()).add(vec3(.002,.004,.003))
   const murk=smoothstep(.4,8,down.add(deep).mul(.5)).mul(.62).add(.71)
   const optical=max(0,d.sub(.44)).mul(murk,smoothstep(.1,1.3,down).mul(.54).add(.46))
   // Keep the colour of nearby stone in the shade. Across the next
   // few metres suspended silt and the loss of blue take over.
   const near=day.mul(far.oneMinus())
   const loss=mix(vec3(-.257,-.242,-.42),vec3(-.16,-.115,-.125),near)
   const trans=loss.mul(optical).exp()
   const tint=mix(vec3(1.17,1.06,.93),vec3(.88,1.11,1.36),near)
   const dim=mix(vec3(-.076,-.061,-.122),vec3(-.091,-.039,-.024),near)
   c.mulAssign(tint.mul(dim.mul(min(deep,down)).exp()))
   c.assign(mix(scatter,c,trans))
   // The shafts are already filtered in the quarter-size pass.
   if(air)c.addAssign(sunbeam.mul(tap(air,st).a,.28,smoothstep(.16,2,d)))
  })
 }).Else(()=>{
  if(air)c.addAssign(lightInAir(lin,air,z,st).rgb)
  if(quality!=='low')If(u.clearDay.greaterThan(0).and(raw.lessThan(1)).and(z.greaterThan(35)),()=>{
   // Low islands sit in a denser layer than the ridges behind them.
   // Across the light it scatters blue. Looking into the sun the fine
   // droplets pick up its colour, especially as it drops to the west.
   const ray=u.viewTo.mul(p),d=length(ray),face=max(0,dot(ray,u.lightDir).div(d))
   const height=u.at.y.add(ray.y.mul(.5)).max(0)
   const layer=height.mul(-1/105).exp()
   const forward=face.pow4().mul(face.pow4().mul(.6).add(.4))
   const path=max(0,min(u.visibility,.00032).mul(d).sub(.018)).mul(layer.mul(.86).add(.68))
    .add(smoothstep(40,360,d).mul(.078))
   const depth=path.mul(forward.mul(.87).add(.71)).negate().exp().oneMinus()
   const veil=mix(vec3(.57,.83,1.13),vec3(1.38,1.09,.85),forward)
   // Surface fog already merges the last headland into the sky.
   const tint=mix(veil,vec3(1),smoothstep(2200,6500,d))
   c.assign(mix(c,u.air.mul(tint),u.clearDay.mul(depth)))
  })
  const transmission=float(1).toVar()
  If(u.wall.w.greaterThan(.004).and(z.greaterThan(0)),()=>throughWall(c,p,raw,u,quality==='high'?20:quality==='low'?8:14,point,size,transmission))
  inBeam(c,p,z,u,transmission)
 })
}
