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

function hooves({part,spot,cold,plump}){
 part(b=>{
  for(let i=-2;i<=4;i++){
   const x=i%2?.19:-.19,z=.58-.39*i,y=.041+z*.039
   plump(b,cold?0xb7c3c7:0x84613f,x,y-.056,z+.049,.13,.069,.203,'plain')
   for(const d of [-1,1])plump(b,bark,x+d*.035,y+.017,z,.029,.021,.074,'plain')
   if(i<2){
    plump(b,oak,x,y+.018,z+.081,.061,.023,.081,'plain')
    plump(b,bark,x,y+.016,z+.183,.04,.024,.035,'plain')
   }
  }
  for(let i=0;i<13;i++)plump(b,cold?0xcdd4d9:0x655738,.5+.149*sin(i),-.035,.26*cos(i),.06,.095,.056,'plain')
 })
 const thread=part(b=>b.cord(curve(60,t=>[-.19+.38*t,.08+.017*sin(t*40),-.59+t*.39]),.011,0x387fbe))
 spot(-.19,.08,-.59,'Try the stag’s print');spot(.19,.08,-.2,'Catch the blue thread')
 return {hint:['Look inside the hoofprint','Draw it up'],result:'A man going the other way',move(n,k){
  thread.position.y=.19*k(0)+.78*k(1)
  thread.rotation.z=.6*(k(1)-k(0))
 }}
}
function knitting({part,spot}){
 const blue=0x235480
 part(b=>{
  for(const f of [-1,1]){
   b.cord([[f*.72,1.43,.1],[f*.36,1.367,.09],[0,1.35,.091]],.009,flax)
   b.round('oak',bark,f*1.02,-.68,0,.122,3.9,.073,9)
   b.tube('oak',oak,[[f,1,0],[f*.88,1.28,0],[f*.74,1.29,.083],[f*.672,1.48,.142]],.04)
   for(let j=0;j<7;j++)b.beam('oak',bark,[f,1.67+j*.23,0],[f*(1.46+.27*cos(j)),1.61+j*.25,.35*sin(j)],.041)
  }
 })
 const wool=part(b=>{
  for(const f of [-1,1]){
   b.box('canvas',blue,f*.524,1.146,.059,.322,.19,.055)
   b.box('canvas',flax,f*.672,1.147,.059,.044,.184,.059)
  }
  b.box('canvas',blue,0,.638,.063,.726,.69,.059)
  for(let j=0;j<28;j++)b.tube('canvas',j%8?0x406e94:flax,curve(68,t=>[-.36+t*.72,.657+j*.024+.005*sin(168*t),.095]),.005,4)
  for(const d of [-1,1]){
   b.cord(curve(64,t=>[-.34+.67*t,1.04+.068*sin(t*8)+d*(.07+.043*cos(t*10)),.11]),.014,flax)
   b.cord(curve(20,t=>[.254+.045*cos(t*2*PI),.922+.053*sin(t*2*PI),.122]),.01,red)
  }
  b.cord([[.244,.87,.12],[.232,.818,.15],[.262,.741,.14],[.238,.69,.136]],.008,red)
  b.cord(arc(0,1.32,.093,.085),.021,flax)
 })
 spot(-.25,1.22,.091,'Hook the first sleeve');spot(.35,1.22,.091,'Stretch the other across');spot(.254,.922,.122,'Feel for the dropped stitch')
 return {hint:['First the left cuff','Now the right','Try the red loop'],result:'The whole bay, down to the door',move(n,k){
  wool.scale.x=.38+.31*k(0)+.31*k(1);wool.position.x=.211*(k(1)-k(0));wool.rotation.x=.12*k(2);wool.position.z=-.16*k(2)
 }}
}

