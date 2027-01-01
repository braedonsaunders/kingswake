// The same 41 vec4s as light.js. The lamp field, decks and the clock all
// write straight into the array that backs this uniform buffer.
import * as T from 'three/webgpu'
import {roomOpenings,casement,sternLight} from './lightRooms.js'
import {lakeDay} from '../../shared/season.js'
import {Fn,If,Loop,Break,buffer,renderGroup,sharedUniformGroup,texture,uniformTexture,uniform,reference,cameraPosition,cameraViewMatrix,float,vec2,vec4,mix,smoothstep,max,min} from 'three/tsl'

export const rooms=6,movers=4,lampSize=384
export const moving=13+rooms*3,deck=moving+movers,beams=deck+2,count=beams+movers
const deckRows=192,lampRows=lampSize*2+deckRows
const data=new Float32Array(count*4)
data[0]=1e-6
const set=(i,x,y,z,w)=>{data[i*4]=x;data[i*4+1]=y;data[i*4+2]=z;if(w!==undefined)data[i*4+3]=w}
// Camera bindings differ by material. Keep the lake buffer in a group
// of its own so every draw in the same pass can share a single upload.
export const kw=buffer(data,'vec4',count).setGroup(sharedUniformGroup('kw',0,'render'))

// Keep the detail of a display pixel when the world is drawn smaller.
export const worldBias=uniform(0).setGroup(renderGroup)

// Broad stains in red, cloudy mottling in green, puddle beds in blue and
// fine grain in alpha. Tiles seamlessly at any whole multiple.
function grain(){
 const n=256,bytes=new Uint8Array(n*n*4)
 let seed=7
 const rng=()=>((seed=Math.imul(seed^seed>>>15,2246822507)+1831565813|0)>>>0)/4294967296
 const lattice=Float32Array.from({length:n*n},rng)
 const ease=t=>t*t*(3-2*t)
 function octave(x,y,f,o){
  x*=f/n;y*=f/n
  const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),v=ease(y-j)
  const at=(a,b)=>lattice[(a%f)+((b%f)*n)+o*977&(n*n-1)]
  return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v
 }
 const fbm=(x,y,f,o)=>octave(x,y,f,o)*.5+octave(x,y,f*2,o+1)*.27+octave(x,y,f*4,o+2)*.15+octave(x,y,f*8,o+3)*.08
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const k=4*(x+y*n)
  bytes[k]=255*fbm(x,y,4,0)
  bytes[k+1]=255*fbm(x,y,16,5)
  bytes[k+2]=255*fbm(x,y,8,9)
  bytes[k+3]=255*lattice[x+y*n]
 }
 const t=new T.DataTexture(bytes,n,n)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=t.needsUpdate=true
 return t
}

// Lamplight about the eye, drawn by lampfield.js: fine below, coarse above.
export const lampMap=new T.DataTexture(new Uint16Array(lampSize*lampRows*4),lampSize,lampRows,T.RGBAFormat,T.HalfFloatType)
lampMap.minFilter=lampMap.magFilter=T.LinearFilter;lampMap.needsUpdate=true
// How far below ground the eye is, from none to all.
export const deep=uniform(0).setGroup(renderGroup)
export function setLamps(x=1e6,z=1e6,k=0,n=0){set(6,x,z,k,n)}
setLamps()
// Below both of them, the decks of one galley in her own frame, side by side.
export const deckMap={across:96,along:deckRows,wide:32,long:64,row:lampSize*2,width:lampSize,data:lampMap.image.data,changed(){lampMap.needsUpdate=true}}
export function setDeck(x=0,z=0,yaw=0,k=0){set(deck,x,z,Math.cos(yaw),Math.sin(yaw));set(deck+1,k,0,0,0)}
export function setMover(i,x,y,z,w,beam){
 set(moving+i,x,y,z,w)
 if(beam)set(beams+i,beam.x,beam.slope,beam.z,beam.length)
 else set(beams+i,0,0,0,0)
}
let wet=0,frame=0
const ground=new T.Color()
// The first midnight on the lake is full. The sun and moon cross the
// sky each lake day, but the lit fraction follows the synodic month.
const lunarAngle=time=>2*Math.PI*(time-1780)/(29.53059*lakeDay)
export const moonPhase=time=>.5+.5*Math.cos(lunarAngle(time))

