// The same pieces sit on the bank before you take the work, move in
// your hands, and stay as you left them. Coordinates are local metres.
import {lathe,hash} from './timbers.js'
import {iron,brass,sides,tau} from './portsMason.js'

const {cos,sin,PI}=Math
const oak=0x845438,pine=0xc59359,ash=0x5e4233,red=0xa73820,tar=0x332b25,cream=0xf3da9c,flax=0xcfbb94,blue=0x256275
const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
const ring=(b,x,y,z,r,w,col=iron)=>b.tube('plain',col,path(28,t=>[x+r*cos(t*tau),y,z+r*sin(t*tau)]),w)
const beam=(b,a,c,r=.085,col=oak)=>b.beam('oak',col,a,c,r,r)
const pin=(b,x,y,z,r=.028)=>b.tube('brass',brass,[[x,y,z-.044],[x,y,z+.017]],r)
function post(b,x,z,h,w=.12,col=ash){
 b.round('bark',col,x,-.52,z,w,h+.52,w*.83,10)
 b.round('oak',pine,x,h,z,w*.81,.008,w*.82,10)
 for(let i=0;i<3;i++)ring(b,x,h-.1-.024*i,z,w*.89,.014,flax)
}
function cairn(b,x,z,h,r){
 for(let i=0;i<4;i++){
  const w=r*(1-.14*i)
  b.at(x,.25*h*i,z,i*2).facets('rock',[0x716657,0x8e8472,0x716553,0xaa9984][i],0,-.13,0,w,.25*h+.13,w*.88,7)
 }
}
// Station pieces pivot about their centres. Mason boxes start at the foot.
function block(b,m,c,x,y,z,w,h,d){
 b.box(m,c,x,y-h/2,z,w,h,d)
}
function plank(b,x,y,z,w,d,col=oak){
 block(b,'oak',col,x,y,z,w,.075,d)
 for(const f of sides)b.round('plain',iron,x+f*(w/2-.07),y+.037,z,.012,.006)
}
function trestle(b,h,w=1.46){
 for(const f of sides){
  const x=f*w*.38
  for(const s of sides)beam(b,[x,-.32,.42*s],[x,h-.05,.13*s],.105,ash)
  block(b,'oak',oak,x,h-.11,0,.12,.11,.72)
 }
 block(b,'oak',ash,0,.21,0,w*.86,.1,.105)
 for(let i=-1;i<=1;i++)plank(b,0,h-.037,i*.226,w,.218,i===0?pine:oak)
}
function cask(b,x,y,z,r=.33,h=.84){
 lathe(b,'oak',oak,x,y,z,[[0,0],[r*.85,0],[r,h*.43],[r,h*.58],[r*.85,h],[0,h]],18)
 for(let i=0;i<18;i++){
  const a=tau*i/18
  b.tube('oak',ash,[[.853,0],[1,.43],[1,.58],[.853,1]].map(([k,v])=>[x+r*k*sin(a),y+v*h,z+r*k*cos(a)]),.005,4)
 }
 for(const t of [.075,.24,.77,.925])b.round('plain',iron,x,y+t*h-.025,z,(.87+.29*Math.min(t,1-t))*r,.05)
}
function sack(b,x,y,z,r=.28,h=.6){
 const bag=b.at(x,y,z,hash(x,z)*.5)
 lathe(bag,'canvas',flax,0,0,0,[[.15,0],[r,.14*h],[r*.93,.54*h],[r*.38,.85*h],[r*.15,.9*h],[r*.4,h],[0,h]],14)
 ring(bag,0,h*.89,0,r*.2,.014,ash)
 for(const v of [.31,.38])ring(bag,0,h*v,0,r*(1.03-.17*v),.011,blue)
}
function stool(b,x,y,z,a){
 const m=b.at(x,y,z,a)
 for(const f of sides){
  for(const s of sides)beam(m,[f*.24,0,s*.24],[f*.18,.5,s*.18],.057,pine)
  beam(m,[f*.18,.45,-.18],[f*.2,1,-.24],.057,oak)
 }
 for(const h of [.73,.91])block(m,'oak',oak,0,h,-.21,.43,.119,.055)
 for(const u of [-1,0,1])plank(m,0,.48,u*.15,.48,.143,pine)
}
function lantern(b,x,y,z){
 const m=b.at(x,y,z)
 lathe(m,'brass',0x9c6130,0,0,0,[[0,0],[.146,0],[.15,.05],[.114,.07],[.143,.35],[.18,.37],[.053,.48],[.04,.52],[0,.52]],8)
 m.round('plain',0xffc96b,0,.071,0,.12,.28,.15,8)
 for(let i=0;i<8;i++)beam(m,[.12*cos(i*PI/4),.05,.12*sin(i*PI/4)],[.152*cos(i*PI/4),.36,.152*sin(i*PI/4)],.014,tar)
 m.tube('plain',iron,path(20,t=>[.055*sin(t*tau),.565+.065*cos(t*tau),0]),.008)
}
function trough(b){
 block(b,'oak',tar,0,0,0,1.66,.072,.32)
 block(b,'plain',blue,0,.045,0,1.64,.025,.29)
 for(const f of sides)block(b,'oak',pine,0,.064,f*.18,1.71,.154,.046)
}
function rise({part,spot}){
 part(b=>{
  for(const f of sides){
   cairn(b,1.31*f,-.71,.74+f*.32,.51)
   block(b,'oak',ash,0,.54,.19*f,.15,1.38,.08)
   lathe(b,'plain',0xa2693e,f*.91,.22,0,[[0,0],[.13,.02],[.18,.27],[.16,.3],[.12,.085],[0,.07]])
   block(b,'rock',0x7e7166,.91*f,.06,0,.53,.32,.55)
  }
  pin(b,0,.94,.23,.056)
 })
 const board=part(trough,0,.94,0)
 const stream=part(b=>b.tube('plain',0x77b6ba,[[0,0,0],[.054,-.12,0],[.08,-.41,0]],.023),.815,.86,0)
 spot(-.66,.89,.15,'Lift the east end');spot(.67,.95,.15,'Tip the last cupful')
 return {hint:['Lift the low end of the trough.','Press the other lip down.'],result:'A finger’s breadth changed the course of a lake.',move(n,k){
  board.rotation.z=.16-.19*k(0)-.12*k(1)
  stream.visible=k(1)>.45
 }}
}
function sluice({part,spot}){
 part(b=>{
  trestle(b,.74,1.88);trough(b.at(0,.74,0))
  for(let i=0;i<17;i++)b.tube('bark',i%2?pine:ash,[[-1.48,.07+i*.035,-.66],[.12,.18+i*.031,-.87],[1.43,.15+i*.026,-.72+hash(i)*.32]],.046,7)
  for(const f of sides){
   post(b,.98*f,-.6,1.08,.087)
   for(const x of [-.2,.71])beam(b,[x,.73,f*.226],[x,1.34,f*.226],.064)
  }
  for(let i=0;i<3;i++)b.tube('oak',pine,path(10,t=>[.86+.38*t,.05+i*.05+.08*(2*t-1)**4,.09+i*.075]),.044)
 })
 const stop=part(b=>block(b,'oak',red,0,0,0,.045,.21,.41),.71,1.2,0)
 const gate=part(b=>block(b,'oak',ash,0,0,0,.049,.3,.43),-.2,.95,0)
 const canoe=part(b=>{
  for(let i=0;i<5;i++)b.tube('oak',i===2?red:cream,path(11,t=>[(t-.5)*.47,.033*(2*t-1)**4+.011*(i-2)**2,.035*(i-2)*sin(PI*t)]),.021)
  for(const f of sides)block(b,'oak',ash,.08*f,.05,0,.019,.015,.127)
 },-.5,.825,0)
 spot(.71,1.2,0,'Drop the red stop');spot(-.2,1.09,0,'Lift the sluice')
 return {hint:['The red stop goes down first.','Raise the dark gate.'],result:'A nose against the stop. Three more below.',move(n,k){
  stop.position.y=1.2-.285*k(0);gate.position.y=.95+.34*k(1);canoe.position.x=-.5+.954*k(1,1)
 }}
}
function thorn({part,spot,plump}){
 part(b=>{
  for(let i=0;i<6;i++){
   const x=(i-2.5)*.77,z=-1.34+.23*sin(i),h=1.48+hash(i)
   const trunk=[x,h,z]
   b.tube('bark',ash,[[x,-.56,z],[x+.2*sin(i),h*.5,z+.2],trunk],t=>.11-.082*t,8)
   for(let j=0;j<10;j++){
    const a=j*2.4+i,v=[x+.82*cos(a),h+.58*sin(4*a),z+.63*sin(a)]
    b.tube('bark',ash,[[x,h*.64,z],trunk,v],t=>.034-.027*t,6)
    for(let n=0;n<10;n++){
     const X=v[0]+.21*sin(n*4),Y=v[1]+hash(i*j,n)*.33,Z=v[2]+.17*cos(n*4)
     b.facets('plain',n%2?0x586333:0x738348,X,Y,Z,.125,.065,.064,5)
     if(n%3===0)b.facets('plain',n?0xfff2d5:0xae3923,X,Y+.038,Z+.065,.055,.065,.037,6)
    }
   }
  }
  for(const f of sides){
   post(b,.59*f,0,1.23)
   pin(b,.59*f,1.205,.11)
  }
  b.tube('bark',ash,[[.04,0,.04],[.05,.82,.08],[.1,1,.07]],.018)
  for(const f of sides)plump(b,red,.1+f*.03,1,.07,.03,.044,.029,'plain')
 })
 const yoke=part(b=>{
  for(const f of sides){
   b.tube('oak',pine,path(25,t=>[1.4*t-.7,.075*cos(t*tau),f*(.068+.098*sin(t*PI)**10)]),.062,10)
   block(b,'oak',oak,.59*f,.045,0,.19,.086,.24)
  }
 },0,.81,0)
 spot(-.56,.87,0,'Lift one shoulder');spot(.56,.87,0,'Take the other end')
 return {hint:['Ease the left end up.','Lift the other end clear of the sprig.'],result:'A neck worn into the wood.',move(n,k){
  yoke.rotation.z=(k(1)-k(0))*.24;yoke.position.y=.81+.141*(k(0)+k(1))
 }}
}
function bale({part,spot}){
 part(b=>{
  trestle(b,.69)
  for(const f of sides){
   cask(b,f*1.28,-.08,-.18);sack(b,f*.68,-.08,-.83,.37,.87)
   for(let i=0;i<4;i++)block(b,'canvas',i%2?0x735445:0x4f392e,1.19*f,.13+i*.153,-1.13,1.12,.15,.82)
  }
  b.round('brass',brass,0,.69,-.11,.05,.8,.021)
  pin(b,0,1.39,-.04)
 })
 const arm=part(b=>{
  block(b,'plain',iron,0,0,0,1.15,.038,.045)
  for(const f of sides){
   for(let i=0;i<3;i++)b.cord([[f*.47,0,0],[f*.47+.18*sin(i*tau/3),-.38,.18*cos(i*tau/3)]],.006,brass)
   lathe(b,'brass',brass,f*.47,-.42,0,[[0,0],[.14,.02],[.195,.074],[.182,.073],[.12,.031],[0,.015]])
  }
 },0,1.39,-.08)
 const weights=sides.map(f=>part(b=>lathe(b,'brass',0xa77844,0,0,0,[[0,0],[.083,0],[.074,.09],[.03,.1],[.04,.143],[0,.151]]),f*.23,.69,.18))
 for(const f of sides)spot(f*.23,.78,.18,f<0?'Weigh the old post':'Weigh the river bend')
 return {hint:['Left weight in the left pan.','Set the river weight opposite.'],result:'A third weight. The mark is worn away.',move(n,k){
  arm.rotation.z=.16*(k(0)-k(1))
  weights.forEach((o,i)=>{o.position.set(sides[i]*(.23+.24*k(i)),.69+.31*k(i)+.13*sin(k(i)*PI)+sides[i]*.075*(k(0)-k(1))*k(i),.18-.26*k(i))})
 }}
}
function raft({part,spot}){
 part(b=>{
  for(let j=-6;j<=6;j++){
   const x=j*.245
   b.tube('bark',j%2?ash:oak,[[x,.062,-.16+hash(j)*.13],[x,-.19,-3.9-hash(j)]],.127,10)
   b.tube('oak',pine,[[x,.062,-.153+hash(j)*.13],[x,.061,-.178+hash(j)*.13]],.108)
  }
  for(const z of [-.4,-1.9,-3.62]){
   block(b,'oak',pine,0,.19+.059*z,z,3.36,.094,.158)
   for(const f of sides)for(let i=0;i<4;i++)b.cord([[f*1.35,-.14,z-.18],[f*1.47,.246+.059*z,z-.069+i*.052],[f*1.24,.246+.059*z,z+.085-i*.01],[f*1.17,-.12,z+.19]],.012,flax)
  }
  for(let i=-1;i<=1;i++)stool(b,.88*i,.16,-2.02,.22*i)
  for(const f of sides)stool(b,.93*f,.2,-.9,.4*f)
  cask(b,-.88,.03,-3.3);sack(b,.82,.03,-3.3)
  post(b,-1.64,-.2,1.04)
  b.cord([[-1.64,.92,-.2],[-1.62,.36,-.91],[-1.4,.16,-1.91]],.026,flax)
  lathe(b,'plain',0x93532c,0,.21,-.29,[[0,0],[.13,0],[.18,.17],[.139,.24],[.153,.266],[.112,.265],[.10,.065],[0,.06]])
 })
 const chair=part(b=>{
  for(const f of sides){
   for(const s of sides)b.round('oak',oak,.2*f,0,.19*s,.032,.55)
   beam(b,[f*.2,.53,-.19],[f*.2,.88,-.23],.05)
  }
  plank(b,0,.51,0,.53,.48);b.round('plain',tar,0,.55,0,.125,.005)
  block(b,'oak',pine,0,.84,-.23,.49,.115,.057)
 },0,.225,-.3)
 const loop=part(b=>b.cord([[-.24,0,0],[-.19,.19,0],[.15,.18,0],[.22,0,0]],.018,flax),0,.52,.01)
 spot(0,.7,.01,'Slip the hide loop');spot(0,1.05,-.53,'Tip up the small chair')
 return {hint:['Pull the loop towards you.','Tip the small chair back.'],result:'One pot. Very small.',move(n,k){
  loop.position.y=.52-.36*k(0);chair.rotation.x=-.75*k(1);chair.position.y=.225+.14*k(1)
 }}
}
function keg({part,spot}){
 part(b=>{
  cask(b,0,-.17,0,.47,1.16)
  for(const f of sides){
   post(b,.91*f,-.42,1.27+f*.44)
   for(let i=0;i<5;i++)plank(b,.9*f,.052+.077*i,-.97,1.33,.46)
  }
  for(let i=0;i<26;i++){
   const m=b.at(.65+hash(i)*.71,.404,-1+hash(i,3)*.22,i*1.12)
   block(m,'plain',iron,0,0,0,.012,.012,.144);block(m,'plain',iron,0,0,.072,.035,.02,.014)
  }
  block(b,'oak',cream,0,.66,.446,.61,.184,.071)
  // NORTH BAY, cut into the face rather than floating over the keg.
  const glyphs=['06004640','0040460600','060030414233032346','00402026','000603434046','','060030414233033344453606','0620463313','0023402326']
  glyphs.forEach((st,i)=>{
   for(let j=2;j<st.length;j+=2){
    const pt=k=>[(i-4)*.065+.012*(+st[k]-2),.72-.02*st[k+1],.492]
    beam(b,pt(j-2),pt(j),.009,tar)
   }
  })
  for(const f of sides)pin(b,f*.289,.664,.485,.012)
 })
 const hoop=part(b=>b.round('plain',iron,0,0,0,.515,.126,.513,25,false),0,.6,0)
 const nail=part(b=>{b.round('plain',iron,0,0,0,.012,.22);b.round('plain',iron,0,.22,0,.029,.014)},.17,.88,.32)
 spot(.17,1.09,.32,'Pull the bent nail');spot(0,.67,.51,'Drive the hoop down')
 return {hint:['Pull the iron nail.','Drive the loose hoop down.'],result:'Two words under a hoop.',move(n,k){
  nail.position.y=.88+.18*k(0);nail.rotation.z=-k(0);hoop.position.y=.6-.315*k(1)
 }}
}
function cache({part,spot}){
 part(b=>{
  for(const f of sides){
   post(b,f*1.2,-.68,2.05)
   cask(b,f*1.35,-.08,.04)
   for(let i=0;i<4;i++)sack(b,-.93+i*.61,-.08,-.65+f*.35,.32,.77)
  }
  for(let i=0;i<9;i++)block(b,'oak',i%2?pine:oak,0,2.15-.048*i,-1.39+.18*i,3.18,.088,.205)
  for(let i=0;i<6;i++)block(b,'oak',ash,0,.11+.23*i,-1.26,2.65,.214,.09)
  for(const x of [-1.1,1.1])beam(b,[x,1.14,-.65],[x,1.79,.12],.117,pine)
  block(b,'oak',oak,0,1.47,-.57,2.41,.14,.17)
  for(let i=0;i<6;i++)pin(b,-.9+i*.36,1.44,-.481)
 })
 const rack=part(b=>{
  plank(b,0,0,0,1.76,.48)
  for(let i=0;i<9;i++){
   const m=b.at(-.57+.572*(i%3),.088+.104*Math.floor(i/3),0,hash(i)*.21)
   block(m,'canvas',flax,0,0,0,.536,.098,.37)
   for(const x of [-.16,.16])block(m,'canvas',blue,x,0,0,.029,.101,.378)
  }
  for(const f of sides)b.cord([[.77*f,0,.21],[.77*f,.52,0],[.77*f,0,-.2]],.014,flax)
 },0,.95,.035)
 const cord=part(b=>b.cord([[-.2,.46,0],[.04,.37,.19],[.24,.46,0]],.022,cream),0,.72,-.33)
 spot(0,1.12,-.14,'Take the slack');spot(.74,.98,.15,'Lower the rack')
 return {hint:['Take the loop above the striped sacks.','Let the right end down slowly.'],result:'Pairs. Every sack has a mate.',move(n,k){
  cord.position.y=.72+.24*k(0)-.46*k(1);rack.position.y=.95+.035*k(0)-.46*k(1)
 }}
}
function lift({part,spot}){
 part(b=>{
  for(const x of [-1.28,1.28])post(b,x,-.58,.85+.44*x)
  for(const f of sides)beam(b,[.35*f,-.32,.13],[.35*f,.49,.13])
  beam(b,[-.98,.79,.16],[-.98,.79,-.6],.15)
  beam(b,[-.98,.79,-.56],[-.98,.39,-.56],.12)
  for(const z of [-.3,-.95])beam(b,[-1.73,.06,z],[1.74,1.58,z],.16)
  for(let j=-6;j<=6;j++){
   const x=j*.26,y=.87+x*.437
   block(b,'oak',pine,x,y,-.63,.115,.103,.98)
   for(const s of sides)pin(b,x,y,-.135,.023)
  }
  for(const h of [-.04,.124])b.tube('plain',iron,[[-1.62,.2+h,-.63],[1.66,1.635+h,-.63]],.025)
  for(let j=-5;j<=5;j++)b.tube('plain',iron,[[j*.284,.99+j*.124,-.63],[j*.284-.06,1.12+j*.124,-.63],[j*.284+.01,1.126+j*.124,-.63]],.019)
  for(const f of sides)b.cord([[1.22+f*.1,.36,.12],[1.37,1.33,-.16],[1.43,1.55,-.7]],.013,flax)
  block(b,'oak',ash,0,.49,.13,.92,.11,.17)
 })
 const wheel=part(b=>{
  for(let i=0;i<18;i++){
   const a=tau*i/18,X=cos(a),Y=sin(a)
   if(!(i%3))beam(b,[0,0,0],[.68*X,.68*Y,0],.069,pine)
   const plank=[[.55*X,.55*Y],[.55*cos(a+tau/18),.55*sin(a+tau/18)]]
   for(const f of sides)beam(b,[...plank[0],f*.17],[...plank[1],f*.17],.071,ash)
   b.beam('oak',oak,[.54*X,.54*Y,0],[.78*X,.78*Y,0],.053,.42)
  }
  b.tube('oak',pine,[[0,0,-.22],[0,0,.34]],.12,12)
 },-.98,.79,.16)
 const log=part(b=>{
  b.tube('bark',oak,[[0,0,-.69],[0,0,.69]],.142,12)
  b.tube('oak',pine,[[0,0,.69],[0,0,.705]],.132,12)
 },-.13,1.08,-.63)
 const latch=part(b=>beam(b,[0,0,0],[.09,.51,.02],.068,red),.16,.5,.17)
 spot(.24,1,.19,'Ease the brake');spot(-.44,.84,.31,'Turn the wheel')
 return {hint:['Ease the red brake.','Push a paddle on the wheel.'],result:'The hook comes up empty.',move(n,k){
  latch.rotation.z=-.76*k(0);wheel.rotation.z=-2.8*k(1,1.2)
  log.position.x=-.13+1.85*k(1,1.25);log.position.y=1.08+.8*k(1,1.25)
 }}
}
function sill({part,spot}){
 part(b=>{
  for(const f of sides){
   const x=f*1.35
   block(b,'stone',0x88755c,x,.15,-.47,1.32,.78,.77)
   for(let i=0;i<8;i++)block(b,'oak',i%2?oak:pine,x,.59+i*.205,-.55,1.29,.196,.142)
   block(b,'oak',ash,f*.74,1.17,-.32,.19,2.54,.23)
   beam(b,[f*.74,1.64,-.32],[f*1.29,2.19,-.32],.109)
   beam(b,[0,2.86,-.4],[f*2.23,2.13,-.4],.17,ash)
  }
  block(b,'oak',pine,0,2.24,-.34,4.31,.22,.28)
  for(let i=0;i<7;i++)block(b,'oak',i%2?oak:ash,-.525+.18*i,1.23,-.57,.177,1.95,.09)
  block(b,'stone',0x81725b,0,-.085,-.37,1.52,.55,.69)
  block(b,'oak',oak,0,1.35,-.48,1.31,.081,.11)
  beam(b,[.35,1.31,-.51],[.35,1.31,.25],.034)
  for(const f of sides){
   block(b,'oak',ash,.79*f,.31,-.07,.14,.89,.16)
   pin(b,.79*f,.4,.01)
  }
  block(b,'oak',pine,-1.24,.49,.015,.54,.089,.37)
  lantern(b,-1.25,.535,.02)
  for(let i=0;i<19;i++)block(b,'oak',tar,.98+hash(i)*1.2,.07,.13+hash(i,3)*.38,.43*hash(i),.13,.064)
 })
 const lintel=part(b=>{
  block(b,'oak',0x342622,0,0,0,1.74,.32,.265)
  for(let i=0;i<100;i++)for(let j=0;j<2;j++){
   const x=-.77+i%25*.064+j*.019,y=.103-.066*Math.floor(i/25)
   beam(b,[x,y,.136],[x+.01,y-.038,.136],.007,flax)
  }
 },0,.7,.02)
 const key=part(b=>{
  b.tube('brass',brass,path(22,t=>[.044*sin(t*tau),.05*cos(t*tau),0]),.009)
  block(b,'brass',brass,0,-.121,0,.017,.149,.016);block(b,'brass',brass,.024,-.17,0,.04,.035,.016)
 },.35,1.27,.23)
 spot(0,.7,.15,'Seat the charred sill');spot(.35,1.24,.23,'Hang the key on the last cut')
 return {hint:['Push the sill into the joint.','Take the little brass key.'],result:'Two hundred cuts, in pairs.',move(n,k){
  lintel.position.y=.7-.39*k(0);key.position.y=1.27-.9*k(1);key.position.x=.35+.43*k(1);key.position.z=.23-.082*k(1)
 }}
}
function ford({part,spot}){
 part(b=>{
  for(let i=1;i<=9;i++)for(const f of sides){
   const z=-1.45*i
   b.tube('bark',ash,[[.87*f,-2,z],[f*(.87+.12*sin(i)),1.25-.142*i,z]],.084)
   for(let j=0;j<2;j++)ring(b,f*(.87+.12*sin(i)),1.15-.142*i+.032*j,z,.084,.019,cream)
  }
  post(b,0,0,1.38)
  for(const f of sides)beam(b,[.51*f,-.21,0],[0,.49,0],.105)
 })
 const arrow=part(b=>{
  block(b,'oak',oak,0,0,0,1.18,.182,.072)
  for(const f of sides)beam(b,[.34,.166*f,0],[.622,0,0],.075,cream)
  pin(b,0,0,.04)
 },0,1.18,0)
 const plumb=part(b=>{
  b.cord([[0,0,0],[0,-.41,0]],.007,cream)
  b.round('brass',brass,0,-.54,0,.012,.132,.056)
 },-.35,1.19,.078)
 spot(-.35,.76,.08,'Set the plumb line');spot(.44,1.18,.05,'Sight between the stakes')
 return {hint:['Drop the brass weight.','Line up the arrow with the stakes.'],result:'The passage runs out under the lake.',move(n,k){
  plumb.position.y=1.19-.31*k(0);arrow.rotation.y=1.45*k(1)
 }}
}
function fish(b,x,y,z,r,col){
 const m=b.at(x,y,z)
 m.tube('plain',col,path(16,t=>[r*(t-.5),0,0]),t=>r*(.024+.112*sin(t*PI)**.72),10)
 m.tube('plain',col,[[r*.41,0,0],[r*.63,-.08*r,0],[r*.63,.12*r,0],[r*.41,0,0]],.036)
 pin(m,-.33*r,.027,.114*r,.018)
 for(let i=0;i<9;i++)block(m,'plain',cream,r*(i-4)*.068,.049,.13*r-.003*(i-4)**2,.014,.028,.018)
}
function wall({part,spot,plump}){
 part(b=>{
  for(const f of sides)post(b,1.99*f,-.52,2.42,.134)
  for(let i=0;i<10;i++)block(b,'oak',i%2?ash:oak,0,.11+i*.219,-.55,4.06,.207,.11)
  for(let i=0;i<5;i++)block(b,'oak',oak,0,2.45-i*.071,-.85+i*.221,4.45,.09,.247)
  for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
   const m=b.at(i*.76,.85+.83*j,-.46)
   block(m,'oak',0x45352d,0,0,0,.71,.79,.07)
   block(m,'canvas',0xd6b77c,0,0,.05,.644,.722,.04)
   const coat=[0x4d5134,blue,0x963b26,ash,0xb8742d][(i+2+3*j)%5],face=j?pine:0xaa7047
   m.facets('plain',coat,0,-.35,.089,.228,.43,.09,9)
   plump(m,face,0,.135,.108,.103,.124,.08,'plain')
   for(const s of sides){
    plump(m,tar,.041*s,.161,.183,.011,.012,.006,'plain')
    beam(m,[s*.101,-.036,.143],[s*.185,-.202,.284],.077,coat)
    plump(m,face,s*.185,-.199,.284,.046,.052,.037,'plain')
   }
   block(m,'plain',i%2?cream:tar,0,.096,.19,.052,.009,.015)
   m.round('plain',i?ash:blue,0,.211,.11,.153,.034,.154)
   m.round('plain',i?ash:blue,0,.24,.11,.102,i%2?.079:.042,.081)
   if(i||j)fish(m,0,-.159,.301,.46,i%2?0x658281:0xb36b3b)
  }
  trestle(b,.64)
 })
 const boards=sides.map(f=>part(b=>{
  block(b,'oak',ash,0,0,0,.54,.23,.072)
  fish(b,0,0,.08,.404,0x637d73)
 },f*.353,.79,.09))
 spot(-.35,.79,.14,'Move the first fish');spot(.35,.79,.14,'Match the two tails')
 return {hint:['Slide the left fish over.','Lift the other fish alongside it.'],result:'Even the brush slipped in the same place.',move(n,k){
  boards.forEach((o,i)=>{o.position.x=sides[i]*.353*(1-k(i));o.position.y=.79+i*.246*k(i)})
 }}
}
function belle({part,spot}){
 part(b=>{
  for(const f of sides){
   post(b,1.08*f,-.46,1.16,.17)
   for(let i=0;i<8;i++){
    const x=f*(1.45-.048*i)
    beam(b,[x,-1,-1.55-i*.42],[x+.4*f,.76-.12*i,-1.55-i*.42],.163,tar)
   }
   b.cord([[f*1.08,1.06,-.46],[f*1.25,.11,-.91],[f*1.85,.67,-1.55]],.031,ash)
  }
  for(let i=0;i<7;i++)plank(b,0,.17,-.18*i,2.23-.045*i,.17,i%2?tar:ash)
  post(b,0,0,.91,.245);lantern(b,-.79,.22,-.21)
 })
 const cleat=part(b=>{
  block(b,'oak',tar,0,0,0,.87,.23,.288)
  for(const f of sides)pin(b,f*.21,0,.15)
  for(let i=0;i<25;i++)block(b,'plain',flax,.36*sin(i*2.4),-.117,.107*cos(i),.039,.005,.015)
 },0,1.01,0)
 const rope=part(b=>{for(let i=0;i<5;i++)ring(b,0,.03*i,0,.235,.019,ash)},0,.68,0)
 spot(0,.76,.23,'Slacken the last turn');spot(.32,1,.14,'Turn the block')
 return {hint:['Free the tight coils below the block.','Turn the black face up.'],result:'A wing in every crack.',move(n,k){
  rope.position.y=.68-.35*k(0);cleat.rotation.x=-2.62*k(1)
 }}
}
function dogs({part,spot}){
 part(b=>{
  for(const f of sides){
   b.tube('oak',pine,[[-1.55,.047,f*.41],[1.06,.047,f*.41],[1.36,.13,f*.41],[1.55,.4,f*.41],[1.55,.63,f*.41]],.056)
   for(let i=-1;i<=1;i++)beam(b,[i,.047,.41*f],[i-.08,.385,.41*f])
   beam(b,[-1.42,.4,.41*f],[-1.64,1.19,.41*f])
   b.tube('oak',ash,[[-1.66,1.19,.41*f],[-.88,.65,.41*f],[1.29,.63,.41*f],[1.55,.49,.41*f]],.046)
   b.cord([[1.47,.58,.41*f],[1.79,.17,.71*f],[2,.1,.99*f]],.016,flax)
  }
  for(let i=-2;i<=2;i++)plank(b,0,.392,.171*i,2.87,.16,pine)
  for(let j=0;j<4;j++){
   block(b,'canvas',j%2?blue:flax,-.82,.495+.102*j,0,.87,.096,.7)
   for(const x of [-1.13,-.51])block(b,'canvas',red,x,.495+.102*j,0,.049,.099,.709)
  }
  block(b,'oak',red,.51,.6,0,.71,.35,.61)
  for(const x of [.28,.74])block(b,'plain',iron,x,.6,0,.034,.36,.63)
  block(b,'oak',cream,.51,.6,.32,.29,.093,.018)
 })
 const bell=part(b=>{
  lathe(b,'brass',brass,0,0,0,[[.12,0],[.12,.02],[.083,.049],[.065,.166],[.028,.19],[0,.192]])
  ring(b,0,.19,0,.026,.01)
 },.39,.782,0)
 const trace=part(b=>b.cord([[-.59,0,0],[-.29,-.126,.126],[.026,0,0]],.018,flax),-.11,.847,.08)
 spot(-.35,.74,.19,'Draw out the short trace');spot(.39,.97,0,'Hook it to the bell')
 return {hint:['Draw the loop out from under the blanket.','Try it on the brass bell.'],sound:'bell',result:'Three inches of cord within reach of the bed.',move(n,k){
  trace.position.x=-.11+.51*k(0);trace.position.y=.847+.097*k(0)
  bell.rotation.z=.31*sin(5*PI*k(1,1.3))*(1-k(1,1.3))
 }}
}
function plate({part,spot}){
 part(b=>{
  for(let i=0;i<10;i++)for(let j=-2;j<=2;j++)if((i<4||j)&&i<9-j*j+hash(i,j)*2){
   block(b.at(j*.37+(i%2)*.15,.091+.213*i,-.84,hash(i,j)*.11),'brick',i%2?0x984831:0xac684d,0,0,0,.362,.206,.51)
  }
  for(let i=0;i<22;i++){
   const x=sides[i%2]*(.77+hash(i)*.75)
   block(b.at(x,.021+.074*hash(i,6),.19+hash(i,5)*.47,i),'brick',0x9d5944,0,0,0,.375,.19,.233)
  }
  block(b,'rock',0x726759,0,.186,0,1.61,.94,.82)
  block(b,'rock',0x99917f,0,.705,0,1.77,.099,.88)
  for(let i=0;i<7;i++)beam(b,[.09*i-.42,.06,-.54],[.11*i-.28,.16,-.95],.12,tar)
 })
 const halves=sides.map(f=>part(b=>{
  for(let i=0;i<24;i++){
   const pt=(j,r,y)=>[f*r*sin(j*PI/24),y,r*cos(j*PI/24)]
   const p=[[.001,.01],[.206,.01],[.259,.061],[.283,.062],[.296,.078]]
   for(let j=1;j<p.length;j++){
    const a=p[j-1],c=p[j],v=[pt(i,...a),pt(i,...c),pt(i+1,...c),pt(i+1,...a)]
    b.face('plain',j===3?blue:cream,...(f>0?v:v.reverse()))
   }
  }
  b.tube('plain',blue,[[.204*f,.02,-.02],[.05*f,.02,.04],[0,.02,.04]],.014)
  b.tube('plain',ash,[[.074*f,.02,.13],[.074*f,.05,.065],[.074*f,.05,-.021],[.074*f,.02,-.084]],.013)
 },f*.29,.76,.04))
 for(const f of sides)spot(.416*f,.79,.04,f<0?'Turn the river up':'Join the bridge')
 return {hint:['Turn the left half round.','Bring the two banks together.'],sound:'stone',result:'Two hands cut their names in the clay.',move(n,k){
  halves.forEach((o,i)=>{o.position.x=sides[i]*.29*(1-k(i));o.rotation.y=sides[i]*.84*(1-k(i))})
 }}
}
function hatch({part,spot}){
 part(b=>{
  for(let i=-1;i<=5;i++){
   const x=1.57*i
   if(!i)continue
   post(b,x,-.6,1.95,.083)
   beam(b,[x,1.82,-.6],[x,1.82,.08],.079)
   b.cord([[x,1.82,0],[x,1.625,0]],.013,tar)
   if(i<5)lantern(b,x,.99,0)
  }
  trestle(b,.76,1.04)
  for(let i=0;i<80;i++){
   const m=b.at(hash(i)-.5,.767,hash(i,1)*.52-.26,i)
   for(const f of sides)m.beam('plain',cream,[0,0,0],[.018*f,.018,.047],.012,.003)
   m.tube('plain',tar,[[0,0,0],[0,0,-.057]],.003,4)
  }
 })
 const lamp=part(b=>lantern(b,0,0,0),0,.76,0)
 const dish=part(b=>lathe(b,'brass',brass,0,0,0,[[0,0],[.135,0],[.164,.044],[.154,.043],[0,.008]]),.31,.77,0)
 spot(0,1.29,0,'Lift the lamp by its ring');spot(.31,.8,0,'Slip the pan beneath')
 return {hint:['Lift the lamp straight up.','Catch the wings in the pan.'],result:'A day to dance. A morning to sweep.',move(n,k){
  lamp.position.y=.76+.24*k(0);dish.position.x=.31*(1-k(1))
 }}
}
const drawings={rise,sluice,thorn,bale,raft,keg,cache,lift,sill,ford,wall,belle,dogs,plate,hatch}
export const shoreWork=Object.fromEntries(Object.entries(drawings).map(([k,v])=>['shore-'+k,v]))
