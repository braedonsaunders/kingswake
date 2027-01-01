import {iron,brass} from './portsMason.js'

const {PI,sin,cos}=Math
const ash=0xb67a46,oak=0x784027,bark=0x493328,flax=0xeac686,red=0x9c2619,steel=0x7f898e
const curve=(n,at)=>Array.from({length:n+1},(_,i)=>at(i/n))
const arc=(x,y,z,r)=>curve(32,t=>[x+r*cos(2*PI*t),y+r*sin(2*PI*t),z])
function cuff(b,x,y,z){
 b.tube('plain',iron,arc(x,y,z,.114),.023,7)
 b.tube('plain',steel,arc(x,y,z+.025,.117),.009,6)
 b.box('plain',iron,x,y+.11,z,.106,.08,.064)
 b.box('brass',brass,x-.03,y+.11,z+.037,.023,.023,.01)
 b.box('plain',bark,x+.018,y+.11,z+.037,.021,.043,.013)
}
function wickets({part,spot,cold}){
 part(b=>{
  for(let i=-5;i<=5;i++){
   if(Math.abs(i)<2)continue
   const x=.272*i,r=.132,h=1.69+sin(i*4)*.22
   b.round('oak',i%2?bark:oak,x,-.58,0,r,h+.58,r*.91,8)
   b.round('oak',cold?0xd0dae2:0x221e1a,x,h,0,r*.91,.27,.01,8)
   for(let j=0;j<3;j++)b.beam('oak',0x2c1e14,[x-.048+j*.046,h,.118],[x-.058+j*.046,h-.149-.13*sin(j),.119],.011)
  }
  for(const y of [.23,1.28]){
   b.box('oak',ash,0,y,-.15,3.25,.127,.115)
   for(const x of [-.55,.55])for(let i=0;i<4;i++)b.cord(curve(20,t=>[x+.176*sin(t*2*PI),y+.031*i-.041,-.04+.19*cos(t*2*PI)]),.017,flax)
  }
  for(let i=0;i<4;i++)b.box('oak',oak,.99,i*.241,.17+.108*(3-i),.77,.066,.246)
  b.box('oak',bark,.99,.15,.39,.14,.91,.12)
  for(const x of [-.56,.56])b.box('oak',bark,x,1,.11,.24,.2,.11)
 })
 const gate=part(b=>{
  for(const x of [-.27,0,.27])b.box('oak',oak,x,.54,0,.256,1.6,.126)
  b.box('oak',ash,0,.97,.116,1.25,.097,.088)
  b.beam('oak',ash,[-.33,.1,.104],[.37,.92,.104],.11,.076)
  cuff(b,.19,.78,.151)
  b.cord([[.19,.89,.16],[.21,1,.2],[.22,1.07,.1]],.013,flax)
 })
 const pins=[-1,1].map(f=>part(b=>{
  b.beam('plain',f<0?iron:steel,[0,0,-.36],[0,0,.084],.051)
  b.tube('plain',f<0?iron:brass,arc(0,0,.107,.06),.015)
 },f*.51,.975,.161))
 spot(-.51,.975,.26,'Tap out the black pin');spot(.51,.975,.26,'Pull the brass ring')
 return {hint:['The dark one first','Now the bright one'],result:'Four men to lift one sack',move(n,k){
  pins.forEach((o,i)=>{o.position.z=.161+.32*k(i);o.position.y=.975-.91*k(i)**3})
  gate.position.y=-1.34*k(1,.95)
 }}
}
function ratchet({part,spot}){
 part(b=>{
  b.box('oak',bark,0,.79,.36,.61,.138,.14)
  b.beam('oak',oak,[0,-.37,.33],[0,.8,.36],.154)
  for(const f of [-1,1])b.beam('oak',ash,[.38*f,-.24,.33],[0,.72,.36],.084)
  b.tube('plain',steel,arc(0,.93,.335,.152),.012)
 })
 const band=part(b=>{
  cuff(b,0,0,0)
  for(let i=0;i<9;i++)b.box('plain',steel,-.063+i*.016,.067,0,.009,.024,.026)
 },0,.98,.424)
 const file=part(b=>{
  b.beam('oak',red,[.17,0,0],[.409,0,0],.059)
  b.box('brass',brass,.173,0,0,.039,.059,.06)
  b.box('plain',steel,-.066,0,0,.431,.044,.029)
  for(let i=0;i<37;i++)b.beam('plain',iron,[-.28+.011*i,-.021,.016],[-.263+.011*i,.021,.016],.004)
 },0,1.05,.46)
 spot(.319,1.055,.47,'Draw the file');spot(0,.98,.443,'Slip the iron off')
 return {hint:['Take the teeth down','Try the catch'],result:'Shut, and it comes off',move(n,k){
  file.position.x=.275*sin(k(0,.8)*PI*3)-.47*k(1);file.position.y=1.05-.47*k(1)
  band.position.z=.424+.203*k(1);band.rotation.z=.8*k(1)
 }}
}
function plainDucks({part,spot,cold,plump}){
 part(b=>{
  for(let j=0;j<58;j++){
   const x=(j%2?1:-1)*(.52+.035*(j%21)),z=.38*sin(j*4)-.18
   const h=.79+.31*sin(j*2.3),a=.13*cos(j)
   b.tube('plain',j%3?0x87834a:0x58572e,[[x,-.32,z],[x+a*.2,h*.62,z],[x+a,h,z+.03]],.009,5)
   if(j%3===1)b.round('plain',cold?0xcfbaa1:bark,x+a,h-.05,z+.03,.022,.19,.018,6)
  }
  for(let i=0;i<4;i++)b.round('oak',i%2?ash:oak,-.51+i*.345,-.39,0,.096,.73,.091,9)
  b.box('oak',oak,0,.37,0,1.32,.083,.31)
 })
 const birds=[-1,1].map(f=>part(b=>{
  plump(b,ash,0,0,0,.224,.094,.118,'oak')
  plump(b,0xd09459,.127*f,.105,0,.079,.114,.077,'oak')
  plump(b,0xc6894c,.152*f,.191,0,.087,.073,.084,'oak')
  plump(b,oak,.253*f,.18,0,.068,.018,.04,'oak')
  plump(b,iron,.178*f,.205,.073,.01,.011,.01,'plain')
  b.cord([[0,-.078,.01],[0,-.119,.179],[0,-.217,.185]],.014,flax)
  cuff(b,0,-.35,.18)
  for(let i=0;i<6;i++)b.beam('oak',0x985327,[f*(-.04+i*.023),.063,.1],[f*(-.2+i*.022),.016,.087],.011)
 },f*.243,.52,.035))
 const note=part(b=>{
  b.box('canvas',flax,0,0,0,.558,.12,.009)
  for(let i=0;i<6;i++)b.tube('plain',i%2?bark:red,curve(24,t=>[-.21+.41*t,.046-.015*i+.005*sin(58*t+i),.007]),.003)
 },0,.49,.252)
 spot(-.24,.57,.127,'Lift the first duck');spot(.24,.57,.127,'Lift its mate')
 return {hint:['Catch the line','Bring them together'],result:'We’re staying with the little ones',move(n,k){
  birds.forEach((o,i)=>{o.position.y=.52+.652*k(i)})
  note.visible=!!n;note.position.y=.49+.32*k(1);note.rotation.z=.67*(k(1)-k(0))
 }}
}

