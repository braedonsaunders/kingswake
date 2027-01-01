// A skiff and her own folding house share a number for life. Once set down,
// the floor stays where the bolts went in even if the skiff goes miles away.
import {iceHeight,iceMargin,iceState} from './ice.js'
import {reserveAt} from './reserves.js'
import {fair,roadStops} from './winter.js'
const {abs,cos,sin,min,max,hypot}=Math
export const rigSpeed=(tier,towing)=>(towing?18+tier*2:33+tier*3)*.44704
export const needsIce=towing=>towing?.095:.045
export const towing=v=>!!v.hut&&!v.hut.bolted
export function towPlace(v){
 const yaw=v.yaw+(v.articulation||0)
 return {x:v.x-1.76*sin(v.yaw)-3.15*sin(yaw),z:v.z+1.76*cos(v.yaw)+3.15*cos(yaw),y:v.y,yaw}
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
 return h?.bolted&&q&&!q.ride&&abs(h.x-q.x)<1.4+pad&&abs(h.z-q.z)<1.8+pad&&abs(q.y-h.y)<2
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
 for(const x of [-1.46,0,1.46])for(const z of [-1.86,0,1.86]){
  if(reserveAt(at.x+x,at.z+z))return 'No bolts or fishing holes here.'
  if(iceMargin(chart,at.x+x,at.z+z)<.12)return 'Find thicker ice for all four bolts.'
 }
 if(chart.floor(at.x+.12,0,at.z-.53)>=-.45)return 'The bottom is too close for fishing.'
 for(const o of Object.values(land.vehicles)){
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
 const stop=4+u*1.12+u*u/(tow?7:10)
 const s=sin(v.yaw),c=cos(v.yaw),width=tow?1.4:.85
 let notice=''
 for(let d=0;d<stop;d+=1.25){
  const f=dir*(d+(dir<0&&tow?6.7:1.8))
  for(const side of [0,width,-width]){
   const x=v.x+s*f+c*side,z=v.z-c*f+s*side
   if(!chart.water(x,z))return 'Shore · '+Math.ceil(d)+' m'
   const m=iceMargin(chart,x,z)
   if(!notice&&side===0){
    const kind=iceGoing(x,z,m)
    if(kind!=='clear')notice=({drift:'Snow drift',ridge:'Ridge',slush:'Slush'})[kind]+(d>2?' · '+Math.ceil(d)+' m':'')
   }
   if(m<needsIce(tow))return (m<0?'Open lead':'Thin ice')+(dir<0?' behind':' ahead')+' · '+Math.ceil(d)+' m'
  }
 }
 return notice
}
export function sailStep(world,s,c,dt,wind){
 const v=world.land.vehicles[s.id],tow=towing(v),t=world.sky.time,h=min(.1,dt)
 s.knock=s.bump=0
 if(v.hauled||v.haulingUntil>t){s.u=s.w=s.r=s.pull=s.roll=0;return s}
 const go=c.go||0,turn=c.turn||0,back=go<0,brake=c.brake||back&&s.u>.18
 const angle=wind.yaw-s.yaw,run=cos(angle),speed=abs(s.u)
 const surface=iceGoing(s.x,s.z,iceMargin(world.chart,s.x,s.z))
 const slush=surface==='slush',ridged=surface==='ridge',drift=surface==='drift'
 if(ridged&&s.surface!=='ridge'){
  s.bump=min(1,speed*.084)
  s.u*=.78
 }
 s.surface=surface
 s.pitch+=((ridged?.045:drift?.017:0)*min(1,speed*.2)-s.pitch)*min(1,h*10)
 const pull=min(1,wind.speed/10)*max(0,(run+.35)/1.35)**.65
 const target=brake?0:back?-1.25:max(0,go)*max(1.6,rigSpeed(v.tier,tow)*pull*(slush?.52:drift?.64:1))
 const rate=brake?(tow?3.6:5.2):back?2:target>s.u?(tow?1.65:2.8)*(.4+.6*pull):.65+max(0,-run)*2+(slush?2:drift?3:0)
 s.u+=max(-rate*h,min(rate*h,target-s.u))
 s.pull=brake?0:max(0,go)
 s.steer+=(turn*.55-s.steer)*min(1,h*7)
 s.r=s.steer*min(2.2,12/(speed+1))*(s.u<0?-1:1)
 s.w+=(s.r*speed*-.18-(s.w||0))*min(1,h*4)
 s.skid=min(1,abs(s.w)*.45+(brake?speed*.04:0))
 s.roll+=(.052*sin(angle)*s.pull-.012*s.r*speed-s.roll)*min(1,h*5)
 const yaw=s.yaw+s.r*h,x=s.x+(sin(yaw)*s.u+cos(yaw)*s.w)*h,z=s.z+(-cos(yaw)*s.u+sin(yaw)*s.w)*h
 const bend=tow?max(-.72,min(.72,(s.articulation||0)*(1-h*speed/3.15)-s.r*h)):0
 const a={x,y:s.y,z,yaw,articulation:bend}
 for(const o of tow?[a,towPlace(a)]:[a]){
  if(!world.chart.water(o.x,o.z)||world.parked?.some(p=>hypot(o.x-p.x,o.z-p.z)<(o===a?1.05:1.7)+p.radius)){
   s.knock=speed;s.material='wall';s.u=s.r=s.w=0;return s
  }
 }
 Object.assign(s,a)
 return s
}
