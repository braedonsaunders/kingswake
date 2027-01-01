import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,mkdirSync,readdirSync,readFileSync,rmSync,rmdirSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {treeStrikes,rockStrikes} from '../shared/woods.js'
import {nearbyGrove} from '../shared/grove.js'
import {loadAtlas} from '../server/atlas.js'
import {heed} from '../shared/tidings.js'
import {WebSocket} from 'ws'

const entry=fileURLToPath(new URL('../server/index.js',import.meta.url))
const deadline=()=>({signal:AbortSignal.timeout(60000)})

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
    let line=''
    while(!line.includes('Kingswake listening on ')){
      const [chunk]=await once(child.stdout,'data',deadline())
      line+=chunk
    }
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
  // Somebody the lake knows, by name and password as in a browser.
  async function pass(name,word){
    const r=await fetch('http://127.0.0.1:'+port+'/me/new',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,password:'red canoe',word}),...deadline()})
    assert.equal(r.status,200,name);return r.headers.get('set-cookie').split(';')[0]
  }
  async function connect(name){
    const ws=new WebSocket('ws://127.0.0.1:'+port+'/lake',{handshakeTimeout:5000,headers:name?{Cookie:await pass(name)}:{}})
    clients.add(ws)
    const messages=[]
    // Everything once and then only what is new. A test wants to see all of it.
    let heard=null
    ws.on('message',data=>{
      const m=JSON.parse(data)
      if(m.type==='welcome'||m.type==='state'){heard=heed(heard,m);assert.ok(heard,'missed something')}
      messages.push(m.type==='state'?{type:'state',size:data.length,...heard}:m)
    })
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
        await once(ws,'message',limit).catch(e=>{throw Error('Waiting for '+type+' '+match+' '+messages.filter(m=>m.type==='notice').map(m=>m.text).slice(-3),{cause:e})})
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
  async function enter(name){
    const client=await connect(name)
    client.send('join')
    return {...client,welcome:await client.wait('welcome')}
  }
  await start()
  return {
    connect,enter,dir,file:join(dir,'lake.json'),
    health:async()=> (await fetch('http://127.0.0.1:'+port+'/health',deadline())).text(),
    playing:async()=>+(await fetch('http://127.0.0.1:'+port+'/health',deadline())).headers.get('x-kingswake-playing'),
    get at(){return 'http://127.0.0.1:'+port},quit:()=>stop(),open:()=>start(),
    restart:async()=>{await stop();await start()},
    // Everybody leaves, their places in the save are changed, and the lake opens again.
    async settle(places){
      await stop()
      const file=join(dir,'lake.json'),saved=JSON.parse(readFileSync(file,'utf8'))
      for(const p of Object.values(saved.people))Object.assign(p,places[p.name])
      writeFileSync(file,JSON.stringify(saved))
      await start()
    }
  }
}

// A stretch of wild shore a short walk from Still Water.
const X=-21000,Z=383,atlas=loadAtlas()
const wild=type=>nearbyGrove(atlas,X,Z,35).filter(n=>n.type===type&&n.y>1)
const at=(x,z,more)=>({district:'',atYard:false,travel:{x,z,y:atlas.height(x,z),yaw:0,pitch:0,steps:0},...more})
const move=(me,tool,more)=>({op:'move',x:me.travel.x,z:me.travel.z,yaw:0,pitch:0,tool,...more})
const mine=m=>m.players.find(p=>p.id===m.id)

