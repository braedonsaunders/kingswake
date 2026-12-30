import * as T from 'three/webgpu'
import {Fn,If,Loop,vec3,vec4,float,uniform,uniformArray,texture,varying,uv,positionGeometry,positionWorld,positionView,normalGeometry,
 normalViewGeometry,mix,max,smoothstep} from 'three/tsl'
import {lampScene} from './lightLamps.js'
import {stoneMaps} from '../wildStone.js'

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
 Loop(20,({i})=>{
  const lamp=lamps.element(i)
  If(lamp.w.greaterThan(0),()=>{fn(lamp,lampCols.element(i))})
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

// Project the joint and mineral fields in the cave's frame. Both the cut
// walls and the pillars in a chamber meet at the same strata.
function stone(p,land,exterior,poolY){
 const maps=stoneMaps(),joints=texture(maps.joints.value),minerals=texture(maps.minerals.value)
 const w=land.pow2().pow2(),weights=w.div(w.dot(vec3(1)).max(.001))
 function project(map,q){
  const x=map.sample(q.zy),y=map.sample(q.xz),z=map.sample(q.xy)
  const blend=(a,b,c)=>a.mul(weights.x).add(b.mul(weights.y),c.mul(weights.z))
  return {field:blend(x,y,z),slope:blend(vec3(0,x.b.sub(.502),x.r.sub(.502)),vec3(y.r.sub(.502),0,y.b.sub(.502)),vec3(z.r.sub(.502),z.b.sub(.502),0))}
 }
 const strike=vec3(p.x.sub(p.y.mul(.19)).add(p.z.mul(.17)),p.y.add(p.x.mul(.24)).sub(p.z.mul(.21)),p.z.add(p.y.mul(.26)).sub(p.x.mul(.22))).toVar()
 const cloud=project(minerals,strike.mul(vec3(.042,.06,.042))).field.toVar()
 strike.addAssign(cloud.r.mul(vec3(.78,.68,.74)).add(vec3(0,cloud.a.mul(.19),0)))
 const {field:bed,slope:bedSlope}=project(joints,strike.mul(vec3(.058,.072,.058)))
 const {field:rock,slope:fineSlope}=project(joints,strike.mul(vec3(.22,.28,.22)).add(.63))
 const fault=project(joints,vec3(strike.x.sub(p.y.mul(.34)),p.y.add(p.z.mul(.1)),strike.z.add(p.y.mul(.22))).mul(vec3(.085,.028,.085)).add(.32)).field
 const grit=project(minerals,p.mul(.72)).field,fine=project(minerals,p.mul(2.9)).field
 const grain=grit.b.sub(.5),crack=smoothstep(.08,.36,fault.g.add(rock.g.sub(.5).mul(.14))).oneMinus()
 const oxide=smoothstep(.32,.8,cloud.r.mul(.48).add(bed.a.mul(.34),rock.a.mul(.18)))
 const lamina=smoothstep(.2,.78,cloud.a.mul(.46).add(rock.a.mul(.36),grit.a.mul(.18)))
 const mica=smoothstep(.68,.84,fine.g.mul(.58).add(grit.b.mul(.42)))
 const vein=smoothstep(.76,.92,rock.a.mul(.62).add(cloud.r.mul(.38))).mul(smoothstep(.35,.7,bed.g))
 const base=mix(vec3(.036,.042,.054),vec3(.095,.078,.072),oxide).toVar()
 base.mulAssign(lamina.mul(.6).add(.58,grain.mul(.24)).sub(mica.mul(.15)))
 base.addAssign(vec3(.13,.125,.12).mul(vein,.55).add(vec3(.07,.065,.06).mul(smoothstep(.78,.95,grit.b))))
 const faces=bed.g.mul(1.22).add(.2).mul(rock.g.mul(.72).add(.56),fault.g.mul(.36).add(.78).sub(crack.mul(.58,smoothstep(.16,.7,bed.a))))
 base.mulAssign(faces.clamp(.16,1.15))
 const slope=bedSlope.mul(.82).add(fineSlope.mul(.38))
 const N=land.sub(slope.mul(exterior.greaterThan(.5).select(.55,.74))).normalize().toVar()
 const rel=bed.g.mul(.44).add(rock.g.mul(.34),grit.a.mul(.14),fine.b.mul(.08))
 const dp=p.dFdx(),r1=p.dFdy().cross(N),r2=N.cross(dp),det=dp.dot(r1).toVar()
 const grad=r1.mul(rel.dFdx()).add(r2.mul(rel.dFdy())).mul(det.sign()).toVar()
 If(det.abs().greaterThan(1e-7),()=>{N.assign(N.sub(grad.div(max(det.abs(),grad.length().mul(4.8))).mul(.52)).normalize())})
 const floor=smoothstep(.64,.86,land.y).mul(exterior.oneMinus())
 const gravel=mix(vec3(.028,.027,.025),vec3(.062,.056,.048),smoothstep(.24,.76,grit.r.mul(.55).add(fine.a.mul(.45))))
 base.assign(mix(base,gravel.mul(fine.b.mul(.48).add(.76)),floor.mul(.82)))
 const nearWater=smoothstep(-.1,2.4,p.y.sub(poolY)).oneMinus()
 const seep=smoothstep(.52,.7,fault.a.add(grain.mul(.08))).mul(smoothstep(.22,.62,land.y.abs()).oneMinus(),exterior.mul(.7).oneMinus())
 const wet=max(nearWater,seep.mul(.85)).clamp()
 const flow=smoothstep(.7,.86,fault.a.mul(bed.a).add(grit.r.mul(.14))).mul(smoothstep(.2,.58,land.y.abs()).oneMinus(),exterior.oneMinus())
 base.assign(mix(base,vec3(.13,.115,.095),flow.mul(.44)).mul(mix(1,.54,wet)))
 return {base,N,cloud,grit,rock,fine,mica,wet}
}

function cavern(u,local){
 const {eye,eyeOff,torch,day,time,exterior,poolY,mouths,skySpot:spot}=u
 const p=positionGeometry,land=normalGeometry.normalize(),V=eye.sub(p).normalize()
 const {base,N,cloud,grit,rock,fine,mica,wet}=stone(p,land,exterior,poolY)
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
 const moss=allow.mul(smoothstep(.34,.68,cloud.r.mul(.55).add(grit.g.mul(.45))))
 const lichen=allow.mul(smoothstep(.55,.75,grit.r.mul(.5).add(rock.a.mul(.5))),moss.oneMinus())
 base.assign(mix(base,mix(vec3(.042,.075,.024),vec3(.095,.138,.044),grit.b),moss.mul(ext.select(.88,.65))))
 base.assign(mix(base,vec3(.15,.17,.13).mul(fine.a.mul(.4).add(.8)),lichen.mul(.52)))
 const gloss=mica.mul(.58).add(.05,wet.mul(.55)).mul(moss.mul(.92).oneMinus())
 const power=mix(38,92,max(wet,mica))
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
 col.addAssign(point(eye.add(eyeOff).sub(p)).mul(vec3(1,.55,.2),torch,flick,carried))
 eachLight(u,(lamp,tint)=>{
  col.addAssign(point(lamp.xyz.sub(p)).mul(tint,lamp.w,tint.r.greaterThan(.8).select(flick,1)))
 })
 const fog=eye.sub(p).length().mul(ext.select(-.0012,-.016)).exp().oneMinus().mul(top.mul(.9).oneMinus())
 const mist=mix(vec3(.006,.011,.02),vec3(.06,.095,.14).mul(sky),lit.mul(.55))
 return vec4(mix(col,mist,fog),1)
}

export function caveStone(lamps,cols,mouths,poolY,exterior){
 return material('Gneiss',{...lights(lamps,cols),mouths:uniformArray(mouths,'vec4'),poolY:uniform(poolY),exterior:uniform(exterior?1:0),
  eyeOff:uniform(new T.Vector3(.26,-.24,-.06)),torch:uniform(0)},cavern)
}