// The cut face is the existing memorial in the square. A pair of dividers
// sweeps the eleven short years onto Hart's paper in three strokes.
function badYears({part,spot}){
 part(b=>{
  // A rubbing on a clipboard. The two feet keep it legible even while
  // the town streams the carved slice and its plaque in behind it.
  for(const x of [-.51,.51]){
   b.box('oak',oak,x,0,.216,.061,2.19,.046)
   b.box('oak',oak,x,0,.216,.096,.067,.32)
   b.box('brass',brass,x,1.96,.244,.093,.065,.016)
  }
  b.box('oak',oak,0,.96,.211,1.04,1.22,.041)
  b.box('canvas',flax,0,1.04,.242,.969,1.079,.01)
  for(let j=0;j<12;j++){
   const r=.21+j*.019
   b.tube('plain',j===11?0x241810:0x67422c,curve(64,t=>{
    const a=2*PI*t,h=r+.009*sin(a*6)+.004*sin(a*11)
    return [cos(a)*h,1.62+sin(a)*h,.255]
   }),j===11?.012:.004,5)
  }
  b.box('canvas',flax,0,.998,.263,.72,.19,.012)
  for(const f of [-1,1])b.box('brass',brass,f*.32,1.12,.277,.024,.024,.021)
 })
 const ticks=curve(10,t=>part(b=>b.beam('plain',bark,[-.005,-.04,0],[.01,.05,0],.012),-.25+.5*t,1.09,.276))
 const dividers=part(b=>{
  for(const x of [.21,.42])b.beam('brass',brass,[.315,0,.15],[x,0,0],.024)
  b.box('plain',steel,.315,0,.154,.035,.049,.042)
 },0,1.62,.27)
 for(let i=0;i<3;i++){
  const a=i*2*PI/3
  spot(.315*cos(a),1.62+.315*sin(a),.423,['Set the points','Score four more','Finish the circle'][i])
 }
 return {hint:['Start on the right','Turn through four','Three to go'],result:'Eleven years without a summer',move(n,k){
  const f=k(0)+k(1)+k(2)
  dividers.rotation.z=2*PI*f/3
  ticks.forEach((o,i)=>o.visible=i<Math.round(11*f/3))
 }}
}

