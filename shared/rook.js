import {lowHouse,underWindow,archway,rookBoat} from './watchPlaces.js'
// A single travelling part. His visits belong to the reader of the journal,
// so one traveller can still meet him after another has turned round.
import {firstFire,fireVisit,guestSpot} from './firstFire.js'
import {district} from './streets.js'
import {siteById,toWorld} from './sites.js'

export const wizard='Eben Rook'
export const visits=[
 {place:'corkwater',to:[-3.2,6.7],x:-2.1,z:10.7,a:1.2,job:'corkwater.line',
  line:'Your thumb goes over the loom. There. You used to get a blister just there.',
  aside:'He looks down at his own thumb.',last:'Everybody does.'},
 {place:'west',to:[-2.5,-23],x:-2.6,z:-31,a:1.5,job:'still.witness',step:1,
  line:'A page torn out tells you very little. The page underneath, now. Hold it sideways to a lamp.'},
 {place:'listening-stone',to:[-8,-2.5],x:-3,z:3.1,a:2.25,job:'oak.stone',step:3,
  line:'I had a fine singing voice once. That stone has been doing a very poor impression of me for years.'},
 {place:'cairn',to:[-5.8,-28],x:-4.2,z:-34,a:1.37,job:'cairn.brothers',step:2,
  line:'I was paid for a day’s work once. I’ve been trying to give the money back ever since.'},
 {place:'quiet-acre',to:[1.4,-10],x:1.2,z:-6.3,a:1.96,job:'saint.graves',step:2,
  line:'Would you fetch me a third bowl? Tell Hob it’s for me.',
  aside:'He follows your eye to the board.',last:'Oh dear. Marlow with a W.'},
 {place:'pine',to:[-4,-56],x:-3.4,z:-62,a:1.9,job:'pine.lock',step:2,
  line:'Count the narrow ones with your nail. Mine used to fit. I had very pretty hands.'},
 {place:'crown',to:[-0.8,37],x:-1.4,z:45,a:.2,job:'crown.keys',
  line:'Your people always finish the thumb last. I taught the first of you that.',
  aside:'There’s a little girl worked in blue on his cuff, standing on a chair to reach a window. He smooths her skirt with his thumb.',last:'First of you I knew, I mean.'}
]
export const reading=v=>v.last?'“'+v.line+'” '+v.aside+' “'+v.last+'”':v.line

export function roadside(atlas,v){
 const s=siteById.get(v.place)
 if(s){
  const q=toWorld(s,v.x,v.z)
  return {...q,y:atlas.height(q.x,q.z),a:s.yaw+v.a}
 }
 const port=atlas.ports.find(p=>p.id===v.place)
 if(!port)return
 const d=district(atlas,port)
 return {...d.world(v.x,v.z),y:d.level(v.x,v.z),a:v.a-d.yaw}
}