// Follow the lake's compressed solar path. The tangent points along the
// daily sweep, so the waning moon rises later and the waxing moon earlier.
export function moonOrbit(moon,sun,time){
 const {x,y,z}=sun,a=lunarAngle(time),h=Math.max(.0001,Math.hypot(x,z))
 const rise=-Math.sin(2*Math.PI*(time-580)/lakeDay)
 moon.set(-z-x*y*rise/h,h*rise,x-z*y*rise/h)
 moon.setLength(1).multiplyScalar(Math.sin(a)).addScaledVector(sun,-Math.cos(a))
 return moon
}

export function lightBearing(light,sun,moon,t){
 // Pass overhead while the two lights exchange places. Opposite rays
 // otherwise cancel at half light and the shadow flips in a single step.
 light.copy(moon).lerp(sun,t)
 light.y=Math.max(.2,light.y+2*t*(1-t))
 return light.normalize()
}

// The sky resets its colours and light powers just before daylight.
// Keep the light seen on a wave in step with the one falling on a pier.
export function nightSky(u){
 const night=1-T.MathUtils.smoothstep(u.day.value,0,.46)
 if(!night)return
 const up=T.MathUtils.smoothstep(u.moonDir.value.y,0,.52)
 const moon=moonPhase(u.drift.value)*up
 const clear=1-.53*(u.storm?.value||0),lit=moon*clear
 const key=1+night*(1.16*moon-1),sky=1+night*(.42+.62*lit-1)
 u.keyLight.intensity*=key
 u.radiance.value.multiplyScalar(key)
 u.fillLight.intensity*=sky
 u.zenith.value.multiplyScalar(1+night*(.74*lit-.57))
 u.horizon.value.multiplyScalar(1+night*(.6*lit-.51))
}
// Called once a frame by the world that is about to be drawn.
export function daylight(u,dt,time,{albedo=0x6d6a4c,indoor,sun=1,sky=1,tint,arc=0}={}){
 frame=(frame+1)%64
 const {x,y,z}=u.lightDir.value,day=u.day.value,r=u.radiance.value,under=u.submerged.value
 const rain=u.rain?.value||0
 wet=under?0:rain>wet?Math.min(rain,wet+dt*.09):Math.max(rain,wet-dt*.011)
 set(0,x,y,z,day)
 // Use the same cover for the upper and lower halves of the dome.
 const outside=1-(u.underground||0)
 sun*=outside;sky*=outside
 const tr=tint?tint[0]:1,tg=tint?tint[1]:1,tb=tint?tint[2]:1
 set(1,r.r*sun*tr,r.g*sun*tg,r.b*sun*tb,u.gold.value)
 const {zenith,horizon,air}=u
 set(2,zenith.value.r*sky*tr+arc*.48,zenith.value.g*sky*tg+arc*.76,zenith.value.b*sky*tb+arc,wet)
 set(3,horizon.value.r*sky*tr,horizon.value.g*sky*tg,horizon.value.b*sky*tb,time%1024)
 ground.setHex(albedo)
 const lift=(under?0:1.75)*Math.max(.15,y)*outside
 set(4,r.r*ground.r*lift,r.g*ground.g*lift,r.b*ground.b*lift,frame)
 set(5,air.value.r*outside,air.value.g*outside,air.value.b*outside,0)
 // Blur the window shadows as cloud comes between the sun and the house.
 const list=roomOpenings(u.keyLight?.parent,indoor||[])
 set(7,list[0]?.wide||0,0,0,1-(u.lightLeak?.value??1))
 let n=0
 for(const q of list){
  if(n>=rooms)break
  const i=13+n*3
  set(i,q.x,q.z,Math.cos(q.a),Math.sin(q.a))
  set(i+1,q.w,q.d,q.y0,q.y1);set(i+2,q.gable||0,q.pane||0,q.windows||0,q.opening||0)
  n++
 }
 data[23]=n
 return {wet,frame}
}
export const lightData=data
export const grainMap=grain(),noise=texture(grainMap),lamps=texture(lampMap)
export const row=i=>kw.element(i)
export const sunDir=row(0).xyz,day=row(0).w,radiance=row(1).rgb,gold=row(1).w,zenith=row(2).rgb,
 wetness=row(2).w,horizon=row(3).rgb,bounce=row(4).rgb,air=row(5).rgb
export const rim=p=>max(p.x.abs(),p.y.abs())

export const dither=Fn(([pixel])=>{
 const f=row(4).w
 return f.lessThan(0).select(.37,pixel.add(f.mul(5.588238)).dot(vec2(.06711056,.00583715)).fract().mul(52.9829189).fract())
})

