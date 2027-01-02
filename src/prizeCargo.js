// Lash the loads into the same timber and iron batches as the gun deck.
// Keep the shape the boarders have to walk round when the detail falls away.
import {deckLoads,form} from '../shared/hullDeck.js'
import {hash,lathe} from './timbers.js'
const {PI,sin,cos}=Math
const tar=0x372d27,oak=0x714b32,end=0x9a7147,iron=0x45403c,brass=0xab7646,rope=0x947753
const ring=(x,y,z,r,vertical=false)=>Array.from({length:17},(_,i)=>{
 const a=i*PI/8
 return [x+r*cos(a),y+(vertical?r*sin(a):0),z+(vertical?0:r*sin(a))]
})

function cask(m,r,h,wood){
 const profile=[[.83,0],[.93,.16],[1,.49],[.93,.84],[.83,1],[.74,1],[.73,.97],[0,.97]]
 lathe(m,'oak',wood,0,0,0,profile.map(([a,b])=>[a*r,b*h]),20)
 for(let i=0;i<16;i++){
  const a=i*PI/8
  m.tube('oak',tar,profile.slice(0,5).map(([v,u])=>[sin(a)*v*r,h*u,cos(a)*v*r]),.006,4)
 }
 for(const [v,u] of [[.88,.06],[.97,.25],[.97,.75],[.88,.94]]){
  lathe(m,'brass',iron,0,u*h,0,[[r*v-.014,-.04],[r*v+.008,-.032],[r*v+.008,.032],[r*v-.014,.04]],20)
  for(const s of [-1,1])m.tube('brass',brass,[[v*r*s,0,0],[s*(v*r+.02),0,0]].map(([x])=>[x,u*h,0]),.015,6)
 }
 lathe(m,'oak',end,r*.4,h*.96,0,[[.052,0],[.05,.052],[.001,.06]],8)
}

function bin(m,w,d,h,wood){
 for(const e of [-1,1]){
  const x=e*(w-.049),z=e*(d-.048),n=Math.ceil(h/.194),step=h/n
  for(let j=0;j<n;j++){
   const y=(j+.5)*step,c=j%3===0?oak:wood
   m.beam('oak',c,[x,y,-d+.06],[x,y,d-.06],.066,step-.007)
   m.beam('oak',c,[-w+.02,y,z],[w-.02,y,z],step-.007,.066)
  }
  for(const s of [-1,1]){
   const u=s*(d-.137)
   m.beam('brass',iron,[x,0,u],[x,h+.03,u],.105,.085)
   for(const y of [.084,h*.5,h-.068])m.tube('brass',brass,[[x,y,u],[x+e*.068,y,u]],.023,7)
  }
  m.beam('oak',end,[x,h,-d],[x,h,d],.098,.057)
  m.beam('oak',end,[-w,h,z],[w,h,z],.058,.095)
 }
 for(let i=0;i<5;i++){
  const x=w*(i-2)*.35
  m.beam('oak',i%2?wood:oak,[x,h-.049,-d+.05],[x,h-.049,d-.05],w*.35-.005,.055)
 }
}

function chain(m,d,w){
 // Each link is bent on the same mandrel. Alternate the planes.
 for(let i=0;i<19;i++){
  const u=i/18,x=w*(.57+.16*sin(u*6)),z=d*(2*u-1)*.86
  m.tube('brass',i%3?iron:0x74503a,Array.from({length:11},(_,j)=>{
   const a=j*PI/5,v=.076*sin(a)
   return [x+(i%2?v:0),1.165+(i%2?0:v),z+.132*cos(a)]
  }),.022,6)
 }
}

