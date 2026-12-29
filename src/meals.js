import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {dishes,ingredients} from '../shared/meals.js'

// Everything from the same kitchen. One mesh per serving, measured in metres.
const cache=new Map(),{sin,cos,PI}=Math
export const kitchenItem=k=>Object.hasOwn(ingredients,k)||Object.hasOwn(dishes,k)
export function mealModel(key){
 if(cache.has(key))return cache.get(key).clone()
 const parts=[],kind=dishes[key]?.look||key
 function put(geo,c,x,y,z,roll=0){
  const g=geo.index?geo.toNonIndexed():geo
  g.rotateZ(roll).translate(x,y,z)
  const color=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3)
  // Grain in the wooden bowl and browning across the crust. Use position
  // so shared edges retain the same colour.
  const pts=g.attributes.position
  for(let i=0;i<n;i++){
   const u=pts.getX(i),v=pts.getY(i),w=pts.getZ(i)
   const grain=.84+.11*sin(73*u+228*v+41*w)+.08*cos(197*w-391*v+33*u)
   a[3*i]=color.r*grain;a[3*i+1]=color.g*grain;a[3*i+2]=color.b*grain
  }
  g.setAttribute('color',new T.BufferAttribute(a,3));parts.push(g)
 }
 const oval=(c,x,y,z,w,h,d,t=0)=>put(new T.SphereGeometry(1,18,9).scale(w,h,d),c,x,y,z,t)
 const bowl=(c,y,r,s,h)=>put(new T.CylinderGeometry(r,s,h,32),c,0,y,0)
 const band=(c,y,r,t)=>put(new T.TorusGeometry(r,t,6,32).rotateX(PI/2),c,0,y,0)
 const oat=0xe2aa61,brown=0x9f5027,oak=0x793f27,cream=0xffde9b,berry=0x333f81
 const soup=['soup','pea','dark','cream','grunt','berries'].includes(kind)
 if(kind==='hide'||kind==='pelt'){
  const fur=kind==='pelt'
  for(let i=0;i<3;i++){
   const x=(i-1)*.067
   oval(fur?0x583b2d:0xab7040,x,.04,0,.049,.042,.145)
   oval(fur?0x9c7854:0xe6bc83,x,.04,.111,.039,.034,.025)
   oval(0x5e361e,x,.04,.129,.026,.021,.009)
  }
  for(const z of [-.06,.06])put(new T.BoxGeometry(.221,.09,.014),0x573523,0,.042,z)
 }else if(kind==='mug'){
  bowl(oak,.061,.049,.052,.122)
  for(const y of [.015,.094])band(0x898577,y,.052,.005)
  put(new T.TorusGeometry(.041,.009,8,24),brown,.053,.066,0)
  oval(cream,0,.122,0,.05,.012,.05)
  for(let i=0;i<12;i++)oval(0xf3e0ba,.035*cos(i),.127,.035*sin(i),.012,.009,.012)
 }else if(soup){
  const color={soup:0xa43c18,pea:0xb79e37,dark:0x602618,cream:0xe6bb85,grunt:0x60143a,berries:berry}[kind]
  bowl(oak,.04,.11,.063,.076);band(0xcc8037,.068,.104,.004);band(oat,.077,.109,.005)
  bowl(color,.078,.101,.1,.009)
  if(kind==='pea')for(let i=0;i<29;i++)oval(i%3?0xf4df77:0xbcc25d,.07*cos(i*2),.086,.061*sin(i),.009,.007,.009)
  if(kind==='dark')for(let i=0;i<7;i++)oval(0x67321e,.059*cos(i),.09,.05*sin(i*2),.025,.014,.021)
  for(let i=0;i<32;i++){
   const a=2.4*i,r=.015*Math.sqrt(i),x=cos(a)*r,z=sin(a)*r
   if(kind==='berries'||kind==='grunt')oval(i%2?berry:0x474673,x,.093-.17*r,z,.015,.015,.015)
   else put(new T.BoxGeometry(.018,.013,.016).rotateY(a),[0xce6820,kind==='cream'?cream:oak,0x758036,0xd3a658][i%4],x,.08,z,.18*cos(a))
  }
  if(kind==='grunt')for(let i=0;i<3;i++)oval(oat,.046*cos(i*2.1),.098,.046*sin(i*2.1),.031,.022,.031)
 }else{
  bowl(0x657473,.009,.121,.083,.017);band(0xc9ad78,.019,.119,.005)
  if(kind==='bread'||kind==='pie'){
   oval(brown,0,.049,0,.098,.041,.09);oval(oat,0,.065,0,.096,.03,.09)
   if(kind==='pie')for(let i=0;i<28;i++)oval(cream,.091*cos(i*PI/14),.066,.082*sin(i*PI/14),.013,.012,.013)
   for(const j of [-1,0,1])oval(0x7b3214,j*.035,.094-Math.abs(j)*.002,0,.006,.003,.028,-.07*j)
  }else if(kind==='cakes'){
   const meat=key==='pemmican'
   for(let i=0;i<3;i++){
    const x=(i-1)*.035,z=.032*cos(i*3.1)
    oval(meat?0x703022:oat,x,.037+.016*i,z,.069,.019,.047)
    for(let j=0;j<11;j++)oval(meat?berry:cream,x+.045*cos(j),.052+.016*i,z+.027*sin(j),.005,.004,.005)
   }
  }else if(kind==='trout'||kind==='smoked'){
   oval(kind==='smoked'?0x87421b:0xd58b44,.012,.046,0,.098,.029,.046)
   for(const a of [-1,1])oval(0xb26238,-.091,.044,a*.017,.035,.009,.017)
   oval(0x362926,.072,.068,.009,.007,.005,.007)
   if(key==='mapletrout')for(let i=0;i<3;i++)oval(0xffba45,.031*i-.02,.067,.039,.019,.007,.021)
   for(let i=0;i<5;i++)oval(0x62301a,i*.019-.044,.074-.001*(i-2)**2,0,.003,.003,.027)
  }else{
   oval(kind==='meat'?0xf0be90:0x763622,0,.046,0,.097,.035,.071)
   oval(kind==='meat'?0xb53432:0x7e301a,0,.055,0,.09,.034,.066)
   for(let i=-2;i<=2;i++)oval(kind==='meat'?0xe7947b:0x401f14,i*.025,.088-i*i*.0014,0,.004,.004,.034)
  }
  for(let i=0;i<5;i++)oval(0x6d8836,.025*i-.04,.038,.084,.013,.004,.008,.27)
 }
 const g=new T.Group(),m=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.74}))
 g.name=key;g.add(m);cache.set(key,g)
 return g.clone()
}

const pans=new Map()
export function pan(k){
 if(!pans.has(k)){
  const group=new T.Group(),iron=new T.MeshStandardMaterial({color:0x352d2b,metalness:.39,roughness:.52})
  const meal=mealModel(k)
  const handle=new T.Mesh(new T.CylinderGeometry(.018,.023,.53,12),iron)
  handle.position.set(0,.044,.4);handle.rotation.x=1.41
  group.add(meal.children[0],handle)
  group.children[0].scale.setScalar(1.54)
  for(let i=0;i<3;i++){
   const a=i*2*PI/3,leg=new T.Mesh(new T.CylinderGeometry(.014,.022,.55,8),iron)
   leg.position.set(.126*cos(a),-.26,.126*sin(a));group.add(leg)
  }
  pans.set(k,group)
 }
 const o=pans.get(k).clone()
 o.children[0].material=o.children[0].material.clone()
 return o
}
