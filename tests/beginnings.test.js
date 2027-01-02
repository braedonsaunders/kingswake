import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {World} from './sailors.js'
import {readSave} from '../server/readSave.js'
import {suggestions,offered,nearCut,draft,about} from '../shared/beginnings.js'
import {trees,attributes,attr,rank,level,points,perk,discover,validGrowth,opening,effect,
 maxHealth,maxStamina,hardy,reel,rally} from '../shared/growth.js'
import {will} from '../shared/will.js'

const lake=()=>{
 const world=new World(),p=world.add('one','One')
 world.w.shanty={phase:'after',at:0}
 p.jobs.open={};p.jobs.done={'shanty.morning':1}
 return {world,p,send:a=>world.action(p,{type:'growth',...a})}
}
const answer=s=>({op:'begin',majors:s.majors,give:s.give})

test('the three ready answers each give fifteen points and ten skills that the server takes',()=>{
 for(const s of suggestions){
  assert.equal(Object.values(s.give).reduce((a,b)=>a+b,0),opening.points,s.id)
  assert.equal(new Set(s.majors).size,opening.majors,s.id)
  assert.ok(Object.values(s.give).every(n=>n<=opening.most))
  const {p,send}=lake()
  send(answer(s))
  assert.deepEqual(p.growth.majors,s.majors,s.id)
  assert.ok(validGrowth(p))
 }
 for(const t of trees)assert.ok(about[t.id],t.id+' has a line')
})

test('a chosen skill starts at rank ten with its first lesson, and earns no level',()=>{
 const {world,p,send}=lake()
 p.hp=90;p.stamina=50;p.will=80
 send(answer({majors:suggestions[0].majors,give:{health:5,stamina:4,magicka:3,strength:3}}))
 for(const t of trees){
  const chosen=suggestions[0].majors.includes(t.id)
  assert.equal(rank(p,t.id),chosen?10:1,t.id)
  assert.equal(perk(p,t.perks[0].options[0].id),chosen)
 }
 assert.equal(p.growth.total,0);assert.equal(level(p),1);assert.equal(points(p),0)
 assert.equal(attr(p,'health'),10)
 // A raised bar arrives full, what was missing stays missing.
 assert.deepEqual([p.hp,maxHealth(p),p.stamina,maxStamina(p),p.will,will(p).max],[100,110,58,108,86,106])
 discover(world,p,64)
 assert.equal(points(p),2)
})

test('it is given once, in whole amounts, and not before the morning’s work is done',()=>{
 const {world,p,send}=lake(),s=suggestions[0]
 const no=a=>{send(a);assert.equal(p.growth.majors,undefined,JSON.stringify(a).slice(0,120));assert.deepEqual(p.growth.spent,{})}
 no({op:'begin',majors:s.majors.slice(1),give:s.give})
 no({op:'begin',majors:[...s.majors.slice(1),s.majors[1]],give:s.give})
 no({op:'begin',majors:[...s.majors.slice(1),'luck'],give:s.give})
 no({op:'begin',majors:s.majors,give:{health:14}})
 no({op:'begin',majors:s.majors,give:{health:11,stamina:4}})
 no({op:'begin',majors:s.majors,give:{health:16,stamina:-1}})
 no({op:'begin',majors:s.majors,give:{luck:10,health:5}})
 no({op:'begin',majors:s.majors})
 p.jobs.open['shanty.morning']={s:0};assert.ok(!offered(p,world.w));no(answer(s));delete p.jobs.open['shanty.morning']
 world.w.shanty.phase='before';no(answer(s));world.w.shanty.phase='after'
 send(answer(s))
 const got=structuredClone(p.growth)
 send(answer(suggestions[1]))
 assert.deepEqual(p.growth,got)
 assert.ok(!offered(p,world.w))
})

test('having been asked and having seen it are kept, and survive the save',()=>{
 const {world,p,send}=lake()
 for(const mark of ['asked','seen','cut','nonsense','__proto__'])send({op:'before',mark})
 assert.deepEqual(p.growth.before,{asked:true,seen:true,cut:true})
 send(answer(suggestions[2]))
 const dir=mkdtempSync(join(tmpdir(),'kw-')),file=join(dir,'lake.json')
 writeFileSync(file,JSON.stringify(world.save()))
 assert.deepEqual(readSave(file).people.one.growth,p.growth)
 rmSync(dir,{recursive:true})
 p.growth.before.seen=1
 assert.ok(!validGrowth(p))
})

test('the Cut reminds only those still on this side of it',()=>{
 const p={jobs:{done:{}}}
 assert.ok(nearCut(p,{x:-35500,z:5100}))
 assert.ok(!nearCut(p,{x:-36292,z:6324}))
 p.jobs.done['shanty.cut']=1
 assert.ok(!nearCut(p,{x:-35400,z:4946}))
})

test('the page stops at fifteen, at ten in one and at ten skills, and says what is still wanted',()=>{
 const d=draft(),p={growth:{spent:{}}}
 for(let i=0;i<12;i++)d.more(p,'strength')
 assert.equal(d.give.strength,10)
 for(let i=0;i<12;i++)d.more(p,'health')
 assert.equal(d.give.health,5)
 assert.equal(d.wants(),'Choose 10 more skills')
 for(const t of trees)d.pick(t.id)
 assert.equal(d.majors.length,10);assert.ok(d.ready())
 d.pick(d.majors[0]);d.less('health')
 assert.equal(d.wants(),'Give 1 more point  ·  Choose 1 more skill')
})

test('every value says in plain words what it does',()=>{
 assert.equal(effect('health',5),'100 health')
 assert.equal(effect('health',6),'102 health')
 assert.equal(effect('resolve',5),'Cold and blows as they come')
 assert.equal(effect('resolve',30),'Cold, blocking and staggers cost 12.5% less')
 for(const a of attributes)for(const v of [5,6,30,100])assert.match(effect(a.id,v),/^[A-Z0-9][^_]*$/)
})

test('Resolve shortens a stagger and brings breath back sooner after a blow',()=>{
 const p={growth:{spent:{}}},q={growth:{spent:{resolve:40}}}
 assert.equal(hardy(p),1);assert.equal(hardy(q),.8)
 reel(p,10,1);reel(q,10,1)
 assert.deepEqual([p.stagger,q.stagger],[11,10.8])
 assert.equal(rally(q,10),1)
 q.struck=8
 assert.equal(rally(q,10),1.4);assert.equal(rally(q,15),1)
 // Somebody without a book of their own feels it all.
 const e={};reel(e,10,1);assert.equal(e.stagger,11)
})

test('two players answer at the same time and neither touches the other',()=>{
 const {world,p,send}=lake(),q=world.add('two','Two')
 q.jobs.open={};q.jobs.done={'shanty.morning':1}
 send(answer(suggestions[0]))
 assert.ok(!q.growth.majors)
 world.action(q,{type:'growth',...answer(suggestions[1])})
 assert.deepEqual([p.growth.majors,q.growth.majors],[suggestions[0].majors,suggestions[1].majors])
 assert.equal(rank(q,'oneHanded'),1);assert.equal(rank(p,'sailing'),1)
})
