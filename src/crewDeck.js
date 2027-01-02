import {boatOffer} from './jolly.js'
import {ours} from '../shared/clans.js'
import {strideDeck} from '../shared/deckJump.js'
import {cabinOffer} from './cabinUse.js'
import {battery,crewDeck,facingPost,runSpeed} from '../shared/crewDeck.js'
import {wrap} from '../shared/navy.js'
import {duties,dutyOf} from '../shared/stations.js'
import {pad,cap} from './pad.js'

// Predict in metres along the deck. The server acknowledges local steps,
// never lake coordinates, so even an accelerated turn cannot throw us off.
export function walkingDeck(g,act){
 let steps=[],pressed=false
 let pos,deck,seq,seen,stamp,dx,dz,last,role,post,walk=0,nextStep=0
 const flush=yaw=>{
  if(!pos||!steps.length&&Math.abs(wrap(yaw-last))<.035)return
  last=wrap(yaw)
  const a={seq:++seq,dx,dz,yaw:last,steps};steps=[]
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
   steps=[];pressed=false;deck=crewDeck(s.hull);seq=q.seq;stamp=0;last=q.yaw;pending.length=dx=dz=0;walk=nextStep=0
  }
  const sat=q.seated?.id!==pos?.seated?.id
  if(fresh||sat||q.seq!==seen||job!==role){
   pos={...q};seen=q.seq
   while(pending.length&&pending[0].seq<=seen)pending.shift()
   for(const batch of pending)for(const step of batch.steps)strideDeck(s,pos,step)
   for(const step of steps)strideDeck(s,pos,step)
  }
  const changed=fresh||job!==role;role=job
  if(sat&&q.seated)return q.seated.yaw
  if(changed)return q.yaw
 }
 function move(x,z,run,yaw,dt,pitch=0){
  const len=Math.hypot(x,z),d=Math.min(dt,.1)*(run?runSpeed:3.45)/Math.max(1,len)
  const a=(x*Math.cos(yaw)-z*Math.sin(yaw))*d,b=(z*Math.cos(yaw)+x*Math.sin(yaw))*d
  const X=pos.x,Z=pos.z
  if(dt>0&&!role&&(len||pressed||pos.airTime)){
   delete pos.seated
   const step=[a,b,Math.min(dt,.1),pressed]
   steps.push(step);pressed=false;dx+=a;dz+=b
   if(strideDeck(g.p.ship,pos,step)||steps.length>=20)flush(yaw)
   walk+=Math.hypot(pos.x-X,pos.z-Z)
   if(walk>nextStep&&!pos.lift){
    g.sound.play('wood',.7)
    nextStep=walk+1.85
   }
  }
  pos.yaw=wrap(yaw);pos.pitch=pitch
  if(g.clock-stamp>.074||Math.hypot(dx,dz)>.52||!len&&(dx||dz))flush(yaw)
  post=role||pos.seated?null:g.p.ship.davits?boatOffer(g,pos):cabinOffer(g,pos)
  if(!role&&!pos.seated&&!post){
   const hand=g.people?.offer(pos,g.p.ship.id),station=facingPost(deck,pos,yaw)
   post=hand&&(!station||hand.aim>.95)?hand:station||boatOffer(g,pos)
  }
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
  const button=(op,text)=>'<button data-nav="'+op+'">'+text+'</button>'
  if(role){
   const help=role==='watch'?key(pad.on?'A':'Space')+' Sound ahead':battery(role)?(pad.on?key('RT'):'Click')+' Fire':role==='trim'?key(pad.on?'A':'Space')+' Trim to wind':role==='mend'?key(pad.on?'Right':'R')+' Repair':''
   return (help?button('duty',help)+' ':'')+button('work',use+' Leave '+duties[role][0].toLowerCase())
  }
  if(post?.go)return button('work',use+' '+post.text)
  if(post)return button('work',use+' '+(post.job==='wheel'?(g.p.ship.wheel===-1||ours(g.p.ship.id,g.p)?'Take the helm':'Ask for the helm'):battery(post.job)?'Use '+duties[post.job][0].toLowerCase():duties[post.job][0]))
  return ''
 }
 return {jump(){pressed=true},sync,move,use,label,flush,get pos(){return pos},get job(){return role},get post(){return post},get station(){return deck.posts[pos.post]},get step(){return walk}}
}