export const dome=Fn(([d,r])=>{
 const soft=r.mul(r,.6).add(.035),up=d.y.max(0)
 const sky=mix(zenith,horizon,up.negate().mul(mix(6.5,1.7,r)).exp())
 const face=d.dot(sunDir).max(0).pow(mix(24,3,r))
 // Reflect the bright strip of sky around the sun on polished metal.
 const gloss=day.mul(smoothstep(.25,.72,r).oneMinus())
 const glow=radiance.mul(gold.mul(.17).add(.05,gloss.mul(.18)),face,mix(1,.35,r))
 return mix(bounce.mul(.42).add(air.mul(.045)),sky.mul(gloss.mul(.36).add(1)).add(glow),smoothstep(float(.02).sub(soft),soft.add(.1),d.y))
})

// Map changes must be invisible. Choose the scale by distance from the eye,
// fading earlier only when the eye has run ahead of the lamp field.
export const lampAt=Fn(([p])=>{
 const delta=p.sub(row(6).xy),away=p.distance(cameraPosition.xz),out=vec4(0).toVar()
 const edge=(q,a,b)=>max(smoothstep(a,b,away),smoothstep(.47,.495,rim(q)))
 const read=(q,i)=>lamps.sample(vec2(q.x.add(.5),q.y.add(.5).clamp(.002,.998).add(i).mul(lampSize/lampRows))).level(0)
 const u=delta.div(lampSize*.5),k=edge(u,48,66)
 If(k.lessThan(1),()=>{out.assign(read(u,0).mul(k.oneMinus()))})
 If(k.greaterThan(0),()=>{
  const v=delta.div(lampSize*2)
  out.addAssign(read(v,1).mul(k,edge(v,225,335).oneMinus()))
 })
 return out
})

export const deckAt=Fn(([p])=>{
 const s=row(deck),o=p.xz.sub(s.xy),out=vec4(0).toVar()
 const l=vec2(o.dot(s.zw),o.y.mul(s.z).sub(o.x.mul(s.w)))
 If(l.x.abs().lessThanEqual(15.6).and(l.y.abs().lessThanEqual(31.6)).and(p.y.lessThanEqual(13)),()=>{
  const f=p.y.lessThan(4.6).select(0,p.y.lessThan(7.4).select(1,2))
  const u=l.x.div(deckMap.wide).add(.5,f).mul(deckMap.across/lampSize)
  const v=l.y.div(deckMap.long).add(.5).mul(deckRows/lampRows).add(deckMap.row/lampRows)
  const a=lamps.sample(vec2(u,v)).level(0).mul(row(deck+1).x)
  out.assign(vec4(a.r,a.g.mul(s.z).sub(a.b.mul(s.w)),a.g.mul(s.w).add(a.b.mul(s.z)),a.a))
 })
 return out
})

