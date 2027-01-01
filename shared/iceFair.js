import {fair,stalls,fairOpen} from './winter.js'
import {isNight} from './talk.js'
import {stand,route} from './populationMoves.js'

const {sin,cos,PI,atan2,min}=Math
// The booths and the people on both sides of their counters use the same
// frame. The first three are where the winter trades are made.
export const booths=stalls.map((s,i)=>[s.x-fair.x,s.z-fair.z,[0,1,-1][i]*PI/2])
for(let j=1;j<=5;j++)for(const side of [-1,1])booths.push([side*(6.37+.41*cos(j*28)),j*5-.62+side*.37,-side*PI/2+.033*sin(j)])
export const tables=[[3.32,11.67,-.17],[-3.26,19.57,.21]]

// Cross the street, turn to the counter and wait for the seller.
// Start the turn back before moving the feet.
function shopping(from,to,speed,wait){
 const road=route([from,to],speed),walk=road.distance/(2*speed),half=walk+wait
 return (p,t,o)=>{
  const leg=Math.floor(t/half),u=t-leg*half
  if(u<walk)road(p,leg*walk+u,o)
  else{
   const [x,z,a]=leg%2?from:to,b=leg%2?to:from
   const back=atan2(b[0]-x,b[1]-z),turn=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*min(1,k)
   o.x=x;o.z=z;o.clip=p.prop==='sack'?'hear':'browse';o.prop=p.prop;o.run=u-walk
   o.a=u<walk+.6?turn(back+PI,a,(u-walk)/.6):turn(a,back,1-(half-u)/.65)
  }
 }
}

export function iceFair(cast){
 const people=[]
 const add=(id,as,name,role,at)=>{
  const i=people.length
  people.push({id,as,name,role,seed:4937+i*89,armed:false,detail:5,size:.97+.061*cos(13*i),
   y:.01,walk:false,...at})
 }
 const traders=['Orlin','Elske','Torren','Gill','Merrit','Ness','Hobb','Kel','Tobin','Flora','Baird','Cornel','Reeve']
 for(const [i,[x,z,a]] of booths.entries()){
  const u=.29*sin(i*14)
  add('stall'+i,['merchant','goodwife','docker','cook'][i%4],traders[i],'merchant',
   {x:x+u*cos(a)-.19*sin(a),z:z-u*sin(a)-.19*cos(a),a,clip:['chat','tally','chat','hear','browse'][i%5]})
 }
 for(const [i,[x,z,a]] of tables.entries())for(const side of [-1,1]){
  const j=2*i+(side>0?1:0)
  add('bowl'+j,side>0?'goodwife':'sailor',['Holden','Hetty','Breck','Willa'][j],'visitor',
   {x:x+side*1.41*sin(a),z:z+side*1.41*cos(a),a:a+(side>0?PI:0),clip:'sup',prop:'tankard'})
 }
 const stops=[
  [[-6,-1],[6,-2]], [[-4.45,4.3],[4.32,4.23]], [[-4.6,9.17],[4.6,9.1]],
  [[-4.51,16.1],[4.6,14.34]], [[-4.57,21.92],[4.41,20.66]], [[-4.5,26.26],[4.58,26.85]]
 ]
 for(const [i,[a,b]] of stops.entries()){
  const prop=['sack','handbasket','fishbasket',null,'handbasket','basket'][i]
  add('buyer'+i,['sailor','goodwife','docker','citizen','maid','sailor'][i],['Moss','Runa','Gant','Eben','Lida','Wick'][i],'visitor',
   {plan:shopping([...a,-PI/2],[...b,PI/2],1.05+i*.064,3.8+i*.47),walk:true,delay:5.63*i,prop,
    walkClip:prop==='sack'?'shoulder':prop==='basket'||prop==='fishbasket'?'crate':'walk'})
 }
 for(const [i,[x,z,a]] of [[.85,1.71,PI],[-4.76,23.53,-PI/2],[4.64,18.6,PI/2],[-4.63,11,-PI/2]].entries())
  add('queue'+i,['rover','goodwife','sailor','merchant'][i],['Perrin','Bess','Ward','Dale'][i],'visitor',{x,z,a,clip:i%2?'chat':'browse'})
 for(let i=0;i<2;i++)add('skater'+i,i?'lass':'lad',i?'Sella':'Pip','child',{
  kid:true,walk:true,y:.035,size:i?.72:.76,hat:{name:i?'fur':'coif',tint:i?0x65271b:0xb69761,lean:0},
  dye:{wear:['tunic','trousers','boots'],top:i?0xb13523:0x245471,second:0xdf9437},offset:i*.72,plan(p,t,o){
   const a=t*.28+i*PI
   o.x=1.84*cos(a);o.z=15+10*sin(a);o.a=atan2(-1.84*sin(a),10*cos(a));o.clip='skate';o.run=t
  }})
 const id='iceFair'
 for(const p of people)p.key=id+'.'+p.id
 cast({id,...fair,r:32,people:[],roster:(w,atlas)=>!isNight(w.time)&&fairOpen(atlas,w)?people:[],
  pose(p,t,o){
   if(!p.plan)return stand(p,t,o)
   o.y=p.y;p.plan(p,t+(p.delay||0),o)
  }})
}
