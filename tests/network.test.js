import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,mkdirSync,readFileSync,rmSync,rmdirSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {treeStrikes,rockStrikes} from '../shared/woods.js'
import {nearbyGrove} from '../shared/grove.js'
import {loadAtlas} from '../server/atlas.js'
import {WebSocket} from 'ws'

const entry=fileURLToPath(new URL('../server/index.js',import.meta.url))
const pine='a'.repeat(32),ash='b'.repeat(32)
const deadline=()=>({signal:AbortSignal.timeout(20000)})

// Each test owns its directory, ephemeral loopback listener and client sockets.
async function lake(t,env={}){
  const dir=mkdtempSync(join(tmpdir(),'kingswake-'))
  const clients=new Set()
  let port,child,closed,stderr
  async function start(){
    stderr=''
    child=spawn(process.execPath,[entry],{
      stdio:['ignore','pipe','pipe'],
      env:{...process.env,PORT:'0',KINGSWAKE_DATA:dir,...env}
    })
    closed=once(child,'close')
    child.stderr.on('data',chunk=>{stderr+=chunk})
    const [line]=await once(child.stdout,'data',deadline())
    const match=/Kingswake listening on (\d+)/.exec(line.toString())
    assert.ok(match,stderr||String(line))
    port=Number(match[1])
    assert.ok(port>0)
  }
  async function stop(){
    if(child.exitCode===null&&child.signalCode===null)child.kill('SIGTERM')
    const [code]=await closed
    assert.equal(code,0,stderr)
  }
  t.after(async()=>{
    for(const ws of clients)ws.terminate()
    try{await stop()}finally{rmSync(dir,{recursive:true,force:true})}
  })
  async function connect(){
    const ws=new WebSocket('ws://127.0.0.1:'+port+'/lake',{handshakeTimeout:5000})
    clients.add(ws)
    const messages=[]
    ws.on('message',data=>messages.push(JSON.parse(data)))
    ws.on('close',()=>clients.delete(ws))
    await once(ws,'open',deadline())
    function send(type,data={}){
      ws.send(JSON.stringify({type,...data}))
    }
    async function wait(type,match=()=>true){
      const limit=deadline()
      for(;;){
        const i=messages.findIndex(m=>m.type===type&&match(m))
        if(i!==-1)return messages.splice(i,1)[0]
        assert.equal(ws.readyState,WebSocket.OPEN,'socket closed before '+type)
        await once(ws,'message',limit)
      }
    }
    async function close(abrupt=false){
      const done=once(ws,'close',deadline())
      if(abrupt)ws.terminate()
      else ws.close()
      await done
    }
    return {ws,send,wait,close,messages}
  }
  async function enter(token,name,code){
    const client=await connect()
    client.send('join',{token,name,code})
    return {...client,welcome:await client.wait('welcome')}
  }
  await start()
  return {
    connect,enter,file:code=>join(dir,code+'.json'),
    health:async()=> (await fetch('http://127.0.0.1:'+port+'/health',deadline())).text(),
    playing:async()=>+(await fetch('http://127.0.0.1:'+port+'/health',deadline())).headers.get('x-kingswake-playing'),
    restart:async()=>{await stop();await start()},
    // Everybody leaves, their places in the save are changed, and the lake opens again.
    async settle(code,places){
      await stop()
      const file=join(dir,code+'.json'),saved=JSON.parse(readFileSync(file,'utf8'))
      for(const p of Object.values(saved.people))Object.assign(p,places[p.name])
      writeFileSync(file,JSON.stringify(saved))
      await start()
    }
  }
}

// A stretch of wild shore a short walk from West Reach.
const X=-21000,Z=383,atlas=loadAtlas()
const wild=type=>nearbyGrove(atlas,X,Z,35).filter(n=>n.type===type&&n.y>1)
const at=(x,z,more)=>({district:'',atYard:false,travel:{x,z,y:atlas.height(x,z),yaw:0,pitch:0,steps:0},...more})
const move=(me,tool,more)=>({op:'move',x:me.travel.x,z:me.travel.z,yaw:0,pitch:0,tool,...more})
const mine=m=>m.players.find(p=>p.id===m.id)