// The two spare room values locate the openings. For a taproom, 1
// means both walls and ±2 is the end without windows. A ship uses 3
// and carries the pitch and roll of the sole instead of a gable.
function inside(p,point,patch){
 const open=float(1).toVar(),pane=float(0).toVar(),glass=float(0).toVar(),wick=float(0).toVar()
 Loop(rooms,({i})=>{
  If(float(i).greaterThanEqual(row(5).w),()=>{Break()})
  const j=i.mul(3).add(13),a=row(j),b=row(j.add(1)),e=row(j.add(2))
  const d=p.xz.sub(a.xy),at=vec2(d.x.mul(a.z).sub(d.y.mul(a.w)),d.dot(a.wz)),q=at.abs().sub(b.xy)
  const ship=e.z.equal(3),y=p.y.sub(ship.select(at.dot(e.xy),0))
  const roof=b.w.add(ship.select(0,e.x.mul(q.x.negate().div(b.x).clamp())))
  const outside=smoothstep(-.7,.25,max(max(q.x,q.y),max(b.z.sub(y),y.sub(roof))))
  open.assign(min(open,outside))
  const cover=outside.oneMinus()
  pane.assign(max(pane,ship.select(0,e.y).mul(cover)))
  if(!patch)return
  If(outside.lessThan(1).and(e.w.notEqual(0)),()=>{
   const h=y.sub(b.z),back=b.y.sub(at.y)
   // A broad window lights a patch beneath it and fades as its solid
   // angle dwindles. Keep the spill independent of the lamp colour.
   const spill=(depth,side,height)=>float(1).div(depth.pow2().mul(.35).add(1,side.pow2(),height.pow2().mul(.57)))
   If(ship,()=>{
    glass.assign(spill(back,at.x.mul(.22),h.sub(1.6)).mul(cover,1.55))
    If(day.greaterThan(.08),()=>{
     patch.assign(sternLight(point,a,b,e,sunDir,row(7)).mul(cover,day))
    })
    If(e.w.greaterThan(0),()=>{
     const low=b.w.sub(y,.47),pair=e.w.greaterThan(1.1)
     const lamp=(side,f)=>float(1).div(at.x.sub(b.x.mul(side)).pow2().add(.66,low.pow2(),at.y.add(b.y).sub(.27,e.w.mul(f)).pow2()))
     wick.assign(lamp(-.52,pair.select(.4,1)).add(pair.select(lamp(.52,1.55),0)).mul(cover))
    })
   }).Else(()=>{
    const door=spill(back,at.x.abs().sub(e.w).max(0),h.sub(1.54))
    const far=e.z.mul(at.x).greaterThan(0).and(e.z.abs().equal(2))
    const toSide=far.select(b.x.add(at.x.abs()),q.x.negate())
    const side=spill(toSide,at.y.abs().sub(1.33),h.sub(2.03))
    glass.assign(door.mul(.82).add(side.mul(.95)).mul(cover))
    If(day.greaterThan(.08),()=>{
     patch.assign(casement(point,a,b,e,sunDir,row(7).w).mul(cover,day))
    })
   })
  })
 })
 return patch?vec4(open,pane,glass,wick):vec2(open,pane)
}
export const shelter=Fn(([p])=>inside(p))
export function roomLight(p,point){
 const patch=vec2(0).toVar()
 return {room:inside(p,point,patch).toVar(),patch}
}

export const cloudAt=uniform(new T.Vector4(0,0,0,1)).setGroup(renderGroup)
export const cloudMap=uniformTexture(grainMap)
export const cloudBand=uniform(new T.Vector4(.54,0,1,0)).setGroup(renderGroup)
// Sunlight at the eye is already in the key light. Trees and shore take
// just the difference from there, water takes the actual fraction.
export const cloudSun=Fn(([p,range,strength])=>{
 const uv=p.mul(vec2(.000164,.000215)).add(cloudAt.xy)
 const clear=cloudBand.y,farther=smoothstep(50,390,range)
 const sun=float(1).toVar()
 If(clear.equal(0),()=>{
  sun.subAssign(strength.mul(farther,smoothstep(.54,.69,cloudMap.sample(uv).r)))
 }).Else(()=>{
  const cloud=cloudMap.sample(uv).level(clear.mul(2)).r
  const away=mix(farther,max(cloudBand.w,smoothstep(8,106,range)),clear)
  const cover=smoothstep(cloudBand.x,cloudBand.x.add(mix(.15,.172,clear)),cloud)
  const loss=strength.add(clear.mul(.21,smoothstep(.31,.66,sunDir.y)))
  sun.assign(mix(cloudBand.z.reciprocal(),loss.mul(cover).oneMinus(),away))
 })
 return sun
})
export const cloudShade=Fn(([xz])=>{
 const p=xz.sub(cameraPosition.xz)
 return cloudSun(p,p.length(),cloudAt.z).mul(cloudBand.z)
})

// Low takes the light at the eye for the whole scene. Other presets
// follow the same travelling patch across a roof and its nearby trees.
export const cloudLight=Fn(([xz],{renderer})=>renderer.gpu?.quality==='low'?float(1):mix(1,cloudShade(xz),cloudBand.y))

const fogNodes=new WeakMap()
export const haze=Fn(([colour,at],{scene})=>{
 const fog=scene?.fog
 if(!fog)return colour
 let nodes=fogNodes.get(fog)
 if(!nodes)fogNodes.set(fog,nodes={})
 const read=(name,type='float')=>nodes[name]??=reference(name,type,fog).setGroup(renderGroup)
 const z=cameraViewMatrix.mul(vec4(at,1)).z.negate()
 const f=fog.isFogExp2?z.mul(read('density')).pow2().negate().exp().oneMinus():smoothstep(read('near'),read('far'),z)
 const face=at.sub(cameraPosition).normalize().dot(sunDir).max(0)
 const glow=radiance.mul(gold.mul(.07).add(.012),face.pow(5))
 return mix(colour,read('color','color').add(glow),f)
})
