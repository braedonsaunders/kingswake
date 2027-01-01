import {offset,hulls} from '../shared/navy.js'
// Only the loose work travels with a job. The hunt supplies the captain,
// the real heading and the moving end of each line.
const iron=0x302c31,oak=0xa16d43,ash=0xddd0a1,red=0xa93721,gold=0xc68939
function models(b){
 b.cord([[-1.2,1.32,0],[0,.99,0],[1.3,1.32,0]],.023,ash)
 for(let i=0;i<12;i++){
  const x=(i-5.5)*.19,y=.42+Math.abs(x)*.29
  b.beam('hemp',ash,[x,1+Math.abs(x)*.27,0],[x,y,0],.012)
  for(const e of [-1,1]){
   b.beam('oak',i===11?red:i%3?oak:ash,[x+e*.068,y,0],[x,y+.056,.19],.031)
   b.beam('oak',i===11?red:oak,[x+e*.066,y,-.043],[x,y+.026,-.16],.033)
  }
 }
}
function ribs(b){
 for(let i=-3;i<=3;i++){
  const x=i*1.41
  for(const e of [-1,1]){
   b.beam('oak',iron,[x,-6.61,0],[x,-5.64,e*1.53],.21,.25)
   b.beam('oak',oak,[x,-5.7,e*1.48],[x,-3.75+.47*Math.sin(x),e*1.94],.18,.24)
  }
 }
 b.box('oak',iron,0,-6.45,0,.42,.47,4.1)
 for(const z of [-1.91,1.91])b.beam('oak',iron,[-4.62,-4.48,z],[4.6,-4.92,z],.21,.33)
 b.beam('oak',oak,[-4.62,-6.52,0],[4.7,-6.38,0],.37,.31)
 b.cord([[-3,0,0],[-2,-3,.5],[2,-4.13,.14],[2.72,-5.52,1.49],[3.54,-4.07,1.86],[2.08,-2,2.6],[2,0,4]],.081,0xf5ae35)
 b.facets('brass',gold,2,-4.34,0,.16,.42,.13,8)
 models(b.at(-3,-5.13,.19))
}
function shore(b,id){
 for(let i=-3;i<=3;i++)b.box('oak',oak,i*.39,-.85,0,.38,1.07,2.37)
 for(const e of [-1,1]){
  b.beam('oak',ash,[e*1.07,.22,.98],[e*1.07,1.32,.08],.113)
  for(const y of [.74,1.35,1.78])b.box('plain',iron,e*1.04,y,0,.24,.084,.28)
  b.box('oak',red,e*1.21,.19,0,.14,.13,2.31)
 }
 for(const e of [-1,1])b.box('oak',iron,e*1.04,.11,0,.21,1.84,.24)
 b.box('oak',ash,0,1.94,0,2.8,.24,.29)
 b.lamp(-1.2,1.98,.41,1.23)
 if(id==='night'){
  b.beam('hemp',ash,[0,2,0],[0,.92,0],.037)
  b.facets('fire',0xffb72d,0,.43,0,.38,.65,.32,12)
  for(let i=1;i<9;i++)b.at(0,0,0,i*.698).box('plain',iron,0,.35,.41,.18,.86,.07)
  for(const h of [.26,1.18])b.facets('brass',gold,0,h,0,.5,.13,.5,14)
 }else if(id==='warden'||id==='tongs'){
  lighter(b.at(0,.3,3.8),true)
  if(id==='tongs')net(b.at(0,0,.39),1.8)
  for(const e of [-1,1]){
   b.beam('plain',iron,[e*.89,1.78,0],[-e*.67,.51,0],.14)
   b.beam('oak',ash,[e*.9,1.82,0],[e*.53,1.52,0],.19)
   b.cord([[0,1.13,.04],[e*.63,.49,1.2],[e*.93,.69,2.4]],.046,ash)
  }
  b.tube('brass',gold,[[0,1.05,-.28],[0,1.05,.29]],.169,12)
 }else if(id==='match'){
  b.facets('plain',iron,0,.14,0,.53,.55,.68,13)
  b.facets('oak',red,0,.69,0,.39,.33,.72,11)
  b.beam('brass',gold,[.64,.86,0],[2.42,1.36,0],.11)
  b.box('plain',iron,0,.53,.87,3.6,.15,.32)
  for(let i=0;i<32;i++){
   const x=-1.64+i*.106,h=.027+.093*Math.sin(i*1.41)**2
   b.facets(i%4?'fire':'plain',i%4?0xff8826:iron,x,.68,.87+.055*Math.cos(i*4),.082,h,.046,5)
  }
  b.tube('brass',gold,[[-.74,.64,.77],[-.73,1.16,.38],[-.22,1.31,.16],[.03,1.21,.13]],.068)
 }else{
  b.box('plain',iron,0,1.08,0,2.66,.16,.15)
  for(let j=-5;j<=5;j++)b.facets('hemp',ash,0,.28+j*.061+.41,0,.48,.06,.49,13)
  for(const n of [11,22])for(let i=0;i<n;i++)b.at(0,n===11?.57:1.12,0,i*2*Math.PI/n).box('brass',gold,0,0,.52,.112,.14,.19)
  for(let j=0;j<16;j++)b.box('plain',iron,-.4,.16-j*.042,j*.32,.16,.14,j%2?.37:.22)
 }
}
function drift(b,id){
 if(id==='queen'){
  for(let i=-14;i<=14;i++){
   const x=i*1.24,y=.38+.1*Math.sin(i)
   b.box('plain',iron,x,y,0,1.36,i%2?.22:.58,i%2?.56:.17)
   if(!(i%4))b.facets('fire',0xff7522,x,y+.22,0,.24,.84,.018,6)
  }
  return
 }
 for(let i=-2;i<=2;i++)if(i){
  const x=i*16,z=13*Math.cos(i*4)
  b.facets('oak',iron,x,-.56,z,.51,.95,.81,12)
  b.facets('plain',red,x,.36,z,.83,.14,.84,12)
  if(id==='match'){
   for(let j=-1;j<=1;j++)b.facets('fire',0xffaa2b,x+.35*j,.49,z,.31,j?.89:1.61,.041,7)
  }else{
   b.box('oak',oak,x,.5,z,.11,1.82,.11)
   b.lamp(x,2.28,z+.19,2.1)
  }
 }
}
export function slipScene({g,e,target,chart,draw,pin,buoy}){
 const {step}=e
 if(step.mould!=null){
  const {bench}=target
  pin(draw(b=>bending(b,step.mould)),bench,target.y,target.a)
 }else if(step.split){
  pin(draw(b=>{
   b.box('oak',ash,0,-.5,0,.064,2.3,.07)
   b.box('oak',ash,.37,1.66,0,.86,.056,.05)
   b.beam('hemp',ash,[.72,1.66,0],[.72,1.12,0],.013)
   b.beam('plain',red,[.54,1.11,0],[.9,1.16,0],.055)
  }),{...target,x:target.x-.99},chart.height(target.x,target.z))
 }else if(step.trace){
  if(!target.wreck&&step.trace==='warden'){
   const towing=step.station==='yoke',raft=draw(b=>{
    lighter(b)
    if(towing)b.cord([[0,.46,-2],[0,.12,-6],[0,1.23,-12]],.083,ash)
   })
   const flag=draw(b=>buoy(b))
   return (t,r,pose)=>{
    const s=g.p.ship
    pin(flag,pose)
    const boat=towing&&s?.active?offset(s,0,hulls[s.hull].L/2+12):pose
    pin(raft,boat,.13*Math.sin(t*1.7),-(towing?s?.yaw:pose.yaw)||0)
   }
  }
  if(!target.wreck&&step.trace==='tongs'&&step.station==='trail'){
   const line=draw(b=>net(b,15))
   return (t,r,pose)=>pin(line,pose,.12*Math.cos(t*2),-pose.yaw||0)
  }
  const group=draw(b=>target.wreck||step.station!=='trail'?buoy(b):drift(b,step.trace))
  return (t,r,pose)=>pin(group,pose,.11*Math.sin(t*2),-pose.yaw||0)
 }else if(e.id==='sunday.knocks'){
  if(step.gaff){
   pin(draw(b=>{
    b.beam('oak',ash,[0,-.26,0],[0,2.41,0],.068)
    b.beam('oak',oak,[0,2.16,0],[1.6,2.25,0],.081)
    b.cord([[1.52,2.23,0],[1.33,1.43,0],[1.61,-1.32,0]],.032,ash)
    models(b.at(1.35,.016,0))
    b.lamp(.34,2.25,0)
   }),{x:16785.24,z:4111.93},1.29,-.517)
  }else{
   pin(draw(b=>{buoy(b);ribs(b.at(3,0,0))}),{x:16875,z:4110})
   pin(draw(b=>buoy(b)),{x:16880,z:4114})
  }
  let last=-1
  return t=>{
   const beat=Math.floor(t*3)
   if(last!==beat&&[0,1,4].includes(beat%19)&&g.walker&&Math.hypot(g.walker.x-target.x,g.walker.z-target.z)<24)
    g.sound?.emit?.('wood',{at:target,rate:beat%19===4?1.4:.82})
   last=beat
  }
 }else{
  const id=step.rig||e.job.steps[e.index+1]?.ice?.rig
  pin(draw(b=>shore(b,id)),target,chart.height(target.x,target.z))
 }
}
function net(b,r){
 const n=Math.ceil(r*2)
 for(let i=0;i<n;i++){
  const x=-r+2*r*i/n,h=.62+.5*(x/r)**2
  for(const e of [-1,1])b.beam('hemp',ash,[x,h,0],[x+e*.46,-.15,0],.026)
  b.beam('hemp',oak,[x,h,0],[x+2*r/n,h,0],.043)
  if(!(i%2))b.facets('oak',red,x,h,0,.13,.17,.13,8)
 }
 for(const e of [-1,1])b.box('oak',iron,r*e,-.42,0,.12,2.16,.13)
}
function lighter(b,sled=false){
 for(const e of [-1,1]){
  b.box('oak',iron,e*1.13,-.3,0,.22,.56,5.12)
  b.beam('oak',red,[e*1.13,.04,-2.5],[e*1.13,.52,-3.1],.18)
  b.box('oak',ash,0,.04,e*1.75,3.18,.18,.29)
 }
 for(let i=-4;i<=4;i++)b.tube('oak',i%2?oak:0x775132,[[i*.34,.33,-2.69],[i*.34,.33,2.49+.23*Math.sin(i)]],.164,9)
 for(const e of [-1,1]){
  b.box('oak',red,e*.76,.52,.4,.85,.59,1.41)
  for(const z of [-.1,.9])b.box('plain',iron,e*.76,.5,z,.89,.65,.092)
  b.box('brass',gold,e*.76,.76,-.33,.21,.19,.07)
 }
 if(!sled)b.lamp(-1.26,.51,2.28,1.43)
}
function bending(b,step){
 // Leave the silk merchant’s doorway between the two trestles.
 for(const e of [-1,1]){
  for(const j of [1,3])for(const d of [-1,1])b.beam('oak',oak,[e*j,-.49,d*.42],[e*j,.82,0],.115)
  b.box('oak',ash,e*1.94,.82,0,3.74,.09,.86)
 }
 const stove=b.at(-2.72,.91,0)
 stove.facets('plain',iron,0,0,0,.34,.46,.34,14)
 for(const y of [.06,.32,.43])stove.facets('brass',0x976037,0,y,0,.365,.034,.365,14)
 stove.box('plain',iron,0,.08,.34,.31,.27,.07)
 for(let i=-2;i<=2;i++)stove.box('fire',0xfa7224,i*.055,.13,.38,.028,.135,.021)
 stove.box('brass',gold,.18,.14,.394,.082,.046,.051)
 stove.facets('fire',0xff8538,0,.46,0,.28,.06,.28,12)
 stove.facets('brass',0x9f5927,0,.52,0,.32,.27,.32,14)
 for(const [y,r] of [[.54,.34],[.71,.338],[.79,.28],[.82,.21],[.85,.074]])stove.facets('brass',gold,0,y,0,r,.041,r,14)
 stove.tube('brass',gold,[[.23,.57,0],[.46,.68,0],[.48,.81,0],[.57,.84,0]],u=>.082-u*.05)
 stove.tube('plain',iron,[[-.31,.78,0],[-.18,1.1,0],[.18,1.1,0],[.31,.78,0]],.025)
 for(let j=1;j<=3;j++){
  const m=b.at((j-2)*1.36,.92,0)
  m.box('oak',oak,0,0,0,1.21,.076,.65)
  for(let i=-5;i<=5;i++){
   const x=i*.106,y=(j===1?Math.abs(x)*1.2:j===2?x**4:x*x*1.33)+.13
   m.box('oak',i%2?ash:oak,x,.07,0,.103,y,.38)
   if(step>=j){
    m.box('oak',0x563324,x,.07+y,0,.11,.054,.44)
    if(i%3===0)m.box('hemp',0xcfc88f,x,.065,0,.03,y+.071,.46)
   }
  }
 }
 for(let i=0;i<6;i++)b.facets('hemp',i%3?ash:red,2.72,.91+i*.066,.04,.32,.064,.33,15)
}
