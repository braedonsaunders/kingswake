import {quote,doorDistance,houseCollision,furnishingClear} from '../shared/joinery.js'
import {furniture,extents} from '../shared/workshop.js'

function stairBlocked(b){
  return b.furniture?.some(o=>furniture[o.kind].h>0&&!furnishingClear(b,o.x,o.z,...extents(o)))
}

export function joineryAction(world,p,a){
  const {w}=world,province=!!p.travel,q=p.travel||p
  const fail=msg=>world.msg(msg,'',p.id)
  if(!province&&(p.atYard||p.ship?.active))return
  const builds=(province?w.province:w).builds
  const b=builds.find(o=>o.id===a.id&&o.kind==='deck'&&o.done)
  if(!b)return fail('Choose a finished deck')
  if(province&&Math.hypot(q.x-b.x,q.z-b.z)>43)return fail('Move within 43 metres')
  if(a.rev!==(b.joinRev||0))return fail('Your crew changed this bay. Try again.')
  if(a.kind==='toggle'){
    if(q.boat||doorDistance(b,a.slot,q)>1.66)return fail('Move closer to the door')
  }else if(w.raid&&!province)return fail('Defend your home before rebuilding')
  const change=quote(builds,b,a)
  if(change.error)return fail(change.error)
  const {old,part,joinery,cost,credit,delta}=change
  if(old&&a.kind!=='toggle'&&p.id!==b.owner&&p.id!==old.owner)return fail('Only its builder can refit this piece')
  const next={...b,joinery}
  if(part?.kind==='stairs'&&stairBlocked(next))return fail('Move the furniture clear of the stairs')
  for(const player of world.active.values()){
    const u=province?player.travel:player
    if(!u||Math.abs(u.x-b.x)>1.66||Math.abs(u.z-b.z)>1.66)continue
    if(houseCollision(next,u.x,u.y,u.z)&&!houseCollision(b,u.x,u.y,u.z))return fail('Leave room for the crew')
    if(a.slot==='loft'&&old&&u.y>b.y+.14&&Math.max(Math.abs(u.x-b.x),Math.abs(u.z-b.z))<=1.5)return fail('Clear the upper floor first')
  }
  for(const [k,n] of Object.entries(cost))if(!(w.stock[k]>=n))return fail('Need more '+k)
  for(const [k,n] of Object.entries(delta)){
    w.stock[k]+=(credit[k]||0)-(cost[k]||0)
    b.paid[k]=(b.paid[k]||0)+n
  }
  if(part&&a.kind!=='toggle')part.owner=p.id
  b.joinery=joinery
  b.joinRev=(b.joinRev||0)+1
  if(a.kind!=='toggle')world.msg(part?'Fitted '+part.kind:'Piece reclaimed','build',p.id)
}
