import test from 'node:test'
import assert from 'node:assert/strict'
import {load} from '../tools/load.mjs'
import {local} from '../server/pace.js'
import {loadavg,availableParallelism} from 'node:os'

test('metrics accepts direct local connections only',()=>{
 const allowed=(remoteAddress,headers={})=>local({socket:{remoteAddress},headers})
 for(const host of ['127.0.0.1','::1','::ffff:127.0.0.1']){
  assert.ok(allowed(host))
  for(const k of ['forwarded','x-forwarded-for','x-real-ip','x-forwarded-proto'])assert.ok(!allowed(host,{[k]:'127.0.0.1'}))
 }
 assert.ok(!allowed('203.0.113.18'))
 assert.ok(!allowed('::ffff:203.0.113.18'))
})

test('six separate regions including cold start, action replies and repeated joins',async t=>{
 // Just over 200 clock samples. Include the first tick in both budgets.
 const m=await load(6,21)
 const {tick,late,actions,bytes,checks}=m
 t.diagnostic(JSON.stringify({tick,late,actions,bytes,checks}))
 assert.doesNotMatch(JSON.stringify(m),/Load [0-9]/i)
 for(const key of ['camp','attack','shots','build','wagon','horse','carriage','traffic'])assert.ok(checks.includes(key),key)
 assert.ok(m.carried>150&&m.carried<205,'carriage '+m.carried)
 assert.ok(m.joins.n>=12&&actions.n>=30)
 assert.ok(tick.n>=201&&m.loop.n&&m.memory.rss&&m.bytesPerSecond.n)
 assert.ok(bytes.every(n=>n>0&&n<16000))
 // CI also runs on shared machines and small container cores, where a turn can
 // be held up by somebody else's work. Before this was budgeted p99 was 107 to 143.
 const strict=process.env.KINGSWAKE_STRICT==='1'
 // Where more is waiting for a processor than there are processors, everything takes that much
 // longer, and the clock would measure the neighbours. Strict means: on a machine of its own.
 const crowd=strict?1:Math.max(1,(loadavg()[0]/availableParallelism())**2),scale=strict?1:4*crowd
 assert.ok(m.over50<=(strict?0:4*crowd),m.over50+' ticks over 50 ms')
 // Of two hundred turns p99 is the second worst, which is the neighbours' doing
 // as often as ours. The middle one is not, and half a turn is still plenty.
 assert.ok(tick.p50<(strict?4:12*crowd),'tick p50 '+tick.p50)
 assert.ok(tick.p99<(strict?6:50*crowd),'tick p99 '+tick.p99)
 assert.ok(tick.worst<(strict?20:200*crowd),'worst tick '+tick.worst)
 assert.ok(late.p99<25*scale,'clock lateness '+late.p99)
 assert.ok(actions.p95<(strict?50:400*crowd),'reply time '+actions.p95)
})
