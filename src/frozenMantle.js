import {FrontSide} from 'three/webgpu'
import {Mason} from './portsMason.js'
import {burning} from './flames.js'

const {sin,cos,PI}=Math
const bronze=0x594634,iron=0x293944,ice=0xbbe2ee
// Broken hexagonal ice with a thick, dark root. The longest growths
// continue past the broken points of the old bronze circlet.
function crystal(b,x,y,z,h,r,bend){
 const at=(i,j)=>{
  const a=i*PI/3,k=r*[.88,1,.48,.025][j],t=[0,.26,.78,1][j]
  return [x+k*sin(a)+t*r*.29,y+h*(t+(j===2?.087*cos(a):0)),z+k*cos(a)+t*bend]
 }
 for(let i=0;i<6;i++)for(let j=0;j<3;j++){
  const c=[0x2c4d62,i%2?0x5d9bb0:0x95c7cf,0xe7fbff][j]
  const a=at(i,j),d=at(i+1,j),e=at(i+1,j+1),f=at(i,j+1)
  if(h>0)b.face('plain',c,a,d,e,f)
  else b.face('plain',c,f,e,d,a)
 }
}
function crown(){
 const m=new Mason()
 for(let i=0;i<32;i++){
  const a=i*PI/16,b=m.at(0,.007,-.032,a)
  const h=(i%4===0?.28:i%2?.071:.14)+.053*sin(i*21)
  crystal(b,0,.171,-.092,h,.019+.067*h,-.047-h*.24)
  if(i%4===0)crystal(b,-.037,.24,-.148,h*.44,.015,-.066)
  const rim=(j,y,r)=>[.78*sin(j*PI/16)*r,y+.01,-.032-.88*cos(j*PI/16)*r]
  b.round('brass',bronze,0,.171,-.117,.009,.013,.009,7)
  for(const y of [.147,.191])m.tube('brass',bronze,[rim(i,y,.13),rim(i+1,y,.13)],.007,6)
  m.face('plain',iron,rim(i,.147,.128),rim(i,.191,.128),rim(i+1,.191,.128),rim(i+1,.147,.128))
 }
 // A film over the actual brow, cheek and strands of the beard.
 // Its depth falls away in the eye socket and at the edge of the nose.
 const rows=[
  [-.034,.09,.055,.116],[.006,.15,.067,.113],[.042,.19,.079,.099],
  [.063,.29,.084,.087],[.083,.17,.087,.079],[.104,.16,.092,.071],
  [.12,.07,.09,.064],[.135,.11,.089,.063],[.144,.04,.091,.065],
  [.157,-.16,.093,.067],[.173,-.07,.092,.064],[.19,-.21,.092,.059]]
 const film=(i,j,lift=0)=>{
  const [y,start,r,z]=rows[j],a=start+(1.69-start)*i/18
  const k=r+lift+.0013*cos(i*17+j*27)-.019*(i/18)**2
  return [k*sin(a),y+.0022*sin(i*27+j*13),-z-k*cos(a)]
 }
 for(let i=0;i<18;i++)for(let j=0;j<rows.length-1;j++){
  const c=j<3?0xabdfef:j>7?0x96d6ef:0x6abedb
  m.face('glass',c,film(i,j),film(i,j+1),film(i+1,j+1),film(i+1,j),.87+.13*sin(i*6+j*4))
 }
 // Hairline fractures propagate down from three teeth of the crown.
 function fissure(start,path,r){
  const points=path.map((i,j)=>film(i,start-j,.0008))
  m.tube('plain',ice,points,t=>r*(1-.94*t),4)
 }
 fissure(11,[3,4,2,2.6,1.2,2,4,3],.00113)
 fissure(11,[8,7,8,6,6.7,6.5,5.1,7,6.2,8,7.5],.00135)
 fissure(9,[8,10.3,11,14],.0008)
 fissure(5,[4.6,3.45,4.4,2,3.2,2.5],.00107)
 fissure(6,[6.5,5,3.1,3.6],.00074)
 fissure(11,[14,13,14,13,15,12,14,13,14,13,12],.0014)
 fissure(6,[12,10,9,6.7,5,6],.00081)
 for(let i=0;i<7;i++){
  const [x,y,z]=film(1.6+i*1.65,1)
  crystal(m,x,y,z,-.024-.021*cos(i*17),.004,-.009)
 }
 // The iris is seen through the skin of ice. Leave the lids, whites
 // and the socket to the same fitted head that shows on his warm side.
 m.round('fire',0x72d8fa,.0306,.1354,-.146,.0051,.0044,.0026,13)
 m.round('plain',0x23556b,.0306,.1354,-.1492,.0023,.0024,.0012,11)
 m.round('fire',0xccffff,.0289,.1371,-.149,.0011,.0011,.0009,7)
 return m
}
function cloak(){
 const m=new Mason()
 // The hem is heavier and spreads wider than the collar, with a
 // sewn border and an irregular fringe of ice dragged behind the boots.
 const hem=(i,j)=>{
  const t=j/14,a=(i/64-.5)*3.74
  const fold=.021*cos(a*21)+.012*sin(a*13+t*5)
  const r=.286+t*.105+fold
  return [r*sin(a),.379-t*(1.21+.052*cos(a*8)+.032*sin(a*31)),(.18+.19*t+fold)*cos(a)+.052+.11*t]
 }
 for(let i=0;i<64;i++){
  for(let j=0;j<14;j++){
   const a=hem(i,j),b=hem(i+1,j),c=hem(i+1,j+1),d=hem(i,j+1)
   const border=i<2||i>=62||j===12
   m.face('canvas',border?0x926039:j===13?0x527581:0x172e3e,a,d,c,b)
   m.face('canvas',border?0x886144:0x491a1e,a,b,c,d)
  }
  const [x,y,z]=hem(i,14)
  crystal(m,x,y+.045,z,-.142-.073*sin(i*84),.018,.012)
 }
 for(let i=0;i<52;i++){
  const a=i*PI/26,b=m.at(.335*sin(a),.338+.028*cos(a)+.018*sin(i*41),.216*cos(a),a+.29*sin(i*42))
  const frost=.044*sin(i*54)
  b.tube('canvas',0x354554,[[0,.041,-.13],[0,.021,-.032],[0,-.082,.008],[.014,-.147+frost,.034]],t=>.074-.069*t,7)
  for(let j=0;j<3;j++){
   const u=sin(j*7+i*71)
   b.tube('plain',i%4===0?0x50657a:j%2?0x7893a1:0xb3c7cf,[[.022*u,.088,-.12],[.018*u,.058+.033*u,-.023],[.044*u,.014,.048],[.066*u,frost-.086+.093*u,.088]],t=>.031-.03*t,6)
  }
  if(i%2===0)crystal(b,.027,.012,.026,-.15+frost,.023,.029)
 }
 for(const k of [-1,1]){
  const stud=(mat,c,r,z)=>m.tube(mat,c,[[k*.198,.316,z+.03],[k*.198,.316,z]],r,16)
  stud('brass',bronze,.064,-.269)
  stud('plain',iron,.049,-.281)
  stud('brass',bronze,.019,-.297)
  for(let j=0;j<8;j++){
   const a=j*PI/4
   m.round('brass',bronze,k*.198+.036*cos(a),.316+.036*sin(a),-.282,.006,.009,.008,7)
  }
 }
 for(let i=0;i<25;i++){
  const u=i/12-1
  m.at(.19*u,.218+.095*u*u,-.274,i%2*.94).tube('brass',bronze,
   Array.from({length:9},(_,j)=>[.014*cos(j*PI/4),.009*sin(j*PI/4),0]),.0037,4)
 }
 return m
}
export function frozenMantle(a,palette){
 // The ice on the cheek is a skin. It only has an outside.
 const glass=palette.glass.clone()
 glass.side=FrontSide;glass.opacity=.46;glass.roughness=.21
 a.bones.head.add(crown().finish({...palette,glass}))
 a.bones.chest.add(cloak().finish(palette))
 a.group.add(burning([['smoke',-.34,1.39,0,.38,-1],['smoke',.33,1.39,.04,.4,-1],['smoke',0,.64,.27,.5,-1]]))
}
