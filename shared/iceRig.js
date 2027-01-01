import {weatherAt} from './skies.js'
import {rigOf,rigs,rigSpeed} from './iceFleet.js'
// A skiff and her own folding house share a number for life. Once set down,
// the floor stays where the bolts went in even if the skiff goes miles away.
import {iceHeight,iceMargin,iceState} from './ice.js'
import {reserveAt} from './reserves.js'
import {fair,roadStops} from './winter.js'
const {abs,cos,sin,min,max,hypot}=Math
export {rigSpeed}
export const needsIce=(tow,r=rigs.runner)=>(tow?.095:.045)+(r.first-1)*.004
export const towing=v=>!!v.hut&&!v.hut.bolted
export function towPlace(v){
 const yaw=v.yaw+(v.articulation||0),r=rigOf(v)||rigs.runner,pin=r.half-.04,bar=r.hz+1.35
 return {x:v.x-pin*sin(v.yaw)-bar*sin(yaw),z:v.z+pin*cos(v.yaw)+bar*cos(yaw),y:v.y,yaw}
}
export function hutFloors(land){
 const list=[]
 for(const id in land?.vehicles){
  const h=land.vehicles[id].hut
  if(h?.bolted)list.push(h)
 }
 return list
}
export function insideHut(h,q,pad=0){
 return h?.bolted&&q&&!q.ride&&abs(h.x-q.x)<(h.hx||1.4)+pad&&abs(h.z-q.z)<(h.hz||1.8)+pad&&abs(q.y-h.y)<2
}
export function hutAt(land,q){
 for(const id in land?.vehicles){
  const h=land.vehicles[id].hut
  if(insideHut(h,q))return h
 }
}
export function fishingHole(chart,q){
 const h=hutAt(iceState(chart)?.waterfront,q)
 if(h)return {x:h.x+.12,z:h.z-.53}
}
// The fabric folds in towards the centre, leaving the door to the south.
// Store everything on the room's own grid while it is on its runners.
export function setHut(h,q){
 const x=q?Math.round(q.x*20)/20:0,z=q?Math.round(q.z*20)/20:0
 for(const f of h.furniture){
  f.x=Math.round((f.x+x-h.x)*20)/20
  f.z=Math.round((f.z+z-h.z)*20)/20
 }
 Object.assign(h,{x,z,y:iceHeight,bolted:!!q})
}
export function campError(chart,land,v,at){
 if(hypot(at.x-fair.x,at.z-fair.z)<60||!roadStops(at,26).next().done)return 'Leave the staked road and fair clear.'
 const {hx,hz}=rigOf(v)
 for(const x of [-hx-.1,0,hx+.1])for(const z of [-hz-.13,0,hz+.13]){
  if(reserveAt(at.x+x,at.z+z))return 'No bolts or fishing holes here.'
  if(iceMargin(chart,at.x+x,at.z+z)<.12)return 'Find thicker ice for all four bolts.'
 }
 if(chart.floor(at.x+.12,0,at.z-.53)>=-.45)return 'The bottom is too close for fishing.'
 for(const o of Object.values(land.vehicles)){
  if(o.carrier)continue
  const h=o!==v&&o.hut&&(o.hut.bolted?o.hut:towPlace(o))
  if(hypot(at.x-o.x,at.z-o.z)<4.2||h&&hypot(at.x-h.x,at.z-h.z)<5)return 'Leave room for the other runners.'
 }
 return ''
}
// One reading of the sheet for steering, sound, warning and the server. An
// open lane is never a shortcut, even with both runners on different plates.
// The shader uses the same two lake-space curves. A dark, wet apron lies
// against a lead. Farther out, snow collects along the lee side of a ridge.
function iceGoing(x,z,m){
 if(m<.16)return 'slush'
 const along=.021*x+.015*z,across=.044*z-.032*x
 const wave=sin(across+.54*sin(along*1.83)+.14*sin(.18*x))
 if(abs(wave)<.081&&sin(along)>.38)return 'ridge'
 if(abs(wave-.21)<.18&&sin(along)>.14)return 'drift'
 return 'clear'
}
export function runnerWarning(chart,v){
 const tow=towing(v),u=abs(v.v),dir=v.v<-.05?-1:1
 const r=rigOf(v),stop=4+u*1.12+u*u/(tow?7:2*r.brake)
 const s=sin(v.yaw),c=cos(v.yaw),width=tow&&!r.core?max(r.hx,r.blade):r.blade
 let notice=''
 for(let d=0;d<stop;d+=1.25){
  const f=dir*(d+(dir<0&&tow?r.half+2*r.hz+1.31:r.half))
  for(const side of [0,width,-width]){
   const x=v.x+s*f+c*side,z=v.z-c*f+s*side
   if(!chart.water(x,z))return 'Shore · '+Math.ceil(d)+' m'
   const m=iceMargin(chart,x,z)
   if(!notice&&side===0){
    const kind=iceGoing(x,z,m)
    if(kind!=='clear')notice=({drift:'Snow drift',ridge:'Ridge',slush:'Slush'})[kind]+(d>2?' · '+Math.ceil(d)+' m':'')
   }
   if(m<needsIce(tow,r))return (m<0?'Open lead':'Thin ice')+(dir<0?' behind':' ahead')+' · '+Math.ceil(d)+' m'
  }
 }
 return notice
}
export function sailStep(world,s,c,dt,wind){
 const v=world.land.vehicles[s.id],r=rigOf(v),cutter=v.kind==='cutter',reach=cutter||v.kind==='yacht',tow=towing(v),t=world.sky.time,h=min(.1,dt)
 s.knock=s.bump=0
 if(v.hauled||v.haulingUntil>t||v.rightAt>t){s.u=s.w=s.r=s.pull=s.roll=s.lift=s.hike=s.capsized=0;return s}
 if(s.capsized>t){s.u=s.w=s.r=s.pull=0;return s}
 const go=c.go||0,turn=c.turn||0,back=go<0,brake=c.brake||back&&s.u>.18
 const angle=wind.yaw-s.yaw,run=cos(angle),speed=abs(s.u)
 const surface=iceGoing(s.x,s.z,iceMargin(world.chart,s.x,s.z))
 const engine=r.engine,burning=r.core||v.fuel>0
 const slush=surface==='slush',ridged=!r.core&&surface==='ridge',drift=!engine&&surface==='drift'
 if(ridged&&s.surface!=='ridge'){
  s.bump=min(1,speed*.084)
  s.u*=.78
 }
 s.surface=surface
 s.pitch+=((ridged?.045:drift?.017:0)*min(1,speed*.2)-s.pitch)*min(1,h*10)
 const cross=sin(angle)
 const pull=engine?1:min(1,wind.speed/10)*(reach?min(1,abs(cross)+(cutter?.28:.56)*max(0,run))*min(1,max(0,(run+.65)*2)):max(0,(run+.35)/1.35)**.65)
 const gale=r.core?1:1-.22*weatherAt(t,s.x,s.z).storm
 const target=brake||engine&&!burning?0:back?-1.25:max(0,go)*max(1.6,rigSpeed(v.tier,tow)*gale*pull*(slush?(engine?.83:reach?.88:.52):drift?(cutter?.92:.64):1))
 const rate=brake?(tow?3.6:r.brake):back?2:target>s.u?(tow?1.65:engine?3.1:cutter?4.65:reach?3.4:2.8)*(.4+.6*pull):engine?1.6:.65+max(0,-run)*(cutter?5.5:2)+(slush?2:drift?3:0)
 s.u+=max(-rate*h,min(rate*h,target-s.u))
 s.pull=brake||engine&&!burning?0:engine?abs(go):max(0,go)
 s.steer+=(turn*.55-s.steer)*min(1,h*(cutter?13:7))
 s.r=s.steer*min(cutter?2.65:reach?1.85:2.2,(cutter?19:reach?14:12)/(speed+1))*(s.u<0?-1:1)
 // Load the outside blade to release the tail, unwind to bite again.
 const slip=cutter&&speed>7&&abs(s.steer)>.19
 const skid=slip?(drift?.79:.58):cutter?.094:.18
 s.w+=(s.r*speed*-skid-s.w)*min(1,h*(slip?2.7:cutter?8:4))
 s.skid=min(1,abs(s.w)*.45+(brake?speed*.04:0))
 // A gust lifts the weather shoe. Hiking out buys room for a puff,
 // but in a hard turn the skipper must ease the sheet.
 if(reach){
  const force=cross*s.pull*wind.speed*.1*(.27+.73*speed/(r.fast*.44704))-(cutter?.042:.06)*s.r*speed
  const hike=Math.sign(force)*min(1,max(0,(abs(force)-.44)*2.2))
  s.hike=((s.hike||0)-hike)*Math.exp(-h*(cutter?5:3))+hike
  const pressure=force-(cutter?.24:.19)*s.hike
  const lift=-Math.sign(pressure)*min(.56,max(0,abs(pressure)-.54)*.81)
  s.roll+=(lift-s.roll)*(1-Math.exp(-h*4))
  s.lift=abs(s.roll)
  if(s.lift>.4&&!s.capsized)s.capsized=t+4
  if(s.capsized&&s.capsized<=t)s.capsized=0
 }else s.roll+=((engine?0:.052*cross*s.pull)-.012*s.r*speed-s.roll)*min(1,h*5)
 const yaw=s.yaw+s.r*h,x=s.x+(sin(yaw)*s.u+cos(yaw)*s.w)*h,z=s.z+(-cos(yaw)*s.u+sin(yaw)*s.w)*h
 const bend=tow?max(-.72,min(.72,(s.articulation||0)*(1-h*speed/(r.hz+1.35))-s.r*h)):0
 const a={kind:v.kind,x,y:s.y,z,yaw,articulation:bend}
 for(const o of tow?[a,towPlace(a)]:[a]){
  if(!world.chart.water(o.x,o.z)||world.parked?.some(p=>hypot(o.x-p.x,o.z-p.z)<(o===a?r.width+.15:(r.core?1.5:r.hx)+.3)+p.radius)){
   s.knock=speed;s.material='wall';s.u=s.r=s.w=0;return s
  }
 }
 Object.assign(s,a)
 return s
}
