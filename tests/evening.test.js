import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,statSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {buildStart,starts} from '../server/starts.js'
import {carry} from '../server/marches.js'
import {evening} from '../server/evening.js'
import {presses} from '../src/evening.js'
import {lake} from './gamesServer.js'

const rows=file=>readFileSync(file,'utf8').trim().split('\n').map(line=>JSON.parse(line))
const read=(...args)=>execFileSync(process.execPath,['tools/evening.mjs',...args],{encoding:'utf8'})
function setup(t){
 const dir=mkdtempSync(join(tmpdir(),'kw-report-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const world=buildStart(starts.get('july'),[{key:'rowan',name:'Rowan'}])
 const c={p:world.people.rowan},file=join(dir,'evening.jsonl')
 const room={world,game:{testing:true},file:join(dir,'lake.json')}
 let at=100000
 const report=evening(room,()=>at)
 world.onDeath=report.death
 report.join(c)
 return {dir,file,room,world,c,report,advance:ms=>{at+=ms;report.tick()}}
}

test('three presses of the same offer within eight seconds, once per burst',()=>{
 let at=1
 const sent=[],press=presses((type,a)=>sent.push({type,...a}),()=>at)
 press('Open');press('Open');press('Read');press('Read')
 at+=9000
 press('Read');press('Read')
 assert.equal(sent.length,0)
 press('<b>Read</b>');press('Read')
 assert.deepEqual(sent,[{type:'repeatPrompt',prompt:'Read'}])
})

test('death is recorded before rescue and the longest tracked step excludes time in menus',async t=>{
 const {c,world,file,report,advance,dir}=setup(t)
 const {p}=c
 advance(4500)
 const track=p.jobs.track
 p.jobs.open[track].s++;p.jobs.rev++
 advance(0)
 world.still.add(p.id);advance(0);advance(20000)
 world.still.delete(p.id);advance(0);advance(1000)
 p.travel.x+=12
 const x=Math.round(p.travel.x),z=Math.round(p.travel.z)
 p.hp=0;p.fellBy='arrow';carry(world,p)
 await report.leave(c)
 const [death,visit]=rows(file)
 assert.equal(death.kind,'death')
 assert.equal(death.cause,'arrow')
 assert.equal(death.x,x);assert.equal(death.z,z)
 assert.ok(death.step&&visit.longest&&visit.longest!==death.step)
 assert.equal(visit.ms,4500)
 assert.equal(visit.end-visit.at,25500)
 assert.match(read(dir,'main'),/Died · arrow/)
})

test('the file is bounded in bytes, notes survive a burst, and reopening keeps history',async t=>{
 const {room,c,report,file,advance}=setup(t)
 assert.equal(await report.note(c,{text:'The ladder sticks'}),true)
 for(let i=0;i<1600;i++){
  c.promptAfter=0
  report.prompt(c,{prompt:'⚓'.repeat(110)+i})
 }
 advance(200)
 await report.close()
 assert.ok(statSync(file).size<=200000)
 assert.ok(statSync(file).size>150000)
 assert.equal(statSync(file).mode&0o077,0)
 const reopened=evening(room)
 reopened.join(c)
 await reopened.close()
 const data=rows(file)
 assert.ok(data.some(r=>r.text==='The ladder sticks'))
 assert.ok(data.some(r=>r.text?.endsWith('1599')))
 assert.equal(data.filter(r=>r.kind==='visit').length,2)
 assert.ok(statSync(file).size<=200000)
})

test('one game per report, only testing accepts notes, no chat or raw graphics',async t=>{
 const {dir,enter}=await lake(t)
 const a=await enter({name:'Rowan'}),b=await enter({name:'Iris'})
 const {id}=await a.games({op:'create',point:'july',testing:true,name:'Two oars'})
 const other=await b.games({op:'create',point:'july',name:'One oar'})
 const host=await a.back(id),friend=await b.back(other.id)
 const denied=friend.wait('eveningNote')
 friend.send({type:'eveningNote',text:'NOT FOR STORAGE',game:id})
 assert.equal((await denied).saved,false)
 host.send({type:'say',text:'PRIVATE CHAT'})
 host.send({type:'graphics',event:'slow',quality:'high full',settled:'play',why:'24 ms a picture, 55 at worst 5%, 95 at worst 1% · 9 over 120 ms, longest 370 · PRIVATE DATA'})
 host.send({type:'repeatPrompt',prompt:'Open the gate',text:'PRIVATE CHAT'})
 host.send({type:'craft',kind:'steel'})
 const ack=host.wait('eveningNote')
 host.send({type:'eveningNote',game:other.id,who:'Iris',place:'Spoof',text:'Door sticks\nby the steps',view:'On foot',eye:[1,2,3,.5,-.4]})
 assert.equal((await ack).saved,true)
 const file=join(dir,'games',id,'evening.jsonl')
 const data=rows(file),note=data.find(r=>r.kind==='note')
 assert.equal(note.who,'Rowan')
 assert.notEqual(note.place,'Spoof')
 assert.ok(note.step&&note.time>=0&&note.view==='On foot')
 assert.equal(data.find(r=>r.kind==='frame').longest,370)
 assert.equal(data.find(r=>r.kind==='reply').action,'craft steel')
 assert.doesNotMatch(readFileSync(file,'utf8'),/PRIVATE|NOT FOR STORAGE|Iris/)
 const text=read(dir)
 assert.match(text,/Door sticks by the steps/)
 assert.ok(text.indexOf('Door sticks')<text.indexOf('Longest tracked step'))
 assert.match(text,/Three presses · Open the gate/)
 assert.match(text,/p95 55/)
 assert.doesNotMatch(read(dir,other.id),/Door sticks|NOT FOR STORAGE/)
 assert.doesNotMatch(text,new RegExp(host.welcome.game.invite))
 await a.games({op:'restart',id})
 assert.match(read(dir,'Two oars'),/Door sticks/)
 assert.equal(rows(file).find(r=>r.kind==='visit').open,false)
})
