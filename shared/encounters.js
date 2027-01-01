import {timeToHatch} from './wingHunts.js'
import {daylightSpan,sinceDawn,seasonAt} from './season.js'
// A company spends the balance of its most tired member. The clock belongs
// to the traveller, even after leaving a ship or parting from the others.
import {reserveAt} from './reserves.js'
import {shoreKind} from './shore.js'
import {fogAt} from './fog.js'
import {bearingIce} from './ice.js'
import {isNight} from './talk.js'
import {travelling} from './wayfarers.js'

const near=(q,p,d)=>Math.abs(p.x-q.x)<d&&(p.x-q.x)**2+(p.z-q.z)**2<d*d
export const harbourPeace=330
export function refuge(world,q,water=false){
 const v=world?.w?.province
 if(v?.holds?.some(h=>near(q,h,400)))return true
 if(v?.builds?.some(b=>(b.kind==='cottage'||b.kind==='harbour'||b.kind==='claim')&&near(q,b,400)))return true
 if(world?.atlas?.ports?.some(h=>near(q,h,water?harbourPeace:95)))return true
 return !!reserveAt(q.x,q.z)
}
export function inReeds(chart,q){
 if(!chart?.country||!chart.water(q.x,q.z))return false
 const y=chart.height(q.x,q.z)
 if(y>-.42||y< -3.6||bearingIce(chart,q.x,q.z))return false
 for(const [u,v] of [[0,0],[22,0],[-22,0],[0,22],[0,-22],[39,39],[39,-39],[-39,39],[-39,-39]]){
  if(shoreKind(chart.country,q.x+u,q.z+v)===3)return true
 }
 return false
}
export function denSeason(chart,a,t,w){
 if(a.gift==='hatchwing')return timeToHatch(w||{time:t})
 if(a.dawn)return sinceDawn(t,daylightSpan(seasonAt(w||{time:t}).cold))<330
 if(a.dusk){
  const span=daylightSpan(seasonAt(w||{time:t}).cold)
  return sinceDawn(t,span)>span-40
 }
 if(a.water)return !bearingIce(chart,a.x,a.z)
 if(a.fog)return isNight(t)&&fogAt(t,a.x,a.z).inside>.42
 if(a.rare)return isNight(t)&&Math.floor(t/2400)%3===0
 return !a.dark||t%2400>1200&&t%2400<2280
}
export const roadMeeting=(j,t,v,eyes)=>eyes.some(p=>near(v,p,270))&&travelling(j,t,v)&&!reserveAt(v.x,v.z)
export const forming=(q,people,outer=2350,inner=1750)=>people.some(p=>near(q,p.travel||p.ship,outer))&&!people.some(p=>near(q,p.travel||p.ship,inner))
export const restAfter=90
export function balance(record,t){
 return Math.min(100,record.left+Math.max(0,t-record.at)*.5)
}
