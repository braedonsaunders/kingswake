// The monsters of open water. Nobody marks them on a chart. A ship out over
// their water may meet one, sees the signs first, and may always turn away.
// What they are shaped like is worked out here from the lake's clock, so the
// server cuts the same arm that the page draws.
import {hulls} from './navy.js'
import {ports,shores} from './harbors.js'
import {isNight} from './talk.js'
import {weatherAt} from './skies.js'
import {places} from './gazetteer.js'
import {toShip,toWorld} from './galleyDeck.js'

const {min,max,hypot}=Math
const clamp01=t=>max(0,min(1,t))
export const ease=t=>{t=clamp01(t);return t*t*(3-2*t)}

export const monsters={
 kraken:{name:'Deep-Maw Kraken',under:'Something very large is under the keel.',
  rumour:['A deckhand','“Over the deep water between here and Iron Island the gulls all get up at once. If they do, and the water lies down, put your helm over. Don’t wait to see why.”'],
  page:'It lies on the bottom of the deep water between Narrow Port and Iron Island, and comes up under a ship. The gulls leave first. Then the water goes flat. Turn away then and it lets you go. Arms come over the rail to strike the deck and to wrap the mast. Cut them with a blade or an axe, or sweep them with the bow gun. When arms are lost it lifts its head. That is the time for a broadside.',
  goods:{krakenink:6},part:['frame','krakenplate'],gift:'tidegrip',heard:'elm'},
}
// One meeting for so many metres sailed over their water, so that a fast passage
// counts for as much as slow sailing. It comes out at one in two or three
// evenings for a captain who trades across the middle of the lake.
export const often=21000,rest=5400,firstWater=40000,sighting=30
// By the soundings, as a captain reads them on the gauge. The lake is shoal:
// four metres is open water, eight is a deep.
export const shoal=3,open=4
const iron=places.find(q=>q.name==='Iron Island'),narrow=shores.elm
const along=(a,b,x,z)=>{const u=b.x-a.x,v=b.z-a.z,t=clamp01(((x-a.x)*u+(z-a.z)*v)/(u*u+v*v));return hypot(x-a.x-u*t,z-a.z-v*t)}
export const nearTown=(x,z,d=1200)=>ports.some(q=>hypot(q.x-x,q.z-z)<d)
// Which monster's water this is, and how deep in it.
function zoneAt(chart,x,z,time){
 if(nearTown(x,z))return null
 const d=chart.sounding(x,z)
 if(d>=open&&along(narrow,iron,x,z)<3400&&hypot(x-narrow.x,z-narrow.z)>2400)return {kind:'kraken',weight:d>=8?3:1}
 for(const [kind,q] of Object.entries(monsters)){
  const weight=q.zone?.(chart,x,z,time,d)
  if(weight)return {kind,weight}
 }
 return null
}
// Worse after dark and in a blow.
export const likely=(chart,time,x,z)=>{
 const q=zoneAt(chart,x,z,time)
 return q&&{kind:q.kind,weight:q.weight*(isNight(time)?1.7:1)*(1+.8*weatherAt(time,x,z).storm)}
}
// Health goes by the size of the hull that fights, never by anybody's level.
export const hullSize=s=>hulls[s.hull]?.hp||100
export const krakenHealth=(s,n=1)=>Math.round(max(1700,min(6900,800+hullSize(s)*8.6))*(1+.6*(n-1)))
export const armHealth=s=>Math.round(70+hullSize(s)*.12)
export {toShip,toWorld}
