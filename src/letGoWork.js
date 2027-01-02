// All dimensions are local to the work itself. The same draw functions make
// the idle object and its moving pieces. The oven is part of the Brick Moot.
import {iron,brass} from './portsMason.js'
const {PI,sin,cos}=Math,tar=0x342221,hemp=0xe0c194,red=0x952f22,oak=0x8a542f
const line=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
const loop=(x,y,z,r)=>line(28,t=>[x+r*cos(2*PI*t),y,z+r*sin(2*PI*t)])
function port({part,spot,branch}){
 const hot=branch===0
 part(b=>{
  // Saw cuts, the splayed cheeks of the port and a lifted lid.
  for(const f of [-1,1]){
   for(let i=0;i<8;i++){
    const w=i<3||i>6?1.19:.69,x=f*(1.19-w/2)
    b.box('oak',[0x563628,0x664130,0x46291e][i%3],x,.04+i*.218,-.125,w,.215,.21)
    for(const u of [1.05,.66])b.tube('plain',iron,[[u*f,.13+i*.218,-.03],[u*f,.13+i*.218,.009]],.019,7)
   }
   b.box('oak',red,.55*f,.684,0,.11,.89,.24)
   b.box('oak',tar,.577*f,.19,.11,.13,.5,.41)
   b.box('oak',0x613b26,.557*f,.67,.12,.123,.07,.4)
   b.cord([[.39*f,1.73,-.15],[.396*f,1.97,.37],[.4*f,1.874,.65]],.014,hemp)
   b.beam('plain',iron,[.35*f,1.61,.018],[.35*f,1.86,.66],.062,.029)
  }
  for(let i=0;i<4;i++)b.beam('oak',i%2?0x673a2b:0x77422b,[-.51,1.57+i*.068,.09+i*.173],[.51,1.57+i*.068,.09+i*.173],.182,.09)
  b.box('oak',0x5e2a19,0,.651,.128,1.2,.12,.36)
  b.box('plain',0x877766,0,.747,.173,.57,.067,.25)
  b.box('plain',0xaea089,0,.81,.173,.56,.008,.24)
  for(const f of [-1,1]){
   b.box('plain',0x736154,f*.252,.724,.132,.044,.121,.335)
   for(const z of [.085,.266])b.round('brass',brass,f*.252,.84,z,.012,.009,.012,6)
   for(let i=0;i<5;i++)b.tube('plain',0x35201a,[[f*.53,.8+i*.144,.123],[f*.554,.891+i*.144,.123]],.004)
  }
  b.cord([[.35,1.08,-.023],[.35,1.078,.179],[.377,1.059,.198],[.427,1.073,.182],[.409,1.109,.132],[.351,1.11,.069]],.012,hemp)
  for(let j=0;j<10;j++)b.tube('plain',0x28211e,[[.22,.82,.057],[.23+.05*cos(11*j),.83+.107*sin(11*j),.056]],.005)
  for(let i=0;i<6;i++)b.round('plain',i%2?iron:0x5a5046,-.42,.737+i*.035,.144,.124-i*.007,.037,.123-i*.007,12)
  for(let i=0;i<13;i++)b.round('plain',i%2?0xe2511c:0x4c2d21,-.42+.063*cos(i*8),.919+.023*cos(i*13),.144+.06*sin(i*8),.035,.043,.033,6)
 })
 const hammer=part(b=>{
  b.beam('oak',0xae7248,[0,.032,-.02],[.075,-.308,.17],.044,.038)
  for(let i=0;i<9;i++){
   const x=.043+i*.004,y=-.17-i*.015,z=.096+.0085*i
   b.cord(line(12,t=>[x+.026*cos(2*PI*t),y+.014*sin(2*PI*t),z+.022*sin(2*PI*t)]),.006,0x663b23)
  }
  b.box('plain',iron,0,0,0,.18,.068,.074)
  b.box('plain',0x948376,-.087,.002,0,.025,.062,.071)
 },.365,1.097,.137)
 const stages=line(16,t=>part(b=>{
  const a=t*t*5.3
  b.tube('plain',hot&&t<.5?0xe26628:0x928679,line(23,u=>[.211-(a?.384*sin(a*u)/a:.384*u),.841+(a?.384*(1-cos(a*u))/a:0),.196+.014*sin(u*PI)]),.019,7)
  b.tube('plain',hot?0xe78c51:0xeee4cc,line(23,u=>[.211-(a?.384*sin(a*u)/a:.384*u),.849+(a?.384*(1-cos(a*u))/a:0),.211+.014*sin(u*PI)]),.005,5)
  b.tube('plain',0x787474,[[.197,.841,.196],[.225,.841,.196]],.047,8)
 }))
 spot(hot?-.42:.205,hot?.95:.84,.18,hot?'Take up the hot nail':'Turn the head out')
 spot(.36,1.1,.14,'Bring the hammer down')
 return {hint:[hot?'Heat the bend':'Find the head','Strike the nail'],result:'It straightens. Watch the point.',move(n,k){
  const t=k(1),v=sin(t*PI)
  hammer.position.set(.365-.36*v,1.097-.197*v,.137+.057*v)
  const phase=Math.round(6*(1-k(0))+16*t*t)
  stages.forEach((o,i)=>{
   o.visible=i===phase
   if(hot&&o.visible)o.position.set(-.56*(1-k(0)),.12*(1-k(0))+.097*sin(k(0)*PI),0)
  })
 }}
}
function falcon({part,spot,plump,cold}){
 part(b=>{
  b.round('oak',tar,0,-.08,0,.071,1.14,.071,10)
  b.box('oak',oak,0,1.01,0,.75,.095,.103)
  for(let i=0;i<18;i++)b.tube('hemp',hemp,[[.22-i*.018,1.082,0],[.222-i*.018,1.002,.076],[.222-i*.018,.99,-.04]],.011)
  b.beam('oak',oak,[-.251,.948,0],[-.25,.949,.072],.025)
  b.beam('oak',oak,[0,.96,0],[-.25,.96,0],.026)
  for(let i=0;i<8;i++)b.cord(line(26,t=>[.205+.037*cos(2*PI*t),.764+.21*sin(PI*t*2),.086+i*.004]),.005,i%2?0x925237:0xb68963)
 })
 const body=part(b=>{
  for(const f of [-1,1]){
   for(let i=0;i<3;i++)b.tube('plain',brass,[[.049*f,.156,0],[.05*f,.049,0],[.05*f+.021*(i-1),.024,.057],[.05*f+.024*(i-1),-.011,.063]],.009)
   for(let i=0;i<4;i++)b.beam('canvas',i%2?tar:oak,[0,.13,0],[f*.026*i,-.038,-.31],.032,.009)
  }
  plump(b,0x584438,0,.194,-.026,.123,.166,.135)
  plump(b,0xe6c9a0,0,.191,.056,.096,.146,.084)
  for(let j=0;j<4;j++)for(let i=-2;i<=2;i++)b.tube('plain',0x754530,[[i*.028-.009,.118+j*.043,.137-.004*i*i],[i*.027,.101+j*.043,.139-.004*i*i],[i*.026+.009,.122+j*.043,.137-.004*i*i]],.0035)
  plump(b,0x3d3936,0,.355,.058,.089,.092,.091)
  for(const f of [-1,1]){
   plump(b,brass,.062*f,.363,.123,.016,.016,.013,'plain')
   plump(b,0x130e08,.063*f,.364,.131,.012,.012,.012,'plain')
  }
  b.tube('plain',brass,[[0,.348,.136],[0,.343,.19],[0,.317,.192]],.018,7)
 },0,1.092,0)
 const wings=[-1,1].map(f=>{
  const o=part(b=>{
   for(let i=0;i<11;i++){const z=i*.017
    b.beam('canvas',i%2?0x55453e:0x302b27,[.045*f,0,.056-z],[f*(.59-i*.026),-.052,.06-2*z],.048,.014)
    b.beam('canvas',0x956b4e,[.049*f,.017,.06-z],[f*(.284-i*.012),-.014,.067-1.49*z],.039,.017)
   }
  })
  body.add(o);o.position.set(.034*f,.256,0)
  return o
 })
 const hood=part(b=>{
  plump(b,0x82341f,0,0,0,.105,.105,.111)
  for(let i=0;i<3;i++)b.cord(loop(0,-.044+i*.009,0,.099+i*.002),.005,i===1?brass:tar)
  for(const f of [-1,1]){
   plump(b,0x593225,.066*f,.003,.057,.042,.054,.044)
   b.cord(line(19,t=>[.096*f*sin(t*PI*.78),.094*cos(t*PI*.78),.049]),.0035,hemp)
   b.cord([[.052*f,-.053,-.073],[.092*f,-.105,-.114],[.112*f,-.159,-.126]],.007,tar)
  }
  for(let i=-2;i<=2;i++)b.cord([[0,.084,0],[i*.022,.17,-.02]],.009,hemp)
 },0,1.45,.077)
 const note=part(b=>{
  b.box('canvas',0xe5d4ac,0,0,0,.176,.116,.009)
  for(let i=0;i<5;i++)b.box('plain',tar,-.02,.023*i-.046,.006,.086+.046*sin(i*14),.005,.002)
  b.cord([[-.056,.05,0],[-.031,.103,0],[0,.058,0]],.005,red)
 },-.212,.919,.083)
 const reel=part(b=>{
  for(const f of [-1,1])b.round('oak',oak,0,.11*f,0,.064,.02,.063)
  b.round('hemp',hemp,0,-.1,0,.046,.21,.046)
  for(let i=-4;i<=4;i++)b.cord(loop(0,.02*i,0,.047),.008,red)
 },-.251,.863,.041)
 spot(0,1.45,.091,'Lift the hood');spot(.214,.72,.12,cold?'Ease off the frozen jess':'Fly her round the web')
 return {either:{at:1,point:[-.25,.88,.082],label:'Let the line cut the web'},hint:['Lift the hood','Free the jess or pay out the cutting line'],result:'A letter under the bell',duration:4.1,move(n,k,other){
  reel.rotation.y=other?27*k(1,2):0
  hood.position.x=-.36*k(0);hood.position.y=1.45+.14*sin(k(0)*PI)-.314*k(0)
  const u=k(1,3.3),v=sin(u*PI)
  body.position.set(3*sin(u*PI*2)*v,1.092+v*4,-v*14)
  body.rotation.y=PI*(1+cos(PI*u))*Math.min(1,u*10)
  wings.forEach((o,i)=>{o.rotation.z=(i?1:-1)*(v>.02?.74*sin(u*44):-1.22)})
  note.visible=u>.93
 }}
}
function matchcord({part,spot,cold}){
 const c=part(b=>{
  for(let i=0;i<3;i++)b.box('oak',i===1?0x5b3c31:oak,0,i*.13,0,.88,.126,.19)
  for(let i=-1;i<=1;i++){
   b.box('plain',0x9a5845,.273*i,.39,0,.262,.092,.18)
   b.box('plain',iron,.27*i,.481,0,.12,.005,.109)
  }
  b.cord(line(35,t=>[-.56+.642*t,.51+.016*sin(t*7),.059*cos(t*13)]),.017,0xa78b5e)
  for(let i=0;i<4;i++)b.tube('plain',0x453126,[[.177+i*.031,.486,.061],[.188+i*.031,.486,-.057]],.005)
 })
 c.rotation.y=.07
 const wick=part(b=>{
  b.cord([[0,0,0],[.083,.048,.021],[.187,.027,0]],.016,0xb6956b)
  b.round('plain',cold?0x595150:0xfc6b21,.187,.016,0,.021,.031,.02)
 },.074,.523,0)
 const brick=part(b=>{
  b.box('plain',0xb16a50,0,0,0,.243,.117,.174)
  for(let i=-1;i<=1;i++)b.round('plain',0x734130,i*.069,.117,0,.017,.001,.024,9)
 },.268,.5,0)
 const sheet=part(b=>{
  b.box('canvas',0xb39b71,0,0,0,.177,.008,.158)
  for(let i=0;i<5;i++)b.box('plain',tar,i*.021-.06,.009,0,.006,.005,.11)
 },-.27,.496,.024)
 spot(.104,.546,.035,cold?'Break the frozen cord':'Pinch out the fuse')
 spot(.259,.612,.024,'Lift the wet brick')
 return {either:{at:0,point:[-.27,.518,.01],label:'Rub the wet copy instead'},hint:['Stop the fuse or rub the copy','Lift the brick'],result:'Two prices for step twelve',move(n,k,other){
  sheet.position.y=.496+(other?.093*k(0):0)
  wick.rotation.z=other?0:-1.54*k(0);brick.position.x=.268-.534*k(1);brick.position.y=.5+.23*sin(PI*k(1))
 }}
}
function tally({part,spot}){
 const stone=(x,y)=>[x,y,Math.sqrt(1.06**2-x*x)-.99-(y-1.2)*.285]
 function incise(b,x,y,c){
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
   const u=x+j*.092+(i%5)*.018
   b.tube('plain',c,[stone(u,y),stone(i===4?u-.083:u+.008,y+.074)],.004)
  }
  for(let i=0;i<2;i++)b.tube('plain',c,[stone(x+.204+i*.021,y),stone(x+.218+i*.021,y+.079)],.004)
 }
 part(b=>{
  for(let i=0;i<4;i++)for(const x of [-.32,.047])incise(b,x,1.442+i*.102,i===3?0xf1d69c:tar)
 })
 const wax=part(b=>{
  b.box('canvas',0xe2c99c,0,0,0,.68,.225,.009)
  for(let i=0;i<12;i++){
   b.box('plain',tar,-.30+i*.05,.024+i*.014,.008,.05,.007,.007)
   b.box('plain',tar,-.275+i*.05,.024+i*.014,.008,.006,.018,.007)
  }
 },0,1.42,.115)
 const rub=part(b=>b.box('plain',0x4b3933,0,0,0,.061,.037,.038),-.29,1.508,.139)
 spot(-.21,1.64,-.045,'Press the wax over the cuts');spot(.21,1.56,.074,'Rub across the second count')
 return {hint:['Press the wax','Rub the short rows'],result:'Steps. Up the inside.',move(n,k){
  wax.visible=k(0)>.1;wax.scale.x=Math.max(.001,k(0));rub.position.x=-.29+.58*k(1)
 }}
}
function sail({part,spot,cold}){
 const path=(t,v)=>[t, .062+.014*sin(12*t+v)+.009*cos(19*v-2*t)-(cold?0:v*.091),v]
 part(b=>{
  for(let i=-18;i<18;i++)for(let j=-12;j<11;j++){
   const x=i*.075,z=j*.0625
   b.face('canvas',(i+18)%6?0xd6bf98:0xac9776,path(x,z),path(x,z+.0625),path(x+.075,z+.0625),path(x+.075,z))
  }
  for(const f of [-1,1]){
   b.cord(line(55,t=>path(f*1.347,t*1.437-.75)),.021,hemp)
   b.cord(line(38,t=>path((t-.5)*2.69,f>0?.686:-.749)),.019,hemp)
  }
  for(let i=-1;i<=1;i++){
   const x=i*.54
   for(const f of [-1,1])b.cord(line(16,t=>[x+.23*f,.101+.054*sin(t*PI),t*.17-.11]),.014,red)
   for(let j=0;j<11;j++){
    const u=x-.2+j*.04
    b.beam('canvas',i===1?red:0x3b6270,[u,.091,0],[u,cold?.093:.132,-.449],.04,.017)
   }
   for(let j=0;j<18;j++)b.box('hemp',hemp,x-.193+j*.023,.104,.002,.01,.008,.017)
  }
 })
 const pin=part(b=>{
  b.round('plain',iron,0,-.044,0,.019,.174,.02,10)
  b.round('brass',brass,0,.115,0,.043,.031,.042,12)
 },-.413,.132,.332)
 part(b=>b.beam('oak',oak,[-1.5,.12,.35],[1.5,.12,.35],.094,.115))
 const rung=part(b=>{
  b.beam('oak',0xb7793e,[-.203,0,0],[.203,0,0],.092,.064)
  for(const f of [-1,1])for(let i=0;i<4;i++)b.cord(loop(0,0,0,.056).map(([u,,v])=>[f*(.14+.014*i),u,v]),.008,hemp)
 },.078,.116,-.037)
 const pot=part(b=>{
  b.round('plain',0x463730,0,0,0,.097,.14,.122,14)
  b.round('plain',0x9d4929,0,.14,0,.114,.063,.09,14)
  b.round('plain',iron,0,.203,0,.11,.016,.11,14)
  b.round('brass',brass,0,.22,0,.023,.032,.024,9)
 },.492,.193,.38)
 spot(-.41,.222,.33,cold?'Drive the ice pin':'Pin the spar')
 spot(.139,.136,-.041,'Try the pocket with your boot')
 return {smoke:true,either:{at:0,point:[.49,.43,.38],label:'Lift the lid. Hide her in smoke.'},hint:['Pin the spar or make smoke','Take the weight'],result:'Two handholds above every step',move(n,k,other){
  pot.rotation.z=other?.68*k(0):0
  pin.position.y=other?.132:.132-.077*k(0);rung.position.z=-.037+.123*k(1);rung.position.y=.116+.172*k(1)
 }}
}
export const easternWork={nail:port,jess:falcon,matchcord,tally,sailsteps:sail}
