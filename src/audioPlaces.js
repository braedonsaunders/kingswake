import {tavern} from './soundbank.js'
import {postDecks} from '../shared/seaDecks.js'
import {bearingIce} from '../shared/ice.js'
import {sites,toWorld,toLocal} from '../shared/sites.js'
import {rapids} from '../shared/rapids.js'

const {hypot,max,min}=Math
const clamp=x=>max(0,min(1,x))
// What each place outside the towns sounds like. Beds stand where they are made.
// A song has no player: it is simply there while one stands in it.
const extra={
 nightglass:{song:{tracks:['stars'],when:'night',r:60,v:.62}},
 ferrymen:{sounds:[{key:'hollow',x:0,z:0,y:6,r:60,v:.5}]},
 camp:{sounds:[{key:'fire',x:0,z:0,y:1,r:12,v:.3}]},
 music:{sounds:[{key:'crowd',x:0,z:14,y:1.5,r:120,v:.85,when:'night'}]},
 'noelville-fairground':{sounds:[{key:'crowd',x:0,z:4,y:1.5,r:85,v:1}]},
 fleche:{sounds:[{key:'crowd',x:0,z:8,y:1.5,r:70,v:.3,when:'day'}],song:{tracks:['fair'],when:'day',r:85,v:.55}},
 haven:{sounds:[{key:'whitecity',x:0,z:-10,y:4,r:95,v:.7}],song:{tracks:['whitecity'],r:58,v:.95}},
 lavase:{sounds:[{key:'hollow',x:0,z:0,y:4,r:60,v:.55}],song:{tracks:['relieved'],when:'night',gate:'relieved',r:70,v:.95}},
 sturgeon:{sounds:[{key:'bones',x:0,z:0,y:3,r:70,v:.8}]},
 fraser:{song:{tracks:['relieved'],gate:'lit',r:36,v:.6}},
 wisps:{song:{tracks:['marshlight'],when:'night',r:75,v:.95}},
 // The band goes quiet when anybody comes near enough to ask for a tune. Unless they have been left in peace.
 grand:{sounds:[{key:'isle-organ',x:0,z:63,y:4,r:460,when:'night',v:(gap,open)=>open('told')||open('organ')&&!open('kept')?0:.8*(open('kept')?1:clamp((gap-105)/95))}]},
 mine:{sounds:[{key:'ironheart',x:0,z:-22,y:3,r:46,v:1}],song:{tracks:['ironheart'],gate:'heart',r:34,v:.95,z:-18}}
}
const white=rapids.flatMap(r=>r.points.map(([x,z])=>({x,z,force:r.section?1.48:r.fall?1:.8,rapid:!!r.section})))
const bed={frogs:'marsh','night-wind':'hollow',flies:'gnats'}
const beds=sites.map(s=>({s,sounds:[...s.sounds||[],...extra[s.id]?.sounds||[]].map(q=>({...q,key:bed[q.key]||q.key})),song:extra[s.id]?.song})).filter(e=>e.sounds.length||e.song||e.s.band)
export const placeBeds=[...new Set(beds.flatMap(e=>e.sounds.map(q=>q.key)))]
export const placeTracks=[...new Set(beds.flatMap(e=>[...e.s.band?.night||[],...e.s.band?.day||[],...e.song?.tracks||[]]))]

// Reads where the listener is, fills the plan, and returns the music of the place.
export function hearPlaces(p,g,{put,night,storm,open,land}){
 if(g.walker?.floatPost==='tap'){
  const {x,z}=postDecks.get('tap'),at={x,y:3,z:z-3,r:32}
  put('tavern',.65,at);put('fire',.21,{...at,z:z-7,r:12})
  return {tracks:tavern.evening,at,v:1,quiet:true,soon:true}
 }
 const book=g.w.province?.sites,opened=(s,k)=>!k||!!book?.open?.[s.id+'.'+k],now=w=>!w||(w==='night'?night>.5:night<.5)
 let best=0,music=null
 const loudest={}
 for(const {s,sounds,song} of beds){
  const d=hypot(s.x-p.x,s.z-p.z)
  if(d>640)continue
  for(const q of sounds){
   if(!opened(s,q.gate)||!now(q.when))continue
   const at=toWorld(s,q.x,q.z),gap=hypot(at.x-p.x,at.z-p.z)
   if(gap>q.r)continue
   // Two falls share one recording, so the nearer of them has it.
   const v=(typeof q.v==='function'?q.v(gap,k=>opened(s,k)):q.v)*.62*open,heard=v*(1-gap/q.r)**2
   if(heard>(loudest[q.key]||0)){loudest[q.key]=heard;put(q.key,v,{...at,y:s.y+(q.y||1),r:q.r},true)}
  }
  if(s.band){
   const list=night>.4?s.band.night:s.band.day,at=toWorld(s,s.band.x,s.band.z),v=1-hypot(at.x-p.x,at.z-p.z)/s.band.r
   if(list&&v>best){best=v;music={tracks:list,at:{...at,y:s.y+s.band.y,r:s.band.r},v:s.band.v*(1-(s.band.canvas?.15:.5)*storm),near:v,quiet:v>.12,soon:true}}
  }
  if(song&&opened(s,song.gate)&&now(song.when)){
   const q=toLocal(s,p.x,p.z),v=1-hypot(q.x-(song.x||0),q.z-(song.z||0))/song.r
   if(v>best){best=v;music={tracks:song.tracks,at:{x:p.x,z:p.z,y:(p.y||0)+1.6,r:1e4},v:song.v*clamp(v*3),quiet:true,soon:true}}
  }
 }
 // Rapids are heard from far off, a brook only from among its own alders.
 let torn=null,gap=150
 for(const m of white){const d=hypot(m.x-p.x,m.z-p.z);if(d<gap){gap=d;torn=m}}
 if(torn&&!loudest.falls&&!(torn.rapid&&g.shore&&bearingIce(g.shore,torn.x,torn.z))){
  put('falls',.62*torn.force*open,{x:torn.x,z:torn.z,y:torn.rapid?.35:(p.y||0)-1,r:150},true)
 }
 const brook=land&&!loudest.brook?land.brookNear(p.x,p.z):null
 if(brook&&brook.d<22)put('brook',(.2+min(.3,brook.steep*4))*min(1,.4+brook.half)*open,{x:brook.x,z:brook.z,y:(p.y||0)-1,r:24},true)
 // Whoever is playing an instrument is heard by everyone standing near.
 for(const q of g.players||[]){
  const at=q.id===g.p.id?p:q.travel
  if(!q.tune||!(q.tuneEnd>g.w.time)||!at)continue
  const v=1.4-hypot(at.x-p.x,at.z-p.z)/48
  if(v>best){best=v;music={tracks:[q.tune],at:{x:at.x,z:at.z,y:(at.y||0)+1.2,r:60},v:1.05,quiet:true,soon:true,once:true}}
 }
 return music
}
