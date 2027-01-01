import {piers,northLip,southLip,gap,crossing,crossed} from '../../shared/stillPool.js'

const {sin,cos,PI}=Math,tau=2*PI
const salt=0xb5b4a5,blue=0x253669,verdigris=0x408a89,reed=0xbd8743,gold=0xffbd53,moon=0xa2faff
function hoop(b,x,y,z,r,w,c,m='brass',start=0,end=tau){
 const points=[]
 for(let i=0;i<=32;i++){const a=start+(end-start)*i/32;points.push([x+r*sin(a),y+r*cos(a),z])}
 b.tube(m,c,points,w,6)
}
// The short finger is crooked on every copy of Benji's rubbing.
function hand(b,x,y,z,s,c,m){
 const v=(u,h)=>[x+u*s,y+h*s,z]
 for(const [u,h] of [[-.21,.5],[-.07,.68],[.07,.75],[.21,.61]]){
  const p=v(u,.32)
  b.beam(m,c,v(u,-.16),p,.126*s,.04)
  b.beam(m,c,p,v(u+(u<-.2?.075:0),h),.095*s,.04)
 }
 b.beam(m,c,v(.1,-.15),v(.47,.26),.15*s,.05)
}
function shrine(b,lit=false){
 if(!lit){
 b.round('stone',salt,0,-.28,0,.78,.46,.6,10)
 b.round('brass',verdigris,0,.18,0,.44,.17,.64)
 for(const side of [-1,1]){
  b.beam('brass',reed,[0,.31,0],[.72*side,.84,0],.09)
  b.round('brass',reed,.72*side,.79,0,.06,.19,.11)
 }
 hoop(b,0,1.17,0,.73,.064,verdigris)
 }
 hoop(b,0,1.17,lit?.025:0,.62,.018,lit?gold:reed,lit?'fire':'brass',.25,tau-.25)
 hand(b,0,.97,lit?.06:0,.94,lit?moon:reed,lit?'stained':'brass')
}
// Upside down tracery. The lower halves lie in the water, broken into
// narrow ribbons that slide in opposite directions as the lake moves.
function windowPane(b,x,y,z,w){
 for(const d of [-1,1]){
  b.box('fire',gold,x+d*w,y+.04,z,.047,1.94,.047)
  b.box('brass',verdigris,x+d*w,y+.02,z+.04,.11,1.95,.06)
  b.beam('brass',reed,[x+d*w*.2,y+.22,z+.08],[x+d*w*.84,y+1.64,z+.08],.045)
  b.beam('brass',reed,[x+d*w*.84,y+.22,z+.08],[x+d*w*.2,y+1.64,z+.08],.045)
  b.box('stained',0x387b93,x+d*w*.52,y+.22,z,w*.82,1.54,.04)
  b.box('fire',0xee9143,x+d*w*.52,y+.30,z+.04,w*.58,1.32,.035)
 }
 for(let j=0;j<3;j++)b.box('brass',verdigris,x,y+.4+j*.53,z+.09,2*w,.046,.045)
 hoop(b,x,y+1.96,z,w,.052,gold,'fire',-PI/2,PI/2)
 hoop(b,x,y+2.07,z,w*.58,.047,moon,'stained')
 for(let i=0;i<8;i++){
  const a=i*PI/4
  b.beam('brass',reed,[x,y+2.07,z],[x+.53*w*sin(a),y+2.07+.53*w*cos(a),z],.043)
 }
}
function gleam(b,j){
 for(let i=0;i<38;i++){
  const u=(i*2+j)/76,x=.29*sin(i*1.7+j)*u,h=(1.9-u)*(i%3?.82:.47)
  b.box('shaft',i%4?0xf69847:0x60edff,x,.05+.018*sin(i),.12+u*5.5,h,.024,.044)
 }
}
function arcade(b,x,y,z,side){
 for(let i=-1;i<=1;i+=2){
  const m=b.at(x,y,z+i*1.45,side*PI/2)
  windowPane(m,0,0,0,.76)
 }
}
function cloth(m,x,y,z,i){
 const c=i%3?0xf2e1b9:blue
 m.box('canvas',c,x,y-1.22,z,.74,1.22,.085)
 for(const d of [-1,1]){
  m.beam('canvas',c,[x+.31*d,y-.03,z],[x+.58*d,y-.68,z+.08],.26,.12)
  m.box('oak',reed,x+d*.28,y-.12,z,.045,.18,.13)
 }
 m.box('canvas',i%3?blue:0xecd39e,x,y-1.09,z,.75,.044,.1)
}
export function* washhouse(kit){
 const {site,ground,b,part}=kit
 for(const {x,z} of piers){
  b.round('dressed',salt,x,-1,z,.5,1.77,.49,8)
  b.round('stone',salt,x,.77,z,.41,2.98,.35,12)
  for(const y of [.8,1,3.56,3.75])b.round('brass',verdigris,x,y,z,.465,.095,.46)
  b.box('stone',salt,x,3.94,z,1.04,.3,1.04)
  if(x<12&&(x!==0||z>0))b.arch(x+3,4,z,2.56,.45,.73,salt)
 }
 for(let i=0;i<22;i++){
  const a=i*tau/22,m=b.at(3.12*sin(a),.08,3.12*cos(a),a)
  m.box('pave',0x80776a,0,-.16,0,.86,.31,1.1)
 }
 b.round('stone',salt,0,-.7,0,2.65,1.23,2.55,32)
 b.round('spring',0x236679,0,.53,0,2.32,.07,2.32,44)
 for(let i=0;i<32;i++){
  const a=i*tau/32,m=b.at(2.49*sin(a),.66,2.49*cos(a),a)
  m.box('marble',salt,0,0,0,.48,.27,.4)
  m.box('brass',reed,0,0,.21,.48,.05,.04)
 }
 for(const [n,[x,z]] of [northLip,southLip].entries())shrine(b.at(x-2,ground(x-2,z-1.62),z-1.62,PI/2+n*.6))
 for(let i=1;i<7;i++){
  const x=-51+6*i,z=-13+1.27*i
  b.round('stone',salt,x,ground(x,z)-.2,z,.35,.9,.26,7)
 }
 yield
 const roof=part(m=>{
  for(const side of [-1,1]){
   m.box('oak',0x523830,0,7,9*side,26,.34,.42)
   for(const x of [-12,-6,0,6,12]){
    m.beam('oak',0x62412b,[x,6.93,10*side],[x,10,0],.3,.3)
    m.beam('brass',reed,[x,5.1,9*side],[x,6.95,6*side],.13)
   }
   const a=[-13,7.08,10*side],c=[13,7.08,10*side],d=[13,10.18,0],e=[-13,10.18,0]
   m.face('slate',blue,...(side>0?[a,c,d,e]:[c,a,e,d]))
   m.face('canvas',blue,...(side<0?[a,c,d,e]:[c,a,e,d]))
   for(let i=-1;i<=1;i++)if(side>0||i!==-1)arcade(m,12*side,.66,i*5.8,-side)
   for(let i=-2;i<=2;i++){
    const z=3.2*i
    m.round('oak',0x654430,side*12,0,z,.12,9.86-.3*Math.abs(z))
    m.round('brass',reed,side*12,3.33,z,.19,.18)
   }
   m.box('oak',0x56321b,12*side,3.51,0,.24,.28,18)
   m.box('oak',0x56321b,12*side,6.96,0,.24,.28,18)
   for(let i=-1;i<=1;i++){
    const x=8*i
    hoop(m,x,5.3,8.9*side,1.1,.06,reed)
    m.beam('brass',reed,[x,6.4,8.9*side],[x,7,8.9*side],.04)
    hand(m,x,5,8.9*side,1.32,gold,'fire')
   }
  }
  for(const z of [-6,6])for(const x of [-6,6]){
   m.round('brass',reed,x,3.6,z,.34,.2,.21)
   m.round('fire',gold,x,2.9,z,.23,.7,.23)
   m.round('brass',reed,x,2.76,z,.18,.14,.34)
   m.round('brass',reed,x,3.8,z,.02,4.9)
  }
  for(const x of [10.95,11.5])hoop(m,x,1.45,8,.23,.038,x>11?0x392321:reed)
  m.box('oak',0x512e22,11,1.74,8,1.9,.16,.19)
  for(let i=1;i<7;i++){
   const x=-51+6*i,z=-13+1.27*i
   m.round('fire',gold,x,ground(x,z)+.7,z,.16,.32,.13)
  }
 })
 const shirts=part(m=>{
  m.box('oak',reed,0,2.97,6.6,24,.034,.04)
  for(let i=0;i<12;i++)cloth(m,(i-5.5)*1.78,2.97,6.6,i)
 })
 for(const x of [-6,6])for(const z of [-6,6])kit.lights.push({x,y:3.2,z,power:19,on:g=>crossed(g.p)})
 yield
 const y=-site.y
 const lips=[northLip,southLip].map(([x,z],n)=>part(m=>shrine(m,true),x-2,ground(x-2,z-1.62),z-1.62,PI/2+n*.6))
 const trace=part(m=>{
  for(let i=0;i<7;i++){
   const x=-66+i*1.46,z=-40+i*3.6
   const pane=m.at(x,y+.02,z,1.96)
   windowPane(pane,0,0,0,.98)
   hoop(pane,0,2.03,0,1.55,.042,moon,'stained',-PI/2,PI/2)
   for(const side of [-1,1]){
    pane.box('brass',verdigris,side*1.56,0,0,.13,2.1,.13)
    pane.box('stained',moon,side*1.56,0,.08,.026,2,.026)
   }
   for(const side of [-1,1])pane.beam('brass',reed,[0,4.08,0],[2*side,2,0],.11)
   pane.round('fire',gold,0,4,0,.08,.43,0)
  }
 })
 const streaks=[0,1].map(j=>part(m=>{
  for(let i=0;i<7;i++)gleam(m.at(-66+i*1.46,y+.09,-40+i*3.6,1.96),j)
 }))
 const door=part(m=>{
  for(const side of [-1,1]){
   windowPane(m,side*2.17,0,0,.79)
   m.box('fire',gold,side*1.15,0,0,.06,2.54,.06)
  }
  hoop(m,0,2.54,0,1.15,.04,gold,'fire',-PI/2,PI/2)
  hoop(m,0,3,0,.46,.032,moon,'stained')
  hand(m,0,2.87,0,.59,gold,'fire')
  m.round('glass',0x518d99,0,0,0,1.1,.15,1.1,28)
 },gap[0],ground(...gap)+.08,gap[1],PI)
 const target=part(m=>{
  for(let i=0;i<3;i++)m.round('shaft',0x7bdffb,0,.1*i,0,.96-.17*i,.032,.97-.17*i,24,false)
  hand(m,0,.51,0,.87,moon,'stained')
 },-63,y+.16,-40,PI/2)
 const pieces=[roof,shirts,...lips,trace,...streaks,door,target]
 for(const o of pieces)o.visible=false
 kit.turn=({g,t,d})=>{
  const n=crossing(g.p),seen=crossed(g.p)&&d<170
  roof.visible=shirts.visible=seen
  shirts.position.y=.05*sin(t*1.4)
  shirts.rotation.x=.013*sin(t*1.4)
  lips[0].visible=target.visible=n===0
  lips[1].visible=n===1
  target.position.y=y+.19+.1*sin(t*2)
  trace.visible=n>=1||seen
  door.visible=n===2
  for(const [i,o] of streaks.entries()){
   o.visible=trace.visible
   o.position.x=.12*sin(t*2+i*PI)
   o.position.y=.055*sin(t*1.5+i)
  }
 }
}
