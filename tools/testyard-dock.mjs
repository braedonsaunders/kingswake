// For an offline copy of the owner's Mac test lake only. No live server hook.
// Continue the player's existing decking at the same height into two fairways.
import {build} from '../server/flotilla.js'
import {harbourOf,mooring} from '../shared/harbours.js'
import {fitsPier} from '../shared/flotilla.js'
import {footing} from '../shared/foundation.js'
import {hulls} from '../shared/navy.js'
import {plans} from '../shared/rules.js'
import {works} from '../shared/works.js'

const south=['mackinaw','swift','alligator','heron','gunscow','scow','trader']
const east=['schooner','barge','brig','packet','crown','longbarge','frigate']
export function testDock(world,p){
 const {atlas,w}=world,v=w.province
 const home=v.holds.find(h=>h.owner===p.id&&h.name==='Bear Landing')
 if(!home||p.name!=='Wayfarer')throw Error('Only Wayfarer at Bear Landing')
 const existing=v.builds.filter(b=>b.yardDock)
 if(existing.length){
  if(existing.filter(b=>b.finger).length!==Object.keys(hulls).length)throw Error('Partial dock')
  return existing
 }
 const start=v.builds.find(b=>b.id===30&&b.kind==='deck'&&b.done&&b.owner===p.id)
 if(!start||Math.hypot(start.x+19627,start.z+760.5)>.05)throw Error('The original walk has changed')
 const row=[]
 const add=(kind,x,z,info)=>{
  const b={id:++w.serial,kind,x:start.x+x,z:start.z+z,y:start.y,r:0,done:true,owner:p.id,yardDock:true,...info}
  if(v.builds.some(o=>Math.hypot(o.x-b.x,o.z-b.z)<2.98))throw Error('Occupied at '+x+', '+z)
  if(kind==='deck'){
   const base=footing({...b,datum:b.y},atlas,plans.deck)
   b.posts=base.posts;b.cost=base.cost
  }else b.cost=works.harbour.cost
  b.paid={...b.cost};b.count=b.total=Object.values(b.cost).reduce((n,x)=>n+x,0)
  v.builds.push(b);row.push(b)
  return b
 }
 const deck=(x,z)=>add('deck',x,z,{trestle:true,tied:true,rise:0})
 for(let z=3;z<51;z+=3)deck(0,z)
 for(let x=-99;x<=75;x+=3)deck(x,51)
 for(let z=-66;z<51;z+=3)deck(75,z)
 const park=(key,x,z,r)=>{
  const b=add('harbour',x,z,{r,finger:true,jetty:1.5,span:40,way:r?-1:1})
  const port=harbourOf(v,b)
  if(!port)throw Error(key+' outside Bear Landing')
  const s=build(p,{hull:key,name:hulls[key].name},port)
  if(!fitsPier(atlas,port,s))throw Error(key+' needs deeper water')
  Object.assign(s,mooring(port,s,atlas),{yardHull:true})
  p.ships.push(s)
  const own=p.own||p.ship
  if(!own.owned.includes(key))own.owned.push(key)
  if(!own.known.includes(port.id))own.known.push(port.id)
 }
 south.forEach((key,i)=>park(key,-99+18*i,65.5,1))
 east.forEach((key,i)=>park(key,89.5,-66+18*i,0))
 return row
}
