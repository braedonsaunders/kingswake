// The same pieces sit on the bank before you take the work, move in
// your hands, and stay as you left them. Coordinates are local metres.
import {lathe,hash} from './timbers.js'
import {iron,brass,sides,tau} from './portsMason.js'
import {bough} from './foliage.js'

const {cos,sin,PI,floor,hypot}=Math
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
const unit=(x,y,z)=>{const l=hypot(x,y,z)||1;return [x/l,y/l,z/l]}
function sack(b,x,y,z,r=.28,h=.6){
 const seed=hash(x,z)*9,m=b.at(x,y,z,seed),n=18
 const rings=[[.001,0],[.82,.015],[1.04,.13],[1,.34],[.93,.56],[.74,.71],[.42,.82],[.16,.87],[.2,.91],[.33,.97],[.001,.95]]
 const shades=[0xc8b38b,0xbfa77f,0xd3c09b,0xb49a74]
 const rows=rings.map(([wide,high],j)=>Array.from({length:n},(_,i)=>{
  const a=tau*i/n,crease=1+(j>0&&j<7?.13*sin(a*3+seed+j*.55)+.09*(hash(i+seed,j)-.5):0)+(j>7?.42*sin(a*2+seed):0)
  const lean=r*.22*high*high,R=r*wide*crease
  return [R*sin(a)+lean*sin(seed*2),h*(high+(j>2&&j<7?.05*sin(a*2+seed*3):0)),R*cos(a)*.86+lean*cos(seed*2)]
 }))
 let last
 rows.forEach((points,j)=>{
  const row=points.map((p,i)=>{
   const e=points[(i+1)%n],w=points[(i+n-1)%n],u=rows[Math.min(j+1,rows.length-1)][i],d=rows[Math.max(j-1,0)][i]
   const a=[e[0]-w[0],e[1]-w[1],e[2]-w[2]],c=[u[0]-d[0],u[1]-d[1],u[2]-d[2]]
   const N=j===0?[0,-1,0]:j===rows.length-1?[0,1,0]:unit(c[1]*a[2]-c[2]*a[1],c[2]*a[0]-c[0]*a[2],c[0]*a[1]-c[1]*a[0])
   return m.vertex('canvas',shades[floor(seed)%4],p,N,i/n,rings[j][1],.86+.14*hash(i,j+seed)*(1-rings[j][1]*.3))
  })
  if(last)for(let i=0;i<n;i++){const k=(i+1)%n;m.link('canvas',last[i],last[k],row[k],last[i],row[k],row[i])}
  last=row
 })
 for(const v of [.865,.885])ring(m,r*.2*v*v*sin(seed*2),h*v,r*.2*v*v*cos(seed*2),r*.18,.013,ash)
 for(const v of [.3,.37])m.tube('plain',blue,path(30,t=>{const a=t*tau,lean=r*.2*v*v,R=r*(1.015-.06*(v-.3))*(1+.075*sin(a*3+seed+3))+.006;return [R*sin(a)+lean*sin(seed*2),h*v+h*.028*sin(a*2+seed*3),R*cos(a)*.86+lean*cos(seed*2)]}),.008)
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
 for(const f of sides)block(b,'oak',pine,0,.035,f*.18,1.71,.098,.046)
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
// One textured spray, lit with the rest of its crown.
function leaves(b,from,to,wide,centre,shade){
 const d=[to[0]-from[0],to[1]-from[1],to[2]-from[2]],s=unit(d[2],.25*d[0],-d[0])
 let last
 for(let j=0;j<3;j++){
  const t=j/2,pair=sides.map(e=>{
   const p=[0,1,2].map(k=>from[k]+d[k]*t+s[k]*wide*.5*e)
   p[1]+=wide*.22*t*(1-t)
   return b.vertex('bough',0xd8efc4,p,unit(p[0]-centre[0],p[1]-centre[1]+.35,p[2]-centre[2]),...bough(10,.5+.5*e,t),shade*(.72+.28*t))
  })
  if(j)b.link('bough',last[0],last[1],pair[1],last[0],pair[1],pair[0])
  last=pair
 }
}
function thorn({part,spot,plump}){
 part(b=>{
  for(let i=0;i<7;i++){
   const x=(i-3)*.93+.3*(hash(i,2)-.5),z=-1.75+.62*(hash(i,5)-.5),H=1.18+.72*hash(i)
   const centre=[x,H,z],wide=.74+.24*hash(i,7),tall=H*.7
   for(let n=0;n<3;n++){
    const a=n*2.1+i,foot=[x+.09*cos(a),-.56,z+.09*sin(a)]
    b.tube('bark',ash,[foot,[x+.13*cos(a),.22,z+.12*sin(a)],[x+.36*cos(a+.4),H*.68,z+.3*sin(a+.4)],[x+.5*cos(a+.7),H+.2,z+.42*sin(a+.7)]],t=>.062*(1-.74*t),7)
   }
   for(let j=0;j<64;j++){
    const up=1-1.94*(j+.5)/64,flat=Math.sqrt(1-up*up),a=j*2.39996+i
    const out=.74+.4*hash(i,j),d=[flat*cos(a)*wide*out,up*tall*out,flat*sin(a)*wide*.86*out]
    const from=[x+d[0]*.52,H+d[1]*.52,z+d[2]*.52],to=[x+d[0],H+d[1],z+d[2]]
    if(j%5===0)b.tube('bark',ash,[[x,H*.55,z],from,to],t=>.022-.017*t,5)
    leaves(b,from,to,.44+.16*hash(j,i),centre,.86+.36*hash(i+3,j))
    // White blossom in flat heads, and last autumn's haws in bunches.
    if(j%2===0&&up>-.3)for(let n=0;n<9;n++)b.facets('plain',n%3?0xf1ecda:0xdfdbc8,to[0]*.88+from[0]*.12+.14*(hash(n,j)-.5),to[1]*.88+from[1]*.12+.03+.04*hash(j,n),to[2]*.88+from[2]*.12+.14*(hash(n+j,i)-.5),.022,.013,.013,5)
    else if(j%7===1)for(let n=0;n<6;n++)b.facets('plain',n%2?0x8f2d20:0xa83b27,to[0]*.9+from[0]*.1+.08*(hash(n,j+1)-.5),to[1]*.9+from[1]*.1-.05*hash(j+1,n),to[2]*.9+from[2]*.1+.08*(hash(n+j,i+1)-.5),.016,.03,.012,6)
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
 const hoop=part(b=>{
  b.round('plain',0x5d5248,0,-.043,0,.515,.086,.513,30,false,1)
  for(const h of [-.043,.043])ring(b,0,h,0,.516,.009,0x8b7a66)
  for(let i=0;i<10;i++)b.round('plain',0xa8957a,.516*sin(i*tau/10+.2),-.012,.516*cos(i*tau/10+.2),.014,.024)
 },0,.66,0)
 hoop.rotation.z=.19
 const nail=part(b=>{b.round('plain',iron,0,0,0,.012,.22);b.round('plain',iron,0,.22,0,.029,.014)},.17,.88,.32)
 spot(.17,1.09,.32,'Pull the bent nail');spot(0,.67,.51,'Drive the hoop down')
 return {hint:['Pull the iron nail.','Drive the loose hoop down.'],result:'Two words under a hoop.',move(n,k){
  nail.position.y=.88+.18*k(0);nail.rotation.z=-k(0);hoop.position.y=.66-.375*k(1);hoop.rotation.z=.19*(1-k(1))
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
   b.tube('bark',ash,[[.87*f,-2,z],[f*(.87+.12*sin(i)),1.25-.178*i,z]],.084)
   if(i<8)for(let j=0;j<2;j++)ring(b,f*(.87+.12*sin(i)),1.15-.178*i+.032*j,z,.084,.019,cream)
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
// Corners run left to right along the bottom and back along the top.
function paint(b,col,z,pts){
 for(let i=1;i+1<pts.length;i++)b.face('canvas',col,...[pts[0],pts[i],pts[i+1]].map(([x,y])=>[x,y,z]))
}
const blob=(x,y,rx,ry,n=11)=>Array.from({length:n},(_,i)=>[x+rx*cos(i*tau/n),y+ry*sin(i*tau/n)])
function portrait(b,seed,empty){
 const h=k=>hash(seed,k),dx=.05*(h(1)-.5),top=.08+.07*h(2),w=.16+.07*h(3)
 const coat=[0x5c5a42,0x47606a,0x7f4a3a,0x57443a,0x8f7044,0x676b63][seed%6],skin=[0xb98d6c,0xa97b5d,0xc49c7c][seed%3]
 const hair=[0x3a2c22,0x6d4a2c,0x8c867b,0x2b2725][(seed*3)%4]
 // A washed sky, a line of far trees and water to the knees.
 paint(b,0xc3bda0,.072,[[-.31,-.35],[.31,-.35],[.31,.35],[-.31,.35]])
 paint(b,0x7d8466,.0735,[[-.31,-.06],[.31,-.06],[.31,.03+.05*h(4)],[.08,.08*h(5)],[-.12,.02+.07*h(6)],[-.31,.01]])
 paint(b,0x879692,.075,[[-.31,-.35],[.31,-.35],[.31,-.07],[-.31,-.055]])
 paint(b,coat,.077,[[dx-w,-.35],[dx+w,-.35],[dx+w*.62,-.04],[dx+w*.5,top-.07],[dx-w*.5,top-.07],[dx-w*.66,-.04]])
 paint(b,hair,.0785,blob(dx,top+.035,.096+.016*h(7),.105))
 paint(b,skin,.08,blob(dx,top+.018,.074,.088))
 for(const f of sides)paint(b,0x3a2d25,.0815,blob(dx+f*.028,top+.033,.009,.007,6))
 paint(b,0x7b4a38,.0815,[[dx-.022,top-.025],[dx+.022,top-.025+.007*(h(8)-.5)],[dx+.016,top-.015],[dx-.016,top-.015]])
 if(h(9)<.6)paint(b,[0x4a3b2c,0x9a7a45,0x3f4a52][seed%3],.083,[[dx-.14,top+.082],[dx+.14,top+.082+.02*(h(10)-.5)],[dx+.075,top+.108],[dx+.055,top+.17],[dx-.06,top+.166],[dx-.072,top+.108]])
 else paint(b,[0x8c3d2d,0x355a62,0xa9874b][seed%3],.083,[[dx-.098,top+.04],[dx-.07,top+.095],[dx+.07,top+.095],[dx+.098,top+.04],[dx+.07,top+.14],[dx,top+.158],[dx-.07,top+.14]])
 const y=-.15-.03*h(11)
 for(const f of sides){
  const edge=dx+f*w*.52,hand=empty?edge+f*.1:dx+f*.13
  paint(b,coat,.0845,f>0?[[edge-.02,top-.14],[hand,y-.005],[hand+.01,y+.045],[edge+.015,top-.09]]:[[hand,y-.005],[edge+.02,top-.14],[edge-.015,top-.09],[hand-.01,y+.045]])
  paint(b,skin,.089,blob(hand,y+.02,.032,empty?.04:.028,8))
 }
 if(empty)return
 const col=seed%2?0x62807b:0xa4663c,L=.2+.07*h(12)
 paint(b,col,.086,blob(dx,y-.012,L,.05+.015*h(13),16))
 paint(b,col,.087,[[dx+L*.86,y-.012],[dx+L+.075,y-.07],[dx+L+.05,y-.012],[dx+L+.075,y+.05]])
 paint(b,0xd3c6a2,.088,[[dx-L*.75,y-.03],[dx,y-.052],[dx+L*.7,y-.026],[dx,y-.022]])
 paint(b,tar,.0895,blob(dx-L*.66,y+.002,.011,.011,7))
}
function wall({part,spot}){
 part(b=>{
  for(const f of sides)post(b,1.99*f,-.52,2.42,.134)
  for(let i=0;i<10;i++)block(b,'oak',i%2?ash:oak,0,.11+i*.219,-.55,4.06,.207,.11)
  for(let i=0;i<5;i++)block(b,'oak',oak,0,2.45-i*.071,-.85+i*.221,4.45,.09,.247)
  for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
   const m=b.at(i*.76,.85+.83*j,-.46),seed=i+2+5*j
   block(m,'oak',0x45352d,0,0,0,.71,.79,.07)
   portrait(m,seed,i===-1&&j===1)
   for(const f of sides){
    block(m,'oak',pine,0,f*.36,.085,.66,.038,.03)
    block(m,'oak',pine,f*.31,0,.085,.038,.72,.03)
   }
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
  // Two rolls and a folded one, strapped down.
  for(const [x,y,col] of [[-1.05,.56,0x49606b],[-.74,.56,0xa79372],[-.9,.79,0x7c4436]]){
   b.tube('canvas',col,[[x,y,-.36],[x,y+.012,0],[x,y,.36]],.145,14)
   for(const f of sides)for(const r of [.05,.1])b.tube('plain',tar,path(20,t=>[x+r*cos(t*tau),y+r*sin(t*tau),f*.363]),.006)
  }
  for(const z of [-.22,.22])b.tube('plain',0x5a3a28,[[-1.22,.47,z],[-1.2,.7,z],[-.9,.945,z],[-.6,.7,z],[-.58,.47,z]],.017)
  b.cord([[1.52,.4,0],[1.9,.06,0],[2.5,.035,.05],[3.1,.04,-.02]],.017,flax)
  for(const x of [2.06,2.56,3.06])for(const f of sides){
   const z=f*.34,m=b.at(x,.05,z,f*.4)
   const oval=(grow,h)=>path(26,t=>{const a=t*tau;return [(.15+grow)*cos(a)*(1-.22*cos(a)),h,(.105+grow)*sin(a)]})
   m.tube('plain',0x5c3826,oval(0,0),.036,9)
   m.tube('plain',0x8a6a4a,oval(-.026,.03),.012,6)
   for(const s of sides)m.tube('oak',pine,[[-.13,.03,s*.08],[0,.04,s*.135],[.12,.03,s*.085],[.2,.05,s*.075]],.017,6)
   pin(m,.2,.06,0,.02)
   b.cord([[x+.15,.05,z],[x+.28,.03,f*.14],[x+.38,.04,0]],.014,flax)
   b.tube('plain',0x5c3826,[[x-.13,.05,z],[x-.2,.03,z*1.25],[x-.34,.025,z*1.05],[x-.43,.03,z*.6]],.02,6)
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
   block(b.at(j*.37+(i%2)*.15,.091+.213*i,-.84,hash(i,j)*.11),'brick',i%2?0x8b6a60:0xa08276,0,0,0,.362,.206,.51)
  }
  for(let i=0;i<22;i++){
   const x=sides[i%2]*(.77+hash(i)*.75)
   block(b.at(x,.021+.074*hash(i,6),.19+hash(i,5)*.47,i),'brick',0x8d6d62,0,0,0,.25,.13,.17)
  }
  block(b,'rock',0x726759,0,.186,0,1.61,.94,.82)
  block(b,'rock',0x99917f,0,.705,0,1.77,.099,.88)
  for(let i=0;i<7;i++)beam(b,[.09*i-.42,.06,-.54],[.11*i-.28,.16,-.95],.12,tar)
 })
 // The same ragged crack is cut into both halves.
 const crack=z=>.044*sin(z*39)+.026*sin(z*97+1.3)+.01*sin(z*217)
 const halves=sides.map(f=>part(b=>{
  const rings=[[.001,.01],[.035,.01],[.07,.01],[.105,.01],[.14,.01],[.175,.01],[.206,.01],[.259,.061],[.283,.062],[.296,.078]]
  const at=(x,z)=>x+crack(z)*Math.max(0,1-Math.abs(x)/.11)
  for(let i=0;i<24;i++){
   const pt=(j,r,y)=>{const z=r*cos(j*PI/24);return [at(f*r*sin(j*PI/24),z),y,z]}
   for(let j=1;j<rings.length;j++){
    const a=rings[j-1],c=rings[j],v=[pt(i,...a),pt(i,...c),pt(i+1,...c),pt(i+1,...a)]
    b.face('plain',j===8?blue:cream,...(f>0?v:v.reverse()))
   }
  }
  const line=(col,y,pts,w)=>b.tube('plain',col,pts.map(([x,z])=>[at(f*x,z),y,z]),w)
  // Apex away from whoever is kneeling at the hearth, water under it.
  for(const z of [.045,.085])line(blue,.012,path(12,t=>[.19*(1-t),z+.012*sin(t*7)]),.007)
  line(0x6b4632,.016,path(12,t=>[.15*(1-t),.045-.11*sin(t*PI/2)]),.011)
  line(0x6b4632,.017,path(12,t=>[.1*(1-t),.045-.065*sin(t*PI/2)]),.007)
  line(0x6b4632,.018,path(12,t=>[.15*(1-t),.02-.105*sin(t*PI/2)]),.005)
  line(ash,.013,f>0?[[.09,-.17],[.09,-.135],[.07,-.135]]:[[.075,-.165],[.095,-.135],[.09,-.17]],.0045)
},f*.29,.76,.04))
 for(const f of sides)spot(.416*f,.79,.04,f<0?'Turn the river up':'Join the bridge')
 return {hint:['Turn the left half round.','Bring the two banks together.'],sound:'stone',result:'Two hands cut their names in the clay.',move(n,k){
  halves.forEach((o,i)=>{o.position.x=sides[i]*.25*(1-k(i));o.rotation.y=sides[i]*.62*(1-k(i))})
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