// The stack and the wall share their course heights. The stock of firewood
// goes round the door, leaving just the end grain of the latch to find.
function logs(b,x,n,skip=false){
 for(let i=0;i<11;i++)for(let j=0;j<n;j++){
  if(skip&&i===5&&j===3)continue
  const X=x+j*.187+.014*cos(i*2+j),y=.097+i*.18,z=.21+.035*sin(i*3+j*7)
  b.tube('oak',i%3?bark:oak,[[X,y,-.055],[X,y,z]],.104,8)
  for(let l=0;l<3;l++)b.tube('oak',l===1?0xc18b52:ash,[[X,y,z+.002*l],[X,y,z+.003+.002*l]],.086-l*.028,9)
  b.beam('plain',bark,[X,y,z+.011],[X+.031*cos(j),y+.057*sin(i+j),z+.011],.006)
 }
}
function shortLog({part,spot}){
 const door=part(b=>{
  b.box('oak',bark,.658,0,-.07,1.32,2.03,.077)
  logs(b,.095,7,true)
  for(const h of [.28,1.65])b.box('plain',iron,.65,h,-.122,1.29,.061,.045)
 },-.66,.336,0)
 const latch=part(b=>{
  b.tube('oak',ash,[[0,0,-.18],[0,0,.308]],.091,9)
  b.cord(arc(0,0,.315,.053),.008,0x305e7e)
  b.cord([[0,-.053,.319],[.021,-.091,.34],[0,-.163,.331]],.008,0x305e7e)
 },0,1.33,0)
 spot(0,1.33,.315,'Pull the short log');spot(.35,1.43,.162,'Ease the stack inwards')
 return {hint:['Find the blue loop','Push on the wood'],result:'Two grooves under the latch',move(n,k){
  latch.position.z=.44*k(0);latch.position.y=1.33-.96*k(1)
  latch.visible=k(1)<.9;door.rotation.y=1.52*k(1,.91)
 }}
}
function dayPay({part,spot,plump}){
 const halves=[-1,1].map(d=>part(b=>{
  for(let i=0;i<18;i++){
   const p=(j,y)=>[d*.112*sin(j*PI/18),y,.112*cos(j*PI/18)]
   const a=d>0?i:i+1,c=d>0?i+1:i
   b.face('brass',i%3?brass:0xc89448,[0,.021,0],p(a,.021),p(c,.021),[0,.021,0])
   b.face('brass',brass,p(i,.001),p(i+1,.001),p(i+1,.021),p(i,.021))
   b.beam('plain',oak,p(i,.022),p(i+1,.022),.008)
  }
  for(let i=0;i<3;i++)b.box('plain',bark,d*.043,.022,(i-1)*.043,.039,.008,.007)
 },.339*d,.92,.154))
 const mitten=part(b=>{
  plump(b,red,0,.057,0,.071,.114,.034)
  for(let i=0;i<13;i++)b.tube('canvas',i===1?flax:0xb13628,curve(22,t=>[.068*cos(2*PI*t),i*.011-.029,.035*sin(2*PI*t)]),.008,5)
  for(const d of [-1,1])b.beam('oak',ash,[d*.04,-.068,0],[d*.04,.206,0],.009)
 },.293,1.29,-.209)
 spot(-.339,.945,.154,'Put your half in the slot');spot(.339,.945,.154,'Fit the broken edge');spot(.293,1.29,-.189,'Lift the mitten')
 return {hint:['Your half','His half','The last name'],result:'The top stick is under your chin',sound:'coin',move(n,k){
  halves.forEach((o,i)=>o.position.x=(2*i-1)*(.339-.338*k(i)))
  mitten.position.x=.293+.32*k(2);mitten.rotation.z=-.34*k(2)
 }}
}

