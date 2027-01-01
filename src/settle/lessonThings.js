import {sleeve} from '../../shared/stillPool.js'
import {lathe} from '../timbers.js'
import {expose} from './afterimage.js'
import {restingHands} from './palm.js'

const {PI,sin,cos}=Math
const black=0x281e19,old=0x524338
// A soot impression on plaster or cloth. The last finger has a second angle.
function print(m){
 m.round('plain',black,0,0,0,.118,.136,.017,12)
 for(let i=0;i<4;i++){
  const x=.061*i-.092,h=[.21,.26,.29,.26][i]
  m.tube('plain',black,[[x,.03,0],[x*1.24,.178,0],[x*1.31-(i?0:.04),h,0]],.024,7)
 }
 m.tube('plain',black,[[.066,-.057,0],[.16,.01,0],[.181,.082,0]],.034,7)
}
function linen(m,index=-1){
 const [slit,neck,peg,shoulder,wrist,cuff,pit,waist,hem,tail]=sleeve
 const dye=[0xb7ae99,0xdacfb3,0xc6bda6,0xe3d6ba,0xbdb9a7,0xd7ceb4][index]||0xe0d6bf
 const join=(a,b,u)=>a.map((v,j)=>v+(b[j]-v)*u)
 const cut=1-.027*(index+1),phase=index*5.3
 // Pleats fan out from the pegs. Carry the depth below the cord in
 // the weave, so each panel moves with its neighbours in the wash wind.
 for(const side of [-1,1]){
  const point=([x,y])=>{
   const v=.63-y,a=x*side,d=x-peg[0],t=a*23+sin(phase+a*7+v*2)
   const gather=sin(d*12/(v+.095))*Math.exp(-4*v-5*Math.abs(d))
   const fold=.049*sin(t)+.022*sin(t*1.64+v*2)+.033*sin(phase+v*3)
   const z=.047*gather+fold*(1-Math.exp(-6*v))
   return [a*cut+.028*v*sin(phase+v),.63-v*cut+v*.018*sin(a*21+phase),z,a+.8,v*.76]
  }
  function panel(a,b,c,d,cols,rows,trim){
   const at=(i,j)=>point(join(join(a,c,j/rows),join(b,d,j/rows),i/cols))
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)]
    const bound=trim==='neck'&&i===0||trim==='wrist'&&j===rows-1||trim==='skirt'&&j===rows-1
    const tone=index<0&&trim==='skirt'&&j===rows-3?0x506777:bound?0x938164:dye
    const shade=.83+.085*sin(i*31+phase+j*.17)+.06*cos(q[0][2]*55)
    for(let k=0;k<2;k++){
     m.face('homespun',tone,...q,shade,q.flatMap(p=>p.slice(3)))
     q.reverse()
    }
   }
  }
  const centre=[0,.29],chest=[.119,.246],seam=[.24,.198],mid=[0,-.3]
  panel(slit,neck,centre,chest,4,6,'neck')
  panel(neck,peg,chest,seam,6,6)
  panel(peg,shoulder,seam,pit,5,6)
  panel(shoulder,pit,wrist,cuff,6,13,'wrist')
  for(const [a,b,l,r,n] of [[centre,chest,0,.37,4],[chest,seam,.37,.75,6],[seam,pit,.75,1,5]]){
   const c=join(mid,waist,l),d=join(mid,waist,r)
   panel(a,b,c,d,n,7)
   panel(c,d,join(tail,hem,l),join(tail,hem,r),n,9,'skirt')
  }
  m.box('oak',0x684229,side*peg[0]*cut,.54,0,.034,.19,.081)
 }
}
export function drying(kit){
 const {part}=kit
 const cord=u=>[-6+12*u,3.14-.29*sin(u*PI),6.6+.09*sin(PI*u)]
 const cordage=part(m=>{
  for(const x of [-6,6])m.box('oak',old,x,0,6.6,.13,3.32,.13)
  m.cord(Array.from({length:16},(_,i)=>cord(i/15)),.012,0x91795e)
 })
 const line=part(m=>{
  // Give each piece a continuous warp from peg to hem. The wind reads
  // the second coordinate as the distance below the line.
  for(const [x,w,h,dye,stripe] of [[-4.58,1.5,1.37,0xe2d6bc],[-3.05,1.1,.93,0x9d998e,0x465765],[.98,.72,.98,0xf0e5ce],[2.39,1.55,1.42,0xb4aa97],[4.36,1.39,1.03,0xddd7cb,0x887562]]){
   const at=(i,j)=>{
    const u=i/20,v=j/18,a=x+(u-.5)*w,[,y,z]=cord((a+6)/12)
    return [a+.048*v*sin(7*x+3*v),y-h*v+.033*v*sin(15*u+x),z+(.014+v*.059)*sin(23*u+x+v)+.04*v*v]
   }
   for(let i=0;i<20;i++)for(let j=0;j<18;j++){
    const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1)
    const u=i/20,v=j/18,r=(i+1)/20,t=(j+1)/18
    const tone=j===15&&stripe||dye
    m.face('homespun',tone,a,b,c,d,.85,[u,v,r,v,r,t,u,t])
    m.face('homespun',tone,d,c,b,a,.85,[u,t,r,t,r,v,u,v])
   }
   for(const i of [1,19])m.box('oak',old,...at(i,0),.03,.13,.06)
  }
 })
 const shirt=part(m=>linen(m.at(-.89,2.23,6.68)))
 const stain=part(()=>{})
 expose(kit,stain)
 const testimony=[-4.4,-2.65,-.9,.9,2.65,4.4].map((x,i)=>part(m=>{
  const [,y,z]=cord((x+6)/12)
  linen(m.at(x,y-.63,z),i)
 }))
 const witnesses=[-4.4,-2.65,-.9,.9,2.65,4.4].map((x,i)=>{
  kit.lights.push({x,y:2.17,z:6.05,power:2.2,on:g=>g.p.jobs?.open?.['tide.linen']?.s>=(i===5?6:5)})
  return part(m=>{
   m.tube('hemp',0xc0b094,[[x,2.88,6.46],[x,1.68,6.46]],.007)
   m.round('brass',0x93572d,x,1.69,6.46,.086,.042,.07,10)
   m.round('fire',0xffcf76,x,1.73,6.46,.028,.105,.002,8)
  })
 })
 for(const o of witnesses)o.visible=false
 const chair=part(m=>{
  const q=m.at(-4.7,0,3.6,.69)
  for(const x of [-.26,.26]){
   for(const z of [-.2,.2])q.beam('oak',old,[x,-.06,z],[x,z>0?.4:1.14,z],.053)
   q.beam('oak',old,[x,.63,-.2],[x,.63,.2],.056)
  }
  q.box('oak',old,0,.39,0,.64,.085,.49)
  for(let j=0;j<3;j++)q.box('oak',old,0,.81+j*.11,-.2,.56,.085,.034)
  q.box('canvas',0x365266,0,.465,0,.68,.061,.34)
  for(let j=0;j<2;j++)q.tube('brass',0xb09048,[[.14,j*.02+.503,0],[.24,j*.02+.503,.09]],.017)
 })
 cordage.visible=line.visible=shirt.visible=stain.visible=chair.visible=false
 for(const o of testimony)o.visible=false
 return (visible,p)=>{
  const step=p.jobs?.open?.['tide.wash']?.s
  const hearing=p.jobs?.open?.['tide.linen']?.s,verdict=p.jobs?.done?.['tide.linen']?.e
  const count=hearing>=4?6:hearing===3?3:hearing===2?1:0
  for(let i=0;i<testimony.length;i++){
   testimony[i].visible=visible&&i<count
   witnesses[i].visible=visible&&hearing>=(i===5?6:5)
  }
  chair.visible=visible&&!!verdict
  if(chair.visible)chair.position.z=verdict==='leave'?0:-2
  cordage.visible=visible
  line.visible=visible&&!count
  stain.visible=visible&&step>=1
  shirt.visible=visible&&!count&&!(step>=2)
 }
}
export function kettle({b,part,ground}){
 const m=b.at(3,ground(3,1),1)
 for(const s of [-1,1])m.beam('oak',old,[s*.82,-.37,0],[s*.72,1.35,0],.088)
 m.beam('oak',old,[-.97,1.26,0],[.97,1.26,0],.082)
 lathe(m,'brass',0x594534,0,.37,0,[[.18,0],[.32,.07],[.37,.31],[.32,.42],[.34,.46],[.31,.46],[.29,.43],[.32,.16],[0,.08]],28)
 m.tube('brass',old,Array.from({length:19},(_,i)=>[.338*cos(i*PI/18),.74+.51*sin(i*PI/18),0]),.015,8)
 const y=ground(6,0)
 b.box('canvas',0xcdbe99,6,y+.34,0,.045,1.5,2.4)
 for(const s of [-1,1])b.box('oak',old,6,y-.38,s*1.2,.085,2.35,.085)
 const fingers=part(m=>{
  const q=m.at(5.956,y+1.07,0,-PI/2)
  print(q)
  for(let i=0;i<3;i++)q.tube('plain',black,Array.from({length:24},(_,j)=>[.11+.058*cos(i*2.1+j*.37),.69-.03*j,.013]),.01)
 })
 fingers.visible=false
 return p=>{fingers.visible=p.jobs.open['tide.kettle']?.s>=1}
}
export function lastRib(kit){
 const {b,ground,site}=kit
 const awake=g=>!(g.p.jobs?.open?.['tide.tender']?.s>=4)
 const lamps=[],hands=restingHands(kit)
 // A nick taken out of the same heel as the three marks at Lantern-Glass.
 const heels=kit.part(m=>{
  for(let i=0;i<3;i++){
   const x=i%2?6.74:7.04,z=24.46+i*.72
   m.tube('plain',0xe1c49a,[[x-.061,.462-site.y,z+.032],[x-.04,.464-site.y,z-.052],[x+.023,.464-site.y,z-.07],[x+.071,.462-site.y,z]],.018)
  }
 })
 for(const z of [24.2,30.8]){
  const y=2.79-site.y
  const fire=kit.part(m=>m.round('fire',0xffbe67,8,y,z,.069,.16,.058,9))
  lamps.push(fire)
  kit.lights.push({x:8,y,z,power:15,on:awake})
 }
 kit.turn=({g,t})=>{
  const lit=awake(g)
  for(const o of lamps)o.visible=lit
  heels.visible=g.p.jobs?.done?.['tide.walkers']?.e==='path'
  for(const o of hands){
   o.position.y=1.226-site.y+(lit?.006:.029)*sin((lit?4:2)*t+o.position.x)
  }
 }
 const y=ground(0,24),bed=ground(0,30)
 b.tube('oak',old,[[-2.5,y-.52,23],[-1,y+.25,24],[0,y+.73,24],[.51,y+1.47,24]],.145,9)
 b.cord([[.33,y+1.22,24],[.18,-site.y+.04,27],[0,bed+.12,30]],.025,0xba9959)
 b.round('brass',0x958374,0,bed+.113,30,.108,.17,.086,10)
}
export function landingCuts({b,ground}){
 const y=ground(0,19)
 b.round('rock',0x554e43,0,y-.44,19,1.38,.82,1.66,12)
 for(const s of [-1,0,1])b.beam('marble',0xf1dca5,[s*.27,y+.27,18.06],[s*.27-.13,y+.41,19.15],.064)
}