function hush({part,spot,plump}){
 part(b=>{
  for(const x of [-.78,.78]){
   b.round('oak',oak,x,-.31,0,.064,2,.046,8)
   for(let i=0;i<5;i++)b.round('hemp',flax,x,1.014+i*.022,0,.069,.02,.069,8)
  }
  b.box('oak',ash,0,1.044,0,1.82,.048,.076)
 })
 const birds=[-1,1].map((f,i)=>{
  const x=.34*f
  const body=part(b=>{
   const grey=i?0x667682:0xa2a69d
   for(const y of [-.015,.03])b.beam('plain',iron,[-.24*f,y,-.09],[0,.04,0],.044)
   plump(b,grey,0,0,0,.158,.114,.103)
   plump(b,0x425f5d,.071*f,.107,0,.079,.114,.082)
   plump(b,grey,.087*f,.196,0,.074,.069,.071)
   plump(b,iron,.109*f,.21,.062,.012,.013,.01,'plain')
   plump(b,ash,.16*f,.193,0,.054,.015,.023)
   for(const d of [-1,1])b.beam('plain',oak,[d*.042,0,0],[d*.042,-.139,.028],.015)
  },x,1.226,0)
  const wings=[-1,1].map(d=>part(b=>{
   for(let j=0;j<8;j++){
    const a=j*.025
    b.beam('plain',j%2?0x566776:0x465763,[(.08-a)*f,.01,0],[(.02-a)*f,.015,d*(.181+.021*j)],.033,.021)
   }
  },x,1.256,.071*d))
  const bell=part(b=>{
   b.cord([[0,.196,0],[-.03,.138,.07],[0,.106,.063]],.008,red)
   b.round('brass',brass,0,0,.064,.087,.115,.043,12)
   b.round('brass',brass,0,-.008,.064,.097,.022,.085,12)
   plump(b,iron,0,-.019,.064,.022,.026,.022,'plain')
  },x,.946,0)
  spot(x,1.052,.08,i?'Slip the second knot':'Take the first bell')
  return k=>{
   const t=k(i,1.3)
   bell.position.y=.946-.92*k(i);bell.position.z=.28*k(i)
   body.position.set(x+f*2*t,1.226+2.7*t, -4*t*t)
   wings.forEach((o,j)=>{
    const d=j?1:-1
    o.position.copy(body.position);o.position.z+=.071*d;o.position.y+=.03
    o.rotation.x=d*(t?sin(t*30)*1.1:.46);o.rotation.y=d*f*(t?.3:1.19)
   })
  }
 })
 return {hint:['Loose the bells','Listen past the wind'],duration:3.7,knocks:[.66,1.04,1.42,1.8,2.18,2.68,2.99],
 result:'Five. Then the little one, twice.',move(n,k){birds.forEach(f=>f(k))}}
}

function thumb({part,spot,plump}){
 const colours=[0x6e8890,0x8b5039,0x4a635a]
 part(b=>{
  b.box('oak',oak,0,1.05,0,1.34,.059,.085)
  b.round('oak',bark,0,-.28,-.08,.128,1.52,.116,10)
  for(let i=0;i<3;i++){
   const x=(i-1)*.371
   b.box('canvas',colours[i],x,.387,.064,.35,.729,.046)
   b.box('canvas',flax,x,.422,.091,.17,.117,.01)
   for(let j=0;j<=i;j++)b.beam('plain',oak,[x+j*.03-.03,.438,.103],[x+j*.03-.021,.511,.103],.009)
  }
 })
 const hems=colours.map((c,i)=>{
  const x=(i-1)*.371
  spot(x,.53,.135,['Lift the blue hem','Lift the brown hem','Follow the thread'][i])
  return part(b=>{
   b.box('canvas',c,0,0,0,.35,.172,.033)
   for(let j=-6;j<=6;j++)b.beam('canvas',i===2?red:flax,[j*.025,.139,.017],[j*.025+.012,.145,.018],.005)
  },x,.387,.122)
 })
 const wool=part(b=>{
  plump(b,red,0,.116,0,.074,.153,.068)
  for(let j=0;j<19;j++){
   const r=.07*Math.sqrt(1-((j-8)/11)**2)
   b.tube('canvas',j%3?0xb33124:0x831312,curve(42,t=>[r*cos(t*2*PI),j*.013+.004*sin(14*PI*t),r*sin(t*2*PI)]),.008,5)
  }
  b.cord([[.025,0,.037],[.1,.03,.078],[.165,.006,.091],[.213,.026,.063]],.006,red)
 },0,1.24,-.08)
 return {hint:['Read the hems','Another name','Three out of nine'],result:'The red thumb points south',move(n,k){
  hems.forEach((o,i)=>o.rotation.x=2.85*k(i))
  wool.rotation.x=1.48-1.08*k(2);wool.rotation.y=1.1*(1-k(2))
 }}
}
export const watchWork={wickets,ratchet,plainDucks,badYears,hush,thumb}
