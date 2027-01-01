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
export const watchWork={wickets,ratchet,plainDucks}
