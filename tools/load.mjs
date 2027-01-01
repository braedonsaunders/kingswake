// node tools/load.mjs [seconds per lake] [people] [save to copy]
// The ordinary matrix crosses 88 km in free flight. For a full floatplane
// crossing at 60 m/s with extra fuel, use node tools/load.mjs --cross (~25 min).
// LARGE=1 adds 2.6 MB of saved race records. Rates count compressed wire bytes.
// KINGSWAKE_STRICT=1 node --test tests/load.test.js checks the Mac budgets.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
import {WebSocket} from 'ws'
import {World} from '../server/world.js'
import {stats} from '../server/pace.js'
import {found} from '../server/holds.js'
import {heed} from '../shared/tidings.js'
import {vessel} from '../shared/navy.js'
import {seasonAt,yearStartFor} from '../shared/season.js'
import {marches} from '../shared/marches.js'
import {vehicle,travelSeat} from '../shared/transport.js'
import {district} from '../shared/streets.js'
import {journeys,progress,station,travelling} from '../shared/wayfarers.js'

function seed(dir,roles,file,cross,large){
 const world=new World(file?JSON.parse(readFileSync(file)):null),{atlas,w}=world,v=w.province
 if(!file)w.time=450
 w.yearStart=yearStartFor(w.time,roles.includes('sea')?7:1,9)
 const roads=new Map()
 const players=roles.map((role,i)=>{
  const name='Load '+i,p=world.add(name.toLowerCase(),name)
  p.shipless=false;p.district='';p.god=true
  const foot=(x,z)=>p.travel={x,z,y:atlas.height(x,z),yaw:0,pitch:0,steps:0}
  if(role==='sea'){
   p.travel=null
   Object.assign(p.ship,{active:true,anchor:false,x:5000,z:0,yaw:0,speed:4,sail:2,canvas:.6,ambush:1e9})
   const e=vessel(-++w.fleet.seq,{id:'west',x:5080,z:0})
   // Stay on station until the captain signs in.
   Object.assign(e,{active:true,anchor:false,lock:p.id,hunt:'raid',post:0,free:true})
   w.fleet.enemies.push(e)
  }else if(role==='camp'){
   const c=marches.find(c=>c.id==='road-thorn')
   v.encounters[c.id]={};v.enemies=v.enemies.filter(e=>e.group!==c.id)
   foot(c.x,c.z+3);p.tool='sword'
  }else if(role==='car'||role==='horse'||role==='plane'){
   let at
   if(role==='plane')at={x:cross?atlas.bounds.minX:-16600,z:-6300,y:230,yaw:Math.PI/2}
   else{
    for(const j of journeys){
     const phase=progress(j,w.time,w.roadTime?.[j.id]||0),q=station(j,phase)
     if(!travelling(j,w.time,q)||q.end<400||Math.abs(q.x-(role==='horse'?23000:-8000))>6000)continue
     roads.set(role,{j,phase:phase-35});at=station(j,phase-35);break
    }
    assert.ok(at)
   }
   const ride=vehicle(++w.serial,role,p.id,at)
   if(role==='plane')Object.assign(ride,{air:true,y:at.y,v:60,...(cross?{fuel:1500}:{})})
   v.vehicles[ride.id]=ride;p.travel=travelSeat(ride)
  }else if(role==='build'){
   const x=-19704,z=-751
   foot(x,z+2)
   if(!v.holds?.length)found(world,p,{id:++w.serial,x,z})
   for(const h of v.holds)h.with.push(name)
   const piece=(x,z,done)=>v.builds.push({kind:done?'wall':'keep',x,z,y:atlas.height(x,z),r:0,id:++w.serial,owner:p.id,done,count:0,total:74,paid:{}})
   for(let k=v.builds.length;k<299;k++)piece(x-60+k%20*6,z+12+Math.floor(k/20)*4,true)
   piece(x,z-5,false);p.tool='hammer'
   Object.assign(p.goods,{wood:40,stone:40,ore:30})
  }else{
   const port=atlas.ports.find(o=>o.id===role)
   Object.assign(foot(port.landX,port.landZ),district(atlas.source,port).spawn);p.district=role
  }
  return p
 })
 const save=world.save()
 if(large)save.ghosts={...save.ghosts,fixture:Array.from({length:24000},(_,i)=>({x:i,z:i,t:i,sample:'x'.repeat(65)}))}
 const text=JSON.stringify(save)
 writeFileSync(join(dir,'lake.json'),text)
 return {roads,players,size:Buffer.byteLength(text)}
}
const sets={1:['west'],2:['crown','west'],4:['car','horse','crown','west'],6:['sea','camp','car','horse','plane','build']}
export async function load(n,seconds,{file,cross=false,large=false,roles=sets[n]}={}){
 const dir=mkdtempSync(join(tmpdir(),'kw-load-')),peers=[],actions=[],joins=[],errors=[],checks=new Set()
 let child,closed,port,flight=0
 try{
  const {roads,players,size}=seed(dir,roles,file,cross,large)
  child=spawn(process.execPath,['server/index.js'],{cwd:new URL('../',import.meta.url),env:{...process.env,PORT:'0',HOST:'127.0.0.1',KINGSWAKE_PUBLIC:'1',KINGSWAKE_PROFILE:'1',KINGSWAKE_PASSWORD:'',KINGSWAKE_ORIGIN:'',KINGSWAKE_BUILD:join(dir,'none'),KINGSWAKE_DATA:dir}})
  closed=once(child,'close')
  child.stderr.on('data',b=>errors.push(String(b)))
  const deadline=()=>({signal:AbortSignal.timeout(30000)})
  child.stdout.on('data',b=>{port||=Number(/listening on (\d+)/.exec(b)?.[1])})
  while(!port){await Promise.race([once(child.stdout,'data',deadline()),closed]);if(!port&&(child.exitCode!==null||child.signalCode))throw Error(errors.join('\n')||'Server exited before listening')}
  const url='http://127.0.0.1:'+port
  async function enter(peer){
   const start=performance.now(),ws=peer.ws=new WebSocket('ws://127.0.0.1:'+port+'/lake',{headers:{Cookie:peer.cookie}})
   ws.on('error',e=>errors.push(e.message))
   ws.on('message',data=>{
    const m=JSON.parse(data)
    if(m.type==='error')errors.push(m.text)
    if(m.type==='point'&&m.id===peer.p.id&&peer.point){actions.push(performance.now()-peer.point);peer.point=0}
    if(m.type!=='state'&&m.type!=='welcome')return
    peer.state=heed(peer.state,m)
    if(!peer.state){errors.push('Missing revision');return}
    const {w,players}=peer.state,me=players.find(p=>p.id===peer.p.id)
    peer.me=me
    if(m.type==='welcome'){
     peer.base=ws._socket.bytesRead;peer.arrivals+=peer.base
     joins.push(performance.now()-start)
     if(seasonAt(w).ice>.9)checks.add('ice')
     return
    }
    if(peer.role==='camp'&&me.cutAt)checks.add('attack')
    if(me.soar){
     checks.add('soar')
     if(players.some(p=>p!==me&&p.gear))checks.add('flyby')
    }
    if(peer.role==='plane'&&me.travel)flight=Math.max(flight,me.travel.x-peer.p.travel.x)
    if(w.fleet.shots.length)checks.add('shots')
    if(w.province.enemies.some(e=>e.group==='road-thorn'))checks.add('camp')
    if(w.traffic.length)checks.add('traffic')
    if(peer.role==='build'&&w.province.builds.at(-1)?.count)checks.add('build')
    if(me.travel&&Math.hypot(me.travel.x-peer.p.travel.x,me.travel.z-peer.p.travel.z)>.4)checks.add(peer.role)
   })
   await once(ws,'open',deadline());peer.send=a=>ws.send(JSON.stringify(a));peer.send({type:'join',v:5})
   const limit=deadline()
   while(!peer.me){
    if(errors.length)throw Error(errors.join('\n'))
    await once(ws,'message',limit)
   }
  }
  function drive(peer,t,i){
   const {p,role,send,me}=peer,q=p.travel
   if(i%18===0){peer.point=performance.now();send({type:'point',x:i%300,z:0})}
   if(n===2&&role==='crown'&&i>=20){
    // The lookout at full speed can cross a whole lake in seconds.
    // Sweep through the other visitor's position with the body still on shore.
    const west=peers[1].p.travel,d=Math.min(88000,(i-20)*1300)
    send({type:'soar',op:i===20?'up':'view',x:-44000+d,z:west.z})
    if(d===88000&&me.soar)checks.add('crossed')
   }else if(role==='sea'){
    const rev=me.ship.rev
    send({type:'navy',op:'helm',helm:.15,rev})
    if(i%10===0)send({type:'navy',op:'fire',bank:'right',rev})
   }else if(q.ride){
    const v=role==='plane'?60:role==='horse'?13:24,r=roads.get(role)
    const at=r?station(r.j,r.phase+t*v):{...q,x:q.x+t*v,air:true,throttle:1}
    send({...at,type:'transport',op:'move',id:q.ride,v})
   }else{
    const busy=role==='build'||role==='camp'
    const along=busy?0:36-Math.abs(36-t*4%72),yaw=busy?0:q.yaw
    send({type:'expedition',op:'move',x:q.x+Math.sin(yaw)*along,z:q.z-Math.cos(yaw)*along,pitch:0,yaw,tool:busy?p.tool:'hands'})
    if(busy&&i%5===0&&(role==='build'||checks.has('camp')))send({type:'expedition',op:'attack'})
   }
  }
  await Promise.all(players.map(async(p,i)=>{
   const response=await fetch(url+'/me/new',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:p.name,password:'red canoe'}),...deadline()})
   assert.equal(response.status,200)
   peers[i]={p,role:roles[i],cookie:response.headers.get('set-cookie').split(';')[0],bytes:0,arrivals:0}
  }))
  await Promise.all(peers.map(enter))
  const begin=performance.now()
  for(let i=0;performance.now()-begin<seconds*1000;i++){
   if(errors.length)throw Error(errors.join('\n'))
   const t=(performance.now()-begin)/1000
   for(const peer of peers)drive(peer,t,i)
   if(i&&i%15===0&&!cross){
    const peer=peers.at(-1)
    peer.bytes+=peer.ws._socket.bytesRead-peer.base
    peer.ws.close();await once(peer.ws,'close',deadline());peer.me=null;await enter(peer)
   }
   await wait(Math.max(0,begin+(i+1)*100-performance.now()))
  }
  const elapsed=(performance.now()-begin)/1000
  const bytes=peers.map(o=>Math.round((o.bytes+o.ws._socket.bytesRead-o.base)/elapsed))
  const totalBytes=peers.map((o,i)=>Math.round(bytes[i]+o.arrivals/elapsed))
  if(cross)assert.ok(flight>87940,'plane reached '+flight+' m')
  const m=await (await fetch(url+'/metrics',deadline())).json()
  const denied=await fetch(url+'/metrics',{...deadline(),headers:{'X-Forwarded-For':'127.0.0.1'}})
  assert.equal(denied.status,404)
  assert.equal(m.people,n);assert.deepEqual(errors,[])
  return {...m,size,roles,bytes,totalBytes,flight,joins:stats(joins),actions:stats(actions),checks:[...checks]}
 }finally{
  for(const peer of peers)peer?.ws?.terminate()
  if(child){child.kill('SIGTERM');if(child.exitCode===null){await wait(60);if(child.exitCode===null)child.kill('SIGTERM')}await closed}
  rmSync(dir,{recursive:true,force:true})
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const cross=process.argv.includes('--cross')
 for(const n of cross?[6]:+process.argv[3]?[+process.argv[3]]:[1,2,4,6]){
  const m=await load(n,cross?88000/60:+process.argv[2]||10,{cross,file:process.argv[4],large:process.env.LARGE==='1'})
  console.log(n,'people',m.roles,'bytes/s each after welcome',m.bytes,'including joins',m.totalBytes,'flight m',m.flight,'checks',m.checks,'save',m.size,'ticks over 50 ms',m.over50,'memory',m.memory)
  console.table({...Object.fromEntries(['tick','late','loop','gc','joins','actions','bytesPerSecond'].map(k=>[k,m[k]])),...Object.fromEntries(Object.entries(m.parts).filter(([k,v])=>k!=='tick'&&v.worst>.5))})
 }
}
