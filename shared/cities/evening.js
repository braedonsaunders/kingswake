import {from} from '../plan.js'

const {PI,sin,cos,hypot,min,max,ceil}=Math
const company=['goodwife','sailor','merchant','clerk','maid','docker','captain','deckhand']
const jobs=['supper','porter','theatre','police','visiting','delivery','sweethearts','baker']
const loads=[null,'sack',null,null,'handbasket','books',null,'basket']
const plans=new WeakMap()

// Each group has its own errand. A porter takes a load out and walks
// home empty. Two friends wait for one another at the opposite door.
function lanes(s){
 const list=[]
 const line=(a,b,width,job,level,plot)=>{
  const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz)
  if(d<6)return
  const index=list.length
  list.push({index,x:a.x,z:a.z,dx:dx/d,dz:dz/d,d,width,job,level,plot,a:Math.atan2(-dx,-dz),
   cx:(a.x+b.x)/2,cz:(a.z+b.z)/2,reach:(d/2+69+width)**2})
 }
 const route=(o,x,z,u,v,...args)=>line(from(o,x,z),from(o,u,v),...args)
 if(s.streets){
  for(const r of s.streets){
   if(r.index===28||r.index===54)continue
   // Leave the full width of the lift stairs free for the player.
   if(r.index===21||r.index===35){
    line(r,from(s,-234,r.index===21?-29:73),1.64,'police',r.walk?.y)
    line(from(s,-224,r.index===21?-29:72),{x:r.u,z:r.v},1.64,'porter',r.walk?.y)
    continue
   }
   line(r,{x:r.u,z:r.v},min(3,r.width*.61),['visiting','sweethearts','porter','supper','delivery','porter','baker','porter'][r.ward],r.walk?.y)
  }
  const {x,north,south,deck}=s.city.bridge
  // Stay on the fixed approaches, even when both leaves are up.
  route(s,x,north+1,x,north+24,.86,'police',deck)
  route(s,x,south-1,x,south-24,.86,'sweethearts',deck)
  for(const q of s.squares){
   const park=q.ward===3
   for(const side of [-1,1])route(q,side*13,-17,side*13,17,1.48,park?'sweethearts':'supper',null,q.plot)
  }
 }else if(s.rails){
  const strips=s.route
  for(let i=0;i<strips.length;i+=8){
   const first=strips[i],last=strips[min(i+7,strips.length-1)]
   for(const side of [-1,1]){
    const p=from({...first.start,a:first.slab.a},side*4.46,0)
    const q=from({...last.end,a:last.slab.a},side*4.46,0)
    line(p,q,.68,side>0?'supper':'porter',[first.slab.y+.099,last.slab.to+.099],first.plot)
   }
  }
  for(const x of [-1.32,1.32])route(s,x,24,x,49,.71,'porter',s.y,s.ledge.plot)
  for(const z of [-15,14])route(s,-27,z,29,z,1.2,'porter',s.y,s.ledge.plot)
 }else if(s.fork){
  for(const z of [-3.1,2.8])route(s,-64,z,65,z,1.23,'supper')
  route(s,-56,25.83,51,25.83,.51,'delivery')
  route(s,-4,-52,41,-18,.68,'visiting',s.market.y,s.market.plot)
  route(s,-45,-28,-10,-28,1.2,'porter',null,s.works.plot)
 }else{
  const {origin,end}=s
  for(let i=0;i<4;i++)route(origin,0,48+i*90,0,138+i*90,2.04,'porter',end.floor.y,end.plot)
  route(end,-29,3,29,3,1.34,'delivery',end.floor.y,end.plot)
 }
 plans.set(s,list)
 return list
}