test('two peers share harvests, plans and cuts, then reconnect independently after a restart',async t=>{
  const server=await lake(t)
  assert.equal(await server.health(),'Kingswake')
  let a=await server.enter(pine,'<Pine!>')
  const {code,id}=a.welcome
  assert.match(code,/^[a-f0-9]{24}$/)
  assert.equal(a.welcome.players[0].name,'Pine')
  let b=await server.enter(ash,'Ash',code)
  assert.notEqual(b.welcome.id,id)
  assert.equal(b.welcome.players.length,2)
  assert.ok(!('people' in b.welcome))
  assert.ok(!JSON.stringify(b.welcome).includes(pine))
  await a.wait('state',m=>m.players.length===2)

  const [tree]=wild('tree'),[rock]=wild('rock')
  await server.settle(code,{Pine:at(tree.x,tree.z+2),Ash:at(rock.x,rock.z+2)})
  a=await server.enter(pine,'Pine',code)
  b=await server.enter(ash,'Ash',code)
  a.send('expedition',move(mine(a.welcome),'axe'))
  a.send('expedition',{op:'attack'})
  b.send('expedition',move(mine(b.welcome),'pick'))
  b.send('expedition',{op:'attack'})
  const first=await a.wait('state',m=>m.w.province.damage[tree.id]&&m.w.province.damage[rock.id])
  let prev=first.w.time
  for(let i=1;i<Math.max(treeStrikes(tree),rockStrikes(rock));i++){
    prev=(await b.wait('state',m=>m.w.time>=prev+.4)).w.time
    if(i<treeStrikes(tree))a.send('expedition',{op:'attack'})
    if(i<rockStrikes(rock))b.send('expedition',{op:'attack'})
  }
  const down=await b.wait('state',m=>!!m.w.province.logs[tree.id])
  assert.equal(down.w.stock.wood,0)
  await a.wait('state',m=>m.w.time>down.w.province.logs[tree.id].at+2.1)
  a.send('expedition',{op:'attack'})
  const split=await b.wait('state',m=>m.w.province.logs[tree.id]?.hits===1)
  await a.wait('state',m=>m.w.time>=split.w.time+.4)
  a.send('expedition',{op:'attack'})
  let stone
  for(const peer of [a,b]){
    const {w,players}=await peer.wait('state',m=>m.w.stock.wood===6&&m.w.stock.stone>0)
    stone=w.stock.stone
    assert.equal(players.find(p=>p.id===id).skills.logging,1)
    assert.equal(players.find(p=>p.id!==id).skills.mining,1)
  }

  await server.settle(code,{Pine:at(X,Z),Ash:at(X+3,Z)})
  a=await server.enter(pine,'Pine',code)
  b=await server.enter(ash,'Ash',code)
  a.send('expedition',{op:'plan',kind:'cottage',x:X-15,z:Z,r:0})
  const planned=await b.wait('state',m=>m.w.province.builds.length===1)
  assert.equal(planned.w.province.builds[0].owner,id)
  a.send('expedition',move(mine(a.welcome),'shovel',{pitch:-1.35}))
  a.send('expedition',{op:'attack'})
  const cut=await b.wait('earth')
  assert.deepEqual(cut,await a.wait('earth'))
  assert.equal(cut.index,1)
  a.send('expedition',move(mine(a.welcome),'sword',{guard:true}))
  await b.wait('state',m=>m.players.some(p=>p.id===id&&p.guard))
  await a.close(true)
  await b.wait('notice',m=>m.text==='Pine departed')
  const alone=await b.wait('state',m=>m.players.length===1&&m.w.province.builds[0]?.count>0)
  assert.equal(alone.players[0].id,b.welcome.id)
  const cancel={op:'cancel',id:planned.w.province.builds[0].id}
  b.send('expedition',cancel)
  assert.match((await b.wait('notice',m=>!!m.only)).text,/Only the builder/)
  a=await server.enter(pine,'Pine',code)
  a.send('expedition',cancel)
  await b.wait('state',m=>!m.w.province.builds.length)
  b.send('craft',{kind:'bow'})
  const changed=await b.wait('state',m=>m.players.some(p=>p.gear.bow))
  assert.equal(changed.w.stock.wood,2)
  assert.equal(changed.w.stock.stone,stone-1)
  await a.close()
  await b.close()
  await server.restart()

  const file=readFileSync(server.file(code),'utf8')
  assert.ok(!file.includes(pine)&&!file.includes(ash))
  assert.equal(Object.keys(JSON.parse(file).people).length,2)
  const returned=await server.enter(pine,'Birch',code)
  const welcome=returned.welcome
  assert.equal(welcome.id,id)
  assert.equal(welcome.players.length,1)
  assert.equal(welcome.players[0].name,'Birch')
  assert.equal(welcome.players[0].guard,false)
  assert.equal(welcome.players[0].skills.logging,1)
  assert.equal(welcome.players[0].skills.mining,1)
  assert.ok(!welcome.players[0].gear.bow)
  assert.deepEqual(welcome.w.stock,changed.w.stock)
  assert.deepEqual(welcome.earth,[cut.e])
  const other=await server.enter(ash,'Ash',code)
  assert.equal(other.welcome.id,b.welcome.id)
  assert.equal(other.welcome.players.find(p=>p.id===b.welcome.id).gear.bow,true)
})