test('a broken socket rejoins a moving crew without another invitation',async t=>{
 const server=await lake(t)
 const first=await server.enter('Pine'),ship=mine(first.welcome).ship
 await server.enter('Ash')
 Object.assign(ship,{active:true,x:-17000,z:1500,yaw:1,speed:5,sail:2,anchor:false,grace:1e9,ambush:1e9})
 await server.settle({Pine:{ship,first:{s:9},travel:null,atYard:false},Ash:{first:{s:9}}})
 const a=await server.enter('Pine'),b=await server.enter('Ash'),id=a.welcome.id
 b.send('mate',{op:'join',id})
 await b.wait('rejoin',m=>m.where==='sea')
 b.send('navy',{op:'station',job:'right'})
 const before=await a.wait('state',m=>m.players.some(p=>p.ship?.stations?.right===b.welcome.id))
 const x=before.players.find(p=>p.id===id).ship.x
 await b.close(true)
 await a.wait('state',m=>m.players.length===1&&m.players[0].ship.x>x+1)
 const again=await server.enter('Ash'),p=mine(again.welcome)
 assert.equal(p.mate,id)
 assert.equal(p.ship.id,id)
 assert.equal(p.ship.stations.right,p.id)
 assert.ok(p.ship.x>x+1&&p.deckhand&&!p.travel)
 await a.wait('state',m=>m.players.some(q=>q.id===p.id&&q.mate===id&&q.ship.stations?.right===p.id))
})

test('two peers transfer harvests, plans and cuts, then reconnect independently after a restart',async t=>{
  const server=await lake(t)
  assert.equal(await server.health(),'Kingswake')
  let a=await server.enter('<Pine!>')
  const {id}=a.welcome
  assert.equal(a.welcome.players[0].name,'Pine')
  let b=await server.enter('Ash')
  assert.notEqual(b.welcome.id,id)
  assert.equal(b.welcome.players.length,2)
  assert.ok(!('people' in b.welcome))
  await a.wait('state',m=>m.players.length===2)

  const [tree]=wild('tree'),[rock]=wild('rock')
  await server.settle({Pine:at(tree.x,tree.z+2),Ash:at(rock.x,rock.z+2)})
  a=await server.enter('Pine')
  b=await server.enter('Ash')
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
  assert.equal(down.players.find(p=>p.id===id).goods.wood,0)
  await a.wait('state',m=>m.w.time>down.w.province.logs[tree.id].at+2.1)
  a.send('expedition',{op:'attack'})
  const split=await b.wait('state',m=>m.w.province.logs[tree.id]?.hits===1)
  await a.wait('state',m=>m.w.time>=split.w.time+.4)
  a.send('expedition',{op:'attack'})
  const stack=await b.wait('state',m=>m.w.province.piles.some(o=>o.timber))
  assert.equal(stack.players.find(p=>p.id===id).goods.wood,0)
  a.send('goods',{op:'take',id:stack.w.province.piles.find(o=>o.timber).id})
  let stone
  for(const peer of [a,b]){
    const {players}=await peer.wait('state',m=>m.players.some(p=>p.goods.wood===6)&&m.players.some(p=>p.goods.stone>0))
    assert.equal(players.find(p=>p.id!==id).goods.wood,0)
    stone=players.find(p=>p.id!==id).goods.stone
    assert.equal(players.find(p=>p.id===id).skills.logging,1)
    assert.equal(players.find(p=>p.id!==id).skills.mining,1)
  }

  await server.settle({Pine:at(X,Z),Ash:at(X+1.5,Z)})
  a=await server.enter('Pine')
  b=await server.enter('Ash')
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
  await a.wait('state',m=>m.w.province.builds[0]?.count>0)
  await a.close(true)
  await b.wait('notice',m=>m.text==='Pine departed')
  const alone=await b.wait('state',m=>m.players.length===1&&m.w.province.builds[0]?.count>0)
  assert.equal(alone.players[0].id,b.welcome.id)
  const cancel={op:'cancel',id:planned.w.province.builds[0].id}
  b.send('expedition',cancel)
  assert.match((await b.wait('notice',m=>!!m.only)).text,/cannot change/)
  a=await server.enter('Pine')
  a.send('expedition',cancel)
  await b.wait('state',m=>!m.w.province.builds.length)
  a.send('goods',{op:'drop',key:'wood',n:4})
  const pile=await b.wait('state',m=>m.w.province.piles.length===1)
  b.send('goods',{op:'take',id:pile.w.province.piles[0].id})
  b.send('craft',{kind:'bow'})
  const changed=await b.wait('state',m=>m.players.some(p=>p.gear.bow))
  assert.equal(changed.players.find(p=>p.id===id).goods.wood,2)
  assert.equal(changed.players.find(p=>p.id!==id).goods.stone,stone-2)
  await a.close()
  await b.close()
  await server.restart()

  const file=readFileSync(server.file,'utf8')
  assert.equal(Object.keys(JSON.parse(file).people).length,2)
  const returned=await server.enter('Pine')
  const welcome=returned.welcome
  assert.equal(welcome.id,id)
  assert.equal(welcome.players.length,1)
  assert.equal(welcome.players[0].name,'Pine')
  assert.equal(welcome.players[0].guard,false)
  assert.equal(welcome.players[0].skills.logging,1)
  assert.equal(welcome.players[0].skills.mining,1)
  assert.ok(!welcome.players[0].gear.bow)
  assert.deepEqual(welcome.players[0].goods,changed.players.find(p=>p.id===id).goods)
  assert.deepEqual(welcome.earth,[cut.e])
  const other=await server.enter('Ash')
  assert.equal(other.welcome.id,b.welcome.id)
  assert.equal(other.welcome.players.find(p=>p.id===b.welcome.id).gear.bow,true)
})

