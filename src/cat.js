import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// A long back between two independently moving pairs of legs. Sitting,
// the weight goes right down onto the hocks and the forepaws stay put.
const {sin,cos,PI,abs,max,min}=Math
const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,side:T.DoubleSide})
const coats=[[0xbb6227,0x713412],[0x807469,0x372c25],[0x303039,0x151417],[0xe3c199,0x9f784d]]
const cream=0xf8edda,ink=0x1f1715,pink=0xd2786b
const models=new Map()
function model(key){
 if(models.has(key))return models.get(key)
 const [fur,stripe]=coats[key],parts=[],geos={}
 function add(g,c){
  const a=g.attributes.position,v=new Float32Array(a.count*3),col=new T.Color()
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
   col.setHex(typeof c==='function'?c(x,y,z):c).multiplyScalar(.95+.07*sin(674*x+419*y+174*z)).toArray(v,3*i)
  }
  g.setAttribute('color',new T.BufferAttribute(v,3));g.deleteAttribute('uv')
  parts.push(g)
 }
 const oval=(x,y,z,w,h,d,c,pitch=0,roll=0,n=16)=>add(new T.SphereGeometry(1,n,12).scale(w,h,d).rotateX(pitch).rotateZ(roll).translate(x,y,z),c)
 const finish=name=>{geos[name]=mergeGeometries(parts);parts.length=0}
 const back=(x,y,z)=>y<-.044&&z<-.03?cream:sin(103*z+6*sin(24*x)-9*y)> .52&&y>-.026?stripe:fur
 oval(0,0,0,.084,.092,.203,back,0,0,32)
 oval(0,.018,-.134,.079,.108,.098,back,.34)
 oval(0,.059,-.169,.067,.102,.067,(x,y,z)=>z<-.19?cream:fur,-.48)
 finish('body')
 oval(0,0,0,.076,.067,.069,(x,y,z)=>y<-.023?cream:y>.021&&cos(212*x-y*26)>.19||z<-.031&&abs(x)>.05&&sin(y*300)>0?stripe:fur,0,0,30)
 for(const f of [-1,1]){
  // Curved ears with a dark rim and a smaller, warm inner surface.
  const ear=(n,c,z)=>add(new T.ConeGeometry(.038*n,.084*n,10).scale(1,1,.57).rotateZ(-f*.28).translate(f*.052,.067,z),c)
  ear(1,stripe,.004);ear(.78,key===2?0x985459:0xc88172,-.005)
  oval(f*.031,.002,-.057,.017,.014,.009,ink,0,f*.28)
  oval(f*.031,.002,-.06,.014,.011,.008,key%2?0xe9b653:0x99bd65,0,f*.28)
  oval(f*.03,.002,-.068,.0036,.011,.0026,0x111312)
  oval(f*.028,.007,-.07,.0025,.0025,.002,0xffffff)
  oval(f*.016,-.023,-.065,.023,.018,.02,cream)
  for(let i=0;i<4;i++){
   const y=-.016-i*.004
   add(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(f*.023,y,-.083),new T.Vector3(f*.065,y+.009,-.096),new T.Vector3(f*(.102+i*.004),y+.011-i*.009,-.092)),5,.00072,4),0xe1d6c4)
  }
 }
 oval(0,-.015,-.083,.011,.006,.006,pink)
 finish('head')
 for(const fore of [true,false]){
  oval(0,-.05,fore?0:-.013,fore?.027:.043,fore?.073:.082,fore?.033:.062,(x,y)=>sin(130*y)>.52?stripe:fur,fore?.15:.41)
  oval(0,-.144,0,.019,.076,.021,(x,y)=>y<-.165?cream:fur,fore?-.1:.16)
  oval(0,-.207,-.014,.024,.018,.037,cream)
  for(let i=-1;i<=1;i++)oval(i*.012,-.211,-.039,.01,.012,.014,cream)
  finish(fore?'front':'hind')
 }
 const curve=new T.CatmullRomCurve3([[0,0,0],[0,.04,.093],[0,.16,.147],[0,.267,.135],[0,.32,.085],[0,.31,.041]].map(p=>new T.Vector3(...p)))
 add(new T.TubeGeometry(curve,42,.019,10),(x,y,z)=>y>.29||sin(y*90+z*30)>.34?stripe:fur)
 oval(0,.31,.041,.019,.019,.019,stripe)
 finish('tail')
 models.set(key,geos);return geos
}
export function makeCat(key){
 const group=new T.Group(),geo=model(key)
 const part=name=>{const m=new T.Mesh(geo[name],skin);m.castShadow=m.receiveShadow=true;group.add(m);return m}
 const body=part('body'),head=part('head'),tail=part('tail'),legs=[part('front'),part('front'),part('hind'),part('hind')]
 group.name='Town cat'
 function pose(t,sit,walk,stroke,wash,turn){
  const stride=t*12,lick=.5+.5*sin(t*5.2),bob=.006*cos(stride*2)*walk+.002*sin(t*3)
  body.position.set(0,.225-.052*sit+bob,.008*sit);body.rotation.x=.64*sit
  head.position.set(.027*wash,.335+.011*sit+bob-(.058+.026*lick)*wash+.018*stroke,-.216+.098*sit)
  head.rotation.set(-.12+stroke*.56-wash*(.54+.31*lick),turn,.07*sin(2*t)+stroke*.19+wash*.16)
  tail.position.set(0,.232-.146*sit,.16-.035*sit)
  tail.rotation.set(.18*walk,.3*sin(t*1.57)+sit*.89,.17*cos(2*t)+.31*stroke-1.61*sit,'YXZ')
  for(let i=0;i<4;i++){
   const m=legs[i],f=i%2?1:-1,fore=i<2,step=(i===0||i===3?1:-1)*walk
   const paw=i===1?wash:0
   m.position.set(f*(fore?.043:.057),.225-(fore?0:.106*sit)+.028*max(0,sin(stride)*step)+.012*paw,fore?-.132+.067*sit:.135-.047*sit)
   m.rotation.x=cos(stride)*step*.42+(fore?0:.68*sit)+1.67*paw
   m.scale.y=fore?1-.46*paw:1-.43*sit
  }
 }
 return {group,pose}
}
