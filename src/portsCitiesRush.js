import {from} from '../shared/plan.js'
import {makeDog} from './dog.js'
import {single} from './props.js'
import {fits} from './hats.js'
import {facesFor} from './kinds.js'

const {sin,cos,PI,abs,hypot,min,floor}=Math
const walkers=['clerk','goodwife','sailor','maid','docker','captain','merchant','crone']
const loads=['handbasket',null,'books','basket',null,'sack',null]
// Keep each trade to a couple of cuts. The crowd can share the same
// mesh for a dozen waistcoats while each tailor picks a different dye.
const tailoring={
 merchant:[2,1],clerk:[0,2],docker:[1,2],goodwife:[0,1],maid:[0,3],
 crone:[2],captain:[1,2],sailor:[1,3],lad:[0,1]
}
const workwear={merchant:[2],clerk:[0],goodwife:[0,2]}
const linen=[0xe8d6ae,0xe0dfcb,0x93b3b4,0xc69979,0xc7c6ad]
const wool=[0x3e526b,0x894431,0x7b3d52,0x37615b,0x695829,0x594264,0x453d39]
const caps=new Map()
export function sundayBest(as,look,i,work=false){
 const styles=(work?workwear:tailoring)[as]
 if(!styles)return look
 const k=floor(i/3)+i*17
 look.style=styles[k%styles.length]
 look.top=linen[k%linen.length]
 look.bottom=wool[(k+2)%wool.length]
 look.second=wool[k%wool.length]
 if(as==='goodwife'&&look.style!==1||as==='crone'){
  look.second=look.top
  look.top=wool[k%wool.length]
 }
 if(as==='clerk'&&!look.style||as==='merchant'&&look.style===2)look.top=wool[k%wool.length]
 // Leave big hair loose. For a hat choose a head on which the brim fits.
 if(i%5&&!fits(as,look)){
  if(!caps.has(as))caps.set(as,facesFor(as).filter(face=>fits(as,{face})))
  const list=caps.get(as)
  if(list.length)look.face=list[k%list.length]
 }
 return look
}

const foot=(s,u,side)=>{
 const i=min(s.route.length-1,floor(u)),b=s.route[i]
 if(!b||b.plot.gone)return
 const {start,end,slab}=b,k=u-i
 const x=start.x+k*(end.x-start.x),z=start.z+k*(end.z-start.z)
 return {x:x+side*cos(slab.a),z:z-side*sin(slab.a),y:slab.y+k*(slab.to-slab.y)+(abs(side)>3.3?.099:0),a:slab.a}
}

// Newspaper boys have the corners. Long walks keep the inside pavement
// clear for people reading the advertisements and waiting under lamps.
export function rush(s,night,time,place){
 const n=s.route.length
 const walk=(id,u,offset,as,clip,held)=>{
  const t=u%(n*2),p=foot(s,t<n?t:2*n-t,offset)
  if(p)place(id,p,p.a+(t<n?PI:0),as,clip,held)
 }
 for(let i=0;i<(night?30:126);i++){
  const k=i>>1,side=i%2?1:-1
  const t=time*(.255+.014*(k%5))+k*2*n/(night?15:63)+i%2*5.51+.24*sin(i*14)
  walk(700+i,t,side*(4.21+k%2*.77),walkers[i%8],'walk',night?i%4?null:'lantern':loads[i%7])
 }
 if(!night)for(let i=0;i<6;i++)walk(850+i,time*.26+i*n/3,(i%2?1:-1)*2.53,'docker','barrow','wheelbarrow')
 // Cross the carriageway in the gaps between the lamps. The two
 // deliveries start a pace apart and keep their side of the crossing.
 if(!night)for(let i=0;i<6;i++)for(let j=0;j<2;j++){
  const k=(time*(.13+i*.002)+i*.43-j*.11)%2
  const p=foot(s,9.4+2.58*i+j*.14,((k<1?k:2-k)-.5)*8.1)
  if(p)place(900+i*2+j,p,p.a+(k<1?-1:1)*PI/2,j?'lad':'docker','walk',j?'books':'sack')
 }
 for(let i=0;i<n;i++){
  const {end}=s.route[i]
  if(floor(end.x/4)%4!==0)continue
  for(const side of [-1,1]){
   if(side<0&&floor(end.x/4)%8!==0)continue
   const k=1000+i*8+(side>0?0:4)
   const news=i%4===0&&!night
   for(let j=0;j<(night?2:3);j++){
    const p=foot(s,i+[.28,.61,.44][j],side*(j===2?5.26:4.54))
    if(!p)continue
    const a=p.a+[PI,0,side*PI/2][j]
    const as=news&&!j?'lad':walkers[(k+j+i)%8]
    place(k+j,p,a,as,news?j?'read':'wave':j?'hear':'chat',news?'books':night&&!j?'tankard':null,news&&!j?'news':night&&!j?'drunk':null,k)
   }
  }
 }
 const b=s.publicHouse
 if(!b.plot.gone){
  const z=b.d/2-b.walk+1.08
  place(1670,from(b,0,z,b.y),b.a+PI,'sailor',night?'fiddle':'read',night?'fiddle':'books')
  for(const t of [-1,1])place(1672+t,from(b,t*2.24,z,b.y),b.a+t*PI/2,'maid',night?'dance':'chat',null)
 }
 const l=s.light
 if(night&&!l.plot.gone){
  const beat=time%14
  place(1680,from(l,3,.51,l.y),l.a,'sailor',beat<6?'chat':beat<10?'hear':'sup','tankard','drunk')
 }
}

// A gust catches a hat. Two dogs and a runner follow its course between
// the kerbs. All four use lake time, even when a player turns away.
export function chase(s,root){
 const dogs=[]
 let hat,last
 return {update(eye,time,night,place){
  const loop=time*.127,mid=17.5,span=6.12
  const at=(t,lane=0)=>foot(s,mid+span*sin(t),1.39*cos(t)+.41*sin(3*t)+lane)
  const p=at(loop)
  const show=!night&&p&&hypot(eye.x-p.x,eye.z-p.z)<61
  if(hat)hat.visible=!!show
  for(const dog of dogs)dog.group.visible=false
  if(!show)return
  if(!hat){hat=single('hat_topper');root.add(hat)}
  const roll=time*5.7
  hat.position.set(p.x-s.x,p.y+.21+.54*abs(sin(roll*.38)),p.z-s.z)
  hat.rotation.set(roll,loop,roll*.47)
  if(dogs.length<2){
   const i=dogs.length
   const dog=makeDog({name:'Station dog',coat:i?0x523024:0xab6536,points:0x352214,patch:.36,collar:0x973522,seed:21+i,size:i?.79:.94})
   dogs.push(dog);root.add(dog.group)
  }
  for(let i=0;i<3;i++){
   const t=loop-.105*(i+1),lane=i===2?0:i?.61:-.61,q=at(t,lane),r=at(t+.002,lane)
   if(!q||!r)continue
   const a=Math.atan2(q.x-r.x,q.z-r.z)
   if(i===2){place(1681,q,a,'lad','skip',null);continue}
   const dog=dogs[i]
   if(!dog)continue
   const d=hypot(eye.x-q.x,eye.z-q.z)
   dog.group.visible=true
   dog.group.position.set(q.x-s.x,q.y,q.z-s.z)
   dog.group.rotation.y=a
   dog.update(time,min(.085,abs(time-(last??time))),hypot(q.x-r.x,q.z-r.z)*63.5,{joy:1},d)
  }
  last=time
 },dispose(){
  hat?.removeFromParent()
  for(const dog of dogs){dog.group.removeFromParent();dog.dispose()}
 }}
}