// The librarian keeps the old leaves wet. A page taken out of this water
// will crumble. A pair of rings and the clamp sit on the reading ledge.
export function library(kit){
 const {part}=kit
 const shelves=part(m=>{
  const q=m.at(9,0,-7.7)
  for(const x of [-1.63,0,1.63]){
   q.box('oak',old,x,0,-.5,.13,3.72,.16)
   q.box('granite',0x6b695e,x,-.08,0,.3,1.14,1.18)
  }
  for(const y of [.14,.57,1,1.93,2.44,2.95,3.46]){
   q.box('oak',old,0,y,-.4,3.44,.088,.65)
   if(y===1||y>3)continue
   for(let i=0;i<23;i++){
    const x=(i-11)*.137
    if(!x||x>0&&y===1.93||i%9===3)continue
    const h=.24+.112*(.5+.5*sin(i*22+y*29))
    q.box('canvas',[0x492e24,0x784c2b,0x465447,0x7b6758][i%4],x,y+.09,-.33,.128,h,.34)
    for(const u of [.12,.75])q.box('brass',0xb29054,x,y+.09+h*u,-.15,.119,.016,.019)
   }
  }
  q.box('granite',0x5a534c,0,.84,0,3.63,.16,1.53)
  q.box('glass',0x29484a,0,1.01,0,3.37,.034,1.26)
  q.box('spring',0x06131d,0,1.015,0,3.36,.015,1.25)
  for(const z of [-.71,.71])q.box('oak',old,0,.97,z,3.65,.16,.12)
  for(const x of [-1.76,1.76])q.box('oak',old,x,.97,0,.13,.16,1.41)
  for(const x of [-1,1]){
   q.box('brass',0x584832,x,1,.06,.33,.105,.29)
   q.tube('brass',0xca994d,Array.from({length:33},(_,i)=>[x+.26*cos(i*.18-1.25),1.36+.26*sin(i*.18-1.25),.06]),.038,10)
  }
  q.box('brass',0x634f3a,0,1.04,0,.42,.14,.42)
  for(let i=0;i<5;i++)q.box('brass',0xb58843,i*.061-.12,1.17,.04,.038,.1,.08)
  q.beam('oak',old,[.19,1.13,.13],[.56,1.54,.13],.074)
 })
 const page=part(m=>{
  const q=m.at(9.88,1.04,-7.36,.16)
  q.box('canvas',0xdfcc95,0,0,0,.52,.011,.36)
  for(let i=-4;i<5;i++)q.box('plain',old,.04*sin(i),.012,i*.03,.29+.071*cos(i),.003,.009)
 })
 const stamp=part(m=>{
  m.beam('oak',old,[9.59,2.1,-7.79],[9.76,2.75,-7.79],.045)
  m.box('brass',0xa5814b,9.76,2.67,-7.79,.34,.13,.11)
 })
 const reed=part(m=>m.beam('oak',0xb69845,[9,1.11,-7.7],[9.04,1.79,-7.7],.019))
 const halves=part(m=>{
  m.beam('oak',0xb69845,[9,1.11,-7.7],[9.02,1.42,-7.7],.019)
  m.beam('oak',0xb69845,[8.76,1.033,-7.49],[8.44,1.033,-7.31],.019)
 })
 for(const o of [shelves,page,stamp,reed,halves])o.visible=false
 return (shown,p)=>{
  const done=p.jobs?.done,open=p.jobs?.open
  shelves.visible=!!(shown&&(open?.['tide.press']||done?.['tide.press']))
  page.visible=shelves.visible&&done?.['tide.press']?.e==='shelf'
  stamp.visible=shelves.visible&&done?.['tide.nail']?.e==='show'
  reed.visible=shelves.visible&&open?.['tide.reed']?.s===2
  halves.visible=!!(shelves.visible&&(open?.['tide.reed']?.s>2||done?.['tide.reed']))
 }
}

