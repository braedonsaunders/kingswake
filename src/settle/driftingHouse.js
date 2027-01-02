import {seasonAt} from '../../shared/season.js'
// A funeral canopy on bent ribs. Each shoe loop has its mate. One of the
// seven pegs has been up long enough to leave a shadow in the varnish.
const {sin,cos,PI}=Math
const sides=[-1,1],tar=0x262129,bark=0x432921,oak=0x86502c,honey=0xc58b54,linen=0xe2cfa2
const red=0x9f2223,wine=0x591524,iron=0x29252b,gold=0xdf9c46
const curve=(x,z)=>[x,3.85+1.6*cos(x*.36),z]
function rib(b,z){
 const points=Array.from({length:21},(_,i)=>curve((i-10)*.43,z))
 b.tube('oak',bark,points,.133)
 b.tube('brass',gold,points.map(([x,y])=>[x,y-.108,z]),.023,5)
 for(const s of sides){
  b.box('oak',bark,3.74*s,.93,z,.19,3.36,.22)
  for(const y of [1.15,3.74])b.box('brass',gold,3.74*s,y,z,.21,.082,.24)
  b.beam('oak',oak,[3.74*s,3.28,z],[2.32*s,4.81,z],.15)
 }
}
function rail(b,f,z,w){
 b.box('oak',tar,f*4.88,.88,z,.18,.29,w)
 b.box('oak',red,f*4.88,1.17,z,.2,.055,w)
 b.box('oak',honey,f*4.88,1.225,z,.224,.043,w)
 for(let i=-2;i<=2;i++){
  const u=z+i*(w-.23)/4
  b.box('oak',bark,f*4.88,.64,u,.23,.87,.23)
  b.box('brass',gold,f*4.88,1.51,u,.25,.054,.25)
  if(i<2)b.cord([[4.88*f,1.46,u],[4.88*f,1.32,u+w/8],[4.88*f,1.46,u+(w-.23)/4]],.029)
 }
}
export function boots(b,dye=bark){
 for(const s of sides){
  const m=b.at(s*.104,0,s*.019,.14*s)
  m.box('plain',iron,0,0,-.033,.138,.048,.165)
  m.box('plain',dye,0,.035,.036,.15,.097,.28)
  m.round('plain',dye,0,.035,.172,.077,.079,.052,9)
  m.round('plain',dye,0,.09,-.042,.079,.246,.093,9)
  m.round('plain',oak,0,.303,-.042,.099,.045,.096,9)
  m.round('plain',tar,0,.35,-.042,.08,.006,.08,9)
  for(let j=0;j<4;j++)m.beam('hemp',linen,[-.04,.14+j*.035,.023],[.04,.16+j*.035,.03],.009)
  m.tube('canvas',red,[[0,.33,-.079],[-s*.09,.52,-.09],[-s*.11,.57,-.07]],.012,5)
 }
}
export function coffin(b,shut=false){
 const outline=[[-.255,-1.06],[-.41,.43],[-.32,1.06],[.32,1.06],[.41,.43],[.255,-1.06]]
 for(const [i,[x,z]] of outline.entries()){
  const [u,v]=outline[(i+1)%6]
  const board=b.at((x+u)/2,0,(z+v)/2,Math.atan2(u-x,v-z)),length=Math.hypot(u-x,v-z)
  // Three lengths of cedar. The top arris is worn fair where hands lift it.
  for(let j=0;j<3;j++){
   const h=j===2?.116:.149
   board.box('oak',[0x573426,0x69402e,0x603a29][j],0,j*.15,0,.049,h,length+.014)
   for(const f of sides){
    for(const end of sides){
     const z=end*(length/2-.056)
     const head=board.at(f*.0255,j*.15+h*.47,z,PI/2*f)
     for(let n=0;n<8;n++){
      const rim=k=>[.011*sin(k*PI/4),.011*cos(k*PI/4),0]
      head.face('oak',n%3?honey:oak,[0,0,.001],rim(n+1),rim(n))
     }
    }
    // Latewood streaks follow the grain on both faces, fading at knots.
    for(let t=0;t<5;t++){
     const start=-length*.43+.35*length*sin(54*i+9*j+t)**2
     const v=j*.15+.013+t*.021
     const g=board.at(f*.0249,v,start)
     g.beam('plain',t%2?0x482719:0x81543b,[0,0,0],[0,.003*sin(t+i),length*(.23+.19*cos(j+t))],.0015,.0017)
    }
   }
  }
  board.box('oak',0x985c35,0,.416,0,.063,.025,length+.016)
  board.box('oak',honey,0,.441,0,.046,.009,length+.014)
  for(const side of sides){
   board.beam('oak',0xb58050,[side*.024,.44,-length*.5],[side*.024,.44,length*.5],.012,.012)
   board.box('oak',0xd5a366,0,.45,side*(length/2-.063),.017,.002,.017)
  }
  board.box('oak',red,0,.09,0,.054,.039,length+.016)
  const y=shut?.451:.035
  b.face(shut?'oak':'canvas',shut?bark:wine,[0,y,0],[x,y,z],[u,y,v])
 }
 for(const s of sides)for(const z of [-.6,.44]){
  b.tube('brass',gold,[[s*.34,.22,z-.12],[s*.46,.23,z-.12],[s*.46,.23,z+.12],[s*.34,.22,z+.12]],.019)
 }
 if(shut){
  b.box('canvas',linen,0,.454,.25,.8,.018,.42)
  b.box('canvas',red,0,.473,.25,.81,.012,.045)
 }else{
  b.box('canvas',linen,0,.043,.74,.59,.121,.47)
  b.box('brass',gold,-.37,.36,.39,.134,.09,.13)
 }
}
function bow(b,end,far){
 const m=b.at(0,0,end*10.86,end>0?0:PI)
 for(const s of sides){
  m.beam('oak',tar,[s*5,.39,0],[s*1.3,1.11,.64],.74,.39)
  m.beam('oak',red,[s*4.98,.81,.14],[s*1.3,1.49,.74],.14,.21)
  m.beam('brass',gold,[s*4.98,.91,.15],[s*1.3,1.59,.76],.037,.21)
  m.box('oak',bark,s*3.85,.93,-.55,.18,2.66,.19)
  m.beam('oak',oak,[3.85*s,3.41,-.6],[4.54*s,3.41,-.6],.12)
  m.lamp(s*4.35,3.35,-.6,1.68)
  if(!far){
   m.cord([[s*3.85,3.24,-.57],[s*2.49,2.49,-.57],[0,2.26,-.57]],.022)
   for(let j=0;j<4;j++){
    const x=(.5+.73*j)*s
    m.box('canvas',j%2?wine:linen,x,1.9+.059*x*x,-.58,.28,.39,.023)
   }
   m.put('coil',s*3.3,.95,-1.19,s,1.22)
  }
 }
 m.box('oak',tar,0,.4,.22,2.64,1.24,1.12)
 m.box('oak',wine,0,1.64,.22,2.69,.09,1.16)
 m.box('brass',gold,0,1.73,.22,2.7,.037,1.17)
 // Red thread through the eye of a needle, picked out against the sky.
 m.round('oak',bark,0,1.76,.42,.107,2.49,.073)
 const eye=Array.from({length:25},(_,i)=>[.35*sin(i*PI/12),4.95+.79*cos(i*PI/12),.42])
 m.tube('brass',gold,eye,.067)
 m.tube('canvas',red,[[-1.66,4.67,.84],[-1.12,4.51,.86],[0,4.97,.48],[1.42,5.22,.12],[2.18,4.85,.03]],.067)
 m.lamp(0,4.05,.4,1.48)
}
// A gathered length of washed linen. A deep billow at the shoulders,
// narrow pleats through the brass tie and a weighted, scalloped hem.
// The shared washing shader pins the first row of cloth to the beam.
function curtain(b,x,z,side){
 const rows=10,cols=26
 function point(i,j){
  const u=i/cols,t=j/rows,phase=PI*(10*u+.12*sin(t*6+u*5))
  const spread=.21+.86*Math.pow(Math.abs(t-.65)/.65,1.46)
  const fold=sin(phase)*(.044+.08*spread)+.022*cos(phase*2+.7)
  return [x+fold+.12*sin(t*PI*1.5),3.91-2.85*t+.062*t*t*cos(phase),z+side*(1.55-(1-u)*spread)]
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const p=point(i,j),q=point(i+1,j),r=point(i+1,j+1),v=point(i,j+1)
  const u=i/cols*.55,w=(i+1)/cols*.55,t=j/rows,h=(j+1)/rows
  const c=i===0||j===rows-1?0xd1914d:0xa8202b
  b.face('washing',c,p,q,r,v,.9,[u,t,w,t,w,h,u,h])
  b.face('washing',c,q,p,v,r,.83,[w,t,u,t,u,h,w,h])
 }
}
// A pall with seven drops, one for each peg. The white seam is also
// the line to follow across the deck when snow hides the planking.
function pall(b,far){
 const yard=b.at(0,0,-2.5)
 yard.beam('oak',bark,[0,8.32,-3.65],[0,8.32,3.65],.11)
 for(const side of sides){
  const z=3.36*side
  yard.cord([[0,9.1,0],[0,8.31,z],[0,5.47,z]],.032)
  for(let i=0;i<8;i++){
   const edge=(n,x)=>[x+.14*sin(n*1.7),8.27-n*.32,z+.06*sin(n*1.4)]
   const lo=i===7?.01:.57
   yard.face('flag',i===1?linen:i===6?gold:red,edge(i,-.57),edge(i,.57),edge(i+1,lo),edge(i+1,-lo))
  }
  // Gold piping follows the two curves of the red canvas.
  for(const x of [.44,4.22]){
   const y=curve(side*x,0)[1]+.042
   b.beam('brass',gold,[side*x,y,-9.35],[side*x,y,4.36],.059)
  }
 }
 for(let j=-3;j<=3;j++){
  const x=j*1.1,h=curve(x,0)[1]
  const edge=(k,f)=>[x+f*.55,curve(x+f*.55,0)[1]-k,4.37]
  b.face('canvas',j%2?wine:red,edge(.03,-1),edge(.47,-1),edge(.47,1),edge(.03,1))
  b.face('canvas',j%2?wine:red,edge(.47,-1),[x,h-.88,4.38],edge(.47,1))
  b.tube('brass',gold,[edge(.46,-1),[x,h-.88,4.395],edge(.46,1)],.036,5)
  if(!far){
   b.tube('brass',gold,Array.from({length:17},(_,k)=>[x+.142*sin(k*PI/8),h-.395+.142*cos(k*PI/8),4.4]),.022,5)
   b.round('canvas',linen,x,h-1.04,4.38,.06,.17,.028,6)
  }
 }
 if(far)return
 b.box('canvas',wine,0,.943,4.65,1.6,.019,3.15)
 for(const s of sides){
  for(const x of [.68,.74])b.box('canvas',x>.7?gold:linen,s*x,.962,4.65,.028,.005,3.15)
  for(let j=0;j<16;j++)b.box('canvas',linen,s*(j+.5)*.047,.947,6.29,.025,.011,.16+.03*sin(j))
  b.beam('brass',gold,[0,.968,4.04],[s*.43,.968,4.65],.037)
  b.beam('brass',gold,[0,.968,5.26],[s*.43,.968,4.65],.037)
 }
}
export function drapedHull(b,far=false){
 pall(b,far)
 b.box('oak',tar,0,-1.18,0,9.84,2,21.98)
 for(const s of sides){
  for(let j=0;j<5;j++)b.box('oak',j===3?red:j===4?honey:tar,s*(4.76+.051*j),-.59+j*.28,0,.14,.278,22)
  b.box('oak',bark,5.62*s,.13,0,1.26,.3,8)
  if(!far){
   for(let j=-9;j<=9;j++)b.box('oak',j%3?oak:honey,5.63*s,.367,j*.42,1.25,.063,.407)
   for(let i=-3;i<=3;i++)b.box('oak',tar,s*6.16,-.24,i*1.11,.16,.68,.18)
   for(const z of [-7.5,7.5])rail(b,s,z,7)
  }
  bow(b,s,far)
 }
 if(far)b.box('oak',oak,0,.8,0,10,.14,22)
 else for(let i=0;i<32;i++){
  const join=4.5*sin(i*16.8),x=(i-15.5)*.3125
  for(const f of sides)b.box('oak',[0x875334,0x915933,0x734835,0x805035][i%4],x,.8,(11*f+join)/2,.305,.14,11-f*join-.009)
  for(const z of [-10.84,join-.13,join+.13,10.84])b.round('plain',iron,x,.94,z,.017,.005,.017,5)
 }
 for(let i=-10;i<10;i++){
  const x=.43*i,u=x+.43,c=i===-1||i===0?red:i%2?0x262633:0x302433
  const p=curve(x,-9.32),q=curve(x,4.32),r=curve(u,4.32),v=curve(u,-9.32)
  b.face('canvas',c,p,q,r,v)
  b.face('canvas',i%2?0x77402c:0x804835,v,r,q,p)
 }
 for(const z of far?[-9,4]:[-9,-5.75,-2.5,.75,4])rib(b,z)
 for(const f of sides){
  b.box('oak',tar,3.76*f,3.79,-2.5,.24,.27,13.46)
  for(let j=0;j<4;j++){
   const z=-7.35+3.25*j
   for(const s of sides){
    const x=3.79*f
    if(far)b.box('canvas',wine,x,1,z+s*1.22,.14,2.91,.59)
    else curtain(b,x,z,s)
    if(!far){
     const knot=z+s*1.44
     for(const strand of [-1,1]){
      const loop=Array.from({length:17},(_,i)=>[x+.105+.165*cos(i*PI/8),2.04+.02*strand+.015*sin(i*PI/4),knot+.19*sin(i*PI/8)])
      b.tube('canvas',strand<0?honey:gold,loop,.024,6)
     }
     b.tube('canvas',gold,[[x-.06*f,2.06,knot],[x-.13*f,1.94,knot+.04*s],[x-.15*f,1.76,knot+.03*s]],.018)
     b.round('canvas',gold,x-.15*f,1.64,knot+.03*s,.054,.13,.023)
    }
   }
  }
 }
 b.round('oak',bark,0,5.32,-2.5,.14,3.87,.072)
 b.round('brass',gold,0,9.17,-2.5,.125,.2,.037)
 for(const f of sides){
  b.cord([[0,8.76,-2.5],[3*f,5.12,-6],[4.88*f,1.46,-9.2]],.038)
  b.beam('oak',tar,[0,7.61,-2.5],[1.66*f,7.61,-2.5],.09)
  b.lamp(1.45*f,7.55,-2.5,2)
 }
 for(let i=0;i<9;i++){
  const point=(j,d)=>[.06+j*.53,9.09-d+.16*sin(j*.88)-.036*j,.28*sin(j*1.13)-2.5]
  b.face('flag',red,point(i,0),point(i+1,0),point(i+1,.73-i*.062),point(i,.79-i*.062))
 }
}

