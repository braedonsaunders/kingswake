import {iron,brass} from './portsMason.js'

const {PI,cos,sin}=Math
const chalk=0xe4d8af,ash=0xaf7343,blue=0x405879,tar=0x392923,red=0x9b3523,lead=0x6f726d
const curve=(n,at)=>Array.from({length:n+1},(_,i)=>at(i/n))
const circle=(x,y,z,r)=>curve(32,t=>[x+r*cos(t*PI*2),y,z+r*sin(t*PI*2)])
function chain(b,x,y,z,n){
 for(let i=0;i<n;i++)b.tube('plain',i%2?lead:iron,curve(18,t=>{
  const u=cos(t*PI*2),v=sin(t*PI*2)
  return [x+.129*i+.095*u,y+(i%2?.05:.012)*v,z+(i%2?.009:.049)*v]
 }),.012,6)
}
function folded(b,x,y,z,w,h){
 for(let i=0;i<12;i++){
  const edge=(j,k)=>[x+w*(j/12-.5),y+h*k+.008*sin(j*.65),z+.014*sin(.81*j)]
  b.face('canvas',chalk,edge(i,0),edge(i+1,0),edge(i+1,1),edge(i,1))
 }
 for(let i=1;i<=4;i++)b.tube('plain',tar,curve(9,t=>[x+w*(t*.67-.38),y+i*h*.18+.004*cos(i*9+t*27),z+.022]),.003)
}
function decoy({part,spot,cold,plump}){
 part(b=>{
  b.round('oak',tar,-.46,-.29,0,.069,1.22,.07,9)
  b.beam('oak',ash,[-.46,.94,0],[.55,.81,-.04],.06,.07)
  for(let i=0;i<4;i++)b.cord(circle(-.46,.82+i*.026,0,.083),.014,chalk)
  for(let i=0;i<17;i++)b.tube('plain',i%2?0x93813a:0x81733a,[[-.58+i*.021,-.28,-.17],[-.52+i*.019,.22,-.15],[-.49+i*.019,.57+.28*cos(13*i),-.19]],.007,5)
 })
 const duck=part(b=>{
  plump(b,0xa36b3f,0,0,0,.301,.118,.13,'oak')
  for(let j=0;j<9;j++){
   const x=.019+j*.024
   b.beam('oak',j%2?0x475741:0x353d34,[x-.12,.07,.089],[x+.077,.04,.11-.008*j],.029,.022)
  }
  b.beam('oak',0x2e3527,[.18,.027,0],[.36,.093,.018],.083,.035)
  b.round('plain',brass,-.17,.077,0,.075,.014,.077,16)
 },0,.23,.06)
 const head=part(b=>{
  plump(b,red,0,.048,0,.075,.124,.073,'oak')
  plump(b,0x234236,-.027,.152,0,.107,.102,.092,'oak')
  plump(b,0xd29941,-.148,.135,0,.093,.022,.052,'oak')
  for(const f of [-1,1]){
   plump(b,brass,-.075,.167,.083*f,.013,.013,.011,'brass')
   plump(b,tar,-.077,.168,.09*f,.008,.008,.008,'plain')
  }
  b.round('oak',ash,0,-.052,0,.041,.087,.041,9)
 })
 const paper=part(b=>folded(b,0,0,0,.253,.111))
 spot(.14,.26,.18,cold?'Hook her through the saw cut':'Hook the leg')
 spot(-.17,.86,.116,'Undo the red neck')
 return {hint:['Pull her in','Turn the head'],result:'A note round a nail',move(n,k){
  duck.position.y=.23+.5*k(0);head.position.set(-.17+.32*k(1),duck.position.y+.08+.186*k(1),.06)
  head.rotation.y=k(1)*2.85;paper.visible=k(1)>.3;paper.position.set(-.158,.808,.132)
 }}
}
function hatch({part,spot,cold}){
 part(b=>{
  for(const f of [-1,1]){
   b.box('oak',0x553826,f*.48,-.31,0,.16,1.46,.18)
   for(let j=0;j<6;j++)b.round('hemp',chalk,f*.48,.9+j*.035,0,.128,.031,.122,9)
   if(!cold)for(let i=0;i<6;i++)b.box('oak',i%2?tar:0x573e2e,f*1.32,i*.206-.07,0,1.51,.203,.154)
  }
  for(let i=-4;i<=4;i++)b.box('plain',iron,i*.085,-.28,-.13,.028,1.38,.041)
  b.box('oak',tar,0,1.05,0,1.2,.14,.14)
  chain(b,-.51,.084,.141,9)
 })
 const gate=part(b=>{
  for(let i=0;i<5;i++)b.box('oak',i%2?0x73442e:0x6c4934,0,i*.196,0,.787,.192,.11)
  for(const y of [.13,.79])b.box('plain',iron,0,y,.06,.796,.07,.038)
  for(const f of [-1,1])for(const y of [.16,.82])b.tube('brass',brass,[[f*.32,y,.04],[f*.32,y,.1]],.022,8)
 })
 const bar=part(b=>{
  b.box('plain',lead,0,0,0,.69,.07,.043)
  b.tube('brass',brass,curve(19,t=>[.066*cos(2*PI*t),.072*sin(2*PI*t),.033]),.013)
 },.194,.536,.118)
 spot(.19,.54,.151,cold?'Free the hatch line':'Turn the catch');spot(-.28,.82,.088,'Lift for the man below')
 return {hint:['Draw the bar','Lift the hatch'],result:'Three hands on the line',echo:true,move(n,k){
  bar.position.x=.194-.39*k(0)
  bar.position.y=.536+.53*k(1)
  gate.position.y=.53*k(1)
 }}
}
function leads({part,spot}){
 part(b=>{
  for(const f of [-1,1])b.round('oak',tar,.53*f,-.2,0,.064,1.73,.063,8)
  b.box('oak',ash,0,1.4,0,1.27,.138,.112)
  for(let i=-1;i<=1;i++){
   for(let j=0;j<=i+1;j++)b.box('plain',chalk,i*.33-.021*j,1.43,.06,.009,.076,.009)
   for(let j=0;j<5;j++)b.tube('hemp',chalk,curve(20,t=>[i*.33+.016*j-.04,1.47+.097*sin(PI*2*t),.079*cos(PI*2*t)]),.007)
  }
 })
 const plumbs=[-1,0,1].map(i=>part(b=>{
  b.round('plain',lead,0,-.141,0,.058,.185,.029,8)
  for(let j=0;j<3;j++)b.round('brass',brass,0,-.12+j*.018,0,.057-j*.002,.009,.06,9)
  b.cord([[0,.047,0],[0,1.02,0]],.009,chalk)
 },.33*i,.49,.008))
 spot(0,.49,0,'Match the second night');spot(.33,.49,0,'Take up the third')
 return {hint:['Set the second lead','Set the last'],result:'Three hands less water',move(n,k){
  plumbs[1].position.y=.49+.148*k(0);plumbs[2].position.y=.49+.296*k(1)
 }}
}
function filed({part,spot}){
 part(b=>{
  b.box('oak',0x422f27,0,.44,0,2.45,.21,.34)
  for(const x of [-.76,.68])b.box('oak',tar,x,-.29,0,.13,1.03,.14)
  for(let i=0;i<3;i++)b.box('oak',0x664233,0,.65+.049*i,-.1,2.55,.047,.22)
  chain(b,-.78,.74,.057,6);chain(b,.248,.74,.057,4)
  for(let i=0;i<3;i++)b.tube('plain',chalk,[[.23,.57-i*.045,.174],[.29,.552-i*.045,.174],[.43,.552-i*.045,.174],[.49,.57-i*.045,.174]],.005)
 })
 const link=part(b=>{
  b.tube('plain',lead,curve(30,t=>[.142*cos(PI*2*t),.076*sin(PI*2*t),0]),.021)
  for(let i=0;i<10;i++)b.box('plain',0xd2c9aa,.125,-.038+i*.007,.014,.035,.003,.009)
 },.064,.82,.076)
 spot(-.085,.82,.081,'Turn the link');spot(.204,.82,.064,'Ease the cut apart')
 return {hint:['Find the bright side','Push it clear'],result:'File teeth. All one way.',move(n,k){
  link.rotation.x=(1-k(0))*PI*.53;link.position.y=.82+.145*k(1)
 }}
}
function supper({part,spot,plump}){
 part(b=>{
  for(const f of [-1,1])b.beam('plain',iron,[.31*f,-.16,0],[.174*f,.47,0],.033)
  b.round('plain',iron,0,.442,0,.32,.057,.339,24)
  b.tube('plain',lead,circle(0,.507,0,.331),.013,7)
  b.beam('plain',iron,[.165,.46,.162],[.454,.46,.447],.044)
 })
 const cakes=Array.from({length:6},(_,i)=>part(b=>{
  plump(b,0x713418,0,0,0,.085,.027,.084,'plain')
  plump(b,0xd18e42,0,.013,0,.08,.023,.08,'plain')
  for(let j=0;j<5;j++)plump(b,0x934c24,.042*cos(j*7),.033,.042*sin(j*7),.014,.005,.009,'plain')
 },.192*cos(i*PI/3),.533,.192*sin(i*PI/3)))
 spot(-.185,.53,0,'Scrape the first three free');spot(.19,.53,0,'Turn the other three')
 return {hint:['Scrape round the pan','Turn the cakes'],result:'Six. All accounted for.',move(n,k){
  cakes.forEach(o=>{const a=k(o.position.x<0?0:1);o.position.y=.533+.139*sin(PI*a);o.rotation.x=a*PI})
 }}
}
function slate({part,spot,cold}){
 part(b=>{
  for(const f of [-1,1]){
   b.box('oak',ash,f*.57,-.46,0,.096,1.94,.107)
   b.cord([[f*.57,1.21,0],[f*.58,1.59,-.088],[f*.5,1.9,-.14]],.013,chalk)
   if(!cold)for(let j=0;j<5;j++)b.box('plain',0x5c6354,f*.946,-.32+j*.303,-.15,.94,.291,.377)
  }
  b.box('plain',0x253436,0,.362,0,1.13,.991,.083)
  for(const y of [.361,1.286])b.box('oak',ash,0,y,.02,1.16,.071,.134)
  for(let i=0;i<8;i++)b.box('plain',0x859080,.143*(i-3.5),.46,.044,.004,.746,.002)
  // Seven headings, seven identical ticks, one deep circular scrape.
  for(let i=0;i<7;i++){
   const x=(i-3)*.143
   for(let j=0;j<4;j++)b.tube('plain',chalk,[[x-.049+j*.024,1.11,.058],[x-.031+j*.023,1.205-.02*cos(j*2+i),.055]],.004)
   for(let j=0;j<5;j++){
    const y=.51+j*.113
    b.tube('plain',chalk,[[x-.031,y+.025,.054],[x-.009,y,.054],[x+.044,y+.069,.054]],.005)
   }
  }
  b.tube('plain',chalk,curve(23,t=>[.425+.069*cos(4*t),.538+.061*sin(4*t),.055]),.003)
 })
 const silt=[-1,1].map(f=>part(b=>{
  for(let j=0;j<9;j++)b.box('plain',j%2?0x52544a:0x56574d,.26*f,.439+j*.086,.069,.52,.084,.015)
 }))
 spot(-.231,.897,.074,cold?'Clear the rime from the names':'Brush the silt off the names')
 spot(.253,.626,.074,'Take the rubbing')
 return {hint:['Find the first name','Rub the roll'],result:'All present. One grown hand.',move(n,k){
  silt.forEach((o,i)=>{o.scale.y=1-k(i);o.visible=k(i)<1})
 }}
}
function tackle({part,spot,cold,work,ladder}){
 const turn=work==='turn',bow=turn||work==='dog'
 if(bow){
  part(b=>{
   for(const f of [-1,1])b.beam('oak',tar,[.28*f,-.34,-.14],[.154*f,.83,0],.098)
   b.round('oak',ash,0,-.32,0,.114,1.29,.108,12)
   for(let i=0;i<6;i++)b.cord(circle(0,.39+i*.051,0,.139),.027,hemp)
   b.round('plain',iron,0,.908,0,.137,.084,.142,12)
   b.beam('oak',ash,[-.43,.77,0],[.43,.77,0],.064)
   b.cord([[-.41,.77,0],[-.381,.53,.05],[-.42,.47,.2]],.011,red)
  })
  const pulley=part(b=>{
   b.round('oak',0x654227,0,0,0,.121,.082,.126,14)
   b.round('brass',brass,0,.082,0,.047,.026,.047)
   b.cord(curve(24,t=>[.157*cos(t*PI),.057,.157*sin(t*PI)]),.02,hemp)
  },.224,.6,.186)
  const handle=part(b=>b.beam('plain',lead,[-.34,.07,0],[.34,.07,0],.047),0,.934,0)
  spot(-.218,.78,0,turn?'Lean on the bar':cold?'Drive the ice dog':'Seat the pin')
  spot(.23,.709,.192,turn?'Take a turn':'Set the rope in the cheek')
  return {hint:turn?['Take up the slack','Belay the tow']:['Set the pin','Lead the rope'],result:turn?'Clear!':'The turn holds',move(n,k){
   handle.rotation.y=-k(0)*PI*.73-k(1)*.74;pulley.rotation.y=k(1)*PI
  }}
 }
 part(b=>{
  for(const f of [-1,1])b.beam('oak',tar,[.38*f,-.23,.11],[.38*f,.9,-.42],.102)
  b.beam('oak',ash,[-.48,.46,-.174],[.48,.46,-.174],.081)
  if(ladder){
   for(let i=0;i<5;i++){
    b.beam('oak',ash,[-.242,.153*i,.012-.097*i],[.242,.153*i,.012-.097*i],.067,.051)
    for(const f of [-1,1])b.cord([[.21*f,.15*i-.083,.072-.1*i],[.21*f,.15*i+.087,-.033-.1*i]],.019,hemp)
   }
   b.box('canvas',red,0,.617,-.447,.26,.113,.03)
  }else for(const f of [-1,1])b.cord(curve(23,t=>[.366*(1-2*t),.79-.52*sin(PI*t),-.19+f*.11]),.037,hemp)
 })
 const stop=part(b=>{
  b.beam('oak',red,[-.32,0,0],[.32,0,0],.094)
  for(const f of [-1,1])b.cord(circle(.22*f,.063,0,.047),.014,hemp)
 },0,.69,.042)
 const off=work==='chock'
 spot(-.23,.716,.051,off?'Slip the first eye':ladder?'Tie on the sail ladder':'Set the near sling')
 spot(.23,.716,.051,off?cold?'Knock out the chock':'Cast off':ladder?'Turn the red hand inboard':'Take the weight')
 return {hint:off?['Slip the eye','Let go']:['Make fast','Bring them aboard'],result:off?'Away':'Six aboard',move(n,k){
  stop.rotation.z=(off?-1:1)*.53*(k(0)-k(1));stop.position.y=.69-(off?.52:.17)*k(1)
 }}
}
const hemp=0xdfbb85
export const towWork={decoy,hatch,leads,filed,supper,slate,dog:tackle,turn:tackle,aboard:tackle,chock:tackle}
