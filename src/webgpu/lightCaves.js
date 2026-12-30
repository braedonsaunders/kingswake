import * as T from 'three/webgpu'
import {Fn,If,Loop,vec2,vec3,vec4,float,uniform,uniformArray,varying,uv,positionGeometry,positionWorld,positionView,normalGeometry,
 normalViewGeometry,diffuseColor,mix,max,smoothstep} from 'three/tsl'
import {lampScene} from './lightLamps.js'
import {mineRock} from './mineRock.js'

function material(name,uniforms,fragment,options={}){
 const m=new T.NodeMaterial()
 m.name=name
 m.fog=false
 m.uniforms=uniforms
 m.outputNode=Fn(({scene})=>fragment(uniforms,lampScene(scene)))()
 return Object.assign(m,options)
}
const clock=()=>({time:uniform(0),day:uniform(1)})
const sheet={transparent:true,depthWrite:false,side:T.DoubleSide}
export function shaft(){
 const col=uniform(new T.Color(0xfff0d0)),strength=uniform(1)
 return material('Shaft of light',{...clock(),col,strength},({time})=>{
  const {x,y}=uv(),view=varying(positionView.negate().normalize())
  const edge=varying(normalViewGeometry).dot(view).abs().pow(1.65)
  const streaks=x.mul(31.4).add(y.mul(6)).sub(time.mul(.28)).sin().mul(x.mul(18.8).sub(time.mul(.18)).cos(),.24).add(.76)
  const dust=y.mul(28).add(time.mul(.65),x.mul(12)).sin().mul(.14).add(.86)
  const a=edge.mul(smoothstep(.82,1,y).oneMinus(),smoothstep(0,.24,y),streaks,dust,strength)
  return vec4(col.mul(a),a)
 },{...sheet,blending:T.AdditiveBlending})
}

export function waterfall(layer){
 const speed=uniform(layer?2.6:2.1),density=uniform(layer?.38:.58)
 return material('Waterfall',clock(),({time,day})=>{
  const t=time.mul(speed),x=uv().x.mul(14),y=uv().y.mul(12).add(t)
  const a=x.sin().mul(y.add(x.mul(1.7).sin()).cos(),.5).add(.5)
  const b=x.mul(2.3).add(1.4).sin().mul(y.mul(2.3).add(t.mul(1.2)).cos(),.5).add(.5)
  const streak=smoothstep(.24,.88,a.mul(.62).add(b.mul(.38)))
  const edge=smoothstep(0,.18,uv().x).mul(smoothstep(.82,1,uv().x).oneMinus())
  const foam=max(streak,smoothstep(0,.28,uv().y).oneMinus().mul(.85).add(smoothstep(.88,1,uv().y).mul(.45)))
  const col=mix(vec3(.06,.11,.16),vec3(.68,.78,.86),foam).mul(day.mul(.68).add(.32))
  return vec4(col,edge.mul(smoothstep(.86,1,uv().y).oneMinus(),density.add(foam.mul(.34))))
 },sheet)
}

