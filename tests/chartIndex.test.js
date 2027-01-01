import {test} from 'node:test'
import assert from 'node:assert/strict'
import {matches,market,upperBank,crew,spoils} from '../src/chartIndex.js'
import {ports} from '../shared/harbors.js'
import {camps} from '../shared/marches.js'
import {current,ledges,kettles} from '../shared/chaudiere.js'
import {sells} from '../shared/market.js'

const west=ports.find(o=>o.id==='west')
const lake=()=>({p:{id:5},players:[],w:{province:{encounters:{}}}})

test('a question about sailcloth points to sellers, nearest first',()=>{
 const g=lake(),rows=matches(g,ports,west,'sailcloth')
 assert.equal(rows[0].key,'h.west')
 assert.deepEqual(rows.map(o=>o.key).sort(),ports.filter(o=>sells(o.id,'cloth')).map(o=>'h.'+o.id).sort())
 assert.match(market('west',g.p),/Sells .*Cloth/)
})

test('a French River fall leads to the upper bank, out of the current and above the first ledge',()=>{
 const g=lake(),rows=matches(g,ports,west,'French River fall')
 assert.equal(rows.length,1)
 assert.equal(rows[0].key,'p.chaudiererapids')
 assert(matches(g,ports,west,'CHAUDIERE').some(o=>o.key===rows[0].key))
 assert.equal(current(upperBank.x,upperBank.z),null)
 assert((upperBank.z-kettles.z-upperBank.x+kettles.x)*Math.SQRT1_2<ledges[0][0])
})

test('a camp that is cleared but still has supplies stays in the list until they are taken',()=>{
 const g=lake(),camp=camps[0],state=g.w.province.encounters[camp.id]={cleared:true}
 const find=()=>matches(g,ports,camp,'camp').find(o=>o.key==='a.'+camp.id)
 assert.match(spoils(camp,state),/silver/)
 assert.match(find().detail,/Unguarded · \d+ silver/)
 assert(matches(g,ports,camp,'camp').every(o=>o.key.startsWith('a.')))
 state.looted=true
 assert.equal(find(),undefined)
 assert.equal(spoils(camp,state),'')
})

test('a friend’s mark follows their player id from land to the helm',()=>{
 const g=lake(),o={id:9,name:'Iris',travel:{x:4,z:9}}
 g.players=[g.p,o]
 assert.deepEqual(crew(g).map(o=>o.id),[9])
 const q=matches(g,ports,west,'iris')[0]
 assert.equal(q.key,'f.9')
 o.travel=null;o.ship={active:true,x:45,z:70}
 const [other]=crew(g)
 assert.equal(other.track,'mate')
 assert.equal(other.key,q.key)
 assert.equal(other.x,45)
 g.players.pop()
 assert.equal(crew(g).length,0)
})

test('the chart ranks a settlement by its people and its roofs',async()=>{
 const {settlementRank,settlements,bySettlement}=await import('../src/chartSettlements.js')
 assert.equal(bySettlement.get('h.crown').rank,5)
 assert.equal(bySettlement.get('h.west').rank,4)
 assert.equal(settlementRank(13,10),3)
 assert.equal(settlementRank(4,3),2)
 assert.equal(settlementRank(1,1),1)
 assert.equal(settlements.length,bySettlement.size)
})
