import {paceCabin} from '../shared/cabins.js'
import {crewDeck,inReach,runSpeed} from '../shared/crewDeck.js'
import {duties,dutyOf} from '../shared/stations.js'
import {draught,nearest,offset,range,specs} from '../shared/navy.js'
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
  c.paced=w.w.time;c.credit=1
 }
 return c.deck
}
export function pace(w,p,a){
 const q=deckhand(w,p),{dx,dz,yaw,seq}=a
 if(!q||![dx,dz,yaw].every(Number.isFinite)||!Number.isSafeInteger(seq)||seq<=q.seq)return
 const c=w.helms.get(p.id),now=w.w.time,n=Math.hypot(dx,dz)
 const budget=Math.min(2,c.credit+Math.max(0,now-c.paced)*runSpeed)
 const next=c.deck={...q,seq}
 if(n>budget+.001||n>1.2||Math.abs(yaw)>4)return
 c.credit=Math.max(0,budget-n);c.paced=now
 if(n){
  const job=dutyOf(p.ship,p.id)
  if(job)release(p.ship,p.id)
  paceCabin(q.hull,next,dx,dz,p.ship.cabinOpen,p.ship)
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
 w.helms.get(p.id).deck={...q,x,y,z,yaw:post.yaw,post:post.i}
 ;(s.stations??={})[k]=p.id
 tell(w,s,p.name+' · '+duties[k][0])
}
export function stations(w,s,h,dt){
 if(!s.stations)return
 for(const id of Object.values(s.stations)){
  const p=w.active.get(id)
  if(!p||p.ship!==s||!aboard(p)||helmsman(w,s)===id||w.helms.get(id)?.paused)release(s,id)
 }
 if(s.stations?.bail){
  const n=Math.min(s.flood||0,dt*1.8)
  if(n){s.hp=Math.min(h.hp,s.hp+n);s.flood-=n}
  s.fire=Math.max(0,s.fire-2*dt)
 }
 if(!s.stations?.watch||s.spotted?.next>w.w.time)return
 const ship=nearest(s,w.w.fleet.enemies.filter(e=>e.hp>0&&!e.lock&&range(s,e)<1600))
 const spotted=s.spotted={next:w.w.time+.65,ship:ship?.id}
 // Sound ahead and on either bow. Warn in time even under fast passage.
 const need=draught(h)+.8
 for(let d=10;d<=Math.max(180,22*s.warp);d+=5)for(const f of [0,-1,1]){
  const p=offset(s,f*Math.min(d*.18,h.B*2),-d)
  if(w.atlas.height(p.x,p.z)>-need){spotted.shoal=p;return}
 }
}
