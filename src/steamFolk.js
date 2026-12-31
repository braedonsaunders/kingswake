import {stationHand} from './stationHand.js'
import {muster,station,relief,passengerAt} from '../shared/steamCrew.js'
import {seeded} from '../shared/rules.js'
import {hourOf} from '../shared/attend.js'
import {Vector3} from 'three/webgpu'
import {sheer,Y0} from '../shared/steamDeck.js'
import {floorY,purser,roster} from '../shared/steamLife.js'
import {outfit} from './wardrobe.js'
import {women} from './throng.js'
// Everybody aboard a steamer that is near enough to see: the crew at their work,
// an aunt, a card player, a band, and as many passengers as have somewhere to be.
const {hypot,abs,max,floor}=Math
export function makeSteamFolk(g,throng,quality){
 const sets=new Map(),p=new Vector3()
 const make=(as,seed,prop=null,hat)=>{const r=seeded(seed%99991+1);r();const o=stationHand(throng,{mobile:true,as,look:outfit(as,r),size:women.has(as)?.95+r()*.04:.98+r()*.05,thing:prop,hat});o.voice=women.has(as)?3+floor(r()*3):floor(r()*3);return o}
 // The Line pays for the caps. Everybody else aboard has brought their own.
 const hats={captain:{name:'peaked',tint:null,lean:0},purser:{name:'peaked',tint:null,lean:.03},gambler:{name:'topper',tint:null,lean:-.09},steward:null}
 function crewOf(l){
  const n=l.s.n*61+11,o={id:l.s.id,all:[],seats:new Map()};let i=0
  for(const m of muster(l.s.id))o.all.push({...m,who:make(m.as,n+i++*17,m.prop,hats[m.role])})
  return o
 }
 const drop=o=>{for(const e of o.all)e.who.leave();for(const e of o.seats.values())e.who.leave();sets.delete(o.id)}
 const facing=(e,a)=>e.fa=a
 const lost=(id,key)=>g.w.province?.steam?.[id]?.lost?.includes(key)
 function update(dt,list,time,camera){
  const near=list.filter(l=>l.damage?.sunk==null&&l.d<150&&(l.near?.visible||l.far?.visible)),t=time,hour=hourOf(time)
  for(const o of [...sets.values()])if(!near.some(l=>l.s.id===o.id))drop(o)
  for(const l of near){
   let o=sets.get(l.s.id);if(!o)sets.set(l.s.id,o=crewOf(l))
   const s=l.at,st=g.w.province?.steam?.[l.s.id],loud=st?.alarm&&st.alarm.until>time,fear=st?.fear
   o.pose=s
   const hull=l.near?.visible?l.near:l.far
   const put=(e,x,z,y,a,clip,run=t,prop)=>{
    p.set(x,y,z).applyMatrix4(hull.matrix)
    e.who.shotId='steam.'+l.s.id+'.'+(e.id??e.key);e.lx=x;e.lz=z;e.ly=y;e.do=clip
    e.who.put(p.x,p.y,p.z,a-s.yaw,clip,run,prop)
   }
   for(const e of o.all){
    if(lost(l.s.id,e.key)){e.who.hide();e.gone=true;continue}
    if(e.role==='purser'){
     const k=purser(l.s.id,fear&&!fear.end?fear.at:time);e.way=(e.way||0)+(k.walks?dt*1.15:0);e.k=k
     e.px=k.x;e.pz=k.z
     const y=k.in?Y0:max(Y0,sheer(e.pz));e.gone=false
     put(e,k.x,k.z,y,k.a,loud?'surrender':k.walks?'walk':k.in?'tally':'gaze',t,k.in?undefined:null);continue
    }
    const at=station(l.s.id,e,st,time),y=at.l===0?max(Y0,sheer(at.z)):floorY[at.l];let clip=relief(st,e.key,time)?'wheel':e.clip,a=at.a,x=at.x,z=at.z,prop
    if(e.role==='captain'&&(st?.drive?.pilot||abs(s.speed)<.2))clip='gaze'
    // The fiddler takes his break on the veranda. A passenger may
    // still be bringing his lunch when the music stops.
    if(hour<430||hour>1560){
     if(e.role==='player'){e.who.hide();e.gone=true;continue}
     if(e.role==='fiddler')clip='gaze'
    }
    e.gone=false
    if(fear&&!fear.end&&time>fear.at+.4){
     if(e.role==='captain')clip='surrender'
     else if(e.role==='gambler')clip='huddle'
     else if(e.role!=='aunt'){clip='crouch';prop=null}
    }
    put(e,x,z,y,facing(e,a,dt),clip,t,prop===null||e.clip==='fiddle'&&clip!=='fiddle'||e.clip==='lute'&&clip!=='lute'?null:e.clip==='fiddle'||e.clip==='lute'?e.clip:undefined)
   }
   // Passengers: the same ones in the same places for everybody who is looking.
   const seen_=new Set()
   for(const p of roster(l.s.id,s,time,{loud})){
    const {i,key,as}=p,id=i+'/'+key;if(lost(l.s.id,id))continue
    seen_.add(i)
    let e=o.seats.get(i);if(!e||e.key!==key){e?.who.leave();e={i,key,id,as,p,who:make(as,p.seed)};o.seats.set(i,e)}
    const at=passengerAt(l.s.id,p,st,time)
    if(!at){e.who.hide();continue}
    let clip=p.dance!=null?'dance':at.do||p.place.clip
    if((clip==='idle'||clip==='gaze')&&!(floor(time/11+i*3.7)%4))clip='chat'
    put(e,at.x,at.z,at.y,facing(e,at.a),clip,at.run??t)
   }
   for(const [i,e] of o.seats)if(!seen_.has(i)){e.who.leave();o.seats.delete(i)}
  }
 }
 const of=id=>sets.get(id)
 const everyone=o=>[...o.all.filter(e=>!e.gone),...o.seats.values()]
 return {update,of,everyone,
  // For lips, and for overhearing.
  near(x,z,r){const out=[];for(const o of sets.values())for(const e of everyone(o))if(e.who.shown&&hypot(e.who.x-x,e.who.z-z)<r)out.push({x:e.who.x,y:e.who.y,z:e.who.z,voice:e.who.voice,who:{speak:v=>throng.actor(e.who)?.speak?.(v,g.clock),voice:e.who.voice}});return out},
  // Nobody walks through anybody.
  crowding(id,q,r=.52){const o=sets.get(id);if(!o)return null;let best=null;for(const e of everyone(o)){if(e.lx===undefined||abs(e.ly-q.y)>1)continue;const d=hypot(e.lx-q.x,e.lz-q.z);if(d<r&&d>.01&&(!best||d<best.d))best={x:e.lx,z:e.lz,d}}return best},
  // The band keeps playing and seated passengers stay in their seats.
  // Bring the lens round to their faces, even when hailed from behind.
  actor(e){const a=throng.actor(e.who);if(a)a.still=true;return a}}
}
