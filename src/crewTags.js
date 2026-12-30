import {Vector3} from 'three'
import {moving} from './wonders/motion.js'
import {whereabouts,mates,apart,aboard,crewDistance} from '../shared/crewmates.js'
import {absent,workerKey} from '../shared/citizens.js'
import {manages} from '../shared/stores.js'
import {factions} from '../shared/factions.js'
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
// The town already knows which figures are actually outside. Use their
// drawn feet, including sidesteps and steps up onto a deck.
function muster(g,eye,list){
 let fighting=false
 const close=p=>hypot(p.x-eye.x,p.z-eye.z)<=45
 for(const h of g.w.province?.holds||[]){
  const call=g.hearths?.[h.id]?.call
  if(call?.k!=='raid'||call.st!=='war'&&!call.withdrawing||!manages(h,g.p)||hypot(eye.x-h.x,eye.z-h.z)>150)continue
  fighting=true
  const live=g.holds?.live.get(h.id);if(!live)continue
  for(const [id,f] of live.folk){
   const q=f.q
   if(!f.seen||!q||q.kid||q.st||q.in||!close(f))continue
   const duty=call.militia?.includes(id)||q.militia?'Militia':'Townsperson'
   const low=q.a==='dazed'
   list.push({id:workerKey(h.id,id),name:q.n,duty:low?duty+' · Down':duty,feet:f,low})
  }
  const at=live.archer?.group.position
  if(call.aid&&at&&close(at)&&!absent(g.w,'aid.'+h.id))list.push({id:'aid.'+h.id,name:factions[call.aid.faction].name,duty:'Ally',feet:at})
 }
 if(!fighting)return false
 const ship=g.p.ship,hull=ship&&g.drawnHull?.(ship.id)
 if(hull?.visible&&hypot(ship.x-eye.x,ship.z-eye.z)<90){
  let n=0
  for(const hand of hull.children)if(hand.name==='settler'){
   const id='crew.'+ship.id+'.'+n++
   if(!hand.visible||absent(g.w,id))continue
   const feet=hand.getWorldPosition(new Vector3())
   if(close(feet))list.push({id,name:'Hand '+n,duty:'Crew',feet})
  }
 }
 for(let i=0;i<list.length;i++){
  const o=list[i]
  if(!o.feet&&ship&&o.ship?.id===ship.id)list[i]={...o,shipmate:true}
 }
 return true
}
// An attacker crossing in front of a wounded neighbour must never
// appear to be wearing that neighbour's name. Smoke stays transparent.
function attackers(g,camera,v){
 const bounds=[]
 for(const e of g.w.province.enemies||[]){
  if(!e.group?.startsWith?.('raid:')||e.hp<=0)continue
  const at=g.actorOf?.(e.id)?.group.position||e,d=hypot(at.x-camera.position.x,at.z-camera.position.z)
  if(d>45)continue
  v.copy(at).project(camera)
  if(v.z>=1)continue
  const bottom=(1-v.y)*innerHeight*.5
  v.set(at.x,at.y+(e.boss?2.45:2),at.z).project(camera)
  const x=(1+v.x)*innerWidth*.5,top=(1-v.y)*innerHeight*.5
  bounds.push({x,top,bottom,d,r:(bottom-top)*.11})
 }
 return bounds
}
export function crewTags(g){
 const box=document.createElement('div'),tags=new Map(),v=new Vector3(),look=new Vector3();box.id='crew-tags';document.querySelector('#hud').before(box)
 let bandAt=-1,band=[56,664]
 // place: where somebody is in the world now being drawn, or nothing.
 function update(dt,camera,paths){
  const show=['play','nav','fly'].includes(g.mode)&&!g.clean&&!(g.scope?.k>.05),keep=new Set(),edge={left:[],right:[]}
  box.hidden=!show
  if(show){
   camera.getWorldDirection(look)
   const list=mates(g),placed=[]
   const foes=muster(g,camera.position,list)&&attackers(g,camera,v)
   for(const o of list){
    const air=paths?.get(o.id),at=o.feet||air||(o.doing?.track&&moving(o,g.w.time,g.w))||whereabouts(o);if(!at)continue
    // On the same deck the name hangs over their head, close to.
    let deck=null;if(g.mode==='nav'&&at.ship&&o.ship.id===g.p.ship?.id&&aboard(g.p)){deck=g.deckSpot?.(o.id);if(!deck)continue}
    keep.add(o.id)
    let t=tags.get(o.id)
    if(!t){const el=document.createElement('div');el.innerHTML='<b></b><small></small>';box.append(el);tags.set(o.id,t={el,name:el.firstChild,far:el.lastChild,x:at.x,y:at.y,z:at.z,said:'',h:0})}
    const to=deck||at,jump=o.feet||air||deck||hypot(at.x-t.x,at.z-t.z)>60,k=jump?1:1-exp(-dt*14);t.x+=(to.x-t.x)*k;t.y+=(to.y-t.y)*k;t.z+=(to.z-t.z)*k
    const d=hypot(t.x-camera.position.x,t.z-camera.position.z,air||g.p.soar?t.y-camera.position.y:0)
    v.set(t.x,t.y+(o.feet?o.low?.85:2.04+min(1.2,d*.025):air?2.16:deck?2.02:at.ship?min(20,9+d*.01):(o.travel?.swim||['sleep'].includes(o.doing?.k)?.95:o.doing?.k==='sit'?1.62:2.12)+min(1.2,d*.006)),t.z).project(camera)
    // Out of the picture, the name waits at the edge they are beyond.
    const inFront=air?look.x*(t.x-camera.position.x)+look.y*(t.y-camera.position.y)+look.z*(t.z-camera.position.z)>0:v.z<1
    const seen=inFront&&Math.abs(v.x)<.97&&Math.abs(v.y)<1.02
    if(o.feet&&!seen){keep.delete(o.id);continue}
    const side=seen?0:look.x*(t.z-camera.position.z)-look.z*(t.x-camera.position.x)>0?1:-1
    const cls=o.feet?'defender':(seen?'':side>0?'right':'left')+(o.down?' down':'')+(air&&seen?(d>300?' high distant':' high'):'')
    if(t.el.className!==cls){t.el.className=cls;t.h=0}
    const op=o.feet?min(1,max(0,(45-d)/4)):deck?(seen&&d>1.1?.9:0):seen&&d<2||!seen&&d<4?0:d<400?1:.82
    t.el.style.opacity=op
    const range=o.feet?d:crewDistance(g.p,o)??d
    const duty=o.duty||(o.shipmate&&seen&&!o.down&&d<45?'Crew':'')
    const far=duty||(air?Math.round(t.y)+' m up'+(range<14?'':' · '+apart(range)):o.down?(range<14?'Down':'Down · '+apart(range))+' · '+Math.max(0,Math.ceil(o.down.until-g.w.time))+' s':range<14||deck?'':apart(range)),said=o.name+'|'+far
    if(said!==t.said){t.said=said;t.name.textContent=o.name;t.far.textContent=far;t.h=0}
    if(seen){
     if(o.feet){
      const x=(1+v.x)*innerWidth*.5,head=(1-v.y)*innerHeight*.5
      if(foes.some(e=>e.d<d&&Math.abs(e.x-x)<e.r&&head+21>e.top&&head<e.bottom)){
       keep.delete(o.id);continue
      }
      let y=head,pin=x<70?0:x>innerWidth-70?100:50
      // At close quarters put the name beside the nearer shoulder.
      // Lifting it above a tall hat can put it half a screen away.
      for(const e of foes)if(e.d<d&&Math.abs(e.x-x)<e.r+68&&head>e.top-20&&head-34<e.bottom){
       if(head-e.top<24)y=min(y,e.top-20)
       else pin=e.x>x?100:0
      }
      const centre=x+(50-pin)*1.25
      // Keep names apart in a tight knot. The little tick stays over its owner.
      for(let i=0;i<placed.length;i++){
       const p=placed[i]
       if(Math.abs(centre-p.x)<132&&Math.abs(y-p.y)<35){y=p.y-36;i=-1}
      }
      y=max(40,y)
      placed.push({x:centre,y})
      t.el.style.setProperty('--pin',pin+'%')
      t.el.style.setProperty('--lift',Math.round(head-y)+'px')
      t.el.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px) translate(-${pin}%,-100%)`
      continue
     }
     const top=air&&v.y>.60&&Math.abs(v.x)<.32
     const x=top?(v.x<0?-110:10):-50,y=top?min(.61,v.y):min(.86,v.y)
     t.el.style.transform=`translate(${((v.x+1)*50).toFixed(3)}vw,${((1-max(-.7,y))*50).toFixed(3)}vh) translate(${x}%,-100%)`
    }else if(op>0){
     edge[side>0?'right':'left'].push({t,side,down:!!o.down,h:t.h||(t.h=t.el.offsetHeight)||(far?40:24)})
    }
   }
   const vh=typeof innerHeight==='number'&&innerHeight>0?innerHeight:720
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
