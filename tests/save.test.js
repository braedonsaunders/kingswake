import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {mkdtempSync,readFileSync,writeFileSync,rmSync,watch} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {writer} from '../server/save.js'

function lake(t){
 const dir=mkdtempSync(join(tmpdir(),'kw-write-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 return join(dir,'lake.json')
}

test('one snapshot for a burst of saves, a later request is never overwritten',async t=>{
 const file=lake(t)
 let n=1,calls=0,later
 const world={save(){
  if(++calls===1)setImmediate(()=>{n++;later=save()})
  return {n,log:'x'.repeat(2800000)}
 }}
 const save=writer({world,file},()=>90)
 assert.deepEqual(await Promise.all([save(),save(),save()]),[true,true,true])
 assert.ok(await later)
 assert.equal(calls,2);assert.equal(JSON.parse(readFileSync(file)).n,2)
})
test('a process lost during a write leaves one complete generation',async t=>{
 const file=lake(t)
 writeFileSync(file,'{"n":1}')
 const watcher=watch(join(file,'..'))
 const child=spawn(process.execPath,['--input-type=module','-e',`
  import {writer} from '${new URL('../server/save.js',import.meta.url)}'
  const world={save:()=>({n:2,log:'x'.repeat(8000000)})}
  await writer({world,file:process.argv[1]},()=>95)()
 `,file])
 const closed=once(child,'close')
 try{
  const [,name]=await once(watcher,'change',{signal:AbortSignal.timeout(10000)})
  assert.equal(name,'lake.json.new')
 }finally{watcher.close();child.kill('SIGKILL');await closed}
 const saved=JSON.parse(readFileSync(file))
 if(saved.n===2)assert.equal(saved.log.length,8000000)
 else assert.deepEqual(saved,{n:1})
})
