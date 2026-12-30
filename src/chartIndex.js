import {settlements,bySettlement} from './chartSettlements.js'
import {cities} from '../shared/cities/blocks.js'
import {places,kinds} from '../shared/gazetteer.js'
import {trades,wares,wareKeys,sells,harbourNotes} from '../shared/market.js'
import {camps} from '../shared/marches.js'
import {factions} from '../shared/factions.js'
import {takings} from '../shared/outlaws.js'
import {campStrength} from '../shared/campLife.js'
import {mates,whereabouts} from '../shared/crewmates.js'
import {riverPoint,sectionAt} from '../shared/chaudiere.js'
import {privateIce} from './iceHulls.js'

// The pilot's mark is on the bank above the first shelf. The name
// in the gazetteer belongs in the middle of the chute.
export const upperBank={...riverPoint(-56,sectionAt(-56).lo-6),key:'bank',zoom:90,name:'Above Chaudière Rapids',kindName:'French River',text:'Leave the water here. Follow the bank south-west on foot to see the kettle holes.'}

const town=cities.find(q=>q.id==='deux'),shop=town?.lots.find(q=>q.use==='sail')
export function sailmaker(){
 if(!shop?.mark?.when())return
 const sale=shop.mark.talk.nodes.first.choices.find(o=>o.give?.cloth)
 return {...shop.f,key:'sail',zoom:90,name:shop.mark.label,kindName:town.name+' · Sailmaker',text:'A length of sailcloth costs '+sale.cost.gold+' crowns. The mark is at the shop door.'}
}

const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()
const offers=new Map()
function goods(id){
 if(!offers.has(id))offers.set(id,wareKeys.filter(k=>sells(id,k)))
 return offers.get(id)
}
const names=keys=>keys.map(k=>wares[k].name).join(', ')
export function market(id,p){
 if(!trades[id])return ''
 const log=harbourNotes(p,id),cloth=log?.offers.find(o=>o.k==='cloth')
 return 'Sells '+names(trades[id][0])+'. Wants '+names(trades[id][1])+'.'+(cloth?.n?' Cloth was '+cloth.n+' crowns a crate on day '+(log.day+1)+'.':'')
}

export function spoils(c,state,short=false){
 if(state?.looted||state?.retired)return ''
 const {goods,marks}=c.size==null?{goods:c.reward,marks:6+c.rank*3}:takings(c,state?.round)
 const pay=marks+(goods.gold||0)+' crowns'
 if(short)return pay
 return [pay,...Object.keys(goods).filter(k=>k!=='gold').map(k=>goods[k]+' '+(wares[k]?.name||k).toLowerCase())].join(' · ')
}

export function crew(g){
 const list=[]
 for(const o of mates(g)){
  const at=whereabouts(o)
  if(!at||at.ship&&privateIce(g))continue
  list.push({key:'f.'+o.id,track:'mate',id:o.id,x:at.x,z:at.z,name:o.name,kindName:o.air?'In flight':at.ship?at.yard?'In the yard':'Afloat':o.travel.row?'In a skiff':o.travel.swim?'Swimming':'On foot',text:'A waypoint follows this player while they are on the lake.'})
 }
 return list
}

// Keep the original gazetteer in regional order. A question about
// supplies or a destination gets the nearest answers first.
export function matches(g,ports,from,query){
 const term=fold(query),words=term.split(' '),rows=[]
 function add(o,key,detail,tags,rank=0){
  // The four quick choices are categories. Campbell’s Point
  // happens to start with “camp”, but there is no raid there.
  const haystack=fold(['camp','market','falls','crew'].includes(term)?tags:o.name+' '+tags)
  if(words.every(w=>haystack.includes(w)))rows.push({key,rank,name:o.name,x:o.x,z:o.z,detail,d:Math.hypot(o.x-from.x,o.z-from.z)})
 }
 const shop=sailmaker()
 if(shop)add(shop,shop.key,shop.kindName,'market sailcloth '+shop.kindName)
 for(const p of ports){
  const item=bySettlement.get('h.'+p.id)
  if(!trades[p.id]){
   if(item)add(p,item.key,item.kind,item.kind,item.rank)
   continue
  }
  const sold=goods(p.id),what=sold.filter(k=>words.some(w=>fold(wares[k].name+(k==='cloth'?' sailcloth':'')).includes(w)))
  const kind=item?.kind||'Town'
  add(p,'h.'+p.id,kind+' · Sells '+names(what.length?what.slice(0,3):trades[p.id][0]),kind+' market '+names(sold)+(sold.includes('cloth')?' sailcloth':''),item?.rank)
 }
 for(const {q,port,key,rank,kind} of settlements){
  if(port||['market','camp','falls','crew'].includes(term))continue
  add(q,key,kind,kind,rank)
 }
 for(const q of places){
  const river=q.id==='chaudiererapids'
  add(q,'p.'+q.id,river?'French River · Rapids':kinds[q.kind],kinds[q.kind]+(river?' French River':''))
 }
 for(const c of camps){
  const state=g.w.province?.encounters?.[c.id]
  if(state?.retired||state?.looted)continue
  const company=factions[state?.garrison||c.faction]
  const detail=(state?.cleared?'Unguarded':campStrength(c))+' · '+spoils(c,state,true)
  add(c,'a.'+c.id,detail,'camp '+campStrength(c)+' '+(company?.name||''))
 }
 for(const o of crew(g))add(o,o.key,o.kindName,'friend crew player')
 // A cargo search still wants the nearest seller, including a shop
 // door. A settlement search wants the largest place of that name.
 const supply=term==='market'||term==='sailcloth'||wareKeys.some(k=>term===fold(wares[k].name))
 return rows.sort((a,b)=>(supply?0:b.rank-a.rank)||a.d-b.d)
}