function ribs(m,w,d){
 // The wet knees rest in a bed of split planks between four stakes.
 for(const side of [-1,1])for(const e of [-1,1]){
  const x=side*(w-.067),z=e*d*.72
  m.beam('oak',tar,[x*.94,0,z],[x,1.3,z],.137)
  m.tube('brass',iron,[[x,1.18,z],[x,1.27,z]],.099,10)
 }
 for(let i=0;i<5;i++){
  const a=d*(.83+.17*hash(i)),b=d*(.79+.21*hash(i,1)),y=.084+i*.15
  m.beam('oak',i%2?oak:0x513726,[0,y,-a],[0,y,b],w*1.55,.145)
  for(let j=0;j<7;j++){
   const x=(hash(i,j)-.5)*w*1.4
   m.tube('oak',end,[[x,y,b-.03],[x+.01,y+.04,b+.17*hash(j,i)]],t=>.021-.02*t,5)
  }
 }
 for(let i=-2;i<=2;i++){
  const x=i*w*.3,h=.37+hash(i,7)*.42
  m.tube('oak',i%2?0x483529:0x65432e,Array.from({length:17},(_,j)=>{
   const u=j/8-1
   return [x+.04*u,.86+.046*i+h*u*u,d*.88*u]
  }),.092,9)
 }
 for(const e of [-1,1])for(let j=0;j<3;j++){
  const z=e*d*.54+.046*j
  m.tube('oak',rope,[[-w*.84,.045,z],[-w*.87,.85,z],[-w*.68,1.19,z],[w*.64,1.32,z],[w*.87,.8,z],[w*.84,.045,z]],.027,7)
 }
}

function net(m,w,d,cold){
 bin(m,w,d,.64,tar)
 const thread=cold?0x9caeaf:0x887052
 for(let i=-3;i<=3;i++){
  const z=i*d*.227
  m.tube('oak',i%2?0x484b44:0x635441,[[-w*.9,.87,z],[w*.9,.87,z]],.191,10)
 }
 for(const e of [-1,1])for(let i=0;i<=10;i++){
  const p=t=>[w*(2*t-1)*.97,1.09+.27*sin(PI*t)+.02*cos(i),d*(i/5-1+.08*e*sin(PI*t))*.94]
  m.tube('oak',thread,[[e*w,.35+.23*hash(i),p(0)[2]],...Array.from({length:7},(_,j)=>p(e===1?1-j/6:j/6))],.019,5)
  if(i%2===0)lathe(m,'oak',cold?0xafbabe:end,e*w,.82,p(0)[2],[[.03,0],[.052,.03],[.053,.139],[.018,.16]],8)
 }
 for(let i=0;i<8;i++){
  const x=w*(i/4-.87)
  m.tube('oak',thread,Array.from({length:9},(_,j)=>[x,1.096+.27*cos(x/w*1.57)+.02*sin(j),d*(j/4-1)]),.021,6)
 }
}

function drums(m,w,d,kind){
 const oil=kind==='oil'
 for(const e of [-1,1]){
  const at=m.at(0,.02,e*d*.49,e*.62)
  cask(at,Math.min(d*.48,w*.95),1.16,oil?0x5a4536:kind==='pitch'?tar:0x733728)
  if(oil){
   lathe(at,'brass',iron,0,1.176,0,[[.01,0],[.22,.03],[.24,.11],[.19,.115],[.17,.059],[.02,.054]],16)
   lathe(at,'oak',0x847971,0,1.24,0,[[.155,0],[.02,.051]],9)
   for(let j=0;j<8;j++)at.tube('oak',j%3?0x36322f:0x803a21,[[0,1.268,0],[.13*sin(4*j),1.295,.154*cos(4*j)]],.018,5)
   for(let j=0;j<17;j++){
    const a=j*PI/8.5
    at.tube('oak',0xb7d3df,[[.314*sin(a),1.155,.314*cos(a)],[.34*sin(a),1.07-.26*hash(j,e),.34*cos(a)]],t=>.029*(1-t)+.002,5)
   }
  }else at.tube('oak',rope,ring(0,1.2,0,.217),.051,7)
 }
}