test('rooms isolate identical tokens, hand over duplicate joins, reject excess ones and route private corrections',async t=>{
  const server=await lake(t)
  const {code}=(await server.enter(pine,'Pine')).welcome
  await server.settle(code,{Pine:at(X,Z)})
  const first=await server.enter(pine,'Pine',code)
  const other=await server.enter(pine,'Pine')
  assert.notEqual(other.welcome.code,code)
  // The same person from a second tab, or after a dropped line, takes over.
  const a=await server.enter(pine,'Pine',code)
  await first.wait('moved')
  assert.equal(a.welcome.id,first.welcome.id)
  assert.equal(a.welcome.players.length,1)
  const b=await server.enter(ash,'Ash',code)
  a.send('expedition',{...move(mine(a.welcome),'axe'),x:X+60})
  const back=await a.wait('expedition')
  assert.equal(back.only,a.welcome.id)
  assert.equal(back.travel.x,X)
  a.send('craft',{kind:'steel'})
  assert.match((await a.wait('notice',m=>!!m.only)).text,/forge/)
  a.send('expedition',{op:'plan',kind:'cottage',x:X-15,z:Z,r:0})
  await b.wait('state',m=>m.w.province.builds.length===1)
  assert.ok(!b.messages.some(m=>m.type==='expedition'||m.only))
  const isolated=await other.wait('state')
  assert.equal(isolated.w.province.builds.length,0)
  assert.equal(isolated.players.length,1)
  for(let i=1;i<=4;i++)await server.enter(String(i).repeat(32),'Visitor',code)
  const full=await server.connect()
  full.send('join',{code,token:'e'.repeat(32)})
  assert.match((await full.wait('error')).text,/six players/)
  assert.equal((await a.wait('state',m=>m.players.length===6)).w.province.builds.length,1)
})

test('invalid invitations, malformed and oversized frames cannot damage a live room',async t=>{
  const server=await lake(t)
  const {welcome}=await server.enter(pine,{toString:null})
  assert.equal(welcome.players[0].name,'Wayfarer')
  await server.settle(welcome.code,{Wayfarer:at(X,Z)})
  const a=await server.enter(pine,{toString:null},welcome.code)
  for(const code of ['bad','0'.repeat(24),false,{}]){
    const c=await server.connect()
    c.send('join',{token:ash,code})
    assert.match((await c.wait('error')).text,/invitation/)
  }
  const invalid=await server.connect()
  const rejected=once(invalid.ws,'close',deadline())
  invalid.send('join',{token:'short'})
  assert.equal((await rejected)[0],1008)
  const large=await server.connect()
  const limited=once(large.ws,'close',deadline())
  large.ws.send('x'.repeat(2049))
  assert.equal((await limited)[0],1009)
  for(const msg of ['{','null','[]','{"type":"expedition","op":"plan","kind":{"toString":0}}'])a.ws.send(msg)
  a.send('expedition',{op:'plan',kind:['wall'],x:X-15,z:Z,r:0})
  a.send('expedition',{...move(mine(a.welcome),'axe'),z:String(Z)})
  a.send('expedition',{op:'plan',kind:'cottage',x:X-15,z:Z,r:0})
  const state=await a.wait('state',m=>m.w.province.builds.length>0)
  assert.deepEqual(state.w.province.builds.map(b=>b.kind),['cottage'])
  assert.equal(state.players[0].travel.z,Z)
  assert.ok(!a.messages.some(m=>m.type==='error'))
  assert.equal(await server.health(),'Kingswake')
})

test('failed saves retain the last good file and the latest in-memory world until recovery',async t=>{
  const server=await lake(t)
  const {code}=(await server.enter(pine,'Pine')).welcome
  await server.settle(code,{Pine:at(X,Z)})
  const a=await server.enter(pine,'Pine',code)
  const file=server.file(code),before=readFileSync(file,'utf8')
  // Force an ordinary write failure even when running as root, in the background
  // and otherwise.
  mkdirSync(file+'.new');mkdirSync(file+'.tmp')
  a.send('expedition',{op:'plan',kind:'cottage',x:X-15,z:Z,r:0})
  await a.wait('notice',m=>/Unable to save/.test(m.text))
  assert.equal(readFileSync(file,'utf8'),before)
  await a.close()
  const refused=await server.connect()
  refused.send('join',{code,token:ash})
  assert.match((await refused.wait('error')).text,/Unable to save/)
  rmdirSync(file+'.new');rmdirSync(file+'.tmp')
  const back=await server.enter(pine,'Pine',code)
  assert.equal(back.welcome.w.province.builds.length,1)
  assert.equal(back.welcome.players.length,1)
  const onDisk=JSON.parse(readFileSync(file,'utf8'))
  assert.equal(onDisk.w.province.builds.length,1)
  assert.equal(Object.keys(onDisk.people).length,1,'a rejected join must not create a character')
})

