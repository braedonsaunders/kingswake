import {lotAt,wardAt} from './lots.js'
import {lotPlan,lotLocal,lotBase,lotWorld} from './lotPlan.js'
import {prices} from './keepers.js'

// A deed buys a permanent bed in a lived-in house. The household and its
// routines stay. File the doorstep so the chart works before its sheet arrives.
export function deedAt(chart,q){
 if(!q||q.deck||q.ride||q.row||q.swim)return
 const l=lotAt(q.x,q.z)
 if(!l||!(l.kind==='house'||l.kind==='row')||!lotPlan(l).enter)return
 const {x,z}=lotLocal(l,q.x,q.z),inside=l.d/2-z
 if(Math.abs(x)>1.2||inside<.25||inside>2.2||Math.abs(q.y-lotBase(chart,l))>.6)return
 const area=wardAt(l.x,l.z)?.name
 return {id:l.id,name:(area||'Country')+' · '+(l.kind==='row'?'Row house':'Cottage'),
  price:prices.bed*(8+3*l.tier+l.floors),...lotWorld(l,0,l.d/2+.65)}
}
