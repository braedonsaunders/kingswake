import {Mason,oak,iron,soot,honey,brass,lime,sides} from './portsMason.js'
import {gun,shed,slip,slipHeight,keelJob} from '../shared/powderWork.js'

const red=0x92342a,whiteOak=0xc99860,bronze=0x967047
const {PI,abs,min,max}=Math

// The local origin of the stocks is at water level, midway down the slip.
function stocks(b,k){
 const y=z=>slipHeight(z+slip.z)
 if(!k){
  for(let z=-11;z<=11;z+=2){
   b.box('oak',z%3?oak:honey,0,y(z)+.12,z,6.64,.33,.5)
   b.box('oak',soot,0,y(z)+.45,z,1.4,.15,.5)
   for(const f of sides){
    b.beam('oak',oak,[f*3.21,y(z)+.44,z],[f*2.21,y(z)+2.1,z],.17,.22)
    b.box('oak',red,3.06*f,y(z)+.45,z,.45,.21,.51)
   }
  }
  for(const f of sides){
   for(let z=-14;z<=14;z+=3.5)b.round('oak',soot,f*5.84,y(z)-.25,z,.13,1.26)
   b.beam('oak',honey,[f*5.84,y(-14)+.94,-14],[f*5.84,y(14)+.94,14],.16,.12)
  }
 }else if(k===1){
  for(const f of sides)for(let z=-14;z<14;z+=3.5)
   b.cord([[f*5.84,y(z)+.63,z],[f*5.84,y(z+1.75)+.38,z+1.75],[f*5.84,y(z+3.5)+.63,z+3.5]],.03)
  for(const z of [-9.5,-.5,9.5]){
   b.box('oak',whiteOak,3.1,y(z),z,.25,1.18,.23)
   b.box('plain',red,3.1,y(z)+.93,z,.27,.26,.25)
   b.round('brass',brass,3.1,y(z)+1.18,z,.086,.19)
  }
 }
}
function carriage(b,k){
 if(!k){
  b.box('oak',soot,0,.36,0,1.46,.29,2.7)
  for(const f of sides){
   b.box('oak',red,.53*f,.55,-.2,.24,.56,2.12)
   b.box('oak',red,.53*f,.95,.19,.24,.34,1.17)
   for(const z of [-.92,.92]){
    const wheel=(x,y,r,c)=>b.tube('oak',c,[[x*f,.35,z],[y*f,.35,z]],r,16)
    wheel(.68,.94,.35,oak);wheel(.94,.96,.32,honey);wheel(.96,1,.1,iron)
    b.box('brass',bronze,.655*f,.57,z*.74,.03,.5,.11)
   }
  }
 }else if(k===1){
  b.cord([[.62,.78,0],[.98,.27,0],[1.4,.1,-.4],[1.59,.03,-1]],.025)
  for(const z of [-1.18,-.68,-.18])b.round('plain',iron,-.6,.65,z,.095,.07)
 }
}
function benchShelter(b,k){
 const {half:x,back,front}=shed,mid=(back+front)/2,depth=front-back
 // Plank roof with the low edge out over the quay. Leave both ends
 // open so a boat knee can be carried in at full length.
 if(!k){
  // The red pattern projects over a trestle at the caulker’s end.
  b.box('oak',oak,-1.36,-.08,0,.17,1.06,.36)
  b.box('oak',honey,-1.35,.87,0,.8,.18,.42)
  for(const z of [back,front]){
   const h=z===back?3.66:2.79
   for(const f of sides){
    b.box('oak',oak,x*f,-.18,z,.24,h+.18,.24)
    b.beam('oak',honey,[x*f,h-.91,z],[(x-.86)*f,h,z],.16,.16)
   }
   b.box('oak',soot,0,h-.16,z,x*2+.74,.2,.25)
  }
  const span=depth+.68
  b.box('oak',0x675243,0,3.255,mid,x*2+.88,.18,span,.86,null,null,span*.87/depth)
  for(let i=0;i<6;i++)b.box('oak',i%2?oak:honey,0,.12+i*.28,back,x*2,.26,.14)
 }else if(k===1){
  for(const f of sides){
   b.box('plain',red,x*f,.68,front,.254,.21,.254)
   b.box('brass',brass,x*f,.86,front,.26,.028,.26)
   for(const y of [1.81,2.48])b.box('oak',soot,f*2.36,y,back+.07,.16,.13,.4)
  }
  for(const y of [1.94,2.61])for(let i=0;i<2;i++)
   b.box('oak',i?oak:whiteOak,.12*i,y+.14*i,back+.21,5.68-i*.6,.135,.21)
  for(let i=-3;i<=3;i++)b.beam('oak',honey,[i,3.65,back],[i,2.78,front],.13,.22)
 }
}
export function workshopLot(b,p,k){
 if(p.work==='bench')benchShelter(b,k)
 if(p.work==='stocks')return stocks(b,k)
 if(p.work==='gun')return carriage(b,k)
 if(k>1)return
 if(p.work==='vat'){
  if(!k){
   b.round('brass',0xb36335,0,0,0,.58,.93,.66,22)
   b.round('plain',0x42878b,0,.93,0,.6,.012,.6,22)
  }else{
   for(const y of [.07,.79])b.round('plain',iron,0,y,0,.599+y*.09,.065,.607+y*.09,22)
   b.beam('oak',honey,[-.5,1.13,.43],[.49,.946,-.17],.056)
  }
 }else{
  if(!k){
   for(const x of [-.76,.76])for(const z of [-.42,.42])b.box('oak',oak,x,0,z,.19,.89,.18)
   b.box('oak',honey,0,.87,0,1.9,.18,1.18)
   if(p.work==='press'){
    for(const f of sides)b.box('oak',oak,f*.75,.93,0,.24,1.46,.32)
    b.box('oak',soot,0,2.11,0,1.93,.3,.36)
    b.round('brass',bronze,0,1.54,0,.125,1.27)
    b.box('oak',whiteOak,0,1.37,0,1.2,.19,.86)
    b.beam('oak',honey,[-1,2.65,0],[1,2.65,0],.09)
   }
  }else if(p.work==='press'){
   b.round('plain',soot,0,1.05,0,.35,.12)
   for(let y=1.6;y<2.6;y+=.084)b.round('plain',iron,0,y,0,.14,.035)
  }else{
   for(const i of [-1,1])b.box('oak',whiteOak,0,1.05,i*.31,1.68,.09,.26)
   b.box('oak',red,-.46,1.05,0,2.6,.09,.26)
   b.put('hammer',.15,1.15,.18,1)
  }
 }
}
function barrel(b){
 const tube=(z,end,r,c,r2=r)=>b.tube('brass',c,[[0,.061*z,z],[0,.061*end,end]],t=>r+t*(r2-r),24)
 tube(-1.38,1.95,.46,0x403e37,.29)
 for(const z of [-1.4,-1.21,-.35,.5,1.87])tube(z,z+.09,.43-.05*z,bronze)
 tube(1.95,2.11,.34,0x514d42,.4)
 tube(2.11,2.12,.38,bronze,.19)
 tube(2.12,2.121,.19,0x090807,0)
 tube(-1.4,-1.5,.48,iron,.12)
 tube(-1.5,-1.77,.17,bronze,.1)
 b.tube('brass',bronze,[[-.72,0,0],[.72,0,0]],.15,14)
}
// A rib cage built on the actual 25 m brig footprint. Each new length of
// deadwood, rib and plank takes its height from the walking surface.
function buildUp(b,k){
 const h=z=>slipHeight(slip.z+z)+.62
 if(k===1){
  b.beam('oak',whiteOak,[0,h(-11.5),-11.5],[0,h(11.5),11.5],.46,.43)
  for(const f of sides)b.beam('oak',oak,[0,h(f*11.3),f*11.3],[0,h(f*12.5)+4.5,f*12.5],.39,.36)
  return
 }
 const rib=(z,f,j)=>{
  const r=z/12.5,w=3.16*(1-Math.pow(abs(r),3.4)),lift=.88*r*r
  return [f*(.14+w*[0,.73,.95,1,.97][j]),h(z)+[.12,.65,1.65,2.85,3.74][j]+lift,z]
 }
 for(const f of sides)for(let i=-10;i<=10;i++){
  const z=i*1.25,at=j=>rib(z,f,j)
  if(k===2){
   for(let j=1;j<=4;j++)b.beam('oak',i%2?oak:whiteOak,at(j-1),at(j),.24,.26)
   if(i%2===0)b.beam('oak',honey,at(3),rib(z,-f,3),.2,.18)
  }else if(i<10){
   const next=j=>rib(z+1.25,f,j)
   for(let j=1;j<=4;j++){
    const a=at(j-1),c=at(j),d=next(j),e=next(j-1)
    b.face('oak',j===4?red:j===3?oak:soot,...(f>0?[a,c,d,e]:[e,d,c,a]))
   }
   b.beam('oak',honey,at(4),next(4),.24,.16)
   b.beam('plain',lime,at(3),next(3),.29,.14)
   const a=at(3),c=next(3)
   b.face('oak',i%2?honey:whiteOak,[0,a[1],z],[0,c[1],z+1.25],c,a)
  }
 }
 if(k===3)for(const z of [-5.5,2.6]){
  const y=h(z)+2.9
  b.round('oak',honey,0,y,z,.24,13,.1)
  b.beam('oak',oak,[-4,y+10,z],[4,y+10,z],.14)
  for(const f of sides)for(const t of [-1,1])b.cord([[0,y+12,z],[f*2.2,h(z+t*3)+3.64,z+t*3]],.029)
  b.box('plain',red,.68,y+12.34,z,1.36,.61,.025)
 }
}
export function slipWork(site,palette){
 function part(name,x,y,z,draw){
  const b=new Mason()
  draw(b)
  const o=b.finish(palette)
  o.name=name;o.position.set(x,y,z)
  site.root.add(o)
  return o
 }
 const tube=part('Proof gun',gun.x,gun.y+1.16,gun.z,barrel)
 const frames=[]
 return g=>{
  const {jobs}=g.p||{},rec=jobs?.open?.[keelJob]
  const n=rec?max(0,min(3,rec.s-4-(rec.b[0]||0))):jobs?.done?.[keelJob]?0:2
  for(let i=1;i<=3;i++){
   if(i<=n&&!frames[i])frames[i]=part('Brig '+i,slip.x,0,slip.z,b=>buildUp(b,i))
   if(frames[i])frames[i].visible=i<=n
  }
  const shot=g.w.fleet.events.findLast(e=>e.proof&&e.kind==='gun')
  const t=shot?g.w.time-shot.t:1
  tube.position.z=gun.z-(t>=0&&t<.8?.59*(1-t/.8)**2:0)
 }
}