function lights(lamps,cols){
 return {...clock(),eye:uniform(new T.Vector3()),skySpot:uniform(new T.Vector4(0,-999,0,0)),
  lamps:uniformArray(lamps,'vec4'),lampCols:uniformArray(cols,'vec3')}
}
function eachLight({lamps,lampCols},fn){
 Loop(lamps.array.length,({i})=>{
  const lamp=lamps.element(i)
  If(lamp.w.greaterThan(0),()=>{fn(lamp,lampCols.element(i))})
 })
}
// The cave lamps live in the rock material. Share their actual positions
// and switches with the fittings, including the lantern in the player's hand.
export function lightFittings(c,rock,...groups){
 const u=rock.uniforms
 const light={key:'mine fittings '+rock.id,shared:true,finish({reflectedLight,at,normal}){
  const p=at.sub(vec3(c.x,c.y,c.z)),glow=vec3(0).toVar()
  function lamp(d,tint,strength){
   const r=d.dot(d).add(.15)
   const face=normal.dot(d).div(r.sqrt()).mul(.64).add(.36).max(.085)
   glow.addAssign(tint.mul(face,strength).div(r.mul(.29).add(1.7)))
  }
  lamp(u.eye.add(u.eyeOff).sub(p),vec3(1,.71,.46),u.torch)
  eachLight(u,(l,col)=>lamp(l.xyz.sub(p),col,l.w))
  reflectedLight.indirectDiffuse.addAssign(diffuseColor.rgb.mul(glow))
 }}
 for(const group of groups)group?.traverse(o=>{
  const m=o.material
  if(m?.isMeshStandardMaterial&&!m.kw)m.kw=light
 })
}
export function cavePool(p,lamps,cols){
 const centre=uniform(new T.Vector3(p.x,p.y,p.z).multiplyScalar(100).round().multiplyScalar(.01))
 return material('Cave pool',lights(lamps,cols),u=>{
  const {time,day,eye,skySpot:spot}=u
  const at=positionGeometry.add(centre),{x,z}=at
  const r1=x.mul(3.4).add(time.mul(1.05)).sin().mul(z.mul(3).sub(time.mul(.85)).cos())
  const r2=x.mul(.8).sub(z.mul(1.1)).mul(5.7).sub(time.mul(1.5)).sin().mul(.5)
  const r3=x.mul(1.3).add(z.mul(.7)).mul(8.9).add(time.mul(1.9)).cos().mul(.25)
  const N=vec3(r1.add(r2,r3).mul(.026),1,r2.sub(r1).add(r3).mul(.026)).normalize()
  const ray=eye.sub(at),V=ray.normalize(),fres=N.dot(V).max(0).oneMinus().pow(4.2)
  const spec=L=>N.dot(L.add(V).normalize()).max(0)
  const col=vec3(.0016,.0026,.0038).add(vec3(.011,.018,.026).mul(fres)).toVar()
  If(spot.w.greaterThan(0),()=>{
   const d=spot.xyz.sub(at),pool=d.xz.dot(d.xz).mul(-.0085).exp()
   const glint=spec(d.add(vec3(0,26,0)).normalize()).pow(72)
   const star=x.mul(13.7).add(r1.mul(2)).sin().mul(z.mul(14.3).sub(r2.mul(2)).cos()).max(0).pow(28)
   col.addAssign(mix(vec3(.08,.14,.28),vec3(.24,.38,.52),day).mul(pool,fres.mul(.65).add(.16,glint.mul(1.8)),spot.w))
   col.addAssign(vec3(.55,.72,1).mul(star,1.4,day.oneMinus(),pool))
  })
  eachLight(u,(lamp,tint)=>{
   const d=lamp.xyz.sub(at),r=d.dot(d),h=spec(d.div(r.sqrt().add(.01)))
   const shine=h.pow(92).div(r.mul(.045).add(1)),sheen=h.pow(14).div(r.mul(.11).add(1)).mul(.055)
   col.addAssign(tint.mul(shine.mul(2.6).add(sheen),lamp.w,.14))
  })
  const carried=spec(ray.add(vec3(.25,-.1,0)).normalize()).pow(80).div(ray.dot(ray).mul(.08).add(1))
  col.addAssign(vec3(1,.62,.28).mul(carried,.75))
  return vec4(col,fres.mul(.38).add(.58).clamp(0,.94))
 },{transparent:true,depthWrite:false})
}

