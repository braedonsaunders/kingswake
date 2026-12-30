import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import {once} from 'node:events'
import {execFileSync} from 'node:child_process'
import {existsSync,mkdtempSync,readFileSync,rmSync,statSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {makeAccounts} from '../server/accounts.js'

async function door(t,o={}){
 const dir=mkdtempSync(join(tmpdir(),'kingswake-door-')),file=join(dir,'accounts.json');let accounts=makeAccounts({file,...o})
 const s=http.createServer((q,r)=>{if(!accounts.stops(q,r))r.end('the game')});s.listen(0,'127.0.0.1');await once(s,'listening')
 t.after(()=>{s.closeAllConnections();s.close();rmSync(dir,{recursive:true,force:true})})
 const at='http://127.0.0.1:'+s.address().port
 const say=async(what,body,headers={})=>{const r=await fetch(at+'/me/'+what,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)}),set=r.headers.get('set-cookie')||'';return {status:r.status,set,Cookie:set.split(';')[0],...await r.json()}}
 return {at,file,say,me:async Cookie=>(await fetch(at+'/me',{headers:Cookie?{Cookie}:{}})).json(),knows:cookie=>accounts.knows({headers:{cookie}}),again(more={}){accounts=makeAccounts({file,...o,...more})}}
}
test('a name and a password make somebody, and the browser knows them from then on',async t=>{
 const d=await door(t,{here:key=>key==='rowan'?['Iris']:[]})
 assert.deepEqual(await d.me(),{name:'',word:false})
 const a=await d.say('new',{name:' Rowan! ',password:'two oars'});assert.equal(a.status,200);assert.equal(a.name,'Rowan');assert.equal(a.made,true);assert.deepEqual(a.here,['Iris'])
 assert.match(a.set,/^kw_me=\S+; Path=\/; Max-Age=31536000; HttpOnly; SameSite=Strict$/)
 assert.deepEqual(await d.me('x=1; '+a.Cookie),{name:'Rowan',here:['Iris']});assert.deepEqual(d.knows(a.Cookie),{key:'rowan',name:'Rowan'})
 // From another computer, and by somebody who pressed the wrong button.
 for(const what of ['in','new']){const b=await d.say(what,{name:'ROWAN',password:'two oars'});assert.equal(b.status,200);assert.equal(b.name,'Rowan');assert.equal(b.made,false)}
 // It holds after the server has been away, and nothing worth taking is written down.
 d.again();assert.equal((await d.me(a.Cookie)).name,'Rowan')
 const text=readFileSync(d.file,'utf8');assert.ok(!text.includes('oars'));assert.equal(statSync(d.file).mode&0o77,0)
 const out=await d.say('out',{});assert.match(out.set,/^kw_me=; .*Max-Age=0/)
 assert.match((await d.say('in',{name:'Rowan',password:'two oars'},{'X-Forwarded-Proto':'https'})).set,/; Secure$/)
})
test('nobody gets in as somebody else',async t=>{
 const d=await door(t),a=await d.say('new',{name:'Rowan',password:'two oars'}),[head,until,mark]=a.Cookie.split('.')
 assert.equal((await d.say('in',{name:'Rowan',password:'two oar'})).status,401);assert.equal((await d.say('new',{name:'rowan',password:'mine now'})).status,409)
 assert.equal((await d.say('in',{name:'Nobody',password:'two oars'})).status,404)
 await d.say('new',{name:'Iris',password:'red canoe'});const iris='kw_me='+Buffer.from('iris').toString('base64url')
 for(const bad of ['kw_me=','kw_me=.','kw_me=..','kw_me=__proto__.zzzzzzzz.x',a.Cookie+'x',[iris,until,mark].join('.'),[head,'zzzzzzzz',mark].join('.'),head])assert.equal(d.knows(bad),null,bad)
 for(const [name,password] of [['','two oars'],['R','two oars'],['<>','two oars'],[{},'two oars'],['Ash','short'],['Ash',12345678],['Ash',null],['Ash','x'.repeat(201)]])assert.equal((await d.say('new',{name,password})).status,400,JSON.stringify([name,password]))
 for(const name of ['__proto__','constructor','toString']){const r=await d.say('in',{name,password:'two oars'});assert.equal(r.status,404,name)}
 // Another site cannot send this for somebody.
 assert.equal((await fetch(d.at+'/me/out',{method:'POST',body:'{}'})).status,405);assert.equal((await fetch(d.at+'/me/new')).status,405)
 assert.equal((await fetch(d.at+'/me/new',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'})).status,400)
 assert.equal(await (await fetch(d.at+'/me/newer')).text(),'the game')
})
test('a lake can ask somebody new for a word, once',async t=>{
 const d=await door(t,{word:'Red Canoe\n'});assert.deepEqual(await d.me(),{name:'',word:true})
 const none=await d.say('new',{name:'Rowan',password:'two oars'});assert.equal(none.status,403);assert.equal(none.field,'word')
 assert.equal((await d.say('new',{name:'Rowan',password:'two oars',word:'blue canoe'})).status,403);assert.ok(!existsSync(d.file))
 assert.equal((await d.say('new',{name:'Rowan',password:'two oars',word:' red-canoe '})).status,200)
 assert.equal((await d.say('in',{name:'Rowan',password:'two oars'})).status,200)
})
test('somebody guessing is made to wait, and nobody else is',async t=>{
 let now=Date.now();const d=await door(t,{caller:q=>q.headers['x-who']||'',now:()=>now}),go=(password,who)=>d.say('in',{name:'Rowan',password},{'x-who':who}).then(r=>r.status)
 await d.say('new',{name:'Rowan',password:'two oars'})
 for(let i=0;i<2;i++)assert.deepEqual([...new Set(await Promise.all(Array.from({length:5},(_,k)=>go('no'+i+k,'a'))))],[401])
 assert.equal(await go('two oars','a'),429);assert.equal(await go('two oars','b'),200);now+=6.1e5;assert.equal(await go('two oars','a'),200)
 const known=(await d.say('in',{name:'Rowan',password:'two oars'})).Cookie;now+=366*864e5;assert.equal(d.knows(known),null)
})
test('a forgotten password can be chosen again, and old browsers are strangers after that',async t=>{
 const d=await door(t),a=await d.say('new',{name:'Rowan',password:'two oars'}),run=(...x)=>execFileSync(process.execPath,[fileURLToPath(new URL('../server/accounts.js',import.meta.url)),...x],{env:{...process.env,KINGSWAKE_DATA:join(d.file,'..')},encoding:'utf8'})
 assert.match(run('forget','rowan'),/Rowan can sign in/);assert.equal(d.knows(a.Cookie),null)
 const b=await d.say('in',{name:'Rowan',password:'three oars'});assert.equal(b.status,200);assert.equal(b.made,false);assert.ok(d.knows(b.Cookie));assert.equal((await d.say('in',{name:'Rowan',password:'two oars'})).status,401)
})
test('a list of people that cannot be read is left alone',async t=>{
 const d=await door(t),{Cookie}=await d.say('new',{name:'Rowan',password:'two oars'});await new Promise(r=>setTimeout(r,20));writeFileSync(d.file,'{"half');d.again()
 assert.equal((await d.say('new',{name:'Iris',password:'two oars'})).status,500);assert.equal((await fetch(d.at+'/me',{headers:{Cookie}})).status,500);assert.equal(readFileSync(d.file,'utf8'),'{"half')
})

test('the title can locate only the signed-in player and only on the map',async t=>{
 const points={north:{x:10,z:30,gear:['rope']},south:{x:-8,z:0,company:2}}
 const keys=[]
 const d=await door(t,{position:key=>{keys.push(key);return points[key]}})
 assert.equal((await d.me()).position,undefined)
 assert.equal((await d.me('kw_me=invalid')).position,undefined)
 assert.deepEqual(keys,[])
 const a=await d.say('new',{name:'North',password:'two oars'})
 const b=await d.say('new',{name:'South',password:'two oars'})
 assert.deepEqual((await d.me(a.Cookie)).position,{x:10,z:30})
 assert.deepEqual((await d.me(b.Cookie)).position,{x:-8,z:0})
 delete points.north
 assert.equal((await d.me(a.Cookie)).position,undefined)
})