export function funeralDeck({b,moving,lights}){
 drapedHull(b)
 const m=b.at(0,.94,0)
 coffin(m.at(0,0,1.8))
 // Folded shrouds, a tailor’s tape and a spool ready for the next passenger.
 const chest=m.at(-2.12,0,1.38,.16)
 chest.box('oak',bark,0,0,0,1.52,.58,.81)
 chest.box('oak',oak,0,.58,0,1.57,.09,.88)
 for(const f of sides)chest.box('brass',gold,f*.59,0,0,.057,.68,.89)
 for(let i=0;i<3;i++){
  const fold=chest.at(-.24,.68+.08*i,0,.025*sin(i*4))
  fold.box('canvas',i===1?wine:linen,0,0,0,.81,.08,.63)
  fold.box('canvas',red,-.32,.077,0,.028,.006,.64)
 }
 for(const h of [.68,.91])chest.round('oak',honey,.5,h,-.08,.108,.028)
 chest.round('canvas',red,.5,.702,-.08,.091,.21)
 const tape=chest.at(.24,.68,.12,.1)
 tape.box('canvas',linen,0,0,0,.09,.012,.68)
 tape.box('canvas',linen,0,-.42,.34,.09,.43,.013)
 for(let i=0;i<11;i++)tape.box('plain',iron,-.02,-.04*i,.35,i%5?.032:.067,.006,.004)
 // The peg rail faces the entrance. Leave open alleys on both sides.
 m.box('oak',tar,0,0,-8.53,6.65,2.92,.13)
 for(let i=-9;i<=9;i++)m.box('oak',i%2?bark:oak,i*.34,.08,-8.45,.329,2.79,.13)
 for(const y of [.27,1.81,2.68])m.box('oak',honey,0,y,-8.37,6.65,.12,.12)
 for(let i=-3;i<=3;i++){
  m.beam('brass',gold,[i*.84,1.86,-8.37],[i*.84,2.02,-8.02],.058)
  m.box('canvas',linen,i*.84,1.41,-8.35,.19,.23,.022)
  m.box('canvas',red,i*.84,1.42,-8.334,.12,.03,.018)
 }
 if(!moving)boots(m.at(2.52,1.44,-8.03))
 for(const f of sides){
  m.box('oak',oak,f*3.21,0,-5,.97,.82,3.08)
  m.box('oak',honey,f*3.21,.82,-5,1.06,.088,3.18)
  for(const z of [-5.97,-4.1]){
   m.box('oak',bark,f*3.21,0,z,.96,.78,.085)
   if(f>0){
    // Low forepart, high instep, the wedge slot just visible at the heel.
    const foot=m.at(3.15,.91,z,-PI/2)
    foot.round('oak',honey,0,.06,.04,.126,.18,.082)
    foot.box('oak',oak,0,.034,.14,.206,.118,.34)
    foot.round('oak',honey,0,.034,.31,.103,.083,.064)
    foot.box('oak',tar,0,0,.05,.14,.037,.12)
   }else boots(m.at(-3.16,.91,z,PI/2))
  }
  m.put('stool',f*2.27,0,-3.86,.2*f,1.05)
  for(const z of [-1.6,-.27]){
   const cot=m.at(2.55*f,0,z,f>0?PI:0)
   cot.box('oak',bark,0,0,0,2.1,.36,.93)
   cot.box('canvas',linen,0,.36,0,2.06,.14,.9)
   cot.box('canvas',0x36535c,.36,.49,0,1.31,.07,.91)
   cot.box('canvas',0xf1e3cb,-.81,.49,0,.38,.121,.71)
   for(const u of [.71,.82])cot.box('canvas',honey,u,.56,0,.051,.007,.91)
  }
  m.put('barrel',f*4.15,0,6,-.2*f,.92)
  m.put('coil',f*4.2,0,7.18,.41,.81)
  for(const z of [-5.61,3.8]){
   m.cord([[f*2.86,3.51,z],[f*2.86,2.68,z]],.017)
   m.lamp(f*2.86,2.68,z,1.52)
   lights?.push({x:f*2.86,y:3.15,z,power:16,colour:0xffb358})
  }
  lights?.push({x:f*4.35,y:2.8,z:10.26,power:13,colour:0xff953d})
 }
 m.round('plain',iron,0,0,-6.31,.43,.83,.36)
 m.round('brass',gold,0,.83,-6.31,.41,.079)
 m.box('fire',0xfa7e28,0,.26,-5.925,.43,.3,.047)
 for(let j=-2;j<=2;j++)m.box('plain',iron,j*.092,.26,-5.894,.023,.31,.051)
 m.round('plain',iron,0,.9,-6.31,.09,4.71)
 m.round('brass',gold,0,5.61,-6.31,.21,.09,.095)
 lights?.push({x:0,y:1.49,z:-5.55,colour:0xff6523,power:7})
 if(!moving)return
 const covers=sides.map(side=>moving(q=>{
  for(const x of [-1.26,1.26]){
   for(const z of [-2.36,2.36])q.round('oak',bark,x,0,z,.049,2.16,.033)
   for(let i=-5;i<5;i++){
    const z=i*.49
    q.face('canvas',tar,[0,2.41,z],[x,2.07,z],[x,2.07,z+.49],[0,2.41,z+.49])
    q.face('canvas',bark,[0,2.41,z+.49],[x,2.07,z+.49],[x,2.07,z],[0,2.41,z])
   }
  }
  q.box('canvas',tar,side*1.26,.18,0,.047,1.91,4.83)
  q.box('canvas',wine,side*1.26,.25,0,.057,.062,4.84)
 },side*7.6,0,0))
 const prints=moving(q=>{
  for(let i=0;i<7;i++){
   const foot=q.at(.65+.09*(i%2?1:-1)-i*.091,0,4.38-i*.36,-.22+.1*(i%2?1:-1))
   for(let k=0;k<9-i;k++){
    const z=k<2?.083:-.032-.027*(k%4)
    foot.round('plain',0xcad2d7,.034*sin(4*k+i),0,z+.012*sin(k),.034-i*.002,.003,.026,7)
   }
  }
 },0,.943,0)
 const seventh=moving(q=>boots(q),2.52,2.38,-8.03)
 const deeds=moving(q=>{
  for(const f of sides){
   q.box('canvas',linen,0,0,.31*f,.44,.021,.59)
   for(let i=0;i<5;i++)q.box('plain',bark,0,.022,.31*f+.07*i-.16,.33-.02*i,.004,.012)
   q.round('plain',tar,.12,.023,.31*f+.18,.06,.014)
  }
 },0,1.16,1.75)
 const safe=moving(q=>{
  for(let i=-3;i<3;i++)boots(q.at(i*.84,0,0),[oak,tar,bark][(i+3)%3])
 },0,2.38,-8.03)
 const seals=moving(q=>{
  for(const s of sides){
   const paper=q.at(.14*s,.02*s,0,.22*s)
   paper.box('canvas',linen,0,0,0,.28,.41,.021)
   for(let i=0;i<4;i++)paper.box('plain',bark,0,.21+i*.042,.013,.18-i*.017,.014,.008)
   paper.box('canvas',red,0,.045,.016,.066,.063,.023)
  }
 },-2.88,2.93,-8.25)
 const band=moving(q=>q.box('canvas',red,0,0,0,.58,.033,.29),0,1.12,2.48)
 return ({g})=>{
  for(const cover of covers)cover.visible=false
  for(const id in g.w.province.skiffs){
   const tie=g.w.province.skiffs[id].tied
   if(tie?.site!=='drifting-house'||!tie.covered)continue
   const cover=covers[+(tie.lx>0)]
   cover.position.z=tie.lz;cover.visible=true
  }
  prints.visible=seasonAt(g.w).snow>.13
  const done=g.p?.jobs?.done
  seventh.visible=!done?.['red.home']&&done?.['red.decline']?.e!=='dead'
  deeds.visible=!!done?.['red.black']
  safe.visible=!!done?.['red.six']&&!done?.['red.home']
  seals.visible=!!done?.['red.fees']
  band.visible=!!done?.['red.measure']
 }
}
