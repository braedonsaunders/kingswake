import {armedTool} from '../shared/arms.js'
import {seeded} from '../shared/rules.js'
import {hourOf} from '../shared/attend.js'
import {toWorld,sheer,Y0,unwalled} from '../shared/steamDeck.js'
import {crew,band,dancers,floorY,purser,lady,roster} from '../shared/steamLife.js'
import {whereabouts,seated} from '../shared/steamFear.js'
import {outfit} from './wardrobe.js'
import {women} from './throng.js'
// Everybody aboard a steamer that is near enough to see: the crew at their work,
// an aunt, a card player, a band, and as many passengers as have somewhere to be.
const {hypot,sin,cos,abs,max,PI,atan2,floor,exp}=Math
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
 // Nobody turns on the spot between one picture and the next.
 const facing=(e,a,dt,rate=7)=>e.fa=e.fa===undefined?a:e.fa+atan2(sin(a-e.fa),cos(a-e.fa))*(1-exp(-dt*rate))
 const lost=(id,key)=>g.w.province?.steam?.[id]?.lost?.includes(key)
 function update(dt,list,time,camera){
  const near=list.filter(l=>l.d<150&&(l.near?.visible||l.far?.visible)).slice(0,2),t=g.clock,hour=hourOf(time)
  for(const o of [...sets.values()])if(!near.some(l=>l.s.id===o.id))drop(o)
  for(const l of near){
   let o=sets.get(l.s.id);if(!o)sets.set(l.s.id,o=crewOf(l))
   const s=l.at,st=g.w.province?.steam?.[l.s.id],loud=st?.alarm&&st.alarm.until>time,fear=st?.fear,q=g.walker,D=q?.deck?.id===l.s.id?q.deck:null,armed=D&&armedTool(g.p.tool)
   o.pose=s
   const put=(e,x,z,y,a,clip,run=t,prop)=>{const p=toWorld(s,x,z);e.lx=x;e.lz=z;e.ly=y;e.do=clip;e.who.put(p.x,y,p.z,a-s.yaw,clip,run,prop)}
   const toward=(x,z)=>atan2(-(D.x-x),-(D.z-z)),apart=(x,z,y)=>D?hypot(D.x-x,D.z-z)+abs(D.y-y)*2.5:99,seen=(x,z,y)=>D&&unwalled(D,{x,z,y})
   // A look, now and then, and not from everybody: the rest have seen it.
   const glance=(e,k,every=7)=>{if(t>(e.look??0)){e.look=t+every*(.6+k);if(k<.4)e.who.greet?.({secs:1.2+k*3,smile:0,gesture:'none'})}}
   for(const e of o.all){
    if(lost(l.s.id,e.role)){e.who.hide();e.gone=true;continue}
    if(e.role==='purser'){
     const k=purser(l.s.id,fear&&!fear.end?fear.at:time);e.way=(e.way||0)+(k.walks?dt*1.15:0);e.k=k
     // Back to the books from wherever it was that they stood still.
     if(e.px===undefined||hypot(k.x-e.px,k.z-e.pz)<.5&&!e.late){e.px=k.x;e.pz=k.z;e.late=false}else{e.late=true;const d=hypot(k.x-e.px,k.z-e.pz),m=Math.min(d,dt*1.5);if(d<.05||d>12)e.late=false;e.px+=(k.x-e.px)*m/(d||1);e.pz+=(k.z-e.pz)*m/(d||1)}
     const y=k.in?Y0:max(Y0,sheer(e.pz)),r=apart(e.px,e.pz,y),near=r<5&&seen(e.px,e.pz,y);e.gone=false
     // Nobody robs a purser twice without looking at him.
     if(D&&near&&(loud||o.talk==='purser')){put(e,e.px,e.pz,y,facing(e,toward(e.px,e.pz),dt,9),loud?armed?'surrender':'idle':'idle',t,null);continue}
     if(loud){put(e,e.px,e.pz,y,facing(e,k.a,dt),'crouch',t,null);continue}
     put(e,e.px,e.pz,y,facing(e,e.late?atan2(-(k.x-e.px),-(k.z-e.pz)):k.a,dt),k.walks||e.late?'walk':k.in?'tally':'gaze',k.walks||e.late?(e.way+=e.late?dt*1.5:0):t,k.in?undefined:null);continue
    }
    const at=e.at,y=at.l===0?max(Y0,sheer(at.z)):floorY[at.l],r=apart(at.x,at.z,y);let clip=e.clip,a=at.a,x=at.x,z=at.z,prop
    if(e.role==='captain'&&abs(s.speed)<.2)clip='gaze'
    if((e.role==='fiddler'||e.role==='player')&&(hour<430||hour>1560)){e.who.hide();e.gone=true;continue}
    e.gone=false
    const told=fear&&!fear.end&&time>fear.at+.4+r*.03,held=armed&&r<5.5&&seen(at.x,at.z,y)
    if(e.role==='captain'){
     // Hands up, and a step back from the wheel, for whoever has come all the way up here to ask.
     const give=(told||armed&&r<3)&&held?1:0;e.back=(e.back||0)+(give-(e.back||0))*(1-exp(-dt*(give?3.2:1.4)));x+=.62*e.back;z+=.72*e.back
     if(give){clip='surrender';a=toward(x,z)}else if(told){clip='gaze';a=PI+.7*sin(t*.4)}
    }else if(told){
     if(e.role==='aunt')glance(e,.2,5)
     else if(e.role==='gambler')clip='huddle'
     else if(e.role==='hand'){clip=held?'surrender':'crouch';if(held)a=toward(x,z)}
     else{clip=held&&r<3?'surrender':'crouch';prop=null;if(held&&r<3)a=toward(x,z)}
    }else if(D&&o.talk===e.role&&!seated.has(clip)){a=toward(x,z);if(clip==='wheel'||clip==='gaze'||clip==='browse')clip='idle'}
    put(e,x,z,y,facing(e,a,dt),clip,t,prop===null||e.clip==='fiddle'&&clip!=='fiddle'||e.clip==='lute'&&clip!=='lute'?null:e.clip==='fiddle'||e.clip==='lute'?e.clip:undefined)
   }
   // Passengers: the same ones in the same places for everybody who is looking.
   const seen_=new Set()
   for(const p of roster(l.s.id,s,time,{loud,most})){
    const {i,key,as}=p,id=i+'/'+key;if(lost(l.s.id,id))continue
    seen_.add(i)
    let e=o.seats.get(i);if(!e||e.key!==key){e?.who.leave();e={i,key,id,as,p,who:make(as,p.seed)};o.seats.set(i,e)}
    if(p.dance!=null){const d=p.dance,[x,z]=dancers[d],u=t*.55+d*1.6;put(e,x+.35*sin(u),z+.3*cos(u*1.3),floorY[1],u*.8,'dance');continue}
    const c=p.place,y=c.l===0?max(Y0,sheer(c.z)):floorY[c.l],w=whereabouts(l.s.id,p,fear,time),low=seated.has(c.clip)
    if(w){
     // The clock comes ten times a second; feet go on between its ticks.
     const k=1-exp(-dt*14),far=e.wx===undefined||hypot(w.x-e.wx,w.z-e.wz)>3;if(far){e.wx=w.x;e.wz=w.z;e.wr=w.run||0}else{const dx=(w.x-e.wx)*k,dz=(w.z-e.wz)*k;e.wx+=dx;e.wz+=dz;e.wr=(e.wr||0)+hypot(dx,dz)}
     const r=apart(e.wx,e.wz,w.y),held=armed&&r<2.7&&seen(e.wx,e.wz,w.y);let clip=w.do,a=w.a
     if(held&&(clip==='crouch'||clip==='shout')||clip==='surrender'&&r<6&&seen(e.wx,e.wz,w.y)){clip='surrender';a=toward(e.wx,e.wz)}
     else if(clip==='shout'){if(D&&r<12)a=toward(e.wx,e.wz);else clip='gaze'}
     put(e,e.wx,e.wz,w.y,facing(e,a,dt,clip==='run'?12:6),clip,clip==='run'||clip==='walk'?e.wr:t);continue
    }
    e.wx=undefined;let clip=c.clip,a=c.a
    const r=apart(c.x,c.z,y)
    // A sword is out, and nobody has rung anything yet.
    if(armed&&r<9&&seen(c.x,c.z,y)){if(r<3.2&&!low){clip='surrender';a=toward(c.x,c.z)}else{if(!low)clip='gaze';glance(e,p.luck/.8)}}
    else if(c.clip==='idle'||c.clip==='gaze')clip=(floor(time/11+i*3.7))%4?c.clip:'chat'
    put(e,c.x,c.z,y,facing(e,a,dt),clip)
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
  actor:e=>throng.actor(e.who)}
}