// A lidded ready rack keeps spray off weapons and sparks out of
// the pitch. The spare sail is rolled above the spindle instead.
function rack(m,kind,w,d,h){
 const silk=kind==='silk',pot=kind==='pitch'
 if(silk){
  for(let i=0;i<2;i++){
   const x=(i-.5)*w*.89
   m.tube('oak',i?0x637757:0xcdbe95,[[x,h-.234,-d],[x,h-.234,d]],.19,15)
   for(const e of [-1,1]){
    const z=e*d*.64
    m.tube('oak',tar,[[x,h-.234,z-.029],[x,h-.234,z+.029]],.205,12)
    m.tube('oak',end,[[x,h-.234,d*e],[x,h-.234,d*e*1.08]],.053,8)
   }
  }
 }
 const tint=silk?0x365448:pot?0x57261e:kind==='quiver'?0x3d474b:0x443126
 for(const e of [-1,1]){
  const x=e*(w-.032)
  for(const v of [-1,1]){
   const z=v*d*.83
   m.beam('oak',tar,[x,.11,z],[x,h,z],.08)
   for(const y of [.22,h-.12])m.tube('brass',brass,[[x,y,z],[x+.059*e,y,z]],.019,7)
  }
  if(!silk){
   // Staggered louvres leave a hand's width to reach the rack.
   for(let j=0;j<3;j++){
    const y=h-.123-j*.181
    m.beam('oak',j===2?oak:tint,[x,y,-d*.89],[x,y,d*.89],.051,.136)
   }
   m.beam('oak',tint,[-w,h-.11,e*.86*d],[w,h-.11,e*.86*d],.16,.063)
  }
  m.beam('oak',oak,[x*.51,h-.029,-d],[x*.51,h-.029,d],w-.016,.068)
  m.beam('brass',iron,[-w,h,e*d*.78],[w,h,e*d*.78],.031,.065)
 }
}

function capstan(m,w,d){
 bin(m,w,d,.48,tar)
 lathe(m,'oak',oak,0,.47,0,[[.44,0],[.47,.11],[.28,.18],[.28,.63],[.46,.69],[.46,.8],[0,.8]],16)
 for(let i=0;i<6;i++)m.tube('oak',rope,ring(0,.68+i*.076,0,.31),.042,6)
 for(const y of [.55,1.19])m.tube('brass',iron,ring(0,y,0,.47),.042,8)
 m.tube('oak',tar,[[0,1.2,-d],[0,1.2,d]],.057,8)
 lathe(m,'brass',brass,0,1.27,0,[[.14,0],[.114,.08],[.01,.09]],10)
}

function freight(m,kind,w,d){
 const chest=kind==='chest',bars=kind==='bars'
 bin(m,w,d,chest?1.32:.99,bars?0x60402f:chest?0x4e3730:0x67432c)
 if(chest){
  for(const e of [-1,1]){
   m.beam('brass',brass,[-w,1.38,d*.62*e],[w,1.38,d*.62*e],.039,.094)
   m.beam('brass',iron,[e*w,1.07,-d],[e*w,1.07,d],.036,.052)
   m.beam('brass',brass,[e*w,.91,0],[e*w,1.278,0],.045,.153)
   m.tube('brass',iron,ring(0,.88,e*d,.118,true),.022,7)
  }
 }else if(kind==='shot'){
  for(let j=0;j<2;j++)for(let i=j-1;i<2;i++)for(let k=-3;k<=3-j;k++){
   lathe(m,'brass',iron,(i-j*.5)*.296,1.127+j*.218,(k+j*.5)*.298,Array.from({length:9},(_,n)=>[.147*sin(n*PI/8),-.147*cos(n*PI/8)]),10)
  }
 }else if(bars){
  for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)for(let k=-2;k<=2;k++){
   const z=k*.48,y=1.07+j*.135,x=i*(.336-j*.037)
   m.beam('brass',i===j?brass:0x916f50,[x,y,z-.23],[x,y,z+.23],.303-j*.035,.13)
  }
 }else if(kind==='quiver'||kind==='blades'){
  for(let i=0;i<13;i++){
   const x=.33*w*sin(4*i),z=(i/7-.86)*d,h=1.25+.42*hash(i,7)
   m.tube('oak',tar,[[x,.98,z],[x*2,h,z]],.023,6)
   if(kind==='blades')m.beam('brass',brass,[x*2-.143,h-.19,z],[x*2+.143,h-.19,z],.035)
   else for(const s of [-1,1])m.beam('oak',s<0?0xd2b882:0x825532,[x*2,h-.18,z],[x*2+s*.073,h,z],.046,.019)
  }
 }else if(kind==='hooks'){
  chain(m,d,w)
  for(let i=-1;i<=1;i++){
   const z=i*d*.65
   m.tube('brass',iron,Array.from({length:23},(_,j)=>[-.21+.146*cos(j*.23),1.21+.153*sin(j*.23),z]),t=>.04*(1-t*t),8)
  }
 }else if(kind==='chain'){
  for(let i=0;i<4;i++)m.tube('oak',rope,ring(-.11,1.04+.088*i,0,.29),.048,8)
  chain(m,d,w)
 }else{
  for(let i=0;i<6;i++){
   const x=(i%5-2)*w*.35,y=1.08+.072*Math.floor(i/5),r=.105
   const c=kind==='thread'?0x996345:kind==='silk'?(i%2?0x516955:0xe0c78d):0x473b35
   m.tube('oak',c,[[x,y,-d*.94],[x,y,d*.94]],r,8)
  }
  for(const s of [-1,1])m.tube('oak',rope,[[-w,.9,d*s*.59],[-w*.81,1.43,d*s*.59],[w*.81,1.43,d*s*.59],[w,.9,d*s*.59]],.029,7)
 }
}

