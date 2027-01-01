import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {World} from './sailors.js'
import {district} from '../shared/streets.js'
import {shores} from '../shared/harbors.js'
import {atOffice,watchDesk,bribePrice,sentence} from '../shared/justice.js'
import {house} from '../shared/driftingHouse.js'
import {siteById,markAt} from '../shared/sites.js'
import {recordOffence,tickReputation} from '../server/reputation.js'
import {join} from '../server/orders.js'
import {receipt,hearing} from '../src/watchBook.js'

function papers(stars=3){
 const game=new World(),p=game.add('one','Tern'),{w}=game
 w.time=720;p.jobs.done['elm.chain']=1;p.gold=70;p.tool='hands'
 const d=district(game.atlas,shores.west)
 const t=recordOffence(game,p,'west','piracy',21,stars)
 const slip=receipt(p.justice)
 const submit=op=>game.action(p,{type:'justice',op,receipt:true,...slip})
 return {game,p,w,t,slip,submit,d}
}
test('the office can take one bribe, but no coin from a stale receipt',()=>{
 const {game,p,t,slip,submit,d}=papers()
 Object.assign(p.travel,d.npc.find(n=>n.role==='court'))
 assert.ok(atOffice(p.travel,d))
 submit('bribe');submit('bribe')
 assert.equal(p.gold,70-bribePrice(slip))
 assert.equal(t.fine,0)
 game.w.time+=3
 recordOffence(game,p,'west','piracy',21,3)
 const gold=p.gold
 for(const op of ['bribe','pay','surrender','deed'])submit(op)
 assert.equal(p.gold,gold);assert.equal(t.fine,21);assert.equal(p.justice.level,3)
})
test('in the office a life buys a pardon, a promise alone buys nothing',()=>{
 const {p,t,submit,d}=papers()
 Object.assign(p.travel,d.npc.find(n=>n.role==='court'))
 submit('deed');assert.equal(t.fine,21)
 t.word=true;t.witness='crew'
 submit('deed')
 assert.equal(p.gold,70);assert.equal(t.fine,0)
 assert.equal(p.justice.how,'deed');assert.ok(!t.witness)
})
test('a friend can lift the pin after a voluntary sentence without paying twice',()=>{
 const {game,p,t,submit,d}=papers(),mate=game.add('two','Iris')
 Object.assign(p.travel,d.npc.find(n=>n.role==='court'))
 submit('surrender')
 assert.equal(p.justice.duration,sentence(3))
 assert.ok(p.justice.boards);assert.equal(t.fine,0)
 const cost=mate.gold
 Object.assign(mate.travel,d.boards)
 game.action(mate,{type:'justice',op:'free',id:p.id,until:p.justice.until})
 assert.ok(!p.justice.boards)
 assert.equal(mate.gold,cost);assert.equal(p.gold,70)
})
function hem(w,p){
 const s=siteById.get(house),m=s.marks.find(m=>m.personId==='hem')
 const q=markAt(s,m,w.time,w)
 Object.assign(p.travel,q)
}
for(const stars of [3,6])test('Hem checks the deck, membership and the '+stars+'-star page in daylight',()=>{
 const {game,w,p,t,submit}=papers(stars)
 hem(w,p)
 tickReputation(game)
 submit('shroud')
 assert.ok(!t.alias&&t.fine)
 join(game,p,'redwake')
 p.travel.x+=20
 submit('shroud')
 assert.ok(!t.alias&&t.fine)
 hem(w,p);submit('shroud')
 if(stars===6){assert.ok(t.alias);assert.equal(t.level,6);assert.equal(t.fine,21)}
 else assert.equal(t.fine,0)
})
test('six copies cannot be bribed away or pardoned at one counter',()=>{
 const {w,p,d,t,slip,submit}=papers(6)
 Object.assign(p.travel,watchDesk(d))
 t.word=true
 for(const op of ['bribe','deed','pay'])submit(op)
 assert.equal(t.fine,21);assert.equal(p.gold,70)
 const page=hearing({p,w},(text,id)=>id,slip,'office')
 assert.ok(!page.html.includes('hear-bribe')&&!page.html.includes('stamp-pay'))
 assert.ok(page.html.includes('hear-surrender'))
 w.time=1600
 p.justice.desk=watchDesk(d)
 const witness=()=>hearing({p,w,walker:p.travel},(text,id)=>id,slip,'deed').html
 assert.match(witness(),/stamp-burn/)
 p.travel.x+=10
 assert.doesNotMatch(witness(),/stamp-burn/)
 assert.match(witness(),/Still Water watch post/)
})

const crew=['Tern','Iris'].map(name=>({key:name.toLowerCase(),name}))
test('the rescued hands sign only their skipper’s page at Ashen Spit',()=>{
 const game=buildStart(starts.get('harbour-office'),crew),[a,b]=game.active.values()
 const d=district(game.atlas,shores.ash)
 assert.ok(atOffice(a.travel,d))
 assert.ok(!b.justice?.fine)
 const start=receipt(a.justice),book=JSON.stringify(a.justice.towns)
 for(const step of ['bribe','deed','surrender','office']){
  const card=hearing({w:game.w,p:a,walker:a.travel,townAt:()=>d},(text,id)=>id,start,step)
  assert.match(card.html,/hear-|stamp-/)
  if(step==='deed')assert.match(card.html,/rescued hands/)
  assert.equal(JSON.stringify(a.justice.towns),book)
 }
 assert.equal(a.justice.towns.ash.witness,'crew')
 for(let i=0;i<180;i++)game.tick()
 assert.equal(a.justice.level,3)
 assert.ok(!a.justice.boards)
 assert.ok(a.justice.hearing)
 Object.assign(a.travel,d.spawn)
 for(let i=0;i<5;i++)game.tick()
 assert.ok(!a.justice.hearing)
})
test('a box aboard the moving barge clears only the name that was offered',()=>{
 const from=buildStart(starts.get('empty-box'),crew)
 const game=new World(JSON.parse(JSON.stringify(from.save())))
 const [a,b]=crew.map(o=>game.add(o.key,o.name))
 for(let i=0;i<115;i++)game.tick()
 assert.equal(a.travel.rideSite?.id,house)
 assert.equal(a.justice.level,0)
 game.action(a,{type:'justice',op:'shroud',...receipt(a.justice,'west')})
 assert.equal(a.justice.towns.west.fine,0)
 assert.equal(b.justice.towns.west.fine,24)
})