test('shutdown saves active lakes and bad save files remain untouched',async t=>{
  const server=await lake(t)
  const {code}=(await server.enter(pine,'Pine')).welcome
  await server.settle(code,{Pine:at(X,Z)})
  const a=await server.enter(pine,'Pine',code)
  a.send('expedition',{op:'plan',kind:'cottage',x:X-15,z:Z,r:0})
  await a.wait('state',m=>m.w.province.builds.length===1)
  await server.restart()
  const back=await server.enter(pine,'Pine',code)
  assert.equal(back.welcome.w.province.builds[0].kind,'cottage')
  const broken='c'.repeat(24)
  for(const contents of ['{','null','{}','{"w":{},"people":{},"earth":[]}']){
    writeFileSync(server.file(broken),contents)
    const c=await server.connect()
    c.send('join',{token:ash,code:broken})
    assert.match((await c.wait('error')).text,/could not load/i)
    assert.equal(readFileSync(server.file(broken),'utf8'),contents)
  }
  assert.equal(await server.health(),'Kingswake')
})

test('a first invitation can meet a crew at the pier without relocating a returning settler',async t=>{
 const lakeServer=await lake(t)
 const lead=await lakeServer.enter(pine,'Pine'),{code}=lead.welcome,host=mine(lead.welcome)
 async function invited(){
  const crew=await lakeServer.connect()
  crew.send('join',{token:ash,name:'Ash',code,meet:true})
  const msg=await crew.wait('welcome')
  return {crew,me:msg.players.find(p=>p.id===msg.id)}
 }
 const {crew,me}=await invited()
 assert.equal(me.district,host.district)
 const apart=Math.hypot(me.travel.x-host.travel.x,me.travel.z-host.travel.z)
 assert.ok(apart>.8&&apart<3.1)
 crew.send('expedition',{op:'yard'})
 await crew.wait('expedition',m=>!m.travel)
 await crew.close()
 const again=await invited()
 assert.ok(!again.me.travel)
 assert.equal(again.me.id,me.id)
})

// There is one map. Nobody is ever anywhere else.
test('A new voyage begins ashore, and whoever is nowhere is brought there',async t=>{
  const server=await lake(t),a=await server.enter(pine,'Rowan'),{id,code}=a.welcome,me=m=>m.players.find(p=>p.id===id)
  assert.ok(me(a.welcome).travel)
  assert.equal(me(a.welcome).district,'west')
  assert.equal(a.welcome.release,'local')
  a.send('expedition',{op:'yard'})
  await a.wait('state',m=>me(m).atYard&&!me(m).travel)
  assert.equal(await server.playing(),1)
  await a.close()
  await server.settle(code,{Rowan:{travel:null,atYard:false,district:''}})
  const back=mine((await server.enter(pine,'Rowan',code)).welcome)
  assert.ok(back.travel)
  assert.equal(back.district,'west')
})

test('the shared lake is there for everybody, goes on without them, and is the same one after a restart',async t=>{
  const server=await lake(t,{KINGSWAKE_SHARED:'1'})
  const a=await server.enter(pine,'Pine','shared'),code=a.welcome.code,b=await server.enter(ash,'Ash','shared')
  assert.equal(b.welcome.code,code);assert.notEqual(a.welcome.id,b.welcome.id)
  await a.close(true);await b.close(true)
  await new Promise(done=>setTimeout(done,1500))
  const again=await server.enter(pine,'Pine','shared');assert.equal(again.welcome.id,a.welcome.id)
  assert.ok(again.welcome.w.time>b.welcome.w.time+1,again.welcome.w.time+' after '+b.welcome.w.time)
  await again.close(true);await server.restart()
  const later=await server.enter(ash,'Ash',code);assert.equal(later.welcome.id,b.welcome.id);assert.ok(later.welcome.w.time>=again.welcome.w.time)
})
test('without the setting there is no shared lake to join',async t=>{
  const server=await lake(t)
  const ws=await server.connect();ws.send('join',{token:pine,name:'Pine',code:'shared'});assert.match((await ws.wait('error')).text,/no longer available/)
})
