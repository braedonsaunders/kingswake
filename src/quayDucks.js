import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {single,has} from './props.js'
import {markers} from './animalPose.js'
import {flies,floats} from '../shared/flush.js'

// Shared vertex colours. One body and a pair of folded or beating wings,
// with the same marked feathers on the upper and lower surfaces.
const cache=new Map(),coat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9})
const {sin,cos,PI}=Math
function skin(key,draw){
 if(!cache.has(key)){
  const parts=[]
  function oval(colour,x,y,z,w,h,l,pitch=0,yaw=0){
   const g=new T.SphereGeometry(1,12,8).scale(w,h,l).rotateX(pitch).rotateY(yaw).translate(x,y,z)
   const c=new T.Color(colour),colors=[]
   for(let i=0;i<g.attributes.position.count;i++)colors.push(...c.toArray())
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));parts.push(g)
  }
  draw(oval)
  cache.set(key,mergeGeometries(parts))
  for(const p of parts)p.dispose()
 }
 return new T.Mesh(cache.get(key),coat)
}
const ink=0x18191b,cream=0xf1e7d4
function bird(o,k,hen){
 const saw=k==='merganser',head=hen?(saw?0x823e24:0x926539):0x124239
 o(saw?cream:hen?0x976437:0xb6aa91,0,.045,0,.116,.106,.258)
 o(saw?cream:hen?0x965731:0x653620,0,.072,-.144,.103,.097,.13)
 o(head,0,.145,-.153,.048,.074,.052)
 o(cream,0,.145,-.154,.051,.015,.053)
 o(head,0,.217,-.169,.062,.064,.072)
 if(saw)for(let j=0;j<6;j++)o(head,0,.231+j*.005,-.088,.047,.014,.09,-.25+j*.067)
 o(saw?0xcb4831:0xe3a22e,0,.202,saw?-.286:-.254,saw?.018:.041,saw?.011:.014,saw?.093:.067,-.075)
 o(ink,0,.112,.188,.064,.031,.124,-.34)
 for(const f of [-1,1]){
  if(hen&&!saw)o(0x482a20,.053*f,.229,-.158,.009,.011,.058)
  o(0x17130c,.056*f,.231,-.189,.01,.01,.01)
  o(cream,.064*f,.234,-.192,.002,.003,.004)
 }
}
function game(o,k){
 const grouse=k==='grouse',downy=k==='woodpecker'
 const dark=grouse?0x604335:ink,belly=grouse?0xbd9668:cream
 o(belly,0,.19,0,.113,.129,.207,-.24)
 o(dark,0,.28,-.134,.094,.104,.103)
 o(ink,0,.266,-.234,.039,.023,downy?.127:.056)
 for(const f of [-1,1]){
  o(belly,.071*f,.277,-.145,.028,.044,.082)
  o(ink,.09*f,.306,-.163,.014,.014,.014)
  o(0x6f5231,.054*f,.051,.027,.012,.063,.012,.2)
  o(0x62412a,.054*f,.011,0,.023,.009,.061)
  if(downy)o(ink,.089*f,.288,-.131,.015,.013,.081)
 }
 if(downy)o(0xce2822,0,.357,-.077,.056,.022,.034)
 if(grouse){
  for(let j=0;j<6;j++)o(0x6e4a2c,0,.376,-.096+j*.006,.045,.015,.073,-.48+j*.066)
  for(let i=-4;i<=4;i++){
   o(0x88644b,i*.026,.197,.258,.032,.021,.144,-.23,i*.18)
   o(ink,i*.039,.218,.343,.036,.022,.026,-.24,i*.18)
  }
 }else o(ink,0,.146,.271,.057,.025,.202,.22)
}
function small(o,k){
 const chip=k==='chipmunk',frog=k==='frog',fur=frog?0x648435:chip?0xab7441:0xa3451d
 o(fur,0,.105,.018,.09,.076,.152)
 o(frog?0xbcc367:cream,0,.072,-.027,.085,.044,.125)
 o(fur,0,.15,-.118,.076,.066,.081)
 for(const f of [-1,1]){
  o(fur,.071*f,.074,.075,.046,.062,.082,.34)
  o(fur,.062*f,.063,-.08,.021,.06,.028,-.24)
  o(frog?0x89994b:0x69331d,.091*f,.014,.061,.03,.016,.071)
  o(frog?0xaabb42:0xcd9154,.062*f,.165,-.158,.019,.02,.023)
  o(ink,.072*f,.165,-.161,.011,.012,.013)
  o(cream,.081*f,.17,-.168,.002,.002,.002)
  if(!frog)o(fur,.048*f,.211,-.089,.022,.037,.019,.34)
  if(chip)for(let j=0;j<3;j++)o(j===1?cream:0x301d16,f*(.038+.013*j),.17-.009*j,.022,.009,.009,.137)
 }
 if(!frog)o(0x482324,0,.14,-.193,.026,.021,.025)
}
const sizes={grouse:.96,woodpecker:.42,chickadee:.44,squirrel:.96,chipmunk:.74,frog:.34,merganser:1.17}
export function little(kind,scale,k=0){
 const group=new T.Group(),hen=k%2!==0,wet=floats(kind),wings=[]
 let mesh,tail
 if(kind==='loon'){
  if(!has('loon'))return
  mesh=single('loon');mesh.isGoods=true;mesh.rotation.y=-PI/2;mesh.position.y=-.09
 }else{
  mesh=skin(kind+(wet&&hen?'Hen':''),o=>wet?bird(o,kind,hen):flies(kind)?game(o,kind):small(o,kind))
  if(flies(kind))for(const f of [-1,1]){
   const wing=skin('wing'+kind+f+(wet&&hen?'H':''),o=>{
    const main=kind==='mallard'?hen?0x905627:0x776855:kind==='grouse'?0x76503a:0x34353a
    o(main,.133*f,0,.015,.168,.036,.127)
    for(let i=0;i<8;i++){
     const u=i*.018
     o(i%2?main:0x423e37,(.286+u*.38)*f,0,u-.033,.031,.014,.148-u*.41,0,f*(1.03-u*3))
    }
    o(cream,.195*f,.028,.05,.098,.012,.056)
    o(kind==='mallard'?0x2c4286:main,.193*f,.035,.04,.097,.01,.041)
   })
   wing.position.set(.065*f,wet?.093:.226,-.073)
   group.add(wing);wings.push(wing)
  }
  if(kind==='squirrel'||kind==='chipmunk'){
   tail=skin(kind+'tail',o=>{
    for(let i=0;i<9;i++){
     const a=i*.33,r=(kind==='chipmunk'?.028:.056)*(.6+.4*sin(a))
     o(i%2?0x98461f:0xa34c26,0,.137*(1-cos(a)),.13*sin(a),r,r,r*1.33)
    }
   })
   tail.position.set(0,.103,.142);group.add(tail)
  }
 }
 group.add(mesh);group.scale.setScalar(scale*(sizes[kind]||1))
 group.name=kind
 const bones=kind==='loon'?markers(group,.27,.32,.17,.085):wet?markers(group,.169,.217,.135,.064):flies(kind)?markers(group,.134,.28,.083,.19):markers(group,.118,.15,.065,.098)
 return {group,mesh,bones,dispose(){},update(t,dt,speed,want,d){
  const flap=want.beat||0
  for(let i=0;i<wings.length;i++){
   wings[i].visible=!!flap||d<95
   if(!wings[i].visible)continue
   const f=i?1:-1
   wings[i].rotation.set(0,-f*1.39*(1-flap),f*(flap*1.03*sin(t*(wet?32:47))-.19),'YXZ')
   wings[i].scale.setScalar(.57+.43*flap)
  }
  if(tail)tail.rotation.x=.24+.28*sin(t*7)
  mesh.rotation.x=wet?.04*sin(t*2)-.57*(want.dive||0):.05*sin(t*3)
  mesh.position.y=(kind==='loon'?-.09:0)+(wet?.012*sin(t*2.1+k):Math.min(speed,2)*.014*Math.abs(sin(t*14)))
  bones.head.position.y=(kind==='loon'?.32:wet?.217:flies(kind)?.28:.15)+mesh.position.y+(kind==='loon'?.09:0)
  if(want.fall){group.rotation.z=want.fall*1.57;group.position.y=want.fall*(wet?.07:.04)}
 }}
}
