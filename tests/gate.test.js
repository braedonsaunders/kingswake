import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import {once} from 'node:events'
import {makeGate} from '../server/gate.js'
const say=(password,quiet='1')=>({method:'POST',redirect:'manual',body:new URLSearchParams(quiet?{password,quiet}:{password})})
async function stand(word,o){
 const gate=makeGate(word,o),s=http.createServer((q,r)=>{if(!gate.stops(q,r))r.end('the game')});s.listen(0,'127.0.0.1');await once(s,'listening')
 return {gate,at:'http://127.0.0.1:'+s.address().port,shut:()=>{s.closeAllConnections();s.close()}}
}
test('without a password there is no gate',()=>{for(const w of [undefined,'','  \n'])assert.equal(makeGate(w),null)})
test('nothing is handed out before the password, everything after it',async()=>{
 const {at,shut}=await stand('Pike & Oar\n')
 try{
  const front=await fetch(at+'/');assert.equal(front.status,401);const text=await front.text();assert.match(text,/password/i);assert.ok(!text.includes('Pike'))
  assert.equal(front.headers.get('cache-control'),'no-store')
  for(const p of ['/index.html','/assets/index.js','/lake/land.bin','//','/art/../lake/land.bin','/seal.svg/x','/enter/x'])assert.equal((await fetch(at+p)).status,401,p)
  for(const p of ['/seal.svg','/art/kingswake.webp','/assets/cinzel-latin-500-normal-abc_-1.woff2'])assert.equal((await fetch(at+p)).status,200,p)
  assert.equal((await fetch(at+'/enter',say('pike and oar'))).status,401)
  const r=await fetch(at+'/enter',say(' pike-&  oar '));assert.equal(r.status,204)
  const set=r.headers.get('set-cookie');assert.match(set,/HttpOnly; SameSite=Lax$/);const Cookie='a=b; '+set.split(';')[0]
  const page=await fetch(at+'/',{headers:{Cookie}});assert.equal(await page.text(),'the game');assert.match(page.headers.get('set-cookie'),/^kw_pass=/)
  assert.equal(await (await fetch(at+'/lake/land.bin',{headers:{Cookie}})).text(),'the game')
  for(const bad of [Cookie+'x',Cookie.replace(/kw_pass=/,'kw_pass=z'),'kw_pass=.','kw_pass=zzzzzzzz.'])assert.equal((await fetch(at+'/',{headers:{Cookie:bad}})).status,401,bad)
  const plain=await fetch(at+'/enter',{...say('Pike & Oar',''),headers:{'X-Forwarded-Proto':'https'}});assert.equal(plain.status,303);assert.match(plain.headers.get('set-cookie'),/; Secure$/)
 }finally{shut()}
})
test('a pass runs out, and a new password makes it worthless',()=>{
 let t=1.8e12;const now=()=>t,a=makeGate('one',{now}),b=makeGate('two',{now});let cookie=''
 a.stops({url:'/enter',method:'POST',headers:{},setEncoding(){},on(e,f){if(e==='data')f('quiet=1&password=one');if(e==='end')f();return this},destroy(){}},{setHeader(k,v){if(k==='Set-Cookie')cookie=v.split(';')[0]},writeHead(){},end(){}})
 assert.ok(a.knows({headers:{cookie}}));assert.ok(!b.knows({headers:{cookie}}));t+=91*864e5;assert.ok(!a.knows({headers:{cookie}}))
})
test('somebody guessing is made to wait, and nobody else is',async()=>{
 let t=Date.now();const {at,shut}=await stand('oar',{caller:q=>q.headers['x-who']||'',now:()=>t}),go=(p,w)=>fetch(at+'/enter',{...say(p),headers:{'x-who':w}}).then(r=>r.status)
 try{
  assert.deepEqual([...new Set(await Promise.all(Array.from({length:10},(_,i)=>go('no'+i,'a'))))],[401])
  assert.equal(await go('oar','a'),429);assert.equal(await go('oar','b'),204);t+=6.1e5;assert.equal(await go('oar','a'),204)
 }finally{shut()}
})
