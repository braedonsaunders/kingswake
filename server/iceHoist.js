import {stallScale} from '../shared/pens.js'
import {iceBerth,acrossSkids} from '../shared/iceBerth.js'
import {rigOf} from '../shared/iceFleet.js'
import {hulls,offset} from '../shared/navy.js'
import {iceHeight} from '../shared/ice.js'
import {shipLocal} from '../shared/cabins.js'
import {shipRoom} from '../shared/shipRooms.js'
import {extents} from '../shared/workshop.js'
import {deckhand} from './stations.js'
import {safeStart} from './iceRig.js'
const {hypot,abs,ceil}=Math
// A saved motion never resumes on a new server. Its source berth
// remains authoritative until all four seconds have completed.
const live=new WeakSet()
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const free=(s,b)=>!s.stalls?.places.some(o=>acrossSkids(b,o,.51*stallScale(s.stalls.heads[0].kind),.85*stallScale(s.stalls.heads[0].kind)))&&!s.deckFurniture?.some(f=>acrossSkids(b,f,...extents(f)))
const still=s=>!s.eta&&!s.board&&!s.lost&&s.hp>0&&abs(s.speed||0)<.25&&!s.lift&&!s.ballast
const people=(game,v)=>Array.from(game.active.values()).some(p=>p.travel?.ride===v.id)
const occupied=(game,v)=>Array.from(game.active.values()).some(p=>{
 const q=p.travel
 if(!q||q.aboard||q.deck||q.y>2)return false
 const a=shipLocal(v,{...q,aboard:true}),r=rigOf(v)
 return abs(a.x)<Math.max(r.width,v.hut?r.hx:0)+.35&&a.z>-r.half-.4&&a.z<r.half+(v.hut?r.hz*2+1.8:.4)
})
// Keep the trailer parallel to the ship. Search both rails from the
// waterline out. Sound beyond the yard as well, for a useful range call.
function sounding(game,s,v,b){
 // The folded hut can come down amidships alongside the paddle boxes.
 const r=rigOf(v),beam=Math.max(r.width,v.hut?(r.core?1.5:r.hx):0)
 const rail=hulls[s.hull].B*.5+(s.hull==='liner'?3.35:1.65)
 let short=Infinity
 for(let i=0;i<=46;i++)for(const side of [b.side,-b.side]){
  const x=side*(rail+beam+i*.65)
  const to={...offset(s,x,b.z),yaw:s.yaw,y:iceHeight,articulation:0}
  const test={...v,...to}
  if(!safeStart(game,test)||occupied(game,test))continue
  if(abs(x)<=b.reach)return {to,x,z:b.z}
  short=ceil(abs(x)-b.reach);return {short}
 }
 return {short}
}
export function hoist(game,p,a){
 const {w}=game,s=p.ship,v=w.province.vehicles?.[a.id],say=t=>game.msg(t,'',p.id)
 if(!s?.uid||s.id!==p.id||p.mate||p.preview||p.soar||p.down||p.hp<=0||!Number.isSafeInteger(a.id)||v?.owner!==p.id||!rigOf(v))return
 const q=p.travel?shipLocal(s,p.travel):deckhand(game,p)
 if(!q||!shipRoom(s,q)?.weather)return say('Stand on the open deck.')
 if(!still(s))return say('Bring the ship to rest on the water.')
 if(v.lifting||s.iceLoad?.motion)return say('The yard is working.')
 const down=a.op==='lower'
 let b=iceBerth(s.hull,v.kind,s.iceLoad?.side)
 if(!b)return say('No berth for that load on this ship.')
 let end
 if(down){
  if(s.iceLoad?.id!==v.id||v.carrier!==s.uid)return
  end=sounding(game,s,v,b)
  if(!end.to)return say(isFinite(end.short)?'Bring her '+end.short+' m closer to sound ice.':'No safe ice in reach. Try another cut.')
 }else{
  if(s.iceLoad||v.carrier||!v.onIce||v.hauled)return
  if(v.hut?.bolted)return say('Hitch the hut before lifting.')
  if(people(game,v)||abs(v.v)>.05||v.haulingUntil>w.time||v.rightAt>w.time)return say('Stop and get everyone off first.')
  const {x,z}=shipLocal(s,{...v,aboard:true})
  if(hypot(x,z-b.z)>b.reach)return say('Bring the runners '+ceil(hypot(x,z-b.z)-b.reach)+' m closer to the yard.')
  b=iceBerth(s.hull,v.kind,x<0?-1:1)
  if(!free(s,b))b=iceBerth(s.hull,v.kind,-b.side)
  if(!free(s,b))return say('Clear a place for the skids in Workshop.')
  end={x,z}
 }
 // The ship receives only a drawing reference. The rig, trunk, hut and
 // its furnishings never leave their original records in the province.
 live.add(v)
 v.lifting=s.uid
 s.iceLoad={id:v.id,tier:v.tier,kind:v.kind,hut:!!v.hut,side:b.side,powder:v.powder,
  motion:{...end,down,begin:w.time,progress:0,from:{x:s.x,z:s.z,yaw:s.yaw}}}
 game.msg(down?'Lower away. Hold her steady.':'Hoist away. Hold her steady.','rope',p.id)
}
export function workYard(game,v){
 const captain=game.active.get(v.owner),owner=captain||Object.values(game.people||{}).find(p=>p.id===v.owner)
 const s=[owner?.own||owner?.ship,...(owner?.ships||[])].find(s=>s?.uid===v.lifting)
 const load=s?.iceLoad,m=load?.motion
 if(!m||load.id!==v.id){delete v.lifting;return}
 const cancel=!live.has(v)||!captain||captain.ship!==s||!still(s)||game.w.time<m.begin||gap(s,m.from)>.65||abs(Math.sin((s.yaw-m.from.yaw)*.5))>.025
 m.progress=Math.min(1,(game.w.time-m.begin)/4)
 if(!cancel&&m.progress<1)return
 live.delete(v)
 delete v.lifting
 delete load.motion
 const target=m.down?{...v,...m.to}:v
 if(cancel||!safeStart(game,target)||m.down&&occupied(game,target)){
  if(!m.down)delete s.iceLoad
  if(captain)game.msg('Lift stopped. The rig is safe where it started.','rope',v.owner)
  return
 }
 if(m.down){
  Object.assign(v,m.to,{onIce:true,v:0,turn:0,pitch:0,roll:0})
  delete v.carrier;delete s.iceLoad
 }else{
  v.carrier=s.uid;delete v.onIce
 }
 game.msg(m.down?'Both runners down.':'Lashed fast aboard.','rope',v.owner)
}
