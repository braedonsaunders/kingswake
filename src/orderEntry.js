import {siteById,toLocal} from '../shared/sites.js'
import {rankOf} from '../shared/orders.js'
import {crossed} from '../shared/stillPool.js'
import {house} from '../shared/driftingHouse.js'

// Only the threshold on the way in. Talk, work and safety cues take precedence.
const doors=[
 ['low-water',0,5.4,3.3,()=> 'Low Water · The weighing house is under the awning'],
 ['second-bell',0,-26,8,()=> 'Second Bell · Ask Two Coats about the overturned boat'],
 ['still-pool',-14,-5.13,3.8,p=>crossed(p)?'Still Pool · Nim Rill keeps the wash':
  p.jobs?.open?.['tide.crossing']?'Follow the lamps back to the bronze hands':'Ask Benji at the Reef Salvagers about the pool']
]
export function orderEntry(p,q){
 if(q.swim||q.row||q.ride||q.aboard)return ''
 const deck=q.rideSite
 if(deck)return deck.id===house&&deck.lz>4&&deck.lz<10.9&&Math.abs(deck.lx)<3.4?
  'The Drifting House · Hem is beside the shrouds':''
 for(const [id,x,z,r,read] of doors){
  const site=siteById.get(id)
  if(!site||site.gone||Math.abs(site.x-q.x)>40||Math.abs(site.z-q.z)>40||Math.abs(site.y-q.y)>4)continue
  const at=toLocal(site,q.x,q.z)
  if(Math.hypot(at.x-x,at.z-z)>r)continue
  if(id==='low-water'&&!rankOf(p,'shoalwalkers'))return 'Low Water · For work, ask Tommy at Gander Island Fishery'
  if(id==='second-bell'&&p.jobs?.done?.['bell.coats'])return ''
  return read(p)
 }
 return ''
}

// The visitor has not yet triggered the hall's own entry card.
export function hallEntry(q,room){
 if(!room||q.swim||q.ride||q.row||q.aboard||Math.abs(q.y-room.lot.y)>2)return ''
 const {id}=room
 if(id!=='white'&&id!=='veil')return ''
 const {x,z}=room.local(q)
 if(Math.abs(x)>3||z<room.q.Z+1||z>room.q.Z+9)return ''
 return room.q.name+(id==='white'?' · Climb the steps and look back down':' · Float a candle in the pool')
}
