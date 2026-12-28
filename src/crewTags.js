import {Vector3} from 'three'
import {whereabouts,mates,apart,aboard} from '../shared/crewmates.js'
import './crewTags.css'
// A name over everybody who is sailing with you, wherever on the lake they are.
// Close by it is only the name. Far away it says how far.
const {hypot,min,max,exp,atan2}=Math
export function crewTags(g){
 const box=document.createElement('div'),tags=new Map(),v=new Vector3(),look=new Vector3();box.id='crew-tags';document.querySelector('#hud').before(box)
 // place: where somebody is in the world now being drawn, or nothing.
 function update(dt,camera,place=whereabouts){
  const show=['play','nav','fly'].includes(g.mode)&&!g.clean&&!(g.scope?.k>.05),keep=new Set()
  box.hidden=!show
  if(show)for(const o of mates(g)){
   const at=place(o);if(!at)continue
   // On the same deck the name hangs over their head, close to.
   let deck=null;if(at.ship&&o.ship.id===g.p.ship?.id&&aboard(g.p)){deck=g.deckSpot?.(o.id);if(!deck)continue}
   keep.add(o.id)
   let t=tags.get(o.id)
   if(!t){const el=document.createElement('div');el.innerHTML='<b></b><small></small>';box.append(el);tags.set(o.id,t={el,name:el.firstChild,far:el.lastChild,x:at.x,y:at.y,z:at.z,said:''})}
   const to=deck||at,jump=deck||hypot(at.x-t.x,at.z-t.z)>60,k=jump?1:1-exp(-dt*14);t.x+=(to.x-t.x)*k;t.y+=(to.y-t.y)*k;t.z+=(to.z-t.z)*k
   const d=hypot(t.x-camera.position.x,t.z-camera.position.z)
   v.set(t.x,t.y+(deck?2.02:at.ship?min(20,9+d*.01):(o.travel?.swim||['sleep'].includes(o.doing?.k)?.95:o.doing?.k==='sit'?1.62:2.12)+min(1.2,d*.006)),t.z).project(camera)
   // Out of the picture, the name waits at the edge they are beyond.
   const seen=v.z<1&&Math.abs(v.x)<.97&&Math.abs(v.y)<1.02
   if(!seen){
    camera.getWorldDirection(look);const cross=look.x*(t.z-camera.position.z)-look.z*(t.x-camera.position.x)
    v.x=cross>0?1:-1;v.y=.12
   }
   t.el.className=(seen?'':v.x>0?'right':'left')+(o.down?' down':'')
   t.el.style.transform=`translate(${((v.x+1)*50).toFixed(3)}vw,${((1-max(-.7,min(.86,v.y)))*50).toFixed(3)}vh) translate(${seen?-50:v.x>0?-100:0}%,-100%)`
   t.el.style.opacity=deck?(seen&&d>1.1?.9:0):seen&&d<2||!seen&&d<4?0:d<400?1:.82
   const far=o.down?(d<14?'Down':'Down · '+apart(d))+' · '+Math.max(0,Math.ceil(o.down.until-g.w.time))+' s':d<14||deck?'':apart(d),said=o.name+'|'+far
   if(said!==t.said){t.said=said;t.name.textContent=o.name;t.far.textContent=far}
  }
  for(const [id,t] of tags)if(!keep.has(id)&&show){t.el.remove();tags.delete(id)}
 }
 return {update,dispose(){box.remove();tags.clear()}}
}
// The same people on the strip of compass at the top. yaw in radians.
export function crewBearings(g,q,span=.79){
 return mates(g).map(o=>{const at=whereabouts(o);if(!at||hypot(at.x-q.x,at.z-q.z)<8)return ''
  const a=atan2(at.x-q.x,q.z-at.z)-q.yaw,d=atan2(Math.sin(a),Math.cos(a))*180/Math.PI
  return `<b class="mate" style="left:${max(9,min(91,50+d*span))}%">◆</b>`}).join('')
}
