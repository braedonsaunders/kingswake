import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,mkdirSync,readFileSync,rmSync,rmdirSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {treeStrikes,rockStrikes} from '../shared/woods.js'
import {Terrain} from '../shared/terrain.js'
import {resources} from '../shared/rules.js'
import {WebSocket} from 'ws'

const entry=fileURLToPath(new URL('../server/index.js',import.meta.url))
const pine='a'.repeat(32),ash='b'.repeat(32)
const deadline=()=>({signal:AbortSignal.timeout(20000)})

// Each test owns its directory, ephemeral loopback listener and client sockets.
async function lake(t,more={}){
  const dir=mkdtempSync(join(tmpdir(),'kingswake-'))
  const clients=new Set()
  let port,child,closed,stderr
  async function start(){
    stderr=''
    child=spawn(process.execPath,[entry],{
      stdio:['ignore','pipe','pipe'],
      env:{KINGSWAKE_COVE:'1',...process.env,PORT:'0',KINGSWAKE_DATA:dir,...more}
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
    restart:async()=>{await stop();await start()}
  }
}

const pose=(tool,yaw=0)=>({x:0,z:34,y:4,yaw,pitch:0,tool})

test('two peers share harvests, plans and cuts, then reconnect independently after a restart',async t=>{
  const server=await lake(t)
  assert.equal(await server.health(),'Kingswake')
  const a=await server.enter(pine,'<Pine!>')
  const {code,id}=a.welcome
  assert.match(code,/^[a-f0-9]{24}$/)
  assert.equal(a.welcome.players[0].name,'Pine')
  const b=await server.enter(ash,'Ash',code)
  assert.notEqual(b.welcome.id,id)
  assert.equal(b.welcome.players.length,2)
  assert.ok(!('people' in b.welcome))
  assert.ok(!JSON.stringify(b.welcome).includes(pine))
  await a.wait('state',m=>m.players.length===2)

  a.send('pose',pose('axe',-Math.PI/4))
  a.send('attack')
  b.send('pose',pose('pick',Math.PI/4))
  b.send('attack')
  const first=await a.wait('state',m=>m.w.damage[0]&&m.w.damage[1])
  const nodes=resources(new Terrain())
  const tree=treeStrikes(nodes[0]),rock=rockStrikes(nodes[1])
  let prev=first.w.time
  for(let i=1;i<Math.max(tree,rock);i++){
    prev=(await b.wait('state',m=>m.w.time>=prev+.4)).w.time
    if(i<tree)a.send('attack')
    if(i<rock)b.send('attack')
  }
  const down=await b.wait('state',m=>!!m.w.logs[0])
  assert.equal(down.w.stock.wood,0)
  await a.wait('state',m=>m.w.time>down.w.logs[0].at+2.1)
  a.send('attack')
  const split=await b.wait('state',m=>m.w.logs[0]?.hits===1)
  await a.wait('state',m=>m.w.time>=split.w.time+.4)
  a.send('attack')
  for(const peer of [a,b]){
    const {w,players}=await peer.wait('state',m=>m.w.stock.wood===6&&m.w.stock.stone===5)
    assert.equal(w.stock.ore,2)
    assert.equal(players.find(p=>p.id===id).skills.logging,1)
    assert.equal(players.find(p=>p.id!==id).skills.mining,1)
  }

  a.send('plan',{kind:'cottage',x:13,z:28,r:0})
  const planned=await b.wait('state',m=>m.w.builds.length===1)
  assert.equal(planned.w.builds[0].owner,id)
  await a.wait('state',m=>m.w.time>=planned.w.time+.4)
  a.send('pose',{...pose('shovel'),z:30,pitch:-1.35})
  a.send('attack')
  const cut=await b.wait('cut')
  assert.deepEqual(cut,await a.wait('cut'))
  assert.equal(cut.index,1)
  await b.wait('state',m=>m.cuts===1)
  a.send('pose',{...pose('sword'),guard:true,z:30})
  await b.wait('state',m=>m.players.some(p=>p.id===id&&p.guard))
  await a.close(true)
  await b.wait('notice',m=>m.text==='Pine departed')
  const alone=await b.wait('state',m=>m.players.length===1&&m.w.builds[0]?.count>0)
  assert.equal(alone.players[0].id,b.welcome.id)
  b.send('cancel',{id:planned.w.builds[0].id})
  b.send('craft',{kind:'bow'})
  const changed=await b.wait('state',m=>m.players[0].gear.bow)
  assert.equal(changed.w.builds.length,0)
  assert.equal(changed.w.stock.wood,2)
  assert.equal(changed.w.stock.stone,4)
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
  assert.deepEqual(welcome.edits,[cut.e])
  assert.equal(welcome.cuts,1)
  const other=await server.enter(ash,'Ash',code)
  assert.equal(other.welcome.id,b.welcome.id)
  assert.equal(other.welcome.players.find(p=>p.id===b.welcome.id).gear.bow,true)
})

test('rooms isolate identical tokens, hand over duplicate joins, reject excess ones and route private corrections',async t=>{
  const server=await lake(t)
  const first=await server.enter(pine,'Pine')
  const {code}=first.welcome
  const other=await server.enter(pine,'Pine')
  assert.notEqual(other.welcome.code,code)
  // The same person from a second tab, or after a dropped line, takes over.
  const a=await server.enter(pine,'Pine',code)
  await first.wait('moved')
  assert.equal(a.welcome.id,first.welcome.id)
  assert.equal(a.welcome.players.length,1)
  const b=await server.enter(ash,'Ash',code)
  a.send('pose',{...pose('axe'),x:60})
  assert.equal((await a.wait('move')).only,a.welcome.id)
  a.send('craft',{kind:'steel'})
  assert.match((await a.wait('notice',m=>!!m.only)).text,/forge/)
  a.send('plan',{kind:'wall',x:13,z:28,r:0})
  await b.wait('state',m=>m.w.builds.length===1)
  assert.ok(!b.messages.some(m=>m.type==='move'||m.only))
  const isolated=await other.wait('state')
  assert.equal(isolated.w.builds.length,0)
  assert.equal(isolated.players.length,1)
  for(let i=1;i<=4;i++)await server.enter(String(i).repeat(32),'Visitor',code)
  const full=await server.connect()
  full.send('join',{code,token:'e'.repeat(32)})
  assert.match((await full.wait('error')).text,/six players/)
  assert.equal((await a.wait('state',m=>m.players.length===6)).w.builds.length,1)
})

test('invalid invitations, malformed and oversized frames cannot damage a live room',async t=>{
  const server=await lake(t)
  const a=await server.enter(pine,{toString:null})
  assert.equal(a.welcome.players[0].name,'Wayfarer')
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
  for(const msg of ['{','null','[]','{"type":"plan","kind":{"toString":0}}'])a.ws.send(msg)
  a.send('plan',{kind:['wall'],x:13,z:28,r:0})
  a.send('pose',{...pose('axe'),z:'34'})
  a.send('plan',{kind:'cottage',x:13,z:28,r:0})
  const state=await a.wait('state',m=>m.w.builds.length>0)
  assert.deepEqual(state.w.builds.map(b=>b.kind),['cottage'])
  assert.equal(state.players[0].z,34)
  assert.ok(!a.messages.some(m=>m.type==='error'))
  assert.equal(await server.health(),'Kingswake')
})

test('failed saves retain the last good file and the latest in-memory world until recovery',async t=>{
  const server=await lake(t)
  const a=await server.enter(pine,'Pine')
  const {code}=a.welcome
  const file=server.file(code),before=readFileSync(file,'utf8')
  // Force an ordinary write failure even when running as root, in the background
  // and otherwise.
  mkdirSync(file+'.new');mkdirSync(file+'.tmp')
  a.send('plan',{kind:'cottage',x:13,z:28,r:0})
  await a.wait('notice',m=>/Unable to save/.test(m.text))
  assert.equal(readFileSync(file,'utf8'),before)
  await a.close()
  const refused=await server.connect()
  refused.send('join',{code,token:ash})
  assert.match((await refused.wait('error')).text,/Unable to save/)
  rmdirSync(file+'.new');rmdirSync(file+'.tmp')
  const back=await server.enter(pine,'Pine',code)
  assert.equal(back.welcome.w.builds.length,1)
  assert.equal(back.welcome.players.length,1)
  const onDisk=JSON.parse(readFileSync(file,'utf8'))
  assert.equal(onDisk.w.builds.length,1)
  assert.equal(Object.keys(onDisk.people).length,1,'a rejected join must not create a character')
})

test('shutdown saves active lakes and bad save files remain untouched',async t=>{
  const server=await lake(t)
  const a=await server.enter(pine,'Pine')
  const {code}=a.welcome
  a.send('plan',{kind:'wall',x:13,z:28,r:0})
  await a.wait('state',m=>m.w.builds.length===1)
  await server.restart()
  const back=await server.enter(pine,'Pine',code)
  assert.equal(back.welcome.w.builds[0].kind,'wall')
  const broken='c'.repeat(24)
  for(const contents of ['{','null','{}','{"w":{},"people":{},"edits":[]}']){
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
 const lead=await lakeServer.enter(pine,'Pine'),{code}=lead.welcome
 lead.send('expedition',{op:'land'})
 const host=await lead.wait('expedition',m=>!!m.travel)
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
 crew.send('expedition',{op:'home'})
 await crew.wait('expedition',m=>!m.travel)
 await crew.close()
 const again=await invited()
 assert.ok(!again.me.travel)
 assert.equal(again.me.id,me.id)
})

// There is one map. Nobody is ever anywhere else.
test('A new voyage begins ashore on the lake, nothing leads off it, and an old one is brought there',async t=>{
  const server=await lake(t,{KINGSWAKE_COVE:''}),a=await server.enter(pine,'Rowan'),{id,code}=a.welcome,me=m=>m.players.find(p=>p.id===id)
  assert.ok(me(a.welcome).travel)
  assert.equal(me(a.welcome).district,'west')
  assert.equal(a.welcome.release,'local')
  a.send('expedition',{op:'home'})
  a.send('expedition',{op:'yard'})
  await a.wait('state',m=>me(m).atYard&&!me(m).travel)
  a.send('expedition',{op:'home'})
  a.messages.length=0
  assert.ok(me(await a.wait('state')).atYard)
  assert.equal(await server.playing(),1)
  await a.close()
  // A save from the days of the first small map.
  await server.restart()
  const file=server.file(code),old=JSON.parse(readFileSync(file,'utf8'))
  for(const p of Object.values(old.people))Object.assign(p,{travel:null,atYard:false,district:''})
  writeFileSync(file,JSON.stringify(old))
  const back=(await server.enter(pine,'Rowan',code)).welcome.players[0]
  assert.ok(back.travel)
  assert.equal(back.district,'west')
})