function cottage({part,cold}){
 part(b=>{
  for(let i=-9;i<=9;i++)b.box('plain',i%3?oak:0x83503a,i*.304,-.49,0,.301,.49,4.32)
  for(let i=0;i<3;i++)b.box('oak',ash,0,-.65,2.405+i*.51,2.62,.538-i*.112,.51)
  for(const f of [-1,1]){
   for(let j=0;j<12;j++){
    const y=.1+j*.204
    b.tube('oak',j%2?oak:bark,[[2.79*f,y,-2.23],[2.79*f,y,2.27]],.13,8)
    const gap=j>5&&j<10?.68:0
    b.tube('oak',ash,[[2.95*f,y,-2],[gap*f,y,-2]],.13,8)
    b.box('oak',oak,1.74*f,j*.204,1.98,2.13,.2,.116)
   }
   logs(b,f===1?.788:-2.658,11)
   b.box('oak',bark,.71*f,0,1.99,.109,2.19,.194)
   b.box('plain',0x311917,.231*f,.001,1.23,.027,.004,1.43)
   b.box('oak',ash,.259*f,.001,1.23,.013,.005,1.43)
   b.box('oak',ash,.684*f,1.18,-1.811,.078,.92,.106)
   for(let i=0;i<5;i++)b.beam('oak',bark,[0,2.86,i*1.12-2.21],[3.22*f,2.37,i*1.12-2.21],.16)
   for(let i=0;i<17;i++){
    const x=(.1+i*.2)*f,y=2.85-.031*i
    b.box('oak',oak,x,y,-.035,.218,.128,5.4)
    b.box('plain',cold?0xe5e2d5:i%3?0x545533:0x686334,x,y+.125,-.035,.221,.144,5.34+.07*sin(i))
   }
   b.box('oak',ash,1.04*f,0,-1.257,.129,.87,.119)
  }
  b.box('oak',bark,0,2.037,2,1.4,.54,.23)
  for(let i=-2;i<=2;i++){
   b.box('plain',i%2?ash:0xc18a56,0,.831,-1.461+i*.166,2.39,.089,.165)
   for(const f of [-1,1])b.round('plain',iron,1.13*f,.92,-1.461+i*.166,.008,.003,.008,6)
  }
  for(const y of [1.204,1.989])b.box('oak',ash,0,y,-1.801,1.43,.063,.12)
  for(let i=-2;i<=2;i++)b.box('oak',bark,.224*i,1.255,-1.788,.024,.756,.036)
  for(let j=0;j<7;j++){
   const x=-.983+.081*j
   b.box('plain',ash,x,.922,-1.44,.072,.031,.286)
   b.beam('plain',bark,[x,.955,-1.521],[x-.022,.955,-1.36],.008)
   b.beam('plain',bark,[x,.955,-1.46],[x+.026,.955,-1.4],.009)
  }
  // Woven sampler. The first child wears blue. The last bundle is held
  // under its carrier's chin. The unfinished mitten covers that figure.
  b.box('canvas',flax,0,1.086,-1.84,.94,.623,.032)
  for(const f of [-1,1])b.cord([[-.44*f,1.702,-1.82],[-.56*f,1.851,-1.8]],.009,flax)
  b.cord(curve(50,t=>[.293+.106*cos(2*PI*t),1.23+.119*sin(2*PI*t),-1.803]),.004,red)
  b.cord(curve(70,t=>[.052+.193*t,1.35+.014*sin(35*t),-1.8]),.004,red)
  for(let j=0;j<5;j++){
   const x=.146*(j-2),y=1.49-.067*j
   if(j)b.cord([[x-.102,y+.079,-1.807],[x-.075,y+.079,-1.807],[x-.074,y,-1.807],[x-.035,y,-1.807]],.008,red)
   b.tube('plain',bark,arc(x,y+.058,-1.811,.021),.01)
   b.beam('canvas',j?0x354835:0x316c97,[x,y+.027,-1.807],[x,y-.033,-1.807],.037)
   for(const f of [-1,1]){
    b.beam('canvas',oak,[x,y-.028,-1.808],[x+.025*f,y-.064,-1.808],.011)
    b.beam('canvas',oak,[x,y+.019,-1.808],[x+.042*f,y-.011,-1.808],.01)
   }
   if(j===4)for(let i=0;i<4;i++)b.beam('oak',i%2?ash:bark,[x-.049,y-.012+i*.012,-1.782],[x+.056,y-.01+i*.012,-1.782],.011)
  }
  b.box('plain',oak,-1.94,.433,.07,.582,.078,.568)
  for(const f of [-1,1])for(const d of [-1,1])b.box('oak',ash,-1.94+f*.243,0,.07+d*.232,.069,d<0?1.15:.446,.071)
  for(let i=0;i<3;i++)b.box('oak',oak,-1.94,.725+i*.132,-.16,.476,.091,.063)
 })
 return {move(){}}
}


