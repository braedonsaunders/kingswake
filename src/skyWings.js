import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {mix,vec3,smoothstep,varying,positionGeometry} from 'three/tsl'

// Lay out the falcon's long hand and the owl's rounded, deep secondaries
// before the shoulder and wrist bend. Both keep the raven's feather maps.
export function wingShape(p,kind){
 const t=smoothstep(.1,.69,p.x.abs()),face=smoothstep(.21,.331,p.z.negate())
 if(kind==='owl')return vec3(p.x,p.y.mul(1.21),p.z.mul(t.mul(.36).add(1)).add(face.mul(.105)))
 return vec3(p.x,p.y,p.z.mul(t.mul(-.67).add(1)).add(t.mul(t,.117),face.mul(.06)))
}
export function wingPattern(kind){
 const p=varying(positionGeometry),x=p.x.abs()
 return ({colour:c})=>{
  const l=c.dot(vec3(.299,.587,.114)).mul(5).add(.36).min(1.45)
  const pale=smoothstep(.02,-.017,p.y),wrist=smoothstep(.12,.21,x)
  const feather=p.z.mul(151).add(x.mul(37).sin().mul(2)).sin()
  if(kind==='peregrine'){
   const mask=smoothstep(.14,.24,p.z.negate()),bars=smoothstep(.35,.89,feather).mul(.59)
   const breast=mix(vec3(.76,.61,.39),vec3(.072,.068,.075),bars)
   return mix(mix(vec3(.115,.161,.21),breast,pale),vec3(.031,.036,.047),mask).mul(l)
  }
  const bars=smoothstep(-.3,.96,x.mul(138).add(feather,p.z.mul(52)).sin())
  const back=mix(vec3(.16,.085,.046),vec3(.42,.29,.168),bars)
  const breast=mix(vec3(.68,.49,.27),vec3(.205,.107,.065),smoothstep(.28,.88,feather))
  return mix(back,breast,pale.mul(wrist.mul(-.46).add(1))).mul(l)
 }
}
const heads={}
function mask(kind){
 const owl=kind==='owl',parts=[]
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
 if(owl){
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
 }else{
  oval(0x272d34,0,0,0,.057,.061,.074)
  oval(0xeab64b,0,-.007,-.063,.022,.016,.031)
  oval(ink,0,-.019,-.084,.013,.021,.012,0,.39)
  for(const f of [-1,1]){
   oval(0xf0d8ae,.035*f,-.032,.012,.022,.044,.043)
   oval(0x222125,.044*f,-.024,-.021,.014,.047,.015,.1*f,.26)
   oval(0xdcad50,.045*f,.005,-.035,.012,.014,.014)
   oval(ink,.049*f,.005,-.037,.01,.011,.011)
  }
 }
 const g=mergeGeometries(parts)
 for(const p of parts)p.dispose()
 return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.74}))
}
export function fitHood(kind,air){
 if(kind!=='owl'&&kind!=='peregrine')return
 heads[kind]??=mask(kind)
 const face=heads[kind].clone()
 face.position.set(0,.028,kind==='owl'?-.216:-.234)
 if(kind==='owl')face.scale.setScalar(.9)
 face.castShadow=true
 air.add(face)
 return face
}
