import {FrontSide} from 'three/webgpu'
import {Mason} from './portsMason.js'
import {burning} from './flames.js'

const {sin,cos,PI}=Math
const gold=0xc08d4d,iron=0x293944,ice=0xbbe2ee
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
  b.round('brass',gold,0,.171,-.117,.009,.013,.009,7)
  for(const y of [.147,.191])m.tube('brass',gold,[rim(i,y,.13),rim(i+1,y,.13)],.007,6)
  m.face('plain',iron,rim(i,.147,.128),rim(i,.191,.128),rim(i+1,.191,.128),rim(i+1,.147,.128))
 }
 // Cleft from the temple through the jaw. A clear skin over a
 // dark socket, threaded with white fractures shining from inside.
 const mask=(i,j,lift=0)=>{
  const cleft=[-.17,.04,.29,.08,-.085,.02,-.24,-.17][j]
  const a=.125*i+cleft*(1-i/12)
  const r=[.065,.082,.091,.095,.097,.103,.102,.104][j]+lift+.002*cos(i*7+j*4)
  return [r*sin(a),[-.012,.028,.065,.107,.131,.139,.15,.172][j]+.004*cos(i*5+j),-r*cos(a)-.054]
 }
 for(let i=0;i<12;i++)for(let j=0;j<7;j++){
  const face=(mat,c,r)=>m.face(mat,c,mask(i,j,r),mask(i,j+1,r),mask(i+1,j+1,r),mask(i+1,j,r),.89+.11*cos(i*12+j*7))
  face('plain',j===3&&i<6?0x143744:[0x46798e,0x6498a6,0x45788e,0x205568,0x82afbe,0x4f8594,0x567384][j],0)
  face('glass',0xc7f6ff,.008)
  if(i===0)m.tube('plain',ice,[mask(i,j,.006),mask(i,j+1,.006)],.0022,5)
  if((i+j*7)%11===2)m.tube('plain',ice,[mask(i,j,.009),mask(i+1,j+1,.009)],.0016,4)
 }
 for(const [i,j,dx] of [[3,4,1],[6,2,-1],[4,1,1],[7,6,-1]]){
  const p=mask(i,j,.009)
  m.tube('plain',0xd6faff,[p,mask(i+dx,j+1,.01),mask(i+dx*3,j+1,.01)],t=>.0019-.0016*t,4)
  m.tube('plain',0x93d4e9,[p,mask(i+dx,j-1,.009)],.001,4)
 }
 m.round('fire',0x45ebff,.036,.124,-.146,.015,.012,.013,10)
 for(let i=0;i<8;i++){
  const [x,y,z]=mask(i,1,.006)
  crystal(m,x,y,z,-.075-.06*cos(i*17),.012,-.021)
 }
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
  stud('brass',gold,.064,-.269)
  stud('plain',iron,.049,-.281)
  stud('brass',gold,.019,-.297)
  for(let j=0;j<8;j++){
   const a=j*PI/4
   m.round('brass',gold,k*.198+.036*cos(a),.316+.036*sin(a),-.282,.006,.009,.008,7)
  }
 }
 for(let i=0;i<25;i++){
  const u=i/12-1
  m.at(.19*u,.218+.095*u*u,-.274,i%2*.94).tube('brass',gold,
   Array.from({length:9},(_,j)=>[.014*cos(j*PI/4),.009*sin(j*PI/4),0]),.0037,4)
 }
 return m
}
export function frozenMantle(a,palette){
 // The ice on the cheek is a skin. It only has an outside.
 const glass=palette.glass.clone()
 glass.side=FrontSide
 a.bones.head.add(crown().finish({...palette,glass}))
 a.bones.chest.add(cloak().finish(palette))
 a.group.add(burning([['smoke',-.34,1.39,0,.38,-1],['smoke',.33,1.39,.04,.4,-1],['smoke',0,.64,.27,.5,-1]]))
}