// A flush grate over the hold, with the spare fall coiled on a corner.
// It sits below the sole of a boot, so it leaves the lane usable.
function grate(m,w,d){
 m.beam('oak',0x1b1919,[0,.036,-d],[0,.036,d],w*2,.044)
 for(const e of [-1,1]){
  m.beam('oak',oak,[e*w,.076,-d],[e*w,.076,d],.095,.074)
  m.beam('oak',end,[-w,.076,e*d],[w,.076,e*d],.074,.095)
  for(const j of [-1,1])m.tube('brass',iron,[[e*w,.112,j*d],[e*w,.123,j*d]],.033,8)
 }
 for(let i=-4;i<=4;i++)m.beam('oak',oak,[i*w/5,.079,-d],[i*w/5,.079,d],.047,.045)
 for(let i=-6;i<=6;i++)m.beam('oak',end,[-w,.078,i*d/7],[w,.078,i*d/7],.04,.042)
 for(let i=0;i<6;i++)m.tube('oak',i%2?rope:0x826649,ring(-.33*w,.126+i*.003,.53*d,.079+i*.038),.021,6)
 m.tube('oak',rope,[[-.33*w,.137,.53*d],[.12,.165,.49*d],[.31,.127,.04],[.25,.124,-.47]],.022,6)
}

function rushes(m,w,d){
 // Bound reed mats still wet at the foot, enough for a prison screen.
 bin(m,w,d,.45,tar)
 for(let j=0;j<3;j++){
  const u=m.at(0,.44,(j-1)*.58*d),r=w*.57
  for(let i=0;i<17;i++){
   const a=2*PI*i/17,x=sin(a)*r,z=cos(a)*r
   u.tube('oak',i%3?0xac914d:0x787136,[[x,0,z],[x*.78,.73,z*.78],[x*1.15,1.41+.29*hash(i,j),z*1.14]],.061,7)
  }
  for(const y of [.3,.88,1.22])for(const l of [-1,0,1])u.tube('oak',l?tar:rope,ring(0,y+l*.036,0,r*(y>.9?1:.89)+.047),.02,6)
 }
}

export function prizeCargo(b,s){
 const loads=deckLoads(s)
 if(!loads)return
 const z={assize:-5.26,tongs:2.26,raid:-3.34,ox:3.7}[s.hunt]
 if(z)grate(b.at(0,form(s.hull).sheer(z/form(s.hull).half),z),.59,.77)
 for(const {x,y,z,w,d,h,kind} of loads){
  if(kind==='treasury'||kind==='vault')continue // The shipwright builds these with their roofs.
  const m=b.at(x,y,z)
  if(kind==='seizure'){
   bin(m,w,d,.94,tar)
   bin(m.at(.039,.96,0,.073),w-.087,d-.096,1.05,oak)
   for(const e of [-1,1]){
    const x=e*w*.49
    m.tube('oak',rope,[[x,0,-d],[x,1,-d],[x,2.06,-d+.11],[x,2.06,d-.04],[x,1,d],[x,0,d]],.033,8)
    m.beam('brass',brass,[w*e,.68,-.18],[w*e,.68,.18],.17,.045)
   }
  }else if(kind==='rush')rushes(m,w,d)
  else if(kind==='ribs')ribs(m,w,d)
  else if(kind==='net')net(m,w,d,!!s.pale)
  else if(kind==='oil'||kind==='powder'||kind==='pitch')drums(m,w,d,kind)
  else if(kind==='winch')capstan(m,w,d)
  else freight(m,kind,w,d)
  if(kind==='pitch'||kind==='silk'||kind==='blades'||kind==='quiver')rack(m,kind,w,d,h)
 }
}