function chimes({part,spot,cold,plump}){
 const green=0x438976
 part(b=>{
  for(const x of [-.66,.66]){
   b.round('oak',bark,x,-.6,0,.085,2.78,.062,8)
   for(let i=0;i<4;i++)b.round('hemp',flax,x,1.914+i*.029,0,.099,.027,.099,9)
  }
  b.box('oak',ash,0,1.91,0,1.64,.119,.105)
 })
 const screen=part(b=>{
  for(let j=0;j<7;j++)b.box('oak',j%2?oak:bark,.079+.164*j,.38,0,.158,1.4,.046)
  b.beam('oak',ash,[.046,.54,.056],[1.1,1.66,.056],.065)
  b.tube('brass',brass,arc(1.044,1.12,.121,.072),.017)
 },-.57,0,-.192)
 const glasses=curve(4,t=>part(b=>{
  const h=.23+.15*sin(t*PI)
  b.cord([[0,0,0],[0,-.31,0]],.009,flax)
  b.round('brass',brass,0,-.34,0,.057,.069,.034,12)
  b.round('plain',green,0,-.34-h,0,.063,h,.033,12)
  b.round('glass',0x79cf9a,0,-.375-h,0,.078,h+.015,.055,12)
  b.round('brass',brass,0,-.376-h,0,.082,.018,.081,12)
  b.cord([[0,-.34-h,0],[0,-.493-h,0]],.006,flax)
  plump(b,brass,0,-.453-h,0,.029,.039,.029,'brass')
  b.beam('plain',0xb8f8d5,[.034,-.344,.019],[.047,-.32-h,.052],.008)
 },-.43+.86*t,1.958,.052))
 spot(0,1.31,.113,cold?'Warm the glass':'Cup the middle glass')
 spot(0,1.12,.08,'Breathe out')
 return {hint:['Cup the glass or lift the shutter','Let the air out slowly'],either:{at:0,point:[.474,1.12,-.071],label:'Open the shutter'},
 sound:'glint',duration:2.55,result:'The rest of the note comes from the bay',move(n,k,other){
  screen.rotation.y=other?1.66*k(0):0
  glasses.forEach((o,i)=>{
   const t=k(1,2.1)
   o.rotation.z=.182*sin(t*21-i)*sin(t*PI)+(i===2&&!other?.19*(k(0)-k(1)):0)
  })
 }}
}

