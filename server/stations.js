import {castOffDeck} from './decks.js'
import {strideDeck} from '../shared/deckJump.js'
import {paceCabin} from '../shared/cabins.js'
import {crewDeck,inReach,runSpeed} from '../shared/crewDeck.js'
import {duties,dutyOf} from '../shared/stations.js'
import {beamOf,bearing,draught,nearest,offset,range,specs,wrap} from '../shared/navy.js'
import {aboard,helmsman,tell} from './mates.js'

export function release(s,id){
 const k=dutyOf(s,id)
 if(!k)return
 delete s.stations[k]
 if(k==='trim')s.trim=null
 if(k==='watch')delete s.spotted
 if(!Object.keys(s.stations).length)delete s.stations
}
// Session state. A helmsman, a passenger in port and a sailor who has gone
// ashore never leave a double of themselves behind on the planks.
export function deckhand(w,p){
 const s=p.ship,c=w.helms.get(p.id)
 if(!c)return
 if(!s?.active||!aboard(p)||helmsman(w,s)===p.id||s.lost){
  delete c.deck;return
 }
 if(!c.deck||c.deck.ship!==s.id||c.deck.hull!==s.hull){
  const {x,y,z}=crewDeck(s.hull).start
  c.deck={ship:s.id,hull:s.hull,x,y,z,yaw:0,seq:0}
  c.paced=w.standing?performance.now()*.001:w.w.time;c.credit=1
 }
 const q=c.deck
 if(q.place&&(q.place==='galley'?q.serving<=w.w.time:!p.resting&&!w.tables?.has(p.id)))delete q.place
 return q
}
export function pace(w,p,a){
 const q=deckhand(w,p),{dx,dz,yaw,seq}=a
 if(!q||![dx,dz,yaw].every(Number.isFinite)||!Number.isSafeInteger(seq)||seq<=q.seq)return
 const c=w.helms.get(p.id),now=w.standing?performance.now()*.001:w.w.time,steps=a.steps
 if(steps&&(!Array.isArray(steps)||steps.length>20||steps.some(r=>!Array.isArray(r)||r.length!==4||!r.slice(0,3).every(Number.isFinite)||r[2]<=0||r[2]>.1||Math.hypot(r[0],r[1])>runSpeed*r[2]+.0001)))return
 const n=steps?steps.reduce((sum,r)=>sum+Math.hypot(r[0],r[1]),0):Math.hypot(dx,dz)
 const budget=Math.min(4,c.credit+Math.max(0,now-c.paced)*runSpeed)
 const next=c.deck={...q,seq}
 if(n>budget+.001||n>1.2||Math.abs(yaw)>4)return
 c.credit=Math.max(0,budget-n);c.paced=now
 if(n||steps?.length){
  delete next.seated
  if(next.place){
   if(p.resting)delete p.resting
   delete next.place
  }
  const job=dutyOf(p.ship,p.id)
  if(job)release(p.ship,p.id)
  if(steps){
   for(const step of steps){
    const flight=strideDeck(p.ship,next,step)
    if(flight)return castOffDeck(w,p,p.ship,{...next,yaw},flight)
   }
  }else paceCabin(q.hull,next,dx,dz,p.ship.cabinOpen,p.ship)
 }
 next.yaw=yaw
}
export function takeStation(w,p,k,index){
 const s=p.ship
 if(!aboard(p)||p.id===helmsman(w,s)||!Object.hasOwn(duties,k))return
 const had=dutyOf(s,p.id)
 if(s.stations?.[k]&&had!==k)return w.msg('Someone is already doing that job.','',p.id)
 if(k==='trim'&&specs(s).steam)return w.msg('This ship runs on steam.','',p.id)
 const q=deckhand(w,p)
 if(!q)return
 const {posts}=crewDeck(s.hull)
 const post=index===undefined?posts.find(o=>o.job===k):Number.isInteger(index)&&posts[index]
 if(!post||post.job!==k)return
 if(index!==undefined&&!inReach(q,post))return w.msg('Move closer to that station.','',p.id)
 release(s,p.id)
 if(had===k)return tell(w,s,p.name+' left the station.')
 const {x,y,z}=post.at
 w.helms.get(p.id).deck={...q,seated:undefined,x,y,z,yaw:post.yaw,post:post.i}
 ;(s.stations??={})[k]=p.id
 tell(w,s,p.name+' · '+duties[k][0])
}
// Read the chart under the keel and both sides. Mark a stretch of water,
// not a permanent heading. A turn can take the ship away from the mark.
export function soundAhead(world,p){
 const s=p.ship,now=world.w.time,c=world.helms.get(p.id)
 if(!aboard(p)||s.stations?.watch!==p.id||!c||c.soundAt>now)return
 c.soundAt=now+3
 const h=specs(s),half=beamOf(h)/2,need=draught(h)
 function read(side){
  const q={x:s.x,z:s.z,yaw:s.yaw+side*Math.PI/6}
  let least=Infinity
  for(let d=5;d<=350;d+=5){
   for(const x of [0,-half,half]){
    const at=offset(q,x,-d)
    least=Math.min(least,-world.atlas.height(at.x,at.z)-need)
   }
   if(least<.8||d===350)return {...offset(q,0,-d),side,d,least:Math.floor(least*10)/10,until:now+12}
  }
 }
 let best=read(0)
 if(best.least<.8)for(const side of [-1,1]){
  const r=read(side)
  if(r.d>best.d||r.d===best.d&&r.least>best.least)best=r
 }
 ;(s.spotted??={}).reading=best
}
export function stations(w,s,h,dt){
 if(!s.stations)return
 for(const id of Object.values(s.stations)){
  const p=w.active.get(id)
  // On reconnect the berth is reserved while the join save finishes.
  if(!p&&w.helms.has(id))continue
  if(!p||p.ship!==s||!aboard(p)||helmsman(w,s)===id||w.helms.get(id)?.paused)release(s,id)
 }
 if(s.stations?.bail){
  const n=Math.min(s.flood||0,dt*1.8)
  if(n){s.hp=Math.min(h.hp,s.hp+n);s.flood-=n}
  s.fire=Math.max(0,s.fire-2*dt)
 }
 if(!s.stations?.watch||s.spotted?.next>w.w.time)return
 const ship=nearest(s,w.w.fleet.enemies.filter(e=>e.hp>0&&!e.lock&&range(s,e)<1600))
 const reading=s.spotted?.reading,spotted=s.spotted={next:w.w.time+.65,ship:ship?.id}
 if(reading?.until>w.w.time){
  const angle=wrap(bearing(s,reading)-s.yaw)
  if(Math.abs(angle)<Math.PI/2)spotted.reading={...reading,side:Math.abs(angle)<Math.PI/12?0:Math.sign(angle)}
 }
 // Sound ahead and on either bow. Warn in time even under fast passage.
 const need=draught(h)+.8
 for(let d=10;d<=Math.max(180,22*s.warp);d+=5)for(const f of [0,-1,1]){
  const p=offset(s,f*Math.min(d*.18,h.B*2),-d)
  if(w.atlas.height(p.x,p.z)>-need){spotted.shoal=p;return}
 }
}
