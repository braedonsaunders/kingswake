import * as T from 'three'
import {panels,quote} from '../shared/joinery.js'
import {plans} from '../shared/rules.js'
import {cargoNames} from '../shared/goods.js'
import {buildingReturn,removePress} from '../shared/reclaimBuild.js'
import {gearAim} from '../shared/mineWorks.js'
import {cap,pad} from './pad.js'

// The sight rests on something that stands there already, and there is no room for more.
export const lookingAt=s=>!!s.remove&&!s.pin&&!!s.error&&s.room?.from!=='move'&&(!!s.remove.piece||!s.remove.slot&&!s.room&&!s.house&&s.remove.kind!=='deck')

const ray=new T.Raycaster(),hits=[],bounds=new WeakMap()
// Cast against the built meshes only. A transparent preview or the next
// empty socket can never stand in for what the player is looking at.
export function removeTarget(g,camera,entries){
 const s=g.survey
 s.remove=null
 if(s.palette)return
 const q=g.walker,builds=g.w.province.builds
 ray.setFromCamera(s.first?{x:0,y:0}:{x:s.mx*2/innerWidth-1,y:1-s.my*2/innerHeight},camera)
 ray.far=s.first?12:180
 const a=s.house?.target?.action
 let pick=null,selected=null
 for(const b of builds){
  const model=entries.get(b.id)
  if(!model||!model.visible)continue
  const dx=b.x-q.x,dz=b.z-q.z
  if(dx*dx+dz*dz>(s.first?52:75)**2)continue
  // A window opening can have no mesh beneath the reticle. Replacing
  // a panel also hides the old mesh until this frame has been painted.
  if(a?.id===b.id&&b.joinery?.[a.slot]){
   selected={b,slot:a.slot}
   if(s.pin?.id===b.id){pick=selected;break}
  }
  let box=bounds.get(model)
  if(!box){
   box=new T.Box3().setFromObject(model).expandByScalar(1)
   bounds.set(model,box)
  }
  if(!ray.ray.intersectsBox(box))continue
  hits.length=0
  ray.intersectObject(model,true,hits)
  for(const hit of hits){
   if(!hit.object.isMesh||hit.distance<.12)continue
   let node=hit.object,slot,visible=true
   while(node&&node!==model){
    // The replacement ghost hides the original for drawing only.
    const covered=a?.id===b.id&&node.userData.socket===a.slot
    if(!covered&&!node.visible||node.userData.band>(s.cutAt??Infinity)){visible=false;break}
    slot??=node.userData.socket
    node=node.parent
   }
   if(!visible)continue
   pick={b,slot:b.done&&slot||undefined}
   ray.far=hit.distance
   break
  }
 }
 if(selected&&(!pick||!pick.slot&&pick.b===selected.b))pick=selected
 // Ladders, track and props below are no models of their own.
 const {origin,direction}=ray.ray,rock=g.shore?.ray(origin,direction,Math.min(16,ray.far)),gear=gearAim(g.w.province,origin,direction,rock?Math.hypot(rock.x-origin.x,rock.y-origin.y,rock.z-origin.z)+.6:Math.min(16,ray.far))
 if(gear&&!pick?.slot){s.remove={id:gear.id,gear:true,kind:gear.gear,name:gear.name,refund:gear.refund,done:true,first:s.first,rev:0};return}
 if(!pick)return
 const {b,slot}=pick,rev=b.joinRev||0
 const item={id:b.id,kind:b.kind,done:!!b.done,first:s.first,rev,slot}
 if(slot){
  const part=b.joinery?.[slot]
  if(!part)return
  const {credit,error}=quote(builds,b,{slot,kind:'strip'})
  item.error=error;item.name=panels[part.kind][0];item.refund=credit
 }else{
  const count=Object.keys(b.joinery||{}).length
  item.name=(b.block?'Foundation':plans[b.kind].name)+(!b.done?' blueprint':count?' and '+count+' fitted piece'+(count===1?'':'s'):'')
  if(b.roost)item.name+=' and hen shelter · rehome both hens'
  item.refund=buildingReturn(b)
 }
 s.remove=item
}

export function demolition(g,send,keys){
 const press=removePress()
 let watch,old=null
 return ()=>{
  const s=g.survey
  const show=(g.mode==='survey'||g.fit?.on)&&!s.palette&&!g.clean
  const target=show?s.remove:null
  const down=!!(keys.has('KeyX')||g.fit?.held('KeyX')||keys.has('Delete')||pad.held(3)>170)
  const f=press(target,down,performance.now()/1000)
  if(!target){
   if(watch)watch.hidden=true
   return
  }
  if(!watch||!watch.isConnected){
   watch=document.createElement('div');watch.id='remove-build'
   document.getElementById('planner').append(watch);old=null
  }
  const {id,done,slot,rev,error}=target
  const next=[id,slot,rev,done,pad.on,s.first,target.name,target.error,JSON.stringify(target.refund)].join('/')
  if(next!==old){
   old=next
   const key=pad.on?cap('Y'):'<kbd>X</kbd>'
   const gains=Object.entries(target.refund||{}).map(([k,n])=>n+' '+(cargoNames[k]||k)).join(', ')
   watch.innerHTML=(done||pad.on?'Hold ':'')+key+(target.piece?' Pack away ':' Remove ')+target.name+'<small>'+(error||(target.piece?'Goes back to your stores':gains?'Returns '+gains:'No materials returned'))+'</small>'
  }
  // Only while the button is down, or it would stand in the view all day.
  watch.hidden=!(f>.01||down&&error)
  watch.style.setProperty('--amount',100*f+'%')
  if(f!==1||error)return
  if(target.gear)send('expedition',{op:'unfit',id})
  else if(target.piece)g.rooms.store(target)
  else if(slot)send('joinery',{id,slot,kind:'strip',rev})
  else send('expedition',{op:done?'salvage':'cancel',id,rev})
  if(pad.on)pad.rumble(.24,.14,90)
  s.pin=null;s.due=0
 }
}
