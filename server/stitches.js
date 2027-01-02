import {pay} from './goods.js'
import {will} from '../shared/will.js'
import {caveById} from '../shared/caves/index.js'
import {stitches,blade} from '../shared/stitches.js'
import {spend} from '../shared/will.js'
import {lessonCast} from './jobs.js'

export function openHand(world,p,deliberate=false){
 const link=p.relief
 if(!link)return
 const other=world.active.get(link.other)
 if(other?.relief?.other===p.id)delete other.relief
 delete p.relief
 if(link.last){
  const rec=p.jobs?.open?.['tide.plait']
  if(deliberate&&rec?.s===3&&link.open)lessonCast(world,p,'release')
  if(rec&&rec.s>0&&rec.s<4){rec.s=0;p.jobs.rev++;world.msg('Take Relief on the palm again.','',p.id)}
  delete p.earthPin
 }else if(deliberate&&link.stone)lessonCast(world,p,'release')
}
export function stitchAction(world,p,a){
 const t=world.w.time
 const act=stitches(p,t).find(o=>o.id===a.stitch&&o.key===a.item)
 if(!act||act.cost&&!spend(p,act.cost))return world.msg(act?'You need '+act.cost+' Will.':'Check what you are holding.','',p.id)
 const k=act.key
 if(act.item&&!pay(p,{[act.item]:1}))return world.msg('Bring '+act.price+' to the basin.','',p.id)
 switch(act.id){
  case 'bite':case 'lining':(p.stitches??={})[k]=act.id;break
  case 'tide':p.ship.tideKnot=true;break
  case 'untie':delete p.ship.tideKnot;break
  case 'release':openHand(world,p,true);break
  case 'consent':p.offerHand=p.offerHand>t?0:t+20;break
  case 'remove':
   delete p.stitches[k]
   if(k==='cloak'&&p.wisp)delete p.wisp.tucked
   if(p.braced?.key===k)delete p.braced
   if(p.gutter?.key===k)delete p.gutter
   if(p.cold?.key===k)delete p.cold
   break
  case 'rim':p.gutter={key:k,until:t+8};break
  case 'brace':p.braced={key:k,until:t+8};break
  case 'gutter':case 'watch':case 'sleeve':case 'cold':(p.stitches??={})[k]=act.id;break
  case 'hide':p.wisp.tucked=t+30;break
  case 'show':delete p.wisp.tucked;break
  case 'cool':p.cold={key:k,until:t+10};break
 }
 world.msg(act.name+(act.item?' · '+act.hint:''),'page',p.id)
}
export function coolCut(game,q,target,reach,visible){
 const p=game.world?.active.get(q.id),t=game.w.time
 if(!(p?.cold?.until>t)||blade(p)!==p.cold.key||p.stitches?.[p.cold.key]!=='cold')return
 delete p.cold
 const x=q.x+Math.sin(q.yaw)*reach*.65,z=q.z-Math.cos(q.yaw)*reach*.65
 for(const f of game.w.fields||[])if(f.k==='firepot'&&f.land<=t&&f.until>t&&Math.hypot(f.x-x,f.z-z)<1.55&&Math.abs(f.y-q.y)<2&&visible(game,q,f))f.until=t
 const cave=caveById.get(p.travel?.cave),st=cave&&game.w.caves?.[cave.id]
 for(const d of cave?.doors||[]){
  if(st?.litBy?.[d.id]!==p.id||!(st.fuses?.[d.id]>t))continue
  const at={x:cave.x+d.at[0],y:cave.y+d.at[1],z:cave.z+d.at[2]}
  if(Math.hypot(at.x-x,at.z-z)>1.38||Math.abs(at.y-q.y)>1.8||!visible(game,q,at))continue
  delete st.fuses[d.id];delete st.litBy[d.id]
  return game.msg('The fuse falls cold.','',q.id)
 }
 if(target?.bleed?.burn&&target.kind==='barkback')delete target.bleed
 game.msg('The edge runs cold.','',q.id)
}

// Only a cut which actually drew blood can feed the stone.
export function feedStone(game,q,weapon){
 const p=game.world?.active.get(q.id),k=p&&blade(p)
 if(!k||weapon!==p.tool||p.stitches?.[k]!=='bite')return
 const {now,max}=will(p)
 p.will=Math.min(now+7,max)
}
