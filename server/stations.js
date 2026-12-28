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
export function takeStation(w,p,k){
 const s=p.ship
 if(!aboard(p)||p.id===helmsman(w,s)||!Object.hasOwn(duties,k))return
 const had=dutyOf(s,p.id)
 if(s.stations?.[k]&&had!==k)return w.msg('Someone is already doing that job.','',p.id)
 if(k==='trim'&&specs(s).steam)return w.msg('This ship runs on steam.','',p.id)
 release(s,p.id)
 if(had===k)return tell(w,s,p.name+' left the station.')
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
