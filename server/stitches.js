import {stitches,blade} from '../shared/stitches.js'
import {spend} from '../shared/will.js'
import {lessonCast} from './jobs.js'

export function openHand(world,p,deliberate=false){
 const link=p.relief
 if(!link)return
 const other=world.active.get(link.other)
 if(other?.relief?.other===p.id)delete other.relief
 delete p.relief
 if(deliberate&&link.stone)lessonCast(world,p,'release')
}
export function stitchAction(world,p,a){
 const t=world.w.time
 const act=stitches(p,t).find(o=>o.id===a.stitch&&o.key===a.item)
 if(!act||act.cost&&!spend(p,act.cost))return world.msg(act?'You need '+act.cost+' Will.':'Check what you are holding.','',p.id)
 const k=act.key
 switch(act.id){
  case 'release':openHand(world,p,true);break
  case 'consent':p.offerHand=p.offerHand>t?0:t+20;break
  case 'remove':
   delete p.stitches[k]
   if(k==='cloak'&&p.wisp)delete p.wisp.tucked
   if(p.cold?.key===k)delete p.cold
   break
  case 'sleeve':case 'cold':(p.stitches??={})[k]=act.id;break
  case 'hide':p.wisp.tucked=t+30;break
  case 'show':delete p.wisp.tucked;break
  case 'cool':p.cold={key:k,until:t+10};break
 }
 world.msg(act.name,'page',p.id)
}
export function coolCut(game,q,target,reach,visible){
 const p=game.world?.active.get(q.id),t=game.w.time
 if(!(p?.cold?.until>t)||blade(p)!==p.cold.key||p.stitches?.[p.cold.key]!=='cold')return
 delete p.cold
 const x=q.x+Math.sin(q.yaw)*reach*.65,z=q.z-Math.cos(q.yaw)*reach*.65
 for(const f of game.w.fields||[])if(f.k==='firepot'&&f.land<=t&&f.until>t&&Math.hypot(f.x-x,f.z-z)<1.55&&Math.abs(f.y-q.y)<2&&visible(game,q,f))f.until=t
 if(target&&target.bleed?.at&&target.kind==='barkback')delete target.bleed
 game.msg('The edge runs cold.','',q.id)
}
