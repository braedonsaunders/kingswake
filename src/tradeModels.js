import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const cache=new Map(),{cos,sin,PI}=Math
// A sample off the top of the crate. Bind the goods as they travel.
export function sample(k){
 if(cache.has(k))return cache.get(k).clone()
 const parts=[]
 function put(shape,tint,x=0,y=0,z=0){
  const g=shape.index?shape.toNonIndexed():shape,c=new T.Color(tint)
  g.translate(x,y,z)
  const p=g.attributes.position,a=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
   const m=.94+.08*sin(193*p.getX(i)+257*p.getY(i)-106*p.getZ(i))
   a.set([c.r*m,c.g*m,c.b*m],3*i)
  }
  g.setAttribute('color',new T.BufferAttribute(a,3))
  parts.push(g)
 }
 const brass=0xe3ac52,gold=0xffda79,wood=0x774328,cord=0xd4ae73,black=0x262126
 const ring=(r,t,c,x,y,z)=>put(new T.TorusGeometry(r,t,7,36),c,x,y,z)
 const cyl=(r,h,c,x,y,z)=>put(new T.CylinderGeometry(r,r,h,24),c,x,y,z)
 const disc=(r,h,c,x,y,z)=>put(new T.CylinderGeometry(r,r,h,36).rotateX(PI/2),c,x,y,z)
 function line(points,c,r){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  put(new T.TubeGeometry(curve,points.length*3,r,6),c)
 }
 if(k==='lampwick'){
  for(let i=0;i<3;i++){
   const x=(i-1)*.37
   cyl(.08,1.7,wood,x,0,0)
   for(const f of [-1,1])cyl(.19,.08,wood,x,f*.7,0)
   const braid=[]
   for(let n=0;n<=300;n++)braid.push([x+.147*sin(n*.38),-.64+n*.00422,.147*cos(n*.38)])
   line(braid,i===1?0xceb47e:0xf3e2bb,.044)
  }
  for(const y of [-.16,0,.16])line([[-.54,y,0],[-.42,y,.18],[.42,y,.18],[.54,y,0],[.42,y,-.18],[-.42,y,-.18],[-.54,y,0]],0x39736d,.05)
 }else if(k==='blueSalt'){
  const profile=[[0,-.62],[.4,-.62],[.58,-.3],[.53,.15],[.44,.25],[.53,.42],[.49,.44],[.4,.28],[0,.28]]
  put(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),36),0x976230)
  for(const y of [.2,.27])put(new T.TorusGeometry(.48,.045,6,36).rotateX(PI/2),cord,0,y)
  for(let i=0;i<70;i++){
   const r=.39*Math.sqrt(i/70)
   put(new T.IcosahedronGeometry(.11).rotateZ(i*.51),[0x429bba,0x87c9db,0xd3eff6][i%3],r*sin(2.4*i),.58-.21*(r/.39)**2,r*cos(2.4*i))
  }
 }else if(k==='lookingGlass'||k==='nightGlass'){
  const dark=k==='nightGlass'
  if(!dark){
   cyl(.086,.94,wood,0,-.65,0)
   for(const y of [-.48,-.88,-.94,-1.12])cyl(.12,.056,brass,0,y,0)
  }
  disc(.69,.18,wood,0,.23,0)
  disc(.59,.05,dark?0x12223d:0xb2d9df,0,.23,.09)
  for(const r of [.58,.67])ring(r,.04,brass,0,.23,.11)
  for(let i=0;i<20;i++)disc(.025,.035,gold,.62*sin(i*PI/10),.23+.62*cos(i*PI/10),.146)
  for(const x of [0,.12])put(new T.BoxGeometry(x?.035:.09,.86,.01).rotateZ(-.59),dark?0x4b6591:0xeafafa,x,.23,.12)
  if(dark)for(const x of [-.72,.72])ring(.15,.042,black,x,.23,0)
 }else if(k==='redWax'){
  for(let i=-1;i<=1;i++){
   const x=i*.37
   put(new RoundedBoxGeometry(.36,1.55,.34,2,.07),i?0xa62116:0xcd3521,x,.06*i)
   for(const y of [-.45,.45])put(new T.BoxGeometry(.37,.19,.35),cord,x,y)
   disc(.128,.04,0x741119,x,0,.18);ring(.13,.017,brass,x,0,.204)
   line([[x-.08,.045,.21],[x-.05,-.04,.21],[x+.05,-.04,.21],[x+.08,.045,.21]],gold,.014)
   cyl(.014,.1,gold,x,.013,.21)
  }
 }else if(k==='hornInk'){
  const profile=[[0,-.65],[.17,-.63],[.4,-.4],[.45,.04],[.33,.24],[.22,.28],[.22,.5],[0,.5]]
  put(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),32),0x2a3341)
  cyl(.167,.16,wood,0,.55,0)
  for(const y of [.32,.47])cyl(.24,.046,brass,0,y,0)
  line([[-.38,.13,0],[-.66,.46,0],[-.73,.75,0],[-.5,.88,0],[.16,.54,0]],cord,.031)
  disc(.194,.078,brass,0,-.06,.443);ring(.14,.017,black,0,-.06,.49)
  put(new T.SphereGeometry(.078,12,12).scale(1,1.36,.5),black,0,-.06,.48)
 }
 const g=mergeGeometries(parts)
 g.scale(.127,.127,.127)
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:k.endsWith('Glass')?.26:.68}))
 cache.set(k,m)
 return m.clone()
}