test('one lake hands over duplicate joins, reject excess ones and route private corrections',async t=>{
  const server=await lake(t)
  await server.enter('Pine')
  await server.settle({Pine:at(X,Z)})
  const first=await server.enter('Pine')
  // The same person from a second tab, or after a dropped line, takes over.
  const a=await server.enter('Pine')
  await first.wait('moved')
  assert.equal(a.welcome.id,first.welcome.id)
  assert.equal(a.welcome.players.length,1)
  const b=await server.enter('Ash')
  a.send('expedition',{...move(mine(a.welcome),'axe'),x:X+60})
  const back=await a.wait('expedition')
  assert.equal(back.only,a.welcome.id)
  assert.equal(back.travel.x,X)
  // Whatever was still on its way from the old place does not count. From the new one it does.
  assert.ok(back.placed>0)
  const step=(x,placed)=>a.send('expedition',{...move(mine(a.welcome),'axe'),x,placed})
  step(X-4,back.placed-1);step(X+1,back.placed)
  await a.wait('state',m=>m.players.find(p=>p.id===a.welcome.id).travel.x===X+1)
  assert.ok(!a.messages.some(m=>m.type==='state'&&m.players.find(p=>p.id===a.welcome.id)?.travel?.x===X-4))
  step(X,back.placed)
  a.send('craft',{kind:'steel'})
  assert.match((await a.wait('notice',m=>!!m.only)).text,/forge/)
  a.send('expedition',{op:'plan',kind:'cottage',x:X-15,z:Z,r:0})
  await b.wait('state',m=>m.w.province.builds.length===1)
  // What is meant for one person reaches nobody else. Ash may well be told something of their own.
  assert.deepEqual(b.messages.filter(m=>m.only&&m.only!==b.welcome.id),[])
  for(let i=1;i<=4;i++)await server.enter('Visitor '+i)
  const full=await server.connect('Late')
  full.send('join')
  assert.match((await full.wait('error')).text,/Six people/)
  assert.equal((await a.wait('state',m=>m.players.length===6)).w.province.builds.length,1)
})