export function meeting(atlas,p,q,reach){
 if(!p?.jobs||!q)return
 const fire=firstFire(p)
 if(fire?.guest&&!p.rook?.includes(fireVisit.place)){
  const at=guestSpot(fire)
  if(Math.hypot(at.x-q.x,at.z-q.z)<=reach)return {at:{...at,y:atlas.height(at.x,at.z)},visit:fireVisit}
 }
 for(const v of visits){
  const done=p.jobs.done?.[v.job]
  if(v.place==='corkwater'?!done?.b:!done&&!(p.jobs.open?.[v.job]?.s>=v.step))continue
  if(p.rook?.includes(v.place))continue
  const origin=siteById.get(v.place)||atlas.ports?.find(t=>t.id===v.place)
  if(!origin||Math.abs(origin.x-q.x)>reach+160||Math.abs(origin.z-q.z)>reach+160)continue
  const at=roadside(atlas,v)
  if(Math.hypot(at.x-q.x,at.z-q.z)<=reach)return {at,visit:v}
 }
}
// Rook is only visible to the person whose page he has read. Use the same
// pose, face, clothes, lighting and talk prompt as the rest of the street.
// There is no public obstacle or combat target for a bystander to collide with.
function parting(guest,atlas,time){
 const {visit:v,at}=guest
 if(v===fireVisit)return
 const [x,z]=v.to
 const length=Math.hypot(x-v.x,z-v.z)
 const run=Math.max(0,(time-guest.farewell-.8)*.99)
 if(!run||guest.arrived)return
 const k=Math.min(1,run/length)
 const stop=roadside(atlas,{place:v.place,x:v.x+(x-v.x)*k,z:v.z+(z-v.z)*k,a:Math.atan2(x-v.x,z-v.z)})
 Object.assign(at,stop,{clip:k<1?'walk':'gaze',run})
 guest.arrived=k===1
}
export function traveller(g,atlas,q,reach){
 if(!g?.p)return []
 const book=g.p.jobs
 if(book?.done?.['rook.pay']){
  const withUs=book.done['rook.pay'].e==='come'
  if(withUs&&book.open['night.door']&&Math.hypot(q.x-rookBoat.x,q.z-rookBoat.z)<reach){
   const actor=rookAt(g.p.id,{...rookBoat,a:-1.6,y:.14})
   actor.at.clip=book.open['night.door'].s?'idle':'sit'
   return [actor]
  }
  if(Math.hypot(q.x-archway.x,q.z-archway.z)<reach){
   const end=book.done['night.watch'],late=book.open['night.watch']?.s>=2
   const people=[]
   if((withUs||late||end)&&(book.open['night.watch']||end||book.open['night.door']?.s)){
    const actor=rookAt(g.p.id,{x:40071.55,z:4941.84,y:1.975,a:-.82})
    actor.at.clip=end?'sit':late?'gaze':'idle'
    if(end)Object.assign(actor.at,{x:40072.479,z:4941.98,a:0})
    people.push(actor)
   }
   if(end){
    const sal=siteById.get('salt-stair').settle.people.find(p=>p.id==='sal')
    people.push({id:sal.id,as:sal.as,sex:sal.sex,age:sal.age,name:sal.name,key:'road.sal',role:'visitor',saved:true,seed:sal.seed||691,
     at:{x:40071.51,z:4940.3,y:1.87,a:2.27,clip:'gaze'}})
   }
   return people
  }
 }
 if(!g.walker||g.roadGuest?.reader!==g.p.id)g.roadGuest=null
 if(!g.walker)return []
 const atHome=book?.open?.['rook.pay']?.s>=1||book?.done?.['rook.pay']?.e==='chair'&&!book?.open?.['night.watch']&&!book?.done?.['night.watch']
 if(atHome&&Math.hypot(q.x-lowHouse.x,q.z-lowHouse.z)<reach){
  const at={...underWindow(1.23,-.66),a:lowHouse.yaw-.95,y:lowHouse.y}
  return [rookAt(g.p.id,at)]
 }
 const guest=g.roadGuest
 if(guest?.visit===fireVisit&&guest.farewell==null&&!firstFire(g.p)?.guest)g.roadGuest=null
 if(g.roadGuest){
  const at=guest.at,u=at.x-q.x,v=at.z-q.z
  if(g.talking===guest.key){guest.farewell=g.clock??0;return [guest]}
  // Let him finish touching his cuff. He can go only when out of sight.
  const away=u*Math.sin(g.walker.yaw)-v*Math.cos(g.walker.yaw)<-.24*Math.hypot(u,v)
  if(Math.hypot(u,v)>reach||guest.farewell!=null&&away)g.roadGuest=null
  else{
   if(guest.farewell!=null)parting(guest,atlas,g.clock??0)
   return [guest]
  }
 }
 const stop=meeting(atlas,g.p,q,reach)
 if(!stop)return []
 const {at,visit}=stop
 g.roadGuest=rookAt(g.p.id,at,visit)
 return [g.roadGuest]
}
function rookAt(reader,at,visit){
 return {reader,key:'road.rook',id:'rook',name:wizard,role:'traveller',as:'elder',age:79,
  seed:1743,detail:2,saved:true,visit,at:{...at,clip:'gaze'},
  hat:{name:'felt',tint:0x34453e},dye:{face:'m27',wear:['robe','boots'],top:0x344d4b,second:0x9e703e,bottom:0x302b28,hair:0xd4d0c2}}
}
