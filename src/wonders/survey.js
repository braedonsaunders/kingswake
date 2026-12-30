import {sides,brass} from '../portsMason.js'

const {sin,cos,floor}=Math,cream=0xffedcb,red=0xb93322
// Four metre soundings along the north bank, centred at (-13240,-5332).
const shore=[-8,-2,2,6,6,4,2,1,1,2,3]
export function survey(m,far,kit){
 const ground=(x,z)=>{
  const [u,,v]=m.point(x,0,z)
  return kit?kit.ground(u,v)-m.y:0
 }
 for(let i=-5;i<=5;i++)for(let j=-2;j<=2;j++){
  const x=i*4,z=j*4,y=ground(x,z),end=Math.abs(i)===5||Math.abs(j)===2
  if(end){
   m.round('plain',cream,x,y-.27,z,.06,1.92)
   m.round('plain',red,x,y+.98,z,.063,.44)
   m.round('plain',red,x,y+1.57,z,.064,.14)
   if(!(i%2)){
    const points=[[x,y+1.69,z],[x,y+1.32,z],[x+.74,y+1.39,z+.15]]
    m.face('plain',red,...points)
    m.face('plain',red,...points.reverse())
   }
  }else if(!far){
   m.box('plain',0x75492d,x,y-.19,z,.08,.49,.08)
   m.round('plain',brass,x,y+.3,z,.034,.03)
  }
  if(far)continue
  const cord=(a,b,c,h)=>m.beam('plain',c,[x,y+h,z],[a,ground(a,b)+h,b],.024)
  if(i<5)cord(x+4,z,cream,.164)
  if(j<2)cord(x,z,red,.184)
 }
 if(far)return
 for(let i=0;i<200;i++){
  const x=i*.2-20,j=floor(i/20),z=shore[j]+(shore[j+1]-shore[j])*(i%20)/20+.055*sin(i*27)
  const r=.123+.023*sin(8*i)
  m.facets('rock',[0xa0a39a,0x777876,0xc7c2aa,0xdfded3][i%4],x,ground(x,z)-.038,z,r,.138+.044*sin(i),r*.68,6)
  if(i%2===0)m.facets('plain',0x558c97,x,ground(x,z+.33),z+.33,.113,.048,.088,5)
 }
 const b=m.at(4,ground(4,4),4)
 for(let i=0;i<3;i++){
  const a=i*2.094
  b.beam('plain',0xaa6b30,[sin(a)*.75,-.05,cos(a)*.75],[0,1.5,0],.072)
 }
 b.round('brass',brass,0,1.43,0,.23,.114)
 b.round('brass',brass,0,1.54,0,.072,.24)
 b.beam('brass',brass,[0,1.8,-.48],[0,1.8,.49],.13)
 b.box('plain',0x223d43,0,1.725,.5,.15,.15,.045)
}

export function cliff(m,far){
 // The light catches the split edges of each ledge.
 for(let i=-6;i<=6;i++){
  const x=i*2.25,z=.065*x*x,h=15+sin(i*8)*1.6+2*cos(i*3.4)
  let base=-2
  const ring=(j,y)=>Array.from({length:8},(_,k)=>{
   const a=k*Math.PI/4+.09*sin(k*4+i),r=2.69-.15*j+.26*sin(i*7+k*6.7+j*2)
   return [x+r*sin(a)+.18*sin(j*6+i),y+.49*sin(i*2+k*4.8+j),z+r*cos(a)-j*.52]
  })
  let low=ring(0,base)
  for(let j=0;j<5;j++){
   base+=h/5+.52*cos(i*13+j*8)
   const high=ring(j+1,base)
   for(let k=0;k<8;k++){
    const n=(k+1)%8,c=[0x746f68,0x888582,0x9c938b,0x817a71][(i+j+k+8)%4]
    m.face('rock',c,low[k],low[n],high[k])
    m.face('rock',c,high[k],low[n],high[n])
    if(j===4)m.face('rock',0x77754f,high[k],high[n],[x,base,z-2.5])
   }
   if(!far&&sin(i*5+j*8)>.37){
    const [u,v,w]=high[0]
    m.facets('rock',0x716e55,u,v-.61,w-.39,.97,.65,.65,6)
   }
   low=high
  }
  if(i%3)continue
  for(let j=0;j<5;j++)m.facets('plain',0x294f43,x,base+j*.58,z-2,1.38-.204*j,2.08,.02,7)
 }
 for(const f of sides)for(let i=0;i<12;i++)m.facets('rock',0x87837c,f*(7+.67*i),-.55,7+i*.64,1.68+.23*cos(i),1.62+.58*sin(i),.56+.31*sin(i*7),6)
}