test('somebody nobody knows, malformed and oversized frames cannot damage a live room',async t=>{
  const server=await lake(t)
  const {welcome}=await server.enter('Wayfarer');assert.equal(welcome.fresh,true)
  await server.settle({Wayfarer:at(X,Z)})
  const a=await server.enter('Wayfarer');assert.equal(a.welcome.fresh,false)
  await assert.rejects(server.connect(),/401/)
  // Whatever a page says about who it is, it is who it signed in as.
  const sly=await server.connect('Birch');sly.send('join',{name:'Wayfarer',key:'wayfarer'});assert.equal(mine(await sly.wait('welcome')).name,'Birch');await sly.close()
  const invalid=await server.connect('Cedar')
  const rejected=once(invalid.ws,'close',deadline())
  invalid.send('hello',{name:'Pine'})
  assert.equal((await rejected)[0],1008)
  const large=await server.connect('Cedar')
  const limited=once(large.ws,'close',deadline())
  large.ws.send('x'.repeat(8193))
  assert.equal((await limited)[0],1009)
  for(const msg of ['{','null','[]','{"type":"expedition","op":"plan","kind":{"toString":0}}'])a.ws.send(msg)
  a.send('expedition',{op:'plan',kind:['wall'],x:X-15,z:Z,r:0})
  a.send('expedition',{...move(mine(a.welcome),'axe'),z:String(Z)})
  a.send('expedition',{op:'plan',kind:'cottage',x:X-15,z:Z,r:0})
  const state=await a.wait('state',m=>m.w.province.builds.length>0)
  assert.deepEqual(state.w.province.builds.map(b=>b.kind),['cottage'])
  assert.equal(state.players.find(p=>p.name==='Wayfarer').travel.z,Z)
  assert.ok(!a.messages.some(m=>m.type==='error'))
  assert.equal(await server.health(),'Kingswake')
})

test('failed saves retain the last good file and the latest in-memory world until recovery',async t=>{
  const server=await lake(t)
  await server.enter('Pine')
  await server.settle({Pine:at(X,Z)})
  const a=await server.enter('Pine')
  const file=server.file,before=readFileSync(file,'utf8')
  // Force an ordinary write failure even when running as root, in the background
  // and otherwise.
  mkdirSync(file+'.new');mkdirSync(file+'.tmp')
  a.send('expedition',{op:'plan',kind:'cottage',x:X-15,z:Z,r:0})
  await a.wait('notice',m=>/Unable to save/.test(m.text))
  assert.equal(readFileSync(file,'utf8'),before)
  await a.close()
  const refused=await server.connect('Ash')
  refused.send('join')
  assert.match((await refused.wait('error')).text,/Unable to save/)
  rmdirSync(file+'.new');rmdirSync(file+'.tmp')
  const back=await server.enter('Pine')
  assert.equal(back.welcome.w.province.builds.length,1)
  assert.equal(back.welcome.players.length,1)
  const onDisk=JSON.parse(readFileSync(file,'utf8'))
  assert.equal(onDisk.w.province.builds.length,1)
  assert.equal(Object.keys(onDisk.people).length,1,'a rejected join must not create a character')
})

test('shutdown saves active lakes and bad save files remain untouched',async t=>{
  const server=await lake(t)
  await server.enter('Pine')
  await server.settle({Pine:at(X,Z)})
  const a=await server.enter('Pine')
  a.send('expedition',{op:'plan',kind:'cottage',x:X-15,z:Z,r:0})
  await a.wait('state',m=>m.w.province.builds.length===1)
  await server.restart()
  const back=await server.enter('Pine')
  assert.equal(back.welcome.w.province.builds[0].kind,'cottage')
  await back.close(true)
  for(const contents of ['{','null','{}','{"w":{},"people":{},"earth":[]}']){
    await server.quit();writeFileSync(server.file,contents);await server.open(/did not open/)
    const c=await server.connect('Ash')
    c.send('join')
    assert.match((await c.wait('error')).text,/could not load/i)
    assert.equal(readFileSync(server.file,'utf8'),contents)
  }
  assert.equal(await server.health(),'Kingswake')
})

// There is one map. Nobody is ever anywhere else.
test('somebody new begins ashore, and whoever is nowhere is brought there',async t=>{
  const server=await lake(t),a=await server.enter('Rowan'),{id}=a.welcome,me=m=>m.players.find(p=>p.id===id)
  assert.ok(me(a.welcome).travel)
  assert.equal(me(a.welcome).district,'west')
  assert.equal(a.welcome.release,'local')
  for(const page of ['button','errand'])a.send('first',{op:'talk',page})
  a.send('first',{op:'lot'})
  await a.wait('first',m=>m.op==='lot')
  a.send('expedition',{op:'yard'})
  await a.wait('state',m=>me(m).atYard&&!me(m).travel)
  assert.equal(await server.playing(),1)
  await a.close()
  await server.settle({Rowan:{travel:null,atYard:false,district:''}})
  const back=mine((await server.enter('Rowan')).welcome)
  assert.ok(back.travel)
  assert.equal(back.district,'west')
})

