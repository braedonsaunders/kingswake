import {falseLight,targetOf,prizeShot,seaPrizes} from '../shared/seaPrizes.js'
import {settlementBearings,settlementBadge} from './chartSettlements.js'
import {gunAt,silent} from '../shared/harbourBattery.js'
import {fort,emplacements,across,inland} from '../shared/islandFort.js'
import {privateIce} from './iceHulls.js'
import {dateOn} from './seasonView.js'
import {adrift} from '../shared/treasure.js'
import {givesIn} from '../shared/galleys.js'
import * as T from 'three'
import {trainedGun} from '../shared/hullDeck.js'
import {muzzle,gunAt as gunStation,specs,range,clamp,wrap,pi,bearing,solution,grapple,boardable,pursuer,offset} from '../shared/navy.js'
import {degrees,distanceLabel} from './navyChart.js'

const gold='#ffda93',red='#ff9369',cream='#fff5e1',cyan='#8de7db'
const v=new T.Vector3()
const xy=(o,h,camera)=>{
 v.set(o.x,h,o.z).project(camera)
 return {x:(v.x+1)*innerWidth/2,y:(1-v.y)*innerHeight/2,visible:v.z<1&&v.z>0}
}
// Pin the six work orders to their actual deck stations as the ship turns.
// Split labels between the two rails in projected order to keep leaders apart.
export function showPins(panel,ship,h,camera){
 const {L,B,H,masts}=h,[station,top]=masts.reduce((a,b)=>a[1]>b[1]?a:b,[0,H])
 const side=Math.sin(ship.rotation.y-camera.rotation.y)>0?-1:1
 const spots={
  rig:[0,top*.7,L*station],deck:ship.userData.deckPin||muzzle(h,'deck',side>0?1:0),battery:[side*B*.52,H+.64,gunStation(h,Math.floor(h.guns/2))],
  hold:ship.userData.holdPin||[0,H+.25,0],frame:[side*B*.41,H*.49,-L*.25],stern:[0,H*1.32+(H>2.08?2.2:1.4),L*.499]
 }
 const w=innerWidth,hh=innerHeight,rail=panel.parentNode.getBoundingClientRect().left
 const base=panel.nextElementSibling.getBoundingClientRect().top-20
 const points=Array.from(panel.children,button=>{
  ship.localToWorld(v.set(...spots[button.dataset.nav.split('/')[1]])).project(camera)
  const x=(v.x+1)*w/2,y=(1-v.y)*hh/2
  button.hidden=v.z>=1||x<rail+4||x>w-4||y<50||y>base+30
  return {button,x,y}
 }).filter(p=>!p.button.hidden).sort((a,b)=>a.x-b.x)
 const cut=Math.ceil(points.length/2)
 for(const sign of [-1,1]){
  const list=(sign<0?points.slice(0,cut):points.slice(cut)).sort((a,b)=>a.y-b.y)
  let prev=48
  list.forEach(({button,x,y},i)=>{
   const center=clamp(x+sign*clamp((w-rail)*.165,90,199),rail+68,w-68)
   const height=clamp(y+(i-1)*44,prev+43,base-(list.length-1-i)*43)
   const dx=x-center,dy=y-height
   button.style.transform='translate('+Math.round(center)+'px,'+Math.round(height)+'px)'
   const line=button.firstElementChild
   line.style.width=Math.hypot(dx,dy)+'px'
   line.style.transform='rotate('+Math.atan2(dy,dx)+'rad)'
   prev=height
  })
 }
}
export function targetAt(camera,s,mouse,enemies,game){
 const ray=new T.Raycaster()
 ray.setFromCamera({x:2*mouse.x/innerWidth-1,y:1-2*mouse.y/innerHeight},camera)
 const end=ray.ray.at(clamp(-ray.ray.origin.y/Math.min(-.005,ray.ray.direction.y),4,450),new T.Vector3())
 const point={x:end.x,z:end.z}
 let pick=null,best=Infinity
 for(const q of enemies){
  const h=specs(q)
  const p=xy(q,h.H*2,camera)
  const d=Math.hypot(mouse.x-p.x,mouse.y-p.y)
  const r=clamp(h.L*innerHeight/(range(q,s)+20)*.5,36,118)
  if(p.visible&&d<r&&d<best){pick=q;best=d}
 }
 const float=game?.w?.fleet&&prizeShot(game.w.fleet,s,game.w.time)
 if(float&&!float.hull){
  const p=xy(float,1,camera),d=Math.hypot(mouse.x-p.x,mouse.y-p.y)
  if(p.visible&&d<42&&d<best){pick=null;best=d;point.x=float.x;point.z=float.z}
 }
 if(game)for(const port of game.shore.ports){
  if(range(port,s)>480||silent(game.w.fleet.batteries?.[port.id],game.w.time))continue
  const q=gunAt(game.shore,port)
  if(!q)continue
  const p=xy(q,q.y+1.3,camera),d=Math.hypot(mouse.x-p.x,mouse.y-p.y)
  if(p.visible&&d<Math.max(10,2*innerHeight/range(s,q))&&d<best){pick=null;best=d;point.x=q.x;point.z=q.z}
 }
 // A sight on the parapet meets the water well beyond the island.
 if(game&&range(s,fort)<410&&!game.w.province.encounters?.[fort.id]?.cleared){
  const state=game.w.fleet.havens?.[fort.id]
  for(const [i,q]of emplacements.entries()){
   if(!(state?.guns?.[i]>0))continue
   const p=xy(q,4.6,camera),d=Math.hypot(mouse.x-p.x,mouse.y-p.y)
   if(p.visible&&d<Math.max(10,4*innerHeight/range(s,q))&&d<best){pick=null;best=d;point.x=q.x;point.z=q.z}
  }
  if(state?.chain>0&&best===Infinity){
   const a=ray.ray.origin,t=(-49-inland(a.x,a.z))/(inland(end.x,end.z)-inland(a.x,a.z))
   const x=a.x+(end.x-a.x)*t,z=a.z+(end.z-a.z)*t
   if(t>0&&Math.abs(a.y*(1-t)-.2)<.9&&Math.abs(across(x,z)+6)<38){point.x=x;point.z=z}
  }
 }
 if(game&&specs(s).deck==='bolt')for(const e of game.w.province?.enemies||[]){
  if(e.hp<=0||e.shadow?.key!=='S:'+s.id)continue
  const p=xy(e,e.y+1,camera)
  if(p.visible&&Math.hypot(mouse.x-p.x,mouse.y-p.y)<68)return {point:{x:e.x,z:e.z,y:e.y+1},pick:null}
 }
 return {point,pick}
}
export function lead(s,enemy,bank){
 const h=specs(s),weapon=bank==='deck'?h.gun:h.shot
 const origin=trainedGun(s,h,bank,bank==='deck'?0:(h.guns-1)*.5,enemy)
 let p=enemy
 for(let i=0;i<3;i++){
  // Aim the middle shot of a rolling broadside. The midpoint bearing
  // accounts for both a turning hull and the leeway as its stern slides.
  const t=range(origin,p)/weapon.v+(bank==='deck'?0:(h.guns-1)*.0375)
  const yaw=enemy.yaw+enemy.turn*t*.5
  p=offset({...enemy,yaw},enemy.sway*t,-enemy.speed*t)
 }
 return p
}
let crewLine,crewAt=0
export function sight(canvas,camera,s,game,mouse,focus,view,labels){
 const c=canvas.getContext('2d'),w=innerWidth,h=innerHeight,pixel=Math.min(1.5,devicePixelRatio)
 if(canvas.width!==Math.floor(w*pixel)||canvas.height!==Math.floor(h*pixel)){canvas.width=w*pixel;canvas.height=h*pixel}
 c.setTransform(pixel,0,0,pixel,0,0);c.clearRect(0,0,w,h)
 c.lineCap='round'
 const line=(x,y,u,v,col,width=1)=>{
  c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
 }
 const label=(str,x,y,col=cream,size=15)=>{
  c.font='500 '+size+'px "Barlow Condensed"';c.textAlign='center';c.lineWidth=3
  c.strokeStyle='#051319cd';c.strokeText(str,x,y);c.fillStyle=col;c.fillText(str,x,y)
 }
 const circle=(x,y,r,col,stroke=false)=>{
  c.beginPath();c.arc(x,y,r,0,2*pi);c.strokeStyle=c.fillStyle=col
  if(stroke){c.lineWidth=1.3;c.stroke()}else c.fill()
 }
 const diamond=(x,y,col)=>{
  c.save();c.translate(x,y);c.rotate(pi/4);c.fillStyle=col;c.fillRect(-4,-4,8,8);c.restore()
 }
 const scale=w<1420?Math.min(w*.118,206):Math.min(w*.146,206),mid=w/2,top=43
 const bg=c.createLinearGradient(mid-scale-36,0,mid+scale+36,0)
 bg.addColorStop(0,'#04101300');bg.addColorStop(.5,'#041013cc');bg.addColorStop(1,'#04101300')
 c.fillStyle=bg;c.fillRect(mid-scale-36,9,scale*2+72,49)
 line(mid-scale,top,mid+scale,top,'#eacd9cbd')
 for(let i=0;i<72;i++){
  const x=mid+wrap(i*pi/36-view)/1.42*scale
  if(Math.abs(x-mid)>scale)continue
  line(x,top,x,top-(i%3?3:7),cream)
  if(!(i%9))label(['N','NE','E','SE','S','SW','W','NW'][i/9],x,31,i===0?gold:cream,16)
 }
 const bow=mid+clamp(wrap(s.yaw-view)/1.42,-1,1)*scale
 line(bow-6,top+10,bow,top+1,cyan,2.5)
 line(bow+6,top+10,bow,top+1,cyan,2.5)
 // Looking elsewhere, a helmsman wants to be told which way she points.
 if(Math.abs(bow-mid)>34)label('Bow',bow,top+23,cyan,14)
 settlementBearings(s,view,(a,rank)=>{
  if(Math.abs(a)>.09)settlementBadge(c,mid+a*scale/1.42,top,4+rank,rank,false,gold)
 },game.w)
 diamond(mid,top,gold)
 label(degrees(view),mid,top+19,gold)
 label(dateOn(game.w),mid,top+38,cream,15)
 // A nameplate stands clear of the ship it belongs to, and of the other plates.
 const plates=[]
 if(crewLine===undefined||game.clock-crewAt>.5){crewAt=game.clock;crewLine=['nv-crew','race'].flatMap(id=>{const r=document.getElementById(id)?.getBoundingClientRect();return r?.width&&r.height&&(id!=='race'||document.getElementById(id).classList.contains('on'))?[{x:r.x+r.width/2,y:r.y+r.height/2+10,w:r.width/2,sign:1}]:[]})}
 plates.push(...crewLine||[])
 const edges=[],hunter=pursuer(s,game.w.fleet.enemies)
 game.hunterInView=null
 const marker=(q,y,col,text,extra)=>{
  const dx=wrap(bearing(s,q)-view)
  const p=xy(q,y,camera)
  if(Math.abs(dx)>1.42||!p.visible||p.x<12||p.x>w-12||p.y>h-12){
   const side=Math.sign(dx),x=side<0?22:w-22
   let y=h*(col===red?.34:col===gold?.44:.52)
   // One under another, each with a name to it.
   while(edges.some(e=>e.side===side&&Math.abs(e.y-y)<46))y+=8
   edges.push({side,y})
   for(const j of [-1,1])line(x,y,x-side*10,y+j*7,col,3)
   if(q===hunter)return
   const [who,far=distanceLabel(range(q,s))]=text.split('  ·  ')
   label(who,x-side*(20+who.length*3.4),y,col,15)
   label(far,x-side*(20+far.length*3.4),y+16,cream,14)
   return
  }
  const inset=Math.min(w*.38,Math.max(extra?56:0,text.length*3.9+8))
  p.x=clamp(p.x,inset,w-inset)
  // A close rival can have its masthead above the camera. Keep its
  // name and health below the compass, on the bearing of the hull.
  const lift=extra?15:0
  const floor=Math.abs(p.x-mid)<scale+inset?(focus.course?.length?136:116):110
  p.y=Math.max(p.y,floor+lift)
  // A plate is the name and the bar under it. A move for one neighbour
  // can cross another plate, so every free row is tried.
  const start=p.y-lift,step=36
  let up
  // If several ships are on one bearing, try a second column before
  // putting their names down among the sails.
  const free=(x,y)=>x>=inset&&x<=w-inset&&y>=floor&&y<=h-25&&!plates.some(r=>Math.abs(r.x-x)<r.w+inset&&Math.abs(y-r.y)<step)
  const mast=p.x
  if(extra)for(const dx of [0,2*inset+10,-2*inset-10]){
   for(let y=start;y>=floor;y-=step)if(free(mast+dx,y)){p.x=mast+dx;up=y;break}
   if(up!==undefined)break
  }
  if(up===undefined)for(let i=0;i<=plates.length*2+2;i++){
   const y=start+Math.ceil(i/2)*(i%2?-step:step)
   if(free(mast,y)){up=y;break}
  }
  if(up===undefined)return diamond(p.x,p.y,col)
  if(q===hunter)game.hunterInView={id:q.id,at:game.clock}
  plates.push({x:p.x,y:up,w:inset})
  if(p.x!==mast)line(mast,p.y,p.x+Math.sign(mast-p.x)*50,up,col,1)
  else if(up<start-8)line(p.x,up+lift+6,p.x,p.y-8,col,1)
  else if(up>start+8)line(p.x,p.y+8,p.x,up-24,col,1)
  if(!extra)diamond(p.x,p.y,col)
  label(text,p.x,up-12,col,17)
  if(extra)extra(p.x,up)
 }
 const f=game.w.fleet
 const sounding=s.sounding?.until>game.w.time&&!privateIce(game)
 if(sounding){
  if(s.sounding.at)marker(s.sounding.at,.58,cyan,'Open track')
  for(const o of f.enemies)if((o.iced||o.hunt==='ox'&&o.unlit)&&range(s,o)<740)marker(o,1.5,cyan,'Hull under ice')
 }
 if(s.birdUntil>game.w.time)for(const o of f.enemies)if(o.hp>0&&range(s,o)<1900&&!o.unlit&&!o.iced)marker(o,20,cyan,'Lookout · '+o.name+' · '+distanceLabel(range(s,o)))
 const wakes=s.wakesUntil>game.w.time&&!privateIce(game)
 if(wakes){
  for(const q of Object.values(game.w.province.tracks||{}))if(q.den&&q.hp>0&&q.y<=0&&range(s,q)<740)marker(q,.38,cyan,'Under the wake  ·  '+distanceLabel(range(s,q)))
  for(const q of f.enemies)if(q.speed>1&&range(s,q)<740){
   // The outline catches light in the fog, but a false lamp leaves no track.
   const stern=specs(q).L*.49
   for(const side of [-1,1])for(let j=0;j<6;j++){
    const d=4*j
    const a=xy(offset(q,side*(2+d*.26),stern+d),.38,camera)
    const b=xy(offset(q,side*(2.68+d*.26),stern+d+2.6),.38,camera)
    if(a.visible&&b.visible)line(a.x,a.y,b.x,b.y,cyan,2)
   }
  }
 }
 const {shoal,reading}=s.spotted||{}
 if(reading)marker(reading,1,reading.least<.8?gold:cyan,(reading.least<.8?'Shoal':'Deep water')+'  ·  '+distanceLabel(range(s,reading)))
 // The helmsman can turn into a new shoal while a sounding is still up.
 if(shoal&&(!reading||reading.least>=.8||range(shoal,reading)>35))marker(shoal,1,gold,'Shallow water  ·  '+distanceLabel(range(s,shoal)))
 if(!privateIce(game))for(const e of f.enemies){
  if(e.hp<=0)continue
  const eh=specs(e)
  const d=range(s,e)
  diamond(mid+clamp(wrap(bearing(s,e)-view)/1.42,-1,1)*scale,top,red)
  if(!e.lock&&d<250&&boardable(e)){
   // Project the boarding distance on the water. Start a new arc
   // whenever the circle goes behind the camera.
   c.save();c.beginPath();let join=false
   for(let i=0;i<=96;i++){
    const a=i*pi/48,p=xy({x:e.x+grapple*Math.sin(a),z:e.z+grapple*Math.cos(a)},.32,camera)
    if(p.visible){if(join)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y)}
    join=p.visible
   }
   c.strokeStyle=d<=grapple?cyan:gold;c.lineWidth=2.4;c.setLineDash([10,6]);c.stroke();c.restore()
  }
  const t=game.w.time,wake=wakes
  if(wake&&d<740&&e.speed>1)marker(offset(e,0,eh.L*.5+5),.4,cyan,'Wake  ·  '+distanceLabel(d))
  if(e.ruse?.hands?.includes(s.id)&&!e.ruse.broken&&d<620){
   const q=e.ruse,night=e.hunt==='night',{at,open,remaining}=targetOf(f,e,t)
   if(e.hunt==='ox'&&e.unlit){
    if(e.aimAt>t)for(const a of q.bubbles||[])if(a.id===s.id)marker(a,.4,red,'Horns · '+remaining+' s')
    continue
   }
   if(e.hunt==='bellows'&&e.aimAt>t)for(const spot of q.falls||[])if(spot.id===s.id)marker(spot,.5,red,'Mortar · '+remaining+' s')
   if(e.hunt==='match')for(const o of q.fires)if(range(o,s)<60)marker(o,1.2,red,'Pitch')
   if(night){
    for(const a of q.fires)if(range(s,a)<85)marker(a,1.4,red,'Burning oil')
    if(!open&&!wake){
     for(let i=0;i<3;i++)marker(falseLight(e,t,i),3,gold,'Lantern')
     marker(e,4,gold,'Lantern')
     continue
    }
   }
   const hint=seaPrizes[e.hunt].ship?targetOf(f,e,t).text:night?q.stage===1?q.left?'Fire float':'Last cage':!q.left?'Bell rope':e.pale?'The Pale Lantern':'Wick’s Lantern':
    q.stage===1&&!q.left?'Hatches':!q.stage&&!q.left?'Pincer’s key':at.name
   if(open&&(!q.left||q.scored[s.id]!==q.pass)){
    marker(at,at.hull?12:2,gold,hint+'  ·  '+remaining+' s')
    if(at===e)continue
   }
  }
  if(e.ruse?.lead){
   const lead=f.enemies.find(o=>o.id===e.ruse.lead)
   if(lead?.ruse?.hands?.includes(s.id)&&lead.ruse.openUntil>t&&targetOf(f,lead,t).at===e&&(!lead.ruse.left||lead.ruse.scored[s.id]!==lead.ruse.pass))continue
  }
  const spotted=s.spotted?.ship===e.id
  marker(e,(eh.masts[0]?.[1]??2)+2,spotted?cyan:red,e.name,(x,y)=>{
   line(x-48,y,x+48,y,'#081114',7);line(x-48,y,x-48+96*Math.min(1,e.hp/eh.hp),y,red,4)
  })
  if(focus.showArc&&focus.pick===e){
   const bank=focus.bank,aim=solution(s,bank,e),p=xy(e,eh.H,camera)
   const ok=d<=aim.max
   const wait=Math.ceil(s.ready[bank]-game.w.time)
   const col=!ok?red:wait>0?cream:gold
   if(p.visible){
    for(const a of [-1,1]){
     const gap=clamp(.45*eh.L*h/(d+25),25,108),x=p.x+a*gap
     line(x,p.y-8,x,p.y+8,col,2)
     for(const b of [-1,1])line(x,p.y+b*8,x-a*5,p.y+b*14,col,2)
    }
   }
  }
 }
 // A galley somebody has been shooting at.
 for(const l of game.galleys?.list||[]){
  const b=game.w.province?.galley?.[l.s.id];if(!(b?.hurt>0)||!(b.mend>game.w.time)||l.d>900||l.at.port)continue
  marker(l.at,15,gold,l.s.name,(x,y)=>{
   const left=Math.max(0,1-b.hurt/givesIn);line(x-48,y,x+48,y,'#081114',7);if(left>.01)line(x-48,y,x-48+96*left,y,gold,4)
   if(b.white>game.w.time&&l.d<250)focus.surrender=true
  })
 }
 // Crew tags already follow a player at the helm. Only draw a separate
 // bearing for a ship the player has left behind.
 if(!privateIce(game))for(const p of game.players){
  if((p.travel||p.air)&&p.ship?.active&&p.ship.id===p.id&&p.id!==s.id&&range(s,p.ship)<1500)marker(p.ship,(p.ship.lift||0)+(specs(p.ship).masts[0]?.[1]??2)+1,cyan,p.ship.name+'  ·  '+distanceLabel(range(s,p.ship)))
 }
 for(const q of f.mines||[])if(range(s,q)<70)marker(q,1.8,gold,'Powder  ·  '+distanceLabel(range(s,q)))
 for(const q of f.wrecks)if(range(s,q)<440)marker(q,2.8,gold,'Salvage  ·  '+distanceLabel(range(s,q)))
 for(const q of game.w.province?.drift||[])if(range(s,q)<420)marker(q,3.4,gold,adrift[q.k].name+'  ·  '+distanceLabel(range(s,q)))
 const goal=focus.course===s.route&&s.route[0],freight=focus.freight,to=focus.berth||freight
 if(freight&&!s.pilotage){
  marker(to,focus.berth?3:9,cyan,freight.name+(focus.berth?' pier':' freight')+'  ·  '+distanceLabel(range(s,to)))
  diamond(mid+clamp(wrap(bearing(s,to)-view)/1.42,-1,1)*scale,top,cyan)
 }
 // One name for one place: a course that ends at the pin is called by the name of the pin.
 const pinned=game.p.waypoint||game.lakePin,same=goal&&pinned&&s.route.length<2&&range(goal,pinned)<Math.max(60,range(s,pinned)*.06)
 if(goal&&!same&&(!freight||range(goal,freight)>60))marker(goal,8,gold,(s.pilot?'Pilot':'Course')+'  ·  '+distanceLabel(range(s,goal)))
 const turn=focus.course?.[0]
 if(pinned&&turn){
  const b=bearing(s,turn)
  diamond(mid+clamp(wrap(b-view)/1.42,-1,1)*scale,top,gold)
  if(range(s,turn)>20)label('Steer '+degrees(b),mid,top+58,gold,16)
  if(!goal&&range(turn,pinned)>3&&range(s,turn)>20)marker(turn,10,gold,(focus.course.length>1?'Turn':'Landing')+'  ·  '+distanceLabel(range(s,turn)))
 }
 if(pinned&&(!turn||range(turn,pinned)<=3||range(s,turn)<=20)&&(game.p.waypoint||range(s,pinned)>90))marker(pinned,10,gold,pinned.name+'  ·  '+distanceLabel(range(s,pinned)))
 const lean=game.drift?.pull(s)
 if(lean&&range(s,lean)>260)marker(lean,14,'#8fdcff','✦')
 // Let a passing port introduce itself once as the helmsman looks
 // towards it. Orders, dangers and a chosen course keep their marks.
 const near=range(s,focus.port),angle=Math.abs(wrap(bearing(s,focus.port)-view))
 if(near>1100||angle>.65)canvas.portLook=null
 if(!goal&&!game.p.race&&focus.port!==freight&&near<1100&&near>65&&angle<.48){
  if(canvas.portLook!==focus.port.id){canvas.portLook=focus.port.id;canvas.portTime=game.clock}
  const t=game.clock-canvas.portTime
  if(t<4){
   c.save();c.globalAlpha=clamp(Math.min(t*3,4-t),0,1)*(angle<.12?1:.65)
   marker(focus.port,8,cyan,focus.port.name+'  ·  '+distanceLabel(near))
   c.restore()
  }
 }
 for(const l of labels){
  const p=xy(l,4+l.age*4,camera)
  if(p.visible){
   // Keep volley totals off the hull and its nameplate.
   const hit=f.enemies.find(e=>e.id===l.id)
   if(hit){
    const side=p.x<w*.5?1:-1
    p.x=clamp(p.x+side*clamp(specs(hit).L*h/(range(hit,s)+25),138,w*.34),60,w-60)
   }
   c.globalAlpha=clamp((1.35-l.age)*2,0,1)
   label('−'+l.damage+(l.hits>1?'  ·  '+l.hits+' hits':''),p.x,p.y,l.id===s.id?red:gold,24)
   c.globalAlpha=1
  }
 }
 // Struck home: a cross over the wound for a moment.
 for(const l of labels){
  if(l.id===s.id||l.age>.42)continue
  const p=xy(l,2.4,camera);if(!p.visible)continue
  const k=1-l.age/.42,r=9+12*(1-k)
  c.globalAlpha=k
  for(const i of [-1,1])for(const j of [-1,1])line(p.x+i*r*.45,p.y+j*r*.45,p.x+i*r,p.y+j*r,'#fff',3)
  c.globalAlpha=1
 }
 if(focus.showArc){
  const {bank,plan,load=1}=focus,deck=bank==='deck',ship=specs(s),{x,y}=mouse
  const empty=!deck&&s.ammo!=='round'&&!s.mag[s.ammo],braced=s.brace>7
  const col=empty||braced?red:load<1?'#a9cbd6':plan?.far||plan?.wide?red:plan?.good?'#ff7b3d':gold
  // Two arms round the middle fill as the bank loads, a tick for every gun.
  c.lineCap='butt'
  for(const f of [-1,1]){
   const R=30,mid2=f<0?pi:0,w=.82
   c.lineWidth=4;c.strokeStyle='#04101399';c.beginPath();c.arc(x,y,R,mid2-w,mid2+w);c.stroke()
   c.lineWidth=2.4;c.strokeStyle=col;c.beginPath();c.arc(x,y,R,mid2-w*load,mid2+w*load);c.stroke()
  }
  c.lineCap='round'
  circle(x,y,1.9,col)
  if(plan?.good&&load>=1&&!empty)for(const i of [-1,1])for(const j of [-1,1])line(x+i*9,y+j*9,x+i*15,y+j*15,col,2.2)
  const n=deck?1:ship.guns
  for(let i=0;i<n;i++)circle(x+(i-(n-1)/2)*9,y+42,2.6,i<n*load?col:'#ffffff40')
  // The gun and reload gauges already live below the reticle.
  focus.aimWarning=empty?'None left, round shot next':plan?.far?'Out of range':plan?.wide?'Bring her round':''
  if(plan?.distance&&(!hunter||focus.pick!==hunter))focus.aimRange=Math.round(plan.distance)+' m'
 }
}