// Small work goes through the game's existing sight, grip and release controls.
export const yardVerbs={wetCake:'Take the dipper.',pressCake:'Turn the screw.',keelPins:'Drive the pins.'}
export const yardPatterns={
 wetCake({part,spot}){
  part(b=>{
   b.round('brass',bronze,-.24,0,0,.16,.16)
   b.round('plain',0x568e94,-.24,.16,0,.145,.01)
   b.round('oak',oak,.21,0,0,.188,.055)
   b.round('plain',0x625f5d,.21,.055,0,.151,.03)
  })
  const cup=part(b=>{
   b.round('brass',brass,0,0,0,.079,.092)
   b.round('plain',0x78b0ba,0,.092,0,.071,.004)
   b.box('oak',honey,0,.06,.117,.04,.03,.2)
  },-.24,.16)
  const wet=part(b=>b.round('plain',0x272b30,0,0,0,.149,.008),.21,.086)
  wet.visible=false
  spot(-.24,.22,0,'Lift the dipper');spot(.21,.08,0,'Wet the cake')
  return {hint:['Take the dipper on the left.','Tip it onto the grey cake.'],result:'The dust settles.',move(n,k){
   cup.position.set(-.24+.34*k(0),.89+.24*k(0),0)
   cup.rotation.z=-1.53*k(1);wet.visible=k(1)>.52
  }}
 },
 pressCake({part,spot}){
  part(b=>{
   for(const f of sides)b.box('oak',oak,f*.25,0,0,.071,.32,.14)
   b.box('oak',honey,0,.27,0,.63,.065,.18)
   b.round('plain',iron,0,0,0,.177,.058)
  })
  const screw=part(b=>{
   b.round('brass',bronze,0,.04,0,.036,.42)
   b.round('oak',honey,0,0,0,.17,.05)
   b.box('oak',red,0,.41,0,.63,.042,.04)
   for(const f of sides)b.round('brass',brass,f*.284,.39,0,.04,.09)
  },0,.17)
  spot(-.28,.6,0,'Turn the left handle');spot(.28,.54,0,'Press home')
  return {hint:['Take the left end of the red bar.','Now take the right.'],result:'A firm cake. Silt lifts it out.',move(n,k){
   const half=k(0)+k(1)
   screw.rotation.y=half*PI;screw.position.y=.9-half*.055
  }}
 },
 keelPins({part,spot}){
  part(b=>{
   b.box('oak',whiteOak,0,0,0,.85,.135,.27)
   b.box('oak',oak,0,.135,0,.33,.063,.45)
   for(const x of [-.27,0,.27])b.round('plain',soot,x,x?.135:.198,0,.056,.012)
  })
  const pins=[0,-.27,.27].map(x=>{
   const y=x?.14:.2
   spot(x,y+.146,0,x?'Seat the oak pin':'Set the brass pin')
   return part(b=>{
    b.round('oak',oak,0,0,0,.038,.154)
    b.round(x?'oak':'brass',x?honey:brass,0,.154,0,.047,.024)
   },x,y)
  })
  return {hint:['Start with the brass pin in the middle.','Drive the left pin.','Finish on the right.'],result:'Flush with the oak.',move(n,k){
   pins.forEach((o,i)=>{o.position.y=(i?.87:.93)-k(i)*.15})
  }}
 }
}
