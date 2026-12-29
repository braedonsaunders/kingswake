import {paceCabin} from '../shared/cabins.js'
import {cabinOffer} from './cabinUse.js'
import {battery,crewDeck,facingPost,runSpeed} from '../shared/crewDeck.js'
import {wrap} from '../shared/navy.js'
import {duties,dutyOf} from '../shared/stations.js'
import {pad,cap} from './pad.js'

// Predict in metres along the deck. The server acknowledges local steps,
// never lake coordinates, so even an accelerated turn cannot throw us off.
export function walkingDeck(g,act){
 const pace=(q,x,z)=>paceCabin(q.hull,q,x,z,g.p.ship.cabinOpen,g.p.ship)
 let pos,deck,seq,seen,stamp,dx,dz,last,role,post,walk=0
 const flush=yaw=>{
  if(!pos||!dx&&!dz&&Math.abs(wrap(yaw-last))<.035)return
  last=wrap(yaw)
  const a={seq:++seq,dx,dz,yaw:last}
  act('pace',a);pending.push(a);dx=dz=0;stamp=g.clock
 }
 const pending=[]
 function sync(active){
  const q=g.p.deckhand,s=g.p.ship
  if(!active||!q||q.ship!==s.id||q.hull!==s.hull){
   pos=role=post=seen=null;return
  }
  const job=dutyOf(s,g.p.id)
  const fresh=!pos||pos.ship!==s.id||pos.hull!==s.hull||q.seq<seen
  if(fresh){
   deck=crewDeck(s.hull);seq=q.seq;stamp=0;last=q.yaw;pending.length=dx=dz=0;walk=0
  }
  if(fresh||q.seq!==seen||job!==role){
   pos={...q};seen=q.seq
   while(pending.length&&pending[0].seq<=seen)pending.shift()
   for(const step of pending)pace(pos,step.dx,step.dz)
   pace(pos,dx,dz)
  }
  const changed=fresh||job!==role;role=job
  if(changed)return q.yaw
 }
 function move(x,z,run,yaw,dt){
  const len=Math.hypot(x,z),d=Math.min(dt,.1)*(run?runSpeed:3.45)/Math.max(1,len)
  const a=(x*Math.cos(yaw)-z*Math.sin(yaw))*d,b=(z*Math.cos(yaw)+x*Math.sin(yaw))*d
  const X=pos.x,Z=pos.z
  if(len&&!role){pace(pos,a,b);dx+=a;dz+=b;walk+=Math.hypot(pos.x-X,pos.z-Z)}
  pos.yaw=wrap(yaw)
  if(g.clock-stamp>.074||Math.hypot(dx,dz)>.52||!len&&(dx||dz))flush(yaw)
  post=role?null:cabinOffer(g,pos)||facingPost(deck,pos,yaw)
 }
 function use(){
  if(role){act('station',{job:role});return true}
  if(!post)return false
  flush(pos.yaw)
  if(post.go){post.go();return true}
  if(post.job==='wheel')act('wheel')
  else act('station',{job:post.job,post:post.i})
  return true
 }
 function label(){
  const key=k=>pad.on?cap(k):'<kbd>'+k+'</kbd>',use=key(pad.on?'X':'E')
  if(role){
   const help=battery(role)?(pad.on?key('RT'):'Click')+' Fire':role==='trim'?(pad.on?'D-pad up/down':'[ ]')+' Trim':role==='mend'?key(pad.on?'Right':'R')+' Repair':''
   return (help?help+' &nbsp; · &nbsp; ':'')+use+' Leave '+duties[role][0].toLowerCase()
  }
  if(post?.go)return use+' '+post.text
  if(post)return use+' '+(post.job==='wheel'?(g.p.ship.wheel===-1?'Take the helm':'Ask for the helm'):battery(post.job)?'Use '+duties[post.job][0].toLowerCase():duties[post.job][0])
  return ''
 }
 return {sync,move,use,label,flush,get pos(){return pos},get job(){return role},get post(){return post},get station(){return deck.posts[pos.post]},get step(){return walk}}
}