export function press(b){
 for(let i=0;i<7;i++)b.box(i%3?'canvas':'oak',i%3?0xc1ae84:old,0,.781+i*.029,0,.81,.027,.49)
 for(const x of [-.3,.3]){
  b.tube('brass',0x926234,[[x,.79,0],[x,1.23,0]],.026,9)
  b.round('brass',0x705333,x,1.02,0,.098,.036,.061,9)
  b.round('rock',0x827968,x*.45,1.04,0,.16,.092,.128,11)
 }
 b.tube('moss',0x9c9d56,[[.08,.878,.15],[.02,.878,.29],[-.11,.86,.325]],.011,6)
 for(let i=0;i<4;i++)b.round('moss',0x696342,-.03*i,.881,.29+.028*sin(i*3),.046,.009,.03,8)
}

// A flat-bottomed hospital lighter drawn up to the old scow. Its planks
// use the jetty footing, so the shore end remains good in winter.
export function tender(kit,y){
 const m=kit.b.at(8,y,27.5)
 for(let i=-16;i<=16;i++)m.box('boardwood',0x847055,0,-.06,i*.273,4,.12,.272)
 for(const side of [-1,1]){
  for(let i=0;i<4;i++)m.box('oak',old,side*(1.9-.042*i),-.15-.24*i,0,.18,.27,9.17)
  for(const z of [-4,-2,0,2,4])m.box('oak',old,side*1.9,-.46,z,.21,1.54,.18)
  for(const h of [.27,.59])m.cord([-4,-2,0,2,4].map(z=>[side*1.92,h,z]),.022,0xb29b76)
  for(const z of [-3.4,3.4]){
   m.beam('oak',old,[side*1.82,0,z],[side*1.82,2.06,z],.113)
   m.beam('oak',old,[side*1.82,2.06,z],[0,2.81,z],.093)
  }
  m.tube('oak',old,[[side*1.76,2.06,-3.4],[side*1.76,2.06,3.4]],.059)
  m.box('oak',old,side*1.06,.22,.9,.89,.38,2.44)
  m.box('canvas',0xe6dece,side*1.06,.42,.9,.85,.092,2.41)
  // One sheet falls over knees, shoulder and pillow. The brass on
  // the patient's arm lines up with the two ends of the live thread.
  const q=m.at(side*1.08,0,.86)
  q.box('canvas',0xeee4d0,0,.55,1,.66,.14,.31)
  const fold=(i,j)=>{
   const a=i/12,b=j/22,x=(a-.5)*.96,z=(b-.5)*2.3
   const arch=Math.sqrt(Math.max(0,1-(2*a-1)**2))
   const height=.24+.15*Math.exp(-((b-.72)**2)*70)+.09*sin(6*b)
   const gather=.029*cos(23*a+6*b)*sin(14*b+3*a)
   return [x,.43+height*arch+gather+.068*sin(9*a)*sin(5*b),z]
  }
  for(let i=0;i<12;i++)for(let j=0;j<22;j++)
   q.face('canvas',j===3?0x435168:0xe3d9c1,fold(i,j),fold(i,j+1),fold(i+1,j+1),fold(i+1,j))
  q.tube('canvas',0xb5a895,[[0,.66,.26],[-side*.32,.72,.44],[-side*.44,.757,.64]],.101,10)
  q.tube('brass',0xb9915c,[[-side*.38,.753,.61],[-side*.46,.759,.65]],.105,12)
  q.beam('brass',0xe2aa58,[-side*.46,.68,.64],[-side*.46,.93,.64],.063)
 }
 for(const x of [-.71,.71])m.tube('brass',0xae8052,[[x,.69,1.5],[x,.95,1.5],[x*.83,.95,1.5]],.03)
 m.box('oak',old,0,.36,1.5,.18,.71,.18)
 for(const x of [-.08,.08])m.tube('brass',0x987553,[[x,.61,1.5],[x,.96,1.5],[x*.18,1.06,1.5]],.034)
 m.tube('brass',0xf0be61,[[0,.79,1.5],[0,.79,1.29]],.039)
 for(const side of [-1,1])for(let i=0;i<16;i++){
  const a=i/16,b=(i+1)/16,at=(u,z)=>[side*u*1.94,2.89-.81*u-.185*sin(PI*u),z]
  const quad=[at(a,-3.47),at(a,3.47),at(b,3.47),at(b,-3.47)]
  m.face('canvas',0xa69272,...quad);m.face('canvas',0xa69272,...quad.reverse())
 }
 for(const z of [-3.3,3.3]){
  for(const h of [2.24,2.5])m.round('brass',0x9e7646,0,h,z,.108,.045,.108,9)
  for(const s of [-1,1])m.beam('brass',0x805d3b,[s*.089,2.24,z],[s*.089,2.5,z],.016)
  m.cord([[0,2.5,z],[0,2.9,z]],.016,0x604433)
 }
}
