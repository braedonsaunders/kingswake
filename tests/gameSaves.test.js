import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {delimiter} from 'node:path'

// Point at disposable copies and a source tree from before rooms. Never
// include a path, parse error or diff in the test report.
const baseline=process.env.KINGSWAKE_CHECK_BASE
const files=process.env.KINGSWAKE_CHECK_SAVES?.split(delimiter)
test('one save before the first turn is unchanged',{skip:!baseline||!files?.length||!files.every(file=>existsSync(file))},()=>{
 function bytes(cwd,file){
  const result=spawnSync(process.execPath,['--input-type=module','-e',`
   import {readSave} from './server/readSave.js'
   import {byName} from './server/crew.js'
   import {prepare} from './server/prepare.js'
   import {World} from './server/world.js'
   console.log=console.warn=console.error=()=>{}
   const run=process.argv[2]==='old'?fn=>fn():(await import('./server/gameScope.js')).gameScope()
   run(()=>{
    const saved=readSave(process.argv[1],false)
    saved.people=byName(saved.people)
    const world=new World(saved)
    world.standing=true
    prepare(world)
    process.stdout.write(JSON.stringify(world.save()))
   })
  `,file,cwd===baseline?'old':'new'],{cwd,maxBuffer:128*1024*1024})
  assert.ok(result.status===0&&result.stdout.length,'Could not round-trip a save')
  return result.stdout
 }
 for(const file of files)assert.ok(bytes(baseline,file).equals(bytes(process.cwd(),file)),'Saved bytes changed')
})
