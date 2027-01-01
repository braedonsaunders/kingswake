import * as T from 'three/webgpu'
import {vec2,vec3,mix,smoothstep,max,min,uniform,normalWorldGeometry,positionWorld,materialEmissive,vertexColor,uv} from 'three/tsl'
import {day,horizon} from './webgpu/lightField.js'

// Leaded glass. The uv is in metres up and across a window, cut into lozenges
// by lead cames. No two quarries sit quite true in their leads or were blown
// alike, so each throws back its own piece of the sky. `emissive` is the light
// of the room behind and is coloured by the vertices, as is the glass by day.
const clock=uniform(0)
function paneHash(p){
 const q=p.xyx.mul(.1031).fract(),r=q.add(q.dot(q.yzx.add(33.33)))
 return r.x.add(r.y).mul(r.z).fract()
}
// A passing shadow on the room side of frosted glass. Use the sill's
// position so the head, neck and shoulders move as one across the panes.
// The lead, reflected sky and glass stay in front of the shadow.
function indoors(){
 const u=uv(),n=normalWorldGeometry
 const sill=positionWorld.xz.sub(vec2(n.z,n.x.negate()).mul(u.x))
 const seed=sill.dot(vec2(.87,.39)).add(positionWorld.y.sub(u.y).mul(1.9)).sin()
 const t=clock.mul(seed.mul(.15).add(.54)).add(seed.mul(17))
 const x=u.x.sub(.48).add(t.sin().mul(.67))
 const y=u.y.sub(.54).add(seed.mul(.1),t.mul(5).sin().mul(.018))
 const head=vec2(x.mul(1.25),y).length().sub(.16)
 const neck=max(x.abs().sub(.077),y.add(.09))
 const shoulders=vec2(x.mul(.87),y.add(.45).max(0)).length().sub(.255)
 const shade=smoothstep(-.045,.066,min(head,min(neck,shoulders))).oneMinus()
 return shade.mul(smoothstep(.28,.6,seed),.74).oneMinus()
}
function leaded(quarries,clear){
 const g=uv().mul(uniform(new T.Vector2(...quarries))),k=vec2(g.x.add(g.y),g.x.sub(g.y))
 const thin=uniform(clear?1:0)
 const f=k.fract(),edge=min(f,f.oneMinus()),w=k.fwidth().max(.0001)
 const at=positionWorld,seed=k.floor().add(at.xz.mul(.21).floor().mul(17),at.y.mul(.3).floor().mul(5))
 // Lead keeps its share of the light once it is thinner than a pixel.
 const on=smoothstep(w.mul(-.5).add(.052).max(0),w.mul(.75).add(.052),edge).oneMinus().mul(w.reciprocal().mul(.052*2.2).add(.35).min(1))
 const lead=max(on.x,on.y),near=smoothstep(.16,.8,max(w.x,w.y)).oneMinus()
 const a=paneHash(seed),b=paneHash(seed.add(41.7)),c=paneHash(seed.add(93.1))
 const tone=mix(1,c.mul(.5).add(.72),near)
 return {
  key:clear?'clear glass':'leaded glass',
  bump:({normal:N})=>{
   const side=vec3(N.z.add(.0001),0,N.x.negate()).normalize()
   const wave=vec2(at.y.mul(31).add(a.mul(9),at.x.mul(19).add(at.z.mul(17)).sin().mul(3)).sin(),
    at.x.add(at.z).mul(27).add(b.mul(9),at.y.mul(23).sin().mul(2)).sin())
   const tilt=vec2(a,b).sub(.5).mul(.15).add(vec2(f.x.sub(f.y),f.x.add(f.y).sub(1)).mul(.07,b.sub(.3)),wave.mul(.017))
   const bend=(x,y,m)=>N.add(side.mul(x).add(vec3(0,y,0)).mul(m)).normalize()
   const slope=on.mul(f.sub(.5).sign(),smoothstep(0,.052,edge).negate())
   return mix(bend(tilt.x,tilt.y,near),bend(slope.x.add(slope.y),slope.x.sub(slope.y),.8),lead.mul(near)).normalize()
  },
  tint:({colour})=>{
   const dye=mix(vec3(1),mix(vec3(.82,1,.86),vec3(1.06,.98,.8),a),.6)
   return mix(colour.mul(tone.mul(.3).add(.2),dye),vec3(.055,.058,.064),lead)
  },
  rough:()=>mix(c.mul(.07,near).add(.045,near.oneMinus().mul(.1)),.5,lead),
  specular:()=>vec3(mix(.105,.2,lead)),
  // Clear panes let the room through, the others are as solid as a wall.
  thin:true,
  cut:()=>mix(1,mix(tone.sub(.7).clamp().mul(.12).add(.12),1,lead),thin),
  // Opaque panes stand in for the view beyond the hull. From inside
  // they carry sky through the quarries, leaving the lead itself dark.
  finish:({reflectedLight,room})=>{
   const sky=smoothstep(.08,.65,room.x).oneMinus().mul(day,lead.oneMinus(),tone)
   reflectedLight.indirectSpecular.addAssign(horizon.mul(sky,thin.oneMinus(),.83))
  },
  glow:()=>{
   const flame=clock.mul(5.3).add(at.x.mul(.7),at.z).sin().mul(.07).add(1,clock.mul(11.7).add(at.z.mul(.9)).sin().mul(.05))
   return materialEmissive.mul(vertexColor().rgb,flame,clear?1:indoors(),mix(1.06,.5,smoothstep(.1,1.9,uv().y)),tone.mul(.4).add(.72),lead.mul(.97).oneMinus())
  }
 }
}
const glassTime=t=>{clock.value=t%3600}
export function glazing({name,color=0xffffff,emissive=0,clear=false,quarries=[5.6,3.7]}){
 const m=new T.MeshStandardMaterial({name,color,emissive,vertexColors:true,roughness:.08,metalness:0})
 if(clear){m.transparent=true;m.side=T.DoubleSide;m.forceSinglePass=true;m.depthWrite=false}
 m.kw=leaded(quarries,clear)
 return m
}

// The lit windows of whatever the players build, shared so that they can all
// be turned up together at dusk.
let lit
export const litGlass=()=>lit??=glazing({name:'Lit glass',color:0x6a675c,emissive:0xff9a3a,quarries:[9,6]})
// The player’s leaded windows show only the sky by day.
let panes
export const panelGlass=()=>panes??=glazing({name:'Panel glass',color:0x4f5a5c,emissive:0xff9a3a,quarries:[9,6]})
export function candles(day,time){
 glassTime(time)
 if(lit)lit.emissiveIntensity=1.5*(1-.94*day)
 if(panes)panes.emissiveIntensity=1.5*Math.max(0,1-1.12*day)
}
