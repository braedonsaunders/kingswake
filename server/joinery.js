import {crowns} from '../shared/purse.js'
import {guardDoor} from './doorways.js'
import {reverse} from '../shared/swing.js'
import {materials,have,exchange,canBuild} from './goods.js'
import {panels,quote,doorDistance,inTheWay,furnishingClear,bays,refit,floorSlot,levelOf,lift} from '../shared/joinery.js'
import {furniture,extents,storeyOf} from '../shared/workshop.js'
import {groundUnder} from '../shared/lakeside.js'
import {refitError} from '../shared/standing.js'

function stairBlocked(b){
  return b.furniture?.some(o=>furniture[o.kind].h>0&&!furnishingClear(b,o.x,o.z,...extents(o),o.hung))
}
const count=(n,word)=>n+' '+word+(n===1?'':'s')
const words={wood:'timber',stone:'stone',ore:'iron',gold:'coin'}

export function joineryAction(world,p,a){
  const {w}=world,q=p.travel
  const fail=msg=>world.msg(msg,'',p.id)
  if(!q)return
  const {builds}=w.province
  const b=builds.find(o=>o.id===a.id&&o.kind==='deck'&&o.done)
  if(!b)return fail('Choose a finished deck')
  if(Math.hypot(q.x-b.x,q.z-b.z)>43)return fail('Move within 43 metres')
  // Somebody quick puts up two walls on one bay before the first is back from
  // the lake. Only a socket that is not what they saw is refused.
  if(a.rev!==(b.joinRev||0)&&(typeof a.was!=='string'||a.was!==(b.joinery?.[a.slot]?.kind||'')))return fail('Your crew changed this bay. Try again.')
  if(a.kind==='toggle'){
    if(doorDistance(b,a.slot,q)>1.66)return fail('Move closer to the door')
  }
  const at=bays(builds),change=quote(at,b,a,groundUnder(world.atlas,w.province,b))
  if(change.error)return fail(change.error)
  const {old,part,joinery,cost,credit,delta}=change
  const taken=a.kind!=='toggle'&&part&&refitError(builds,b,{[a.slot]:part})
  if(taken)return fail(taken)
  if(a.kind!=='toggle'&&!canBuild(w,p,b))return fail('You cannot refit this building.')
  const next={...b,joinery}
  if(old?.kind==='wall'&&part?.kind!=='wall'){
    const floor=storeyOf(b,levelOf(a.slot)),face=(b.r+Number(a.slot[2])+2)%4
    if(floor?.furniture?.some(f=>f.hung&&f.r===face))return fail('Take the fish down first')
  }
  if(part?.kind==='stairs'&&a.slot==='loft'&&stairBlocked(next))return fail('Move the furniture clear of the stairs')
  if(floorSlot(a.slot)&&b.upper){
    // Nothing is left hanging in the air, nor under a flight of stairs.
    const l=levelOf(a.slot),up=storeyOf({...b,joinery},l+1),clash=(at,list)=>list?.some(o=>furniture[o.kind].h>0&&!furnishingClear(at,o.x,o.z,...extents(o),o.hung))
    if(b.upper[l+1]?.length&&(!up||clash(up,b.upper[l+1]))||l&&clash(storeyOf({...b,joinery},l),b.upper[l]))return fail('Pack up the furniture on that floor first')
  }
  const under=b.y+lift*levelOf(a.slot)
  for(const player of world.active.values()){
    const u=!(player.soar&&a.kind==='toggle')&&player.travel
    if(!u||Math.abs(u.x-b.x)>10||Math.abs(u.z-b.z)>10)continue
    if(inTheWay(b,next,a.slot,u))return fail('Somebody is standing there')
    if(floorSlot(a.slot)&&old&&u.y>under+.14&&u.y<under+lift+1&&Math.max(Math.abs(u.x-b.x),Math.abs(u.z-b.z))<=1.5)return fail('Clear the upper floor first')
  }
  const from=materials(w,p,b)
  for(const [k,n] of Object.entries(cost))if(!have(from,{[k]:n}))return fail('Not enough '+(words[k]||k)+'. This takes '+(k==='gold'?crowns(n):count(n,words[k]||k).replace(/(timber|stone|iron)s$/,'$1'))+'.')
  if(!exchange(from,cost,credit))return fail('Make room for the returned materials first.')
  for(const [k,n] of Object.entries(delta)){
    b.paid[k]=(b.paid[k]||0)+n
  }
  if(part&&a.kind!=='toggle')part.owner=p.id
  if(a.kind==='toggle'){part.motion=reverse(old.open,old.motion);delete part.byFolk}
  if(a.kind==='toggle'&&!part.open)guardDoor(world,part.motion,reopen=>{
    if(b.joinery?.[a.slot]!==part)return true
    for(const player of world.active.values())if(!player.soar&&player.travel&&inTheWay(b,b,a.slot,player.travel)){
      part.motion=reopen();part.open=true;b.joinRev++;return true
    }
  })
  b.joinery=joinery
  b.joinRev=(b.joinRev||0)+1
  if(a.kind!=='toggle'){
    refit(builds,[b],at)
    world.msg(part?panels[part.kind][0]+' fitted':panels[old.kind][0]+' taken down','build',p.id)
  }
}
