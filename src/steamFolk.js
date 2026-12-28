import {armedTool} from '../shared/arms.js'
import {seeded} from '../shared/rules.js'
import {hourOf} from '../shared/attend.js'
import {toWorld,sheer,Y0} from '../shared/steamDeck.js'
import {places,crew,band,dancers,floorY,purser,lady,today} from '../shared/steamLife.js'
import {outfit} from './wardrobe.js'
import {women} from './throng.js'
// Everybody aboard a steamer that is near enough to see: the crew at their work,
// an aunt, a card player, a band, and as many passengers as have somewhere to be.
const {hypot,sin,cos,abs,min,max,PI,atan2,floor}=Math
const sorts=['goodwife','merchant','elder','maid','clerk','crone','sailor','lord','abbess','goodwife','rover','maid','smith']
const mix=(a,b,c)=>{let h=Math.imul(a*73856093^b*19349663^c*83492791,2654435761)>>>0;h^=h>>>15;return (h>>>0)/4294967296}
const code=t=>{let n=7;for(const c of t||'')n=(n*31+c.charCodeAt(0))%9973;return n}
const seated=new Set(['sit','dine'])
export function makeSteamFolk(g,throng,quality){
 const most=quality==='low'?12:quality==='high'?46:30,sets=new Map()
 const make=(as,seed,prop=null,hat)=>{const r=seeded(seed%99991+1);r();const o=throng.add({as,look:outfit(as,r),size:women.has(as)?.95+r()*.04:.98+r()*.05,thing:prop,hat});o.voice=women.has(as)?3+floor(r()*3):floor(r()*3);return o}
 // The Line pays for the caps. Everybody else aboard has brought their own.
 const hats={captain:{name:'peaked',tint:null,lean:0},purser:{name:'peaked',tint:null,lean:.03},gambler:{name:'topper',tint:null,lean:-.09},steward:null}
 function crewOf(l){
  const n=l.s.n*61+11,o={id:l.s.id,all:[],seats:new Map()};let i=0
  const add=(role,as,at,clip,prop)=>{const e={role,at,clip,who:make(as,n+i++*17,prop,hats[role]),as};o.all.push(e);return e}
  add('captain','captain',crew.captain,'wheel');add('steward','cook',crew.steward,'browse');add('aunt','crone',crew.aunt,'sit');add('gambler','merchant',crew.gambler,'dine')
  add('fiddler','rover',crew.fiddler,'fiddle','fiddle');add('player','sailor',{...band[1],l:1},'lute','lute')
  add('purser',lady(l.s.id)?'maid':'clerk',null,'tally');add('hand','sailor',{x:4.5,z:-5.3,l:0,a:-PI/2},'idle');add('hand','deckhand',{x:-1.9,z:-15.6,l:0,a:2.4},'mend')
  return o
 }
 const drop=o=>{for(const e of o.all)e.who.leave();for(const e of o.seats.values())e.who.leave();sets.delete(o.id)}
 // How many of the places are taken at this hour.
 const full=h=>h>1430||h<330?.16:h<480?.5:h>1230?.72:.8
 function update(dt,list,time,camera){
  const near=list.filter(l=>l.d<150&&(l.near?.visible||l.far?.visible)).slice(0,2),t=g.clock,hour=hourOf(time)
  for(const o of [...sets.values()])if(!near.some(l=>l.s.id===o.id))drop(o)
  for(const l of near){
   let o=sets.get(l.s.id);if(!o)sets.set(l.s.id,o=crewOf(l))
   const s=l.at,st=g.w.province?.steam?.[l.s.id],loud=st?.alarm&&st.alarm.until>time,q=g.walker,D=q?.deck?.id===l.s.id?q.deck:null,armed=D&&armedTool(g.p.tool)
   o.pose=s
   const put=(e,x,z,y,a,clip,run=t,prop)=>{const p=toWorld(s,x,z);e.lx=x;e.lz=z;e.ly=y;e.who.put(p.x,y,p.z,a-s.yaw,clip,run,prop)}
   const facing=e=>atan2(-(D.x-e.lx),-(D.z-e.lz))
   for(const e of o.all){
    if(e.role==='purser'){
     const k=purser(l.s.id,time),turn=k.a;e.a=e.a===undefined?turn:e.a+atan2(sin(turn-e.a),cos(turn-e.a))*(1-Math.exp(-dt*7));e.way=(e.way||0)+(k.walks?dt*1.15:0);e.lx=k.x;e.lz=k.z;e.k=k
     // Nobody robs a purser twice without looking at him.
     if(D&&k.in&&(loud||o.talk==='purser')&&hypot(D.x-k.x,D.z-k.z)<4&&D.y<4){const w=facing(e);e.a+=atan2(sin(w-e.a),cos(w-e.a))*(1-Math.exp(-dt*9));put(e,k.x,k.z,Y0,e.a,loud?armed?'cheer':'idle':'idle',t,null);continue}
     put(e,k.x,k.z,k.in?Y0:max(Y0,sheer(k.z)),e.a,k.walks?'walk':k.in?'tally':'gaze',k.walks?e.way:t,k.in?undefined:null);e.k=k;continue
    }
    const at=e.at,y=at.l===0?max(Y0,sheer(at.z)):floorY[at.l];let clip=e.clip,a=at.a
    if(e.role==='captain'&&abs(s.speed)<.2)clip='gaze'
    if((e.role==='fiddler'||e.role==='player')&&(hour<430||hour>1560||loud)){if(hour<430||hour>1560){e.who.hide();e.gone=true;continue}clip='gaze'}
    e.gone=false
    if(D&&(o.talk===e.role||loud&&hypot(D.x-at.x,D.z-at.z)<9&&!seated.has(clip))){e.lx=at.x;e.lz=at.z;a=facing(e);if(clip!==e.clip||clip!=='lute'&&clip!=='fiddle'||loud)clip='idle'}
    put(e,at.x,at.z,y,a,clip,t,e.clip==='fiddle'&&clip!=='fiddle'?null:undefined)
   }
   // Passengers. A good half are here for the day; the others change at every town.
   const day=today(time),to=code(s.port||s.to),want=full(hour),seen=new Set();let n=0
   const dance=hour>1040&&hour<1540&&!loud
   for(let i=0;i<places.length+dancers.length&&n<most;i++){
    const d=i-places.length,stays=i%5<3,key=stays?day:to+day*7,luck=mix(l.s.n+3,i,key);if(d>=0?!dance:luck>want)continue
    seen.add(i);n++
    let e=o.seats.get(i);if(!e||e.key!==key){e?.who.leave();const as=d>=0?(d%2?'sailor':'maid'):sorts[floor(mix(l.s.n+9,i,key)*sorts.length)];e={i,key,as,who:make(as,floor(luck*9e4)+i)};o.seats.set(i,e)}
    if(d>=0){const [x,z]=dancers[d],u=t*.55+d*1.6;put(e,x+.35*sin(u),z+.3*cos(u*1.3),floorY[1],u*.8,'dance');continue}
    const p=places[i],y=p.l===0?max(Y0,sheer(p.z)):floorY[p.l];let clip=p.clip,a=p.a;e.lx=p.x;e.lz=p.z
    if(D&&(armed||loud)){const r=hypot(D.x-p.x,D.z-p.z)+abs(D.y-y)*2.5;if(r<11){const down=seated.has(clip);a=down?a:facing(e);clip=down?'sit':armed&&r<6.5?'cheer':'idle'}}
    else if(p.clip==='idle'||p.clip==='gaze')clip=(floor(time/11+i*3.7))%4?p.clip:'chat'
    put(e,p.x,p.z,y,a,clip)
   }
   for(const [i,e] of o.seats)if(!seen.has(i)){e.who.leave();o.seats.delete(i)}
  }
 }
 const of=id=>sets.get(id)
 const everyone=o=>[...o.all.filter(e=>!e.gone),...o.seats.values()]
 return {update,of,everyone,
  // For lips, and for overhearing.
  near(x,z,r){const out=[];for(const o of sets.values())for(const e of everyone(o))if(e.who.shown&&hypot(e.who.x-x,e.who.z-z)<r)out.push({x:e.who.x,y:e.who.y,z:e.who.z,voice:e.who.voice,who:{speak:v=>throng.actor(e.who)?.speak?.(v,g.clock),voice:e.who.voice}});return out},
  // Nobody walks through anybody.
  crowding(id,q,r=.52){const o=sets.get(id);if(!o)return null;let best=null;for(const e of everyone(o)){if(e.lx===undefined||abs(e.ly-q.y)>1)continue;const d=hypot(e.lx-q.x,e.lz-q.z);if(d<r&&d>.01&&(!best||d<best.d))best={x:e.lx,z:e.lz,d}}return best},
  actor:e=>throng.actor(e.who)}
}
