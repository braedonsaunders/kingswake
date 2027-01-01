import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// One mesh per object. The keeper's scale and the inventory see the same stamp.
const cache=new Map(),{sin,cos,PI}=Math
export function valuableModel(key){
 if(cache.has(key))return cache.get(key).clone()
 const parts=[]
 function put(shape,tint,x=0,y=0,z=0){
  const g=shape.index?shape.toNonIndexed():shape
  g.translate(x,y,z)
  const c=new T.Color(tint),p=g.attributes.position,a=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=p.getY(i),w=p.getZ(i)
   const n=.89+.07*sin(71*u+79*w-116*v)+.08*sin(287*u+181*v+393*w)
   a.set([n*c.r,n*c.g,n*c.b],i*3)
  }
  g.setAttribute('color',new T.BufferAttribute(a,3));parts.push(g)
 }
 function cord(c,r,...points){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  put(new T.TubeGeometry(path,points.length*3,r,6,false),c)
 }
 const ring=(c,r,t,x,y,z)=>put(new T.TorusGeometry(r,t,6,32),c,x,y,z)
 const disc=(c,r,h,x,y,z)=>put(new T.CylinderGeometry(r,r,h,32).rotateX(PI/2),c,x,y,z)
 const brass=0xe3a542,twine=0xdfb477
 // The assayer's mark is a split kite inside a circular die.
 function die(x,y,z,r,c){
  ring(c,r,.052*r,x,y,z)
  for(const s of [-1,1])cord(c,.069*r,[x,y+.74*r,z],[x+s*.45*r,y+.1*r,z],[x,y-.76*r,z])
  cord(c,.06*r,[x-.4*r,y+.1*r,z],[x+.4*r,y+.1*r,z])
 }
 const bar=key.endsWith('Bar'),piece=key.endsWith('Piece')
 if(piece){
  // A cutter under sail on gold, a kedge on silver. A second, off-centre
  // strike around the beaded rim leaves a little of the old field showing.
  const gold=key==='goldPiece',face=gold?0xd99124:0x94a5b5,high=gold?0xffda7a:0xe9f3ff,low=gold?0x854111:0x424e5c
  disc(low,1,.135,0,0,0)
  disc(face,.975,.14,0,0,.025)
  ring(high,.955,.032,0,0,.083)
  ring(low,.777,.023,.014,-.014,.092)
  for(let j=0;j<36;j++){
   const a=PI*j/18
   disc(high,.038,.035,.86*cos(a),.86*sin(a),.102)
  }
  const stamp=(...points)=>{
   const path=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
   put(new T.ExtrudeGeometry(path,{depth:.024,bevelSize:.015,bevelThickness:.01,bevelSegments:1}),low,0,0,.094)
  }
  if(gold){
   stamp([-.6,-.19],[.56,-.19],[.34,-.4],[-.36,-.4])
   stamp([-.14,.48],[-.14,-.08],[-.55,-.08])
   stamp([.01,.53],[.03,-.08],[.48,-.08],[.32,.25])
   cord(high,.021,[-.44,-.47,.1],[-.23,-.51,.1],[.05,-.46,.1],[.34,-.5,.1])
  }else{
   ring(low,.128,.046,0,.46,.105)
   cord(low,.055,[0,.33,.11],[0,-.52,.11])
   cord(low,.051,[-.29,.18,.11],[.29,.18,.11])
   cord(low,.055,[-.5,-.12,.11],[-.32,-.39,.11],[0,-.53,.11],[.32,-.39,.11],[.5,-.12,.11])
   for(const s of [-1,1])stamp([s*.55,.01],[s*.32,-.14],[s*.54,-.24])
  }
  die(0,0,-.072,.48,face)
 }else if(bar){
  const gold=key==='goldBar',base=gold?0xe99b26:0xaabbce,edge=gold?0xffd56a:0xf0f3ff,ink=gold?0x824011:0x43526c
  const g=new RoundedBoxGeometry(2,1,.44,3,.07),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   p.setXYZ(i,x*(1-.21*(z+.22)),y*(1-.45*(z+.22)),z+.005*cos(11*x+4*y))
  }
  g.computeVertexNormals()
  put(g,base)
  die(-.22,0,.225,.27,ink)
  ring(edge,.29,.008,-.22,0,.225)
  for(let j=0;j<(gold?3:1);j++)put(new T.BoxGeometry(.045,.17,.012).rotateZ(-.28),ink,.33+.1*j,0,.225)
  for(let j=0;j<7;j++)put(new T.BoxGeometry(.024,.045,.012),edge,.25+.07*j,-.23,.225)
 }else{
  const hand=key==='coinPouch',pay=key==='captainPouch'
  const hue=hand?0xc19463:pay?0x73231f:0x14545e,trim=hand?0x774125:pay?0x361e19:0xd39837
  // Gather the rim about a double drawstring. The folds continue into the
  // hollow mouth so there is a dark lining even from high above.
  const profile=[[0,-.79],[.46,-.76],[.63,-.64],[.71,-.4],[.68,-.13],[.57,.14],[.36,.37],[.265,.46],[.28,.56],[.43,.77],[.385,.77],[.24,.56],[0,.43]]
  const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),64),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z)
   const f=1+(.045+.12*Math.max(0,y+.15))*cos(a*9+y)+.025*cos(5*a)
   p.setXYZ(i,x*f,y+Math.max(0,y-.54)*.25*cos(a*5),z*f*.84)
  }
  g.computeVertexNormals()
  put(g,hue)
  for(const y of [.46,.53])put(new T.TorusGeometry(.315,.04,7,32).rotateX(PI/2).scale(1,1,.87),hand?trim:twine,0,y)
  for(const s of [-1,1]){
   cord(hand?trim:twine,.028,[0,.51,.28],[s*.4,.63,.29],[s*.53,.47,.32],[s*.3,.39,.33],[0,.5,.32])
   cord(hand?trim:twine,.027,[0,.51,.31],[.16*s,.27,.47],[.21*s,.05,.58],[.27*s,-.13,.64])
   disc(hand?trim:brass,.056,.074,.27*s,-.13,.64)
  }
  if(hand){
   for(let j=0;j<7;j++)put(new T.BoxGeometry(.095,.024,.03).rotateZ(.6),twine,-.32+j*.1,-.46+.16*j*.1,.54+.05*sin(j*.55))
  }else if(pay){
   for(const s of [-1,1]){
    cord(trim,.064,[s*.25,.35,.23],[s*.43,.02,.39],[s*.48,-.38,.43],[s*.39,-.71,.34],[s*.32,-.77,-.05])
    for(let j=0;j<3;j++)disc(brass,.035,.055,s*.45,-.16-j*.15,.49)
   }
   disc(0x451512,.245,.08,0,-.32,.62)
   disc(brass,.215,.075,0,-.32,.67)
   die(0,-.32,.714,.16,0x76411b)
  }else{
   ring(brass,.145,.034,0,-.26,.65)
   disc(0xc33721,.125,.06,0,-.26,.65)
   die(0,-.26,.686,.098,0xffce6a)
  }
 }
 const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:bar||piece?.39:.76,metalness:bar||piece?.28:0}))
 mesh.geometry.scale(...Array(3).fill(piece?.046:bar?.086:key==='coinPouch'?.053:key==='pursePouch'?.074:.111))
 cache.set(key,mesh)
 return mesh.clone()
}