test('the shared lake is there for everybody, goes on without them, and is the same one after a restart',async t=>{
  const server=await lake(t)
  const a=await server.enter('Pine'),b=await server.enter('Ash')
  assert.notEqual(a.welcome.id,b.welcome.id)
  await a.close(true);await b.close(true)
  await new Promise(done=>setTimeout(done,1500))
  const again=await server.enter('Pine');assert.equal(again.welcome.id,a.welcome.id)
  assert.ok(again.welcome.w.time>b.welcome.w.time+1,again.welcome.w.time+' after '+b.welcome.w.time)
  await again.close(true);await server.restart()
  const later=await server.enter('Ash');assert.equal(later.welcome.id,b.welcome.id);assert.ok(later.welcome.w.time>=again.welcome.w.time)
})
test('characters are kept by name, whatever they were filed under, and whoever takes the name takes them up',async t=>{
  const server=await lake(t),a=await server.enter('Pine')
  await a.close(true);const saved=JSON.parse(readFileSync(server.file,'utf8'));await server.quit()
  saved.people={f00d:{...saved.people.pine,name:'Pine'},beef:{...saved.people.pine,id:900,name:'pine'}};writeFileSync(server.file,JSON.stringify(saved));await server.open()
  assert.equal((await server.enter('  PINE ')).welcome.id,a.welcome.id)
  const other=await server.enter('pine 2');assert.equal(other.welcome.id,900);assert.equal(other.welcome.fresh,false)
})

test('who was there all along and who comes now see the same lake',async t=>{
  const server=await lake(t)
  let a=await server.enter('Ash'),b=await server.enter('Birch')
  await a.close();await b.close()
  await server.settle({Ash:at(X,Z),Birch:at(X+3,Z)})
  a=await server.enter('Ash');b=await server.enter('Birch')
  const me=mine(a.welcome)
  for(let i=0;i<12;i++){
    a.send('expedition',move(me,i%2?'axe':'shovel',{x:me.travel.x+i*.12,guard:i%3===0,pitch:-1.2}));a.send('expedition',{op:'attack'})
    b.send('expedition',move(mine(b.welcome),'hands',{yaw:i/5}))
    await a.wait('state')
  }
  await b.close();b=await server.enter('Birch')
  const c=await server.enter('Cedar'),{time}=c.welcome.w
  const next=await a.wait('state',m=>m.players.length===3&&m.w.time>=time)
  const other=await c.wait('state',m=>m.w.time===next.w.time)
  assert.deepEqual({w:other.w,players:other.players},{w:next.w,players:next.players})
  // Joining introduces a whole character, including their equipment and
  // inventory. Subsequent frames should carry only what changed.
  assert.ok(next.size<=8*1024,'Join update was '+next.size+' bytes')
  const following=await a.wait('state',m=>m.w.time>next.w.time&&m.players.length===3)
  assert.ok(following.size<3000,'Ordinary update was '+following.size+' bytes')
})

test('an older lake is archived once, leaving the existing accounts and passwords intact',async t=>{
  const server=await lake(t)
  const a=await server.enter('Birch')
  await a.close()
  await server.quit()
  const accounts=join(server.dir,'accounts.json'),book=readFileSync(accounts,'utf8')
  const old=JSON.parse(readFileSync(server.file,'utf8'))
  delete old.version
  old.w.stock={food:4,gold:98,wood:1,stone:0,ore:0}
  const original=JSON.stringify(old)
  writeFileSync(server.file,original)
  await server.open()
  const back=await server.enter('Birch')
  assert.equal(mine(back.welcome).gold,0)
  await back.close()
  await server.restart()
  const files=readdirSync(server.dir).filter(f=>/^lake[.]before-.*[.]json$/.test(f))
  assert.equal(files.length,1)
  assert.equal(readFileSync(join(server.dir,files[0]),'utf8'),original)
  assert.equal(readFileSync(accounts,'utf8'),book)
})