export function evening(s,eye,time,place,reach=66){
 const h=((time+620)%2400+2400)%2400
 if(h>=580&&h<1800)return
 const late=h<580,quiet=h>=200&&late
 for(const r of plans.get(s)||lanes(s)){
  if(r.plot?.gone||(eye.x-r.cx)**2+(eye.z-r.cz)**2>(Math.sqrt(r.reach)+reach-66)**2)continue
  const n=ceil(r.d/(quiet?s.house?17:32:late?15:6.3))
  for(let i=0;i<n;i++){
   const k=r.index*47+i,group=30000+k*3
   const job=quiet?['police','baker','porter'][k%3]:i%3?jobs[k%8]:r.job
   const patrol=job==='police',speed=1.02+k%5*.084
   const len=r.d-3,rest=patrol?2:4+k%7,half=len/speed+rest
   const t=(time+(.5+i)*2*half/n+r.index*7.31)%(2*half),back=t>=half
   const run=(t%half)*speed,wait=run>=len,p=back?len-min(len,run):min(len,run)
   const count=quiet||r.width<.6?1:job==='theatre'?3:job==='delivery'||job==='baker'?1:2
   for(let j=0;j<count;j++){
    const u=1.5+p+(j===2?-1:0)*(back?-1:1)
    const v=(back?-1:1)*(r.width*.51+(count>1?j===2?0:j*.82-.41:0))
    const x=r.x+u*r.dx-v*r.dz,z=r.z+u*r.dz+v*r.dx
    if((x-eye.x)**2+(z-eye.z)**2>reach**2)continue
    const y=Array.isArray(r.level)?r.level[0]+u/r.d*(r.level[1]-r.level[0]):r.level
    const a=r.a+(back?PI:0)+(wait&&count>1?(j?1:-1)*PI/2:0)
    const as=patrol&&!j?'guard':job==='porter'&&!j?'docker':company[(k+j*3)%8]
    const held=j?null:patrol&&k%4===0?'lantern':back?null:loads[jobs.indexOf(job)]
    place(group+j,{x,y,z},a,as,wait?j?'hear':count>1?'chat':'idle':'walk',held,job,group,run)
   }
  }
 }
 if(s.fork&&!s.market.plot.gone&&h>=2060){
  for(const [i,t] of s.market.stalls.entries()){
   const group=60300+i*4
   for(let j=0;j<3;j++){
    const x=t.x+(j-1)*1.15,z=t.z+1.63+(j===1?.76:0)
    place(group+j,from(s.market,x,z,s.market.y),.26*(j-1),company[(i+j)%8],j===1?'hear':'browse',j===1?null:'handbasket','shop',group)
   }
  }
 }
 if(!s.streets)return
 const [market,q]=s.squares
 const at=(o,id,x,z,a,as,clip,prop,job,group,run)=>{if(!o.plot.gone)place(id,from(o,x,z),a,as,clip,prop,job,group,run)}
 if((late||h>=1940)&&!market.plot.gone)for(const [i,{x,z}] of market.stalls.entries()){
  if(quiet&&i!==1||late&&i%2===0)continue
  const side=Math.sign(x),group=60000+i*3
  at(market,group,8.74*side,z,side*PI/2,i%2?'goodwife':'merchant','tally','books',i===1?'baker':'vendor',group)
  at(market,group+1,5.14*side,z,-side*PI/2,'maid','browse','handbasket','shop',group)
  if(!late)at(market,group+2,4.21*side,z+.86,-side*PI/2,'sailor','hear',null,'queue',group)
 }
 if(q.plot.gone)return
 if(!quiet){
  for(const [i,x] of [-9.5,-5.8,5.8,9.5].entries()){
   const group=60120+i*2
   at(q,group,x,-13,PI,company[i],'dine',null,'cafe',group)
   at(q,group+1,x,-11,0,company[i+4],'sit',null,'cafe',group)
  }
  // A show empties into the square in little knots. Some stay for the fiddle.
  at(q,60100,-5,-6,-PI/2,'sailor','fiddle','fiddle','fiddler',60100)
  for(let i=0;i<10;i++){
   const t=i*.628
   at(q,60101+i,-5+cos(t)*2.84,-6+sin(t)*2.84,PI/2-t,company[i%8],'dance',null,'dance',60100)
  }
  at(q,60115,-26,19.3,-2.46,'docker',time%11<7?'chat':'sup','tankard','drunk',60115)
 }
 if(late)return
 for(let i=0;i<7;i++){
  const group=60200+3*i,t=(time+11*i)%77,z=(i-3)*1.46
  for(let j=0;j<3;j++){
   const run=min(26,max(0,min(t,77-t)))
   const x=-28+run*.89+(j-1)*.86
   at(q,group+j,x,2+z+run*.36+j*.32,t<26?-1.96:t>51?1.18:j===0?-1.43:1.53,company[(i+j)%8],t<26||t>51?'walk':j?'hear':'chat',null,'theatre',group,(t>51?52-run:run)*hypot(.89,.36))
  }
 }
}
