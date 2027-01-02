import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {mix,vec3,smoothstep,varying,positionGeometry} from 'three/tsl'

// Lay out the falcon's long hand and the owl's rounded, deep secondaries
// before the shoulder and wrist bend. Both keep the raven's feather maps.
export function wingShape(p,kind){
 if(kind==='raven')return p
 const t=smoothstep(.1,.69,p.x.abs()),face=smoothstep(.21,.331,p.z.negate())
 if(kind==='owl')return vec3(p.x,p.y.mul(1.21),p.z.mul(t.mul(.36).add(1)).add(face.mul(.105)))
 // Shorten the culmen and turn its tip down, without a second head
 // covering the eye or the throat of the flying skin.
 const hook=smoothstep(.285,.33,p.z.negate())
 return vec3(p.x,p.y.sub(hook.mul(.024)),p.z.mul(t.mul(-.67).add(1)).add(t.mul(t,.117),face.mul(.042)))
}
export function wingPattern(kind){
 const p=varying(positionGeometry),x=p.x.abs()
 return ({colour:c})=>{
  const l=c.dot(vec3(.299,.587,.114)).mul(5).add(.36).min(1.45)
  const pale=smoothstep(.02,-.017,p.y),wrist=smoothstep(.12,.21,x)
  const feather=p.z.mul(151).add(x.mul(37).sin().mul(2)).sin()
  if(kind==='raven'){
   // Neutral under the wing. A small violet to green shift across the
   // vanes on the back, with the light doing the rest through roughness.
   const sheen=mix(vec3(.98,.96,1.04),vec3(.92,1.03,1.01),feather.mul(.5).add(.5))
   return mix(vec3(c.dot(vec3(.299,.587,.114))),c.mul(sheen),pale.oneMinus().mul(.57))
  }
  if(kind==='peregrine'){
   const front=p.z.negate(),bars=smoothstep(.35,.89,feather).mul(.59)
   const breast=mix(vec3(.83,.69,.48),vec3(.072,.068,.075),bars)
   const slate=mix(vec3(.054,.074,.108),vec3(.16,.21,.26),feather.mul(.18).add(.55))
   const back=mix(slate,breast,pale)
   const cheek=smoothstep(.063,.011,p.y).mul(smoothstep(.14,.195,front))
   const streak=smoothstep(.023,.009,front.sub(.213).add(p.y.mul(.27)).abs())
   const face=mix(vec3(.022,.024,.032),vec3(.87,.72,.49),cheek.mul(streak.oneMinus()))
   const head=mix(back,face,smoothstep(.145,.177,front))
   const eye=front.sub(.222).mul(1.05).pow2().add(p.y.sub(.057).pow2()).sqrt()
   const ring=smoothstep(.016,.013,eye).mul(smoothstep(.029,.046,x))
   const iris=mix(vec3(.006,.004,.003),vec3(.81,.44,.06),smoothstep(.009,.012,eye))
   const beak=mix(vec3(.91,.52,.082),vec3(.011,.013,.015),smoothstep(.271,.296,front))
   return mix(mix(head,iris,ring),beak,smoothstep(.247,.262,front)).mul(l)
  }
  const bars=smoothstep(-.3,.96,x.mul(138).add(feather,p.z.mul(52)).sin())
  const back=mix(vec3(.16,.085,.046),vec3(.42,.29,.168),bars)
  const breast=mix(vec3(.68,.49,.27),vec3(.205,.107,.065),smoothstep(.28,.88,feather))
  return mix(back,breast,pale.mul(wrist.mul(-.46).add(1))).mul(l)
 }
}
const heads={}
function mask(){
 const parts=[]
 function oval(tone,x,y,z,a,b,c,turn=0,tilt=0){
  const g=new T.SphereGeometry(1,12,8).scale(a,b,c).rotateZ(turn).rotateX(tilt).translate(x,y,z)
  const col=new T.Color(tone),colors=[]
  for(let i=0;i<g.attributes.position.count;i++){
   const f=.88+.12*g.attributes.normal.getY(i)
   colors.push(f*col.r,f*col.g,f*col.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));parts.push(g)
 }
 const dark=0x251a14,ink=0x100f0e
 {
  oval(0x805338,0,0,0,.103,.098,.087)
  for(let i=0;i<26;i++){
   const a=i*2.399,r=.084+.004*Math.cos(i*4.1)
   oval(i%2?0x6c4934:0x765339,r*Math.sin(a),r*Math.cos(a),.027,.016,.017,.064,-a)
  }
  oval(0x302624,0,-.019,-.089,.013,.024,.012,0,.29)
  for(const f of [-1,1]){
   oval(dark,.042*f,0,-.058,.056,.062,.026)
   oval(0xd8ad79,.042*f,0,-.064,.048,.054,.03)
   for(let j=0;j<19;j++){
    const a=j*.331
    oval(j%2?0xaf825a:0xc69e77,.042*f+.035*Math.sin(a),.04*Math.cos(a),-.079,.004,.016,.012,-a)
   }
   oval(dark,.039*f,.004,-.087,.027,.027,.018)
   oval(0xd39c39,.039*f,.004,-.099,.018,.018,.011)
   oval(ink,.039*f,.004,-.104,.014,.014,.009)
   oval(0xfff9de,.039*f-.004,.01,-.113,.003,.003,.002)
   oval(0x493226,.042*f,.029,-.093,.045,.011,.012,f*.35)
   for(let j=0;j<6;j++)oval(j%2?0x34241c:0x78563e,f*(.061+j*.004),.092,-.019+j*.008,.009,.071-j*.005,.016,-f*.53,.24)
  }
 }
 const g=mergeGeometries(parts)
 for(const p of parts)p.dispose()
 return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.74}))
}
export function fitHood(kind,air){
 if(kind!=='owl')return
 heads[kind]??=mask()
 const face=heads[kind].clone()
 face.position.set(0,.028,-.216)
 face.scale.setScalar(.9)
 face.castShadow=true
 air.add(face)
 return face
}
