import {Mason,oak,iron,soot,honey,brass,lime,sides} from './portsMason.js'
import {roof} from './portsStreet.js'
import {waterGlass} from './powderStreet.js'
import {powderMill} from './portsPowder.js'
import {shop} from './carriages.js'
import {skiff} from './runnerSkiff.js'
import {rigs} from '../shared/iceFleet.js'
import {gun,outrigger,shed,slip,slipHeight,keelJob} from '../shared/powderWork.js'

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
// Open to the landing, louvred on the lake side. The last small pair
// stays on the cord where both the miller and her father can see it.
function millRoom(b,p,k){
 powderMill(b,p,k)
 if(k===2)return
 if(!k){
  roof(b,4.35,14,10,2.1,0x39494d)
  for(const f of sides){
   for(const z of [-4.85,0,4.85])b.box('oak',soot,6.85*f,0,z,.32,4.38,.32)
   for(let i=0;i<13;i++){
    const y=i*.32,c=i%4===0?0x845f41:0x986e4c
    // Daylight on the two benches, with a solid sill behind each.
    if(i<4||i>8)b.box('oak',c,f*6.85,y,0,.22,.318,9.8)
    else for(const z of [-3.8,3.8])b.box('oak',c,f*6.85,y,z,.22,.318,2.27)
    b.box('oak',c,4.5*f,y,4.85,5,.318,.24)
   }
   b.box('oak',soot,2*f,0,4.85,.32,4.34,.34)
   b.beam('oak',honey,[f*2,2.74,4.85],[f*3.33,4.1,4.85],.23)
   b.box('oak',red,4.42*f,.78,4.85,5.1,.23,.28)
  }
  for(const z of [-4.85,0,4.85]){
   b.box('oak',soot,0,4.08,z,14,.3,.35)
   for(const f of sides)b.beam('oak',oak,[0,6.25,z],[7*f,4.27,z],.23)
  }
  for(let j=0;j<13;j++)b.box('oak',oak,0,j*.32,-4.85,14,.25,.26)
  for(const f of sides)waterGlass(b,f*2.54,3.58,5.24)
 }else for(const f of sides){
  for(let i=-2;i<3;i++)b.box('oak',honey,6.85*f,1.26,i*1.18,.18,1.63,.1)
  for(const z of [-4.85,0,4.85])b.beam('oak',oak,[f*6.85,2.98,z],[f*5.45,4.22,z],.16)
  b.box('oak',oak,f*4.4,2.28,5.15,4.2,.14,.49)
  waterGlass(b,f*4,4.07,0)
 }
 if(k)return
 // The last pair hangs over the door, visible from the mill walk.
 b.cord([[-2,3.41,5.04],[0,3.13,5.04],[2,3.41,5.04]],.026)
 for(let i=0;i<8;i++)b.round('oak',honey,2.77+i*.47,2.4,5.19,.04,.14)
 for(const f of sides){
  const m=b.at(f*.145,2.7,5.04,f*.13)
  m.round('oak',0xc36c3e,0,.031,0,.11,.34,.12,10)
  m.round('plain',red,0,.29,0,.119,.06,.122,10)
  for(const z of [0,.07,.14]){
   m.round('plain',soot,0,0,z,.12,.039,.117,12)
   m.round('oak',0xc36c3e,0,.039,z,.113,.103,.1,12)
  }
  m.cord([[0,.34,0],[.03, .45,.09],[0,.34,.106]],.014)
 }
}
function bentOak(b,x,y,z,size=1){
 let last=[x-size*.48,y,z]
 for(let i=1;i<=9;i++){
  const t=i/9,u=Math.max(0,t-.53)/.47
  const next=[x+size*(t-.48-.085*u*u),y+size*.26*u*u,z]
  b.beam('oak',whiteOak,last,next,.058*size,.086*size)
  last=next
 }
}
export function workshopLot(b,p,k){
 if(p.work==='mill')return millRoom(b,p,k)
 if(p.work==='cradle'){
  if(!k)for(const x of [-2,1.8]){
   b.box('oak',oak,x,.28,0,.28,.15,5.14)
   for(const f of sides)b.box('oak',red,x,0,f*2.12,.28,.3,.36)
  }
  return
 }
 if(p.work==='bench')benchShelter(b,k)
 if(p.work==='stocks')return stocks(b,k)
 if(p.work==='gun')return carriage(b,k)
 if(k>1)return
 if(p.work==='vat'||p.work==='steam'){
  if(!k){
   b.round('brass',0xb36335,0,0,0,.58,.93,.66,22)
   b.round('plain',0x42878b,0,.93,0,.6,.012,.6,22)
  }else{
   for(const y of [.07,.79])b.round('plain',iron,0,y,0,.599+y*.09,.065,.607+y*.09,22)
   if(p.work==='steam')bentOak(b,0,1,.12,1.4)
   else b.beam('oak',honey,[-.5,1.13,.43],[.49,.946,-.17],.056)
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
  }else if(p.work==='bend'){
   for(const f of sides)bentOak(b,0,1.15,f*.27,1.8)
   for(const x of [-.62,-.27,.07,.4])b.round('oak',soot,x,1.05,.13,.06,.31)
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
// A rib cage on the long ways shared by the three yards. Each new length of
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
 if(site.d.port.id==='elm'){
  const tube=part('Proof gun',gun.x,gun.y+1.16,gun.z,barrel)
  return g=>{
   const shot=g.w.fleet.events.findLast(e=>e.proof&&e.kind==='gun')
   const t=shot?g.w.time-shot.t:1
   tube.position.z=gun.z-(t>=0&&t<.8?.59*(1-t/.8)**2:0)
  }
 }
 const boat=skiff(shop,rigs.cutter.first)
 boat.root.position.set(outrigger.x,outrigger.y+.43,outrigger.z)
 boat.root.rotation.y=PI/2
 boat.trim({yaw:PI/2},0,{yaw:0},0,1)
 site.root.add(boat.root)
 const frames=[]
 return g=>{
  const {jobs}=g.p||{},rec=jobs?.open?.[keelJob]
  const n=rec?max(0,min(3,rec.s-4-(rec.b[0]||0))):jobs?.done?.[keelJob]?0:2
  for(let i=1;i<=3;i++){
   if(i<=n&&!frames[i])frames[i]=part('Keel '+i,slip.x,0,slip.z,b=>buildUp(b,i))
   if(frames[i])frames[i].visible=i<=n
  }
 }
}

// Small work goes through the game's existing sight, grip and release controls.
export const yardVerbs={soakOak:'Soak the runner.',curveOak:'Bend the oak.',lashWing:'Bind the wing.',wetCake:'Take the dipper.',pressCake:'Turn the screw.',keelPins:'Drive the pins.'}
export const yardPatterns={
 soakOak({part,spot}){
  part(b=>{
   b.round('brass',bronze,.12,0,0,.226,.164,.26,24)
   b.round('plain',0x548395,.12,.165,0,.248,.01,.248,24)
  })
  const runner=part(b=>{
   b.box('oak',whiteOak,0,0,0,.76,.046,.092)
   b.box('plain',red,-.28,0,0,.08,.05,.1)
  },-.1,.32)
  spot(-.38,.35,0,'Take the red end');spot(.2,.18,.1,'Sink the tip in the tub')
  return {hint:['Lift the red end of the runner.','Push the other end under the water.'],result:'The grain softens.',move(n,k){
   runner.rotation.z=-.22*k(0)-.33*k(1)
   runner.position.y=1.05-.045*k(1)
  }}
 },
 curveOak({part,spot}){
  part(b=>{
   b.box('oak',oak,0,0,0,.89,.093,.37)
   for(const x of [-.31,-.08,.14])b.round('oak',soot,x,.093,-.084,.04,.14)
   b.round('brass',bronze,.18,.18,0,.039,.08)
  })
  const bar=part(b=>{
   b.box('oak',red,0,0,0,.115,.051,.38)
   b.round('brass',brass,0,.05,.13,.032,.07)
  },-.28,.17)
  const tip=part(b=>b.box('oak',whiteOak,.14,0,0,.31,.053,.087),.082,.1)
  part(b=>b.box('oak',whiteOak,-.15,.1,0,.48,.052,.087))
  spot(-.28,.26,.13,'Clamp the heel');spot(.33,.14,0,'Turn up the toe')
  return {hint:['Pull the red clamp down.','Bend the toe against the pin.'],result:'The curve holds.',move(n,k){
   bar.position.y=.9-.02*k(0)
   tip.rotation.z=.72*k(1)
  }}
 },
 lashWing({part,spot}){
  part(b=>{
   b.box('oak',oak,0,.03,0,.15,.13,.6)
   b.box('oak',whiteOak,0,.16,0,.86,.08,.09)
   for(const x of [-.33,.33])b.round('brass',brass,x,.24,0,.031,.028)
  })
  const ties=sides.map(f=>part(b=>{
   for(const x of [-.025,0,.025])b.cord([[x,.1,-.1],[x+f*.043,.255,-.052],[x+f*.043,.255,.052],[x,.1,.1]],.012,honey)
  },f*.33,.055))
  spot(-.33,.27,0,'Draw the left lashing tight');spot(.33,.27,0,'Tie off at the brass pin')
  return {hint:['Find the left brass pin.','Take up the slack on the right.'],result:'Both sides draw even.',sound:'rope',move(n,k){
   ties.forEach((o,i)=>o.position.x=sides[i]*(.33-.24*k(i)))
  }}
 },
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
