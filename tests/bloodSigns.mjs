// Two browsers, one private game. The fixture places the pair and refills
// Will between gifts. Only a player's comma key can actually use one.
import {fork} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {once} from 'node:events'
import {mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {steady,pulse,known,wait} from './harness.mjs'
import {looked} from './skipOpening.mjs'
import {starts} from '../server/starts.js'
import {gifts,dens} from '../shared/greatBeasts.js'
import {mill} from '../shared/millwright.js'
import {launch,ownId} from '../shared/skiffs.js'
const list=Object.values(dens).filter(d=>d.gift)
if(process.argv[2]==='lake'){
 const point=starts.get('millwright'),place=point.place
 let lake
 point.time=530;point.month=7
 point.place=(world,p,i)=>{
  lake=world;place(world,p,i)
  p.gifts=Object.fromEntries(list.map(d=>[d.gift,{at:0}]))
  p.blood='stoneskin'
 }
 process.on('message',key=>{
  const [a,b]=lake.active.values(),w=lake.w,v=w.province
  if(key==='arrow'){
   const q=a.travel
   lake.marches.combat.shots.push({id:97,t:0,source:{id:'archer',wild:true},pos:{x:q.x,y:q.y+1.3,z:q.z-.91},v:{x:0,y:0,z:16},life:1,damage:23,arrow:'arrow'})
   return
  }
  const at=(x,z,yaw=0,pitch=-.16)=>{
   x+=mill.x;z+=mill.z
   return {x,z,y:lake.atlas.height(x,z),yaw,pitch,steps:0}
  }
  const swim=(x,z,yaw=0)=>({...at(x,z,yaw,0),swim:true,y:-1.26,depth:0})
  delete v.skiffs[ownId(a)]
  delete v.encounters.rafts
  delete a.note;delete a.bloodCall;delete a.roots
  let q=at(6,-10,0,-.53),r=at(3,-14,2.5)
  if(key==='borrowedstep')r=at(1,-11,1.78)
  if(key==='emberroar')r=at(0,-16,1.9)
  if(key==='raftwood')q=at(11,-17),r=at(6,-16,1.2)
  if(key==='lifeline')q=at(15,-17),r=swim(15,-34,Math.PI)
  if(key==='deepcurrent'||key==='bloodcurrent')q=swim(18,-34,Math.PI/2),r=at(15,-19,.21,-.085)
  if(key==='hatchwing'){
   q=at(6,-10,0,0);q.y+=13;q.fall={vx:0,vy:0,vz:0,heard:w.time}
   r=at(-5,-18,2.12,.66)
  }
  if(key==='drykeel'){
   q=at(15,-28,Math.PI);q.row=ownId(a);q.seat=0;q.y=-.5
   v.skiffs[q.row]=launch(q.x,q.z,q.yaw)
   r=at(10,-17,.43,-.13)
  }
  Object.assign(a,{will:100,blood:key,untilBlood:0,nextGift:0,howl:0})
  for(const [p,travel] of [[a,q],[b,r]]){
   p.travel=travel;p.district=''
   lake.emit({type:'expedition',only:p.id,travel,district:'',atYard:false,...travel.row?{skiff:{op:'in',id:travel.row,seat:0}}:{}})
  }
 })
 await import('../server/index.js')
}else{
 const out=resolve(process.env.OUT||'output/gift-signs')
 mkdirSync(out,{recursive:true})
 const dir=mkdtempSync(out+'/lake-'),errors=[]
 const server=fork(fileURLToPath(import.meta.url),['lake','--dev'],{env:{...process.env,VITE_DIAG:'1',PORT:'0',KINGSWAKE_DATA:dir},stdio:['ignore','pipe','inherit','ipc']})
 const closed=once(server,'close')
 let browser
 try{
  let line='',port
  while(!(port=line.match(/listening on (\d+)/)?.[1]))line+=String((await once(server.stdout,'data',{signal:AbortSignal.timeout(50000)}))[0])
  const url='http://127.0.0.1:'+port+'/'
  browser=await chromium.launch({channel:'chrome',args:steady})
  async function enter(name){
   const p=await browser.newPage({viewport:{width:1600,height:900}})
   p.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message))errors.push(e.message)})
   p.on('console',m=>{if(m.type()==='error'&&!/vite|24678|404/.test(m.text()))errors.push(m.text().slice(0,180))})
   await p.addInitScript(pulse)
   await p.addInitScript(()=>localStorage.kwOptions=JSON.stringify({quality:'high',mute:true}))
   await known(p,url,name)
   return p
  }
  const a=await enter('Rowan'),b=await enter('Iris')
  const {id}=await (await a.request.post(url+'games',{data:{op:'create',name:'Old blood',point:'millwright',public:true}})).json()
  assert.ok(id)
  for(const p of [a,b]){
   await p.goto(url+'?game='+id)
   await p.waitForFunction(()=>window.kw?.walker&&document.querySelector('#loading')?.hidden,null,{timeout:100000})
   await p.waitForFunction(()=>document.querySelector('#dialog.mirror .mr')||kw.mode==='play')
   if(await p.locator('#dialog.mirror .mr').count())await looked(p)
   await p.waitForFunction(()=>kw.mode==='play')
   if(!await p.evaluate(()=>!!document.pointerLockElement))await p.mouse.click(800,450)
   await p.keyboard.press('F2')
  }
  const caster=await a.evaluate(()=>kw.p.id)
  const snap=(p,k)=>p.screenshot({path:out+'/'+k+'.jpg',quality:89})
  const failed=[]
  // Check the witness's own snapshot, including the lasting physical
  // effects that continue independently of the hunter's chosen gift.
  const check=async k=>b.waitForFunction(([id,k])=>{
   const p=kw.players.find(o=>o.id===id),v=kw.w.province,t=kw.w.time
   if(p?.blood!==k)return false
   switch(k){
    case 'mistmire':return v.fields?.some(x=>x.mist&&x.by===id)
    case 'borrowedstep':return v.fields?.some(x=>x.k===k&&x.by===id)
    case 'raftwood':return v.encounters.rafts?.[id]?.until>t
    case 'lifeline':return v.encounters.lifelines?.[id]?.to===kw.p.id
    case 'rootsnare':return p.roots?.until>t
    case 'drykeel':return v.skiffs[p.travel.row]?.portage?.until>t
    case 'windcall':return p.travel.sideWind>t
    case 'emberroar':return p.bloodCall?.until>t
    case 'hatchwing':return p.travel.fall?.wings>t
    default:return p.untilBlood>t
   }
  },[caster,k],{timeout:3400})
  const order=list.map(o=>o.gift).sort((a,b)=>Number(a==='mistmire')-Number(b==='mistmire'))
  for(const key of order){
   if(process.argv.length>2&&!process.argv.slice(2).includes(key))continue
   try{
    server.send(key)
    await a.waitForFunction(k=>kw.p.blood===k&&kw.mode==='play',key,{timeout:5000})
    await wait(key==='hatchwing'?45:410)
    if(key==='borrowedstep'){await a.keyboard.down('d');await wait(730);await a.keyboard.up('d')}
    if(gifts[key].tap)await a.keyboard.press(',');else await a.keyboard.down(',')
    await check(key)
    if(key==='holdnote'){
     server.send('arrow')
     await b.waitForFunction(id=>kw.players.find(o=>o.id===id).note,caster,{timeout:3100})
    }
    await wait(key==='emberroar'?390:240)
    await snap(b,key)
    if(key==='holdnote'){
     await snap(a,key+'-aim');await a.keyboard.press(',')
     await b.waitForFunction(id=>!kw.players.find(o=>o.id===id).note,caster,{timeout:3100})
    }
    if(key==='lifeline'){
     await b.keyboard.press('e')
     await b.waitForFunction(()=>!kw.walker.swim,null,{timeout:3100})
    }
    if(key==='packscent'){
     await a.keyboard.up(',');await wait(320);await a.keyboard.press(',')
     await b.waitForFunction(id=>kw.players.find(o=>o.id===id).bloodCall,caster,{timeout:3100})
    }
    console.log(key,'ok')
   }catch(e){
    console.log(key,e.message,await a.evaluate(()=>[kw.mode,kw.p.blood,kw.p.will,kw.p.travel,document.body.innerText.slice(-260)]))
    failed.push(key);await snap(a,key+'-stop')
   }finally{await a.keyboard.up(',')}
  }
  console.log('Failures',failed,errors.slice(0,5))
  assert.deepEqual(failed,[]);assert.deepEqual(errors,[])
 }finally{
  try{await browser?.close()}finally{server.kill();await closed;rmSync(dir,{recursive:true,force:true})}
 }
}