// Use the same cliff scan and fractured grain as the player's cuttings.
// These workings are in bedrock even where the turf overhead is thin.
// The lanterns, skylights and pools all use the cave's own coordinates.
function cavern(u,local,mined,lake){
 const {eye,eyeOff,torch,day,time,exterior,poolY,mouths,skySpot:spot}=u
 const p=positionGeometry,land=normalGeometry.normalize().toVar(),V=eye.sub(p).normalize()
 const N=vec3(land).toVar()
 const depth=p.y.negate().add(6).max(4)
 // Across a lake the small cliff scan would repeat along a whole
 // wall. Bend its bedding and lose the fine grain in the distance.
 const grid=lake?p.add(p.yzx.mul(.29).add(p.zxy.mul(.18)).sin().mul(.63)):p
 const base=mined(vec3(0),N,grid,land,vec2(depth,0),vec4(0)).toVar()
 if(lake){
  const far=smoothstep(14,55,eye.sub(p).length())
  const bed=p.y.mul(.76).add(grid.x.mul(.32),grid.z.mul(.2)).sin()
  base.assign(mix(base,vec3(.105,.098,.09).mul(bed.mul(.14).add(1)),far.mul(.64)))
  N.assign(mix(N,land,far.mul(.66)).normalize())
 }
 // Water lies in shallow hollows and climbs the foot of the wall at a pool.
 const floor=smoothstep(.67,.94,land.y).mul(exterior.oneMinus())
 const patch=p.x.mul(1.6).add(p.z.mul(.75)).sin().add(p.z.mul(2.3).sin(),base.r.mul(5)).toVar()
 const wet=max(smoothstep(-.1,1.2,p.y.sub(poolY)).oneMinus(),floor.mul(smoothstep(.08,1.55,patch))).toVar()
 base.mulAssign(wet.mul(.42).oneMinus())
 N.assign(mix(N,land,wet.mul(.48)).normalize())
 // The nearest opening sets the direction. A shaft of light can reach
 // farther down onto the island than the light from the mouth.
 const reach=float(0).toVar(),direction=vec3(0,1,0).toVar()
 Loop(4,({i})=>{
  const mouth=mouths.element(i),d=mouth.xyz.sub(p)
  const light=d.length().sub(mouth.w.mul(.45)).max(0).mul(-.16).exp()
  If(mouth.w.greaterThan(0).and(light.greaterThan(reach)),()=>{
   reach.assign(light)
   direction.assign(d.add(vec3(0,.9,0)).normalize())
  })
 })
 const delta=spot.xz.sub(p.xz),shaft=delta.dot(delta).mul(-.0085).exp().mul(smoothstep(-32,-24,p.y),spot.w)
 If(shaft.greaterThan(reach),()=>{direction.assign(vec3(spot.x.sub(p.x.mul(.2)),32,spot.z.sub(p.z.mul(.2))).sub(p).normalize())})
 const ext=exterior.greaterThan(.5),top=exterior.mul(smoothstep(-.18,.42,land.y),smoothstep(-.35,.55,p.y.sub(mouths.element(0).y).add(2)))
 reach.assign(max(reach,top))
 const island=smoothstep(.48,.78,land.y).mul(smoothstep(.15,.7,shaft),exterior.oneMinus())
 const allow=ext.select(smoothstep(.42,.76,land.y),max(island,smoothstep(.45,.78,land.y).mul(smoothstep(.35,.82,reach))))
 const moss=allow.mul(smoothstep(.75,1.9,patch))
 base.assign(mix(base,base.mul(vec3(.52,.89,.34)),moss.mul(.85)))
 if(lake)base.mulAssign(mix(vec3(1),vec3(.32,.89,.23),island.mul(smoothstep(-.1,1.5,patch))))
 const gloss=wet.mul(lake?.125:.072).add(.0025)
 const power=mix(22,66,wet)
 const spec=L=>N.dot(L.add(V).normalize()).max(0).pow(power).mul(gloss)
 function point(d){
  const r=d.dot(d),dist=r.sqrt().add(.001),L=d.div(dist),nl=N.dot(L)
  const wrap=nl.add(.16).div(1.16).max(0)
  return base.mul(wrap.mul(.14).add(nl.max(0).mul(.86))).add(spec(L)).div(dist.mul(.13).add(1,r.mul(.16)))
 }
 const sky=day.mul(.78).add(.22),lit=max(reach,shaft)
 const ambient=mix(vec3(.012,.018,.028),vec3(.13,.19,.26).mul(sky),max(reach,shaft.mul(.7)))
 // Pale rock outside the arch returns light to the passage, including
 // the underside of the arch where the direct sky term falls to zero.
 const scattered=vec3(.21,.29,.39).mul(sky,reach,top.oneMinus())
 const col=base.mul(ambient.mul(N.y.mul(.5).add(.5)).add(scattered)).toVar()
 const sun=mix(direction,vec3(.38,.82,.42),top).normalize()
 const tint=mix(vec3(.14,.22,.38),vec3(1.12,1.02,.84),day)
 col.addAssign(base.mul(tint,N.dot(sun).max(0),lit,top.greaterThan(.5).select(1.15,.85)))
 col.addAssign(tint.mul(spec(sun),.32,lit))
 If(spot.w.greaterThan(0),()=>{
  const bounce=mix(vec3(.16,.28,.54),vec3(.78,.88,1),day)
  col.addAssign(point(spot.xyz.add(vec3(0,7.5,0)).sub(p)).mul(bounce,day.mul(16).add(4.5),spot.w))
 })
 const flick=time.mul(11.3).sin().mul(.04).add(1,time.mul(26.7).sin().mul(.025))
 if(local)col.addAssign(base.mul(local.probes.sample(positionWorld,N),.45))
 const carried=local?local.shadows.carried(positionWorld,N):1
 const flame=lake?vec3(.78,.36,.12):vec3(1,.71,.46)
 col.addAssign(point(eye.add(eyeOff).sub(p)).mul(flame,torch,flick,carried))
 eachLight(u,(lamp,tint)=>{
  const warm=tint.r.greaterThan(.8)
  col.addAssign(point(lamp.xyz.sub(p)).mul(lake?warm.select(flame,tint):tint,lamp.w,warm.select(flick,1)))
 })
 // Above the water the lantern cannot throw a hard shadow all the
 // way across the lake bed. Keep the shallows and the diving view.
 if(lake){
  const below=smoothstep(0,1.15,poolY.sub(p.y)).mul(smoothstep(0,.5,eye.y.sub(poolY)))
  col.assign(mix(col,vec3(.002,.005,.009),below))
 }
 const fog=eye.sub(p).length().mul(ext.select(-.0012,-.016)).exp().oneMinus().mul(top.mul(.9).oneMinus())
 const mist=mix(vec3(.006,.011,.02),vec3(.06,.095,.14).mul(sky),lit.mul(.55))
 return vec4(mix(col,mist,fog),1)
}

export function caveStone(lamps,cols,mouths,poolY,exterior,lake){
 const {mined}=mineRock(null,lamps).kw
 return material('Gneiss',{...lights(lamps,cols),mouths:uniformArray(mouths,'vec4'),poolY:uniform(poolY),exterior:uniform(exterior?1:0),
  eyeOff:uniform(new T.Vector3(.26,-.24,-.06)),torch:uniform(0)},(u,local)=>cavern(u,local,mined,lake))
}