// Broken voussoirs, lintel, jambs and six empty pairs. The opening itself
// is a work piece, so its reveal survives the reading and the next choice.
function arch({part,cold}){
 part(b=>{
  const rock=[0x665e54,0x817464,0x584f48,0x74685a]
  for(const f of [-1,1]){
   for(let j=0;j<10;j++){
    const h=j*.286
    b.box('stone',rock[j%4],1.41*f,h-.3,0,.81,.28,1.22)
    if(j%4===0)b.box('stone',rock[2],1.41*f,h-.34,0,.923,.071,1.36)
    for(let l=0;l<4;l++){
     if(j+l+(f>0?1:0)>8)continue
     b.box('stone',rock[(l+j)%4],(2.42+l*1.21)*f,h-.47,0,1.203,.28,1.01)
    }
   }
   for(let j=0;j<12;j++){
    const x=(2+.36*j)*f
    b.box('stone',rock[j%4],x,-.04*j-.4,.88+.049*j,.473,.46+.06*cos(j),.71)
   }
   b.box('stone',rock[1],1.41*f,2.56,0,1.06,.219,1.46)
   b.box('stone',cold?0xbcc7cb:rock[2],1.41*f,2.77,0,1.02,.073,1.42)
   for(let j=0;j<14;j++)b.box('brass',brass,1.113*f,.24+.16*j,.625,.058,.072,.017)
   b.round('stone',rock[0],4.84*f,.11,-5.45,.6,f>0?4.75:2.88,.44,8)
   b.box('stone',rock[1],4.84*f,.13,-5.45,1.45,.69,1.45)
   for(let j=0;j<3;j++){
    const x=f*(1.32+j*.58)
    for(const d of [-1,1]){
     b.box('plain',j%2?oak:bark,x+.091*d,.049,.981,.159,.106,.299)
     b.round('plain',j%2?oak:bark,x+.091*d,.079,.933,.089,.182+.049*j,.091,9)
     b.round('plain',0x241814,x+.091*d,.26+.049*j,.933,.072,.006,.072,9)
     for(let i=0;i<4;i++)b.box('canvas',flax,x+.091*d,.132+.028*i,1.017,.083,.008,.022)
    }
   }
  }
  for(let i=0;i<13;i++){
   const a=(i+.5)*PI/13,r=1.37
   b.beam('stone',rock[(i+1)%4],[.938*cos(a),2.8+.938*sin(a),0],[1.79*cos(a),2.8+1.79*sin(a),0],.321,1.15)
   b.tube('brass',brass,[[r*cos(a-.123),2.8+r*sin(a-.123),.609],[r*cos(a+.123),2.8+r*sin(a+.123),.609]],.028,5)
  }
  b.box('stone',rock[1],0,2.41,0,2.68,.391,1.21)
  for(let j=-3;j<=3;j++){
   const x=j*.307
   b.tube('brass',brass,arc(x,2.613,.624,.102),.018)
   b.beam('plain',bark,[x-.049,2.549,.626],[x+.029,2.666,.626],.012)
  }
 })
 return {move(){}}
}
function sixHands({part,spot,plump}){
 const door=part(b=>{
  b.box('plain',0xb8bba3,0,.166,-.046,2.06,2.34,.069)
  b.box('glass',0xe5ecd9,0,.166,.031,2.06,2.34,.019)
  for(const f of [-1,1]){
   b.box('brass',brass,f*.944,.08,0,.131,2.47,.11)
   b.box('oak',bark,f*.931,.09,.066,.05,2.33,.022)
  }
  for(const y of [.16,2.24])b.box('brass',brass,0,y,.046,2.14,.141,.092)
  for(let j=0;j<9;j++)b.tube('glass',0xf7f3e9,curve(18,t=>[-.87+j*.213+.044*sin(t*6+j),.31+t*1.93,.025]),.009,5)
 })
 const hands=[[-.55,1.63,1.05],[.49,1.72,1],[-.17,1.51,.84],[.52,1.12,.84],[-.5,1.03,.78],[0,.823,.7]].map(([x,y,r],i)=>{
  const o=part(b=>{
   const tone=i===5?0x824738:0x4f5049
   plump(b,tone,0,0,0,.107,.126,.014,'plain')
   for(let j=0;j<4;j++){
    const u=(j-1.5)*.05,h=[.248,.293,.322,.287][j]
    b.tube('plain',tone,[[u,.048,0],[u*1.26,.175,0],[u*1.6,h,0]],.022,7)
    plump(b,tone,u*1.6,h,0,.022,.021,.021,'plain')
   }
   b.tube('plain',tone,[[.043,-.041,0],[.11,.008,0],[.176,.119,0]],.032)
   plump(b,tone,.176,.12,0,.031,.03,.021,'plain')
   b.beam('plain',tone,[-.017,-.205,0],[0,-.046,0],.12,.015)
  },x,y,.009)
  o.rotation.z=.24*cos(i*5)
  return {o,r,y}
 })
 spot(.49,1.72,.066,'Clear the glass');spot(0,.823,.067,'Put your hand to hers')
 return {hint:['Six hands','The little one waits'],duration:2.6,result:'She folds your hand into a fist',move(n,k){
  door.position.y=-.09*k(1,1.7)
  hands.forEach(({o,r,y},i)=>{
   const t=i===5?k(1,1.51):Math.max(0,Math.min(1,2*k(0,1.08)-i*.23))
   o.position.y=y-t*.22
   o.scale.setScalar(r*(1-.24*t))
   o.position.z=.009-.06*t*t
  })
 }}
}
function watchList({part,spot}){
 part(b=>{
  for(const f of [-1,1])b.round('oak',oak,.589*f,-.6,0,.064,2.44,.062,8)
  b.box('oak',ash,0,1.726,0,1.35,.087,.119)
 })
 const board=part(b=>{
  b.box('oak',bark,0,-.455,0,1.093,.91,.071)
  for(const d of [-1,1]){
   b.box('canvas',flax,0,-.417,d*.041,1.02,.83,.018)
   for(let i=0;i<7;i++){
    const x=(i-3)*.131
    b.box('plain',oak,x-.066,-.36,d*.05,.004,.73,.006)
    if(d<0&&i===6)continue
    for(let j=0;j<8;j++)b.cord(curve(16,t=>[x-.046+.091*t,.335-j*.086+.013*sin(t*(16+i)+j*3),.055*d]),.005,j%3?bark:red)
   }
  }
  b.tube('brass',brass,[[0,-.504,0],[0,-.616,0]],.027)
 },0,1.188,0)
 spot(0,.657,.021,'Lift the peg');spot(.416,1.14,.038,'Turn over the list')
 return {hint:['The peg below','Read the other side'],result:'Four to sit. Two to wake them.',move(n,k){
  board.position.y=1.188+.065*(k(0)-k(1));board.rotation.y=k(1,.93)*PI
 }}
}
function relief({part,spot}){
 part(b=>{
  for(const f of [-1,1]){
   const x=f*.521
   b.box('plain',oak,x,.483,.01,.731,.074,.647)
   for(const d of [-1,1])for(const i of [-1,1])b.box('oak',ash,x+d*.316,-.16,.275*i,.072,i<0?1.56:.659,.073)
   for(let i=0;i<3;i++)b.box('oak',oak,x,.834+i*.169,-.263,.57,.115,.046)
   b.box('canvas',f===1?0x526153:0x864936,x,.558,0,.625,.105,.549)
  }
  b.box('oak',bark,.971,-.15,-.342,.104,2.27,.112)
  b.box('oak',oak,.684,1.96,-.342,.731,.091,.114)
  b.cord([[.41,2,-.28],[.41,1.777,-.28]],.014,flax)
  b.round('brass',brass,.41,1.51,-.28,.177,.277,.071,16)
  b.round('brass',brass,.41,1.478,-.28,.192,.041,.171,16)
 })
 const stocking=part(b=>{
  for(let i=0;i<7;i++)b.round('canvas',i===3?flax:red,0,.037*i,0,.057,.038,.058,9)
  b.box('canvas',red,-.059,0,.016,.171,.075,.098)
 },.421,1.29,-.263)
 const cord=part(b=>{
  b.cord(curve(30,t=>[-.832+1.26*t,1.33+.22*t-.284*sin(PI*t),-.247+.08*sin(12*t)]),.016,flax)
  b.tube('canvas',red,arc(-.829,1.342,-.192,.054),.019)
 },.29,-.57,.38)
 spot(.42,1.33,-.204,'Pull the stocking out');spot(-.54,.764,.164,'Tie on the next chair')
 return {hint:['What’s in the bell?','Tie the other end'],sound:'metal',result:'Six people look up at once',move(n,k){
  stocking.position.y=1.29-.62*k(0);stocking.position.z=-.263+.26*k(0)
  cord.position.set(.29*(1-k(1)),-.57*(1-k(1)),.38*(1-k(1)))
 }}
}
export const watchWork={wickets,ratchet,plainDucks,badYears,hush,thumb,hooves,knitting,cottage,shortLog,dayPay,chimes,arch,sixHands,watchList,relief,breakfast}

function breakfast({part,plump}){
 part(b=>{
  for(const f of [-1,1])b.box('oak',oak,f*.65,-.49,0,.078,.99,.493)
  b.box('oak',ash,0,.49,0,1.584,.063,.582)
  b.box('canvas',flax,0,.556,0,1.536,.014,.546)
  for(let i=-3;i<=3;i++){
   const x=.207*i
   b.round('plain',i%2?0x476878:0x735144,x,.569,.105,.059,.079,.096,12)
   b.round('plain',0xc18a56,x,.648,.105,.087,.009,.087,12)
   b.beam('oak',oak,[x,.65,.13],[x+.081,.78,.14],.013)
  }
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.318
   plump(b,0xb07237,x,.624,-.116,.141,.078,.097,'plain')
   for(let j=-1;j<=1;j++)b.beam('plain',flax,[x+.054*j-.024,.69,-.137],[x+.054*j+.024,.696,-.097],.011)
  }
 })
 return {move(){}}
}
