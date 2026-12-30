import {Vector3} from 'three'
import {placeNames} from './crewLayout.js'
import {moving} from './wonders/motion.js'
import {whereabouts,mates,apart,aboard,crewDistance} from '../shared/crewmates.js'
import './crewTags.css'
// A name over everybody who is sailing with you, wherever on the lake they are.
// Close by it is only the name. Far away it says how far.
const {hypot,min,max,exp,atan2}=Math
export function stackEdgeTags(items,vh=720,gap=8,lo=56,hi=vh-56){
 if(!items.length)return []
 const total=items.reduce((s,o)=>s+o.h,0)+gap*(items.length-1)
 let y=max(lo,min(vh*.42-total/2,hi-total))
 return items.map(o=>{const at=y;y+=o.h+gap;return at})
}
function leftBand(vh){
 let lo=56,hi=vh-56
 const q=document.getElementById('quest')
 if(q&&!q.hidden){const r=q.getBoundingClientRect();if(r.height>0&&r.bottom<vh*.45)lo=max(lo,r.bottom+12)}
 const l=document.getElementById('landfall')
 if(l&&!l.hidden&&l.classList.contains('on')){
  const r=l.getBoundingClientRect()
  if(r.height>0){
   if(l.classList.contains('aside'))hi=min(hi,r.top-10)
   else if(l.classList.contains('helm')&&r.bottom<vh*.55)lo=max(lo,r.bottom+12)
  }
 }
 const p=document.getElementById('party')
 if(p&&p.childElementCount){const r=p.getBoundingClientRect();if(r.height>0)hi=min(hi,r.top-10)}
 const c=document.getElementById('company')
 if(c&&!c.hidden&&(c.classList.contains('open')||c.querySelector('.lines p:not(.old)'))){
  const r=c.getBoundingClientRect();if(r.height>0)hi=min(hi,r.top-10)
 }
 return [lo,hi]
}
export function crewTags(g){
 const box=document.createElement('div'),tags=new Map(),v=new Vector3(),look=new Vector3();box.id='crew-tags';document.querySelector('#hud').before(box)
 let bandAt=-1,band=[56,664]
 // place: where somebody is in the world now being drawn, or nothing.
 function update(dt,camera,paths){
  const show=['play','nav','fly'].includes(g.mode)&&!g.clean&&!(g.scope?.k>.05),keep=new Set(),edge={left:[],right:[]},seenTags=[]
  box.hidden=!show
  if(show){
   camera.getWorldDirection(look)
   for(const o of mates(g)){
    const air=paths?.get(o.id),at=air||(o.doing?.track&&moving(o,g.w.time,g.w))||whereabouts(o);if(!at)continue
    // On the same deck the name hangs over their head, close to.
    let deck=null;if(g.mode==='nav'&&at.ship&&o.ship.id===g.p.ship?.id&&aboard(g.p)){deck=g.deckSpot?.(o.id);if(!deck)continue}
    keep.add(o.id)
    let t=tags.get(o.id)
    if(!t){const el=document.createElement('div');el.innerHTML='<b></b><small></small>';box.append(el);tags.set(o.id,t={el,name:el.firstChild,far:el.lastChild,x:at.x,y:at.y,z:at.z,said:'',h:0})}
    const to=deck||at,jump=air||deck||hypot(at.x-t.x,at.z-t.z)>60,k=jump?1:1-exp(-dt*14);t.x+=(to.x-t.x)*k;t.y+=(to.y-t.y)*k;t.z+=(to.z-t.z)*k
    const d=hypot(t.x-camera.position.x,t.z-camera.position.z,air||g.p.soar?t.y-camera.position.y:0)
    v.set(t.x,t.y+(air?2.16:deck?2.02:at.ship?min(20,9+d*.01):(o.travel?.swim||['sleep'].includes(o.doing?.k)?.95:o.doing?.k==='sit'?1.62:2.12)+min(1.2,d*.006)),t.z).project(camera)
    // Out of the picture, the name waits at the edge they are beyond.
    const inFront=air?look.x*(t.x-camera.position.x)+look.y*(t.y-camera.position.y)+look.z*(t.z-camera.position.z)>0:v.z<1
    const seen=inFront&&Math.abs(v.x)<.97&&Math.abs(v.y)<1.02
    const side=seen?0:look.x*(t.z-camera.position.z)-look.z*(t.x-camera.position.x)>0?1:-1
    const cls=(seen?'':side>0?'right':'left')+(o.down?' down':'')+(air&&seen?(d>300?' high distant':' high'):'')
    if(t.el.className!==cls){t.el.className=cls;t.h=0}
    const op=deck?(seen&&d>1.1?.9:0):seen&&d<2||!seen&&d<4?0:d<400?1:.82
    t.el.style.opacity=op
    const range=crewDistance(g.p,o)??d
    const far=air?Math.round(t.y)+' m up'+(range<14?'':' · '+apart(range)):o.down?(range<14?'Down':'Down · '+apart(range))+' · '+Math.max(0,Math.ceil(o.down.until-g.w.time))+' s':range<14||deck?'':apart(range),said=o.name+'|'+far
    if(said!==t.said){t.said=said;t.name.textContent=o.name;t.far.textContent=far;t.h=0}
    if(seen&&op>0){
     if(!t.h){t.h=t.el.offsetHeight;t.w=t.el.offsetWidth}
     seenTags.push({t,id:o.id,w:t.w,h:t.h,x:(1+v.x)*innerWidth*.5,y:(1-max(-.7,v.y))*innerHeight*.5})
    }else if(op>0){
     edge[side>0?'right':'left'].push({t,side,down:!!o.down,h:t.h||(t.h=t.el.offsetHeight)||(far?40:24)})
    }
   }
   const vh=typeof innerHeight==='number'&&innerHeight>0?innerHeight:720
   for(const {t,left,top} of placeNames(seenTags,innerWidth,vh))t.el.style.transform=`translate(${left.toFixed(1)}px,${top.toFixed(1)}px)`
   if(edge.left.length){
    const now=typeof performance!=='undefined'?performance.now():0
    if(bandAt<0||now-bandAt>120){bandAt=now;band=leftBand(vh)}
   }
   for(const [list,lo,hi] of [[edge.left,band[0],band[1]],[edge.right,72,vh-72]]){
    if(!list.length)continue
    list.sort((a,b)=>(b.down?1:0)-(a.down?1:0))
    const ys=stackEdgeTags(list,vh,8,lo,hi)
    for(let i=0;i<list.length;i++){
     const {t,side}=list[i]
     t.el.style.transform=`translate(${side>0?100:0}vw,${ys[i].toFixed(1)}px) translate(${side>0?-100:0}%,0)`
    }
   }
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
