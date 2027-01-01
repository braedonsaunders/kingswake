// OUT=... node tests/shipRooms.mjs for photographs and a turn at speed.
// MEASURE=1 compares the same four watches with and without furniture.
import {fakePad,thumbs} from './gamepad.mjs'
import {mooring} from '../shared/harbours.js'
import {voyage,wait} from './harness.mjs'
import {writeFileSync} from 'node:fs'
import {hulls,vessel} from '../shared/navy.js'
import {hullPlan,lowerDeck} from '../shared/hullDeck.js'
import {cabinOf} from '../shared/cabins.js'
import {shipRoom} from '../shared/shipRooms.js'
import {placementError,snap} from '../shared/workshop.js'
import assert from 'node:assert/strict'
process.env.VITE_DIAG='1'
const measure=!!process.env.MEASURE
function ready(hull){
 const s={...vessel(1,{id:'west',x:-17000,z:1500,yaw:0},hull),name:hulls[hull].name,active:true,anchor:true,crew:8,total:9000,grace:1e9,ambush:1e9,cabinOpen:true,deckFurniture:[],quarterFurniture:[],lowerFurniture:[],furniture:[]}
 s.fit.cloth='silk'
 return s
}
function fit(s,n){
 const {hull}=s,d=hullPlan(hull),c=cabinOf(hull),a=lowerDeck(hull)
 let id=10000
 function add(kind,x,z,r=0,y=d.floors(x,z,0)[0]?.[0]){
  if(!Number.isFinite(y))return false
  const b=shipRoom(s,{x,z,y}),f={kind,x:snap(x),z:snap(z),r}
  if(!b||placementError(b,f))return false
  b.furniture.push({...f,id:++id,rev:0})
  return true
 }
 if(hull==='packet'){
  for(const [kind,x,z,r] of [['chart',-1.6,-1,0],['seat',-1.6,.05,2],['lamp',-2.5,-2],['bloom',-1,-2.35],['pine',-2.45,-3.2],['supper',1.6,-2],['stool',1.2,-1.1],['seat',2,-1,2],['lamp',2.5,-.2],['runner',1.6,-1],['runner',-1.6,1.1],['chest',2,1.3],['banner',-2,1.65],['horn',1.85,2.45]])assert(add(kind,x,z,r),kind)
  for(const [kind,x,z,r] of [['chart',-1.25,11],['lamp',-1.95,11.95],['seat',-1.1,12,2],['runner',0,12],['pine',1.76,12],['chest',1.25,13]])assert(add(kind,x,z,r,c.floor),kind+' in cabin')
  for(const [kind,x,z,r] of [['pot',-1.2,.5],['bench',1.4,.2,1],['cot',-1.3,3],['lamp',-1.1,1.5],['bloom',1.3,2],['chest',1.25,3]])assert(add(kind,x,z,r,a.y),kind+' in hold')
 }
 for(const kind of ['chart','seat','lamp','bloom','chest','stool','pine','banner','stool','seat','lamp']){
  if(id-10000>=n)break
  for(const q of d.spots)if(q.x>0&&add(kind,q.x,q.z))break
 }
 const kinds=['seat','chest','stool','lamp','bloom','supper','stool','stool','stool','runner']
 let i=0
 for(let pass=0;pass<3&&id-10000<n;pass++)for(let j=0;j<d.spots.length&&id-10000<n;j++){
  const q=d.spots[(j*193)%d.spots.length]
  if(add(pass?'stool':kinds[i%kinds.length],q.x,q.z,i%4))i++
 }
 assert.equal(id-10000,n)
 return s
}
const first=measure?'crown':'packet',fitted=fit(ready(first),measure?60:26)
if(measure)assert.equal(fitted.deckFurniture.length+fitted.quarterFurniture.length,60)
if(process.env.CHECK)process.exit(0)
let flagship
const v=await voyage('shipRooms',({p,w,world})=>{
 const port=world.atlas.ports.find(o=>o.id==='oak')
 const spare=vessel(20001,port,'crown')
 flagship={...spare,...mooring(port,spare,world.atlas),uid:20001}

 if(p.first)p.first.s=3
 w.time=680;p.travel=null;p.shipless=false;p.atYard=false
 Object.assign(p.ship,fitted)
},{width:1600,height:900,init:fakePad,quality:'low',options:{chosenFor:'benchmark'},headed:true,nativeFrames:true,preload:'./tests/fightFixture.mjs',before:async page=>{
 await page.route('**/src/navy.js*',async route=>{
  const response=await route.fetch()
  await route.fulfill({response,body:(await response.text()).replace('if(active&&g.scope.aloft',`
   if(window.survey){
    const root=marks.get(s.id).model.root
    const [from,target,fov]=window.survey
    camera.position.copy(root.localToWorld(new T.Vector3(...from)))
    camera.lookAt(root.localToWorld(new T.Vector3(...target)))
    camera.fov=fov
    window.visiting=s.hull
    window.visibleDecks??=()=>Array.from(marks.values()).filter(m=>{
     const root=m.model.root
     return root.visible&&root.getObjectByName('Deck fittings')?.visible
    }).length
   }
   if(active&&g.scope.aloft`)})
 })
}})
const {page}=v
async function view(hull,from,target,angle=74){
 await page.evaluate(view=>window.survey=view,[from,target,angle])
 await page.waitForFunction(hull=>window.visiting===hull,hull,{timeout:18000})
 await wait(1400)
}
try{
 await v.until(s=>s.mode==='nav')
 const hide=await page.addStyleTag({content:"body > *:not(#game){visibility:hidden!important}"})
 const {H}=hulls[first]
 if(measure){
  assert.equal(await page.evaluate(()=>window.kw.options.quality),'low')
  await v.ask(`({world,p,arg})=>{
   for(const key of ['mate','neighbour']){
    const m=world.add(key,key)
    m.shipless=false;m.travel=null;m.atYard=false
    if(key==='mate'){m.own=m.ship;m.mate=p.id;m.ship=p.ship}
    else Object.assign(m.ship,arg,{id:m.id,uid:m.ship.uid,x:p.ship.x+16})
   }
  }`,fitted)
  await view(first,[8,13,33],[8,H,0])
  const sample=()=>page.evaluate(()=>new Promise(done=>{
   let last,start
   const times=[]
   function read(t){
    start??=t
    if(last)times.push(t-last)
    last=t
    if(t-start<9000)return requestAnimationFrame(read)
    times.sort((a,b)=>a-b)
    done({mean:(t-start)/times.length,p50:times[times.length>>1],p95:times[Math.floor(times.length*.95)],frames:times.length})
   }
   requestAnimationFrame(read)
  }))
  const results=[]
  for(const full of [true,false,false,true]){
   const counts=await v.ask(`({world,arg})=>[...world.active.values()].map(p=>{
    const s=p.ship;for(const key of ['deckFurniture','quarterFurniture'])s[key]=arg[key]
    return [s.id,s.deckFurniture.length+s.quarterFurniture.length]
   })`,full?fitted:ready(first))
   await wait(2500)
   assert.equal(await page.evaluate(()=>window.visibleDecks()),full?2:0)
   if(results.length===0)await v.snap('pair')
   assert.deepEqual(counts.map(a=>a[1]),Array(3).fill(full?60:0))
   const result={full,counts,...await sample()};console.log(result);results.push(result)
  }
  const mean=full=>results.filter(r=>r.full===full).reduce((n,r)=>n+r.mean,0)/2
  const ratio=mean(true)/mean(false)
  writeFileSync(v.out+'/paired.json',JSON.stringify({results,ratio}))
  assert.ok(ratio<=1.1,'Furnished / empty frame time '+ratio)
 }else{
  if(!process.env.CONTROLS){
   const c=cabinOf(first),a=lowerDeck(first)
   for(const [name,time,eye,target] of [
    ['day',680,[-2.34,H+1.51,1.25],[-.52,H+.71,-1.48]],
    ['cabin',730,[c.x,c.floor+1.5,c.z+c.run+.18],[-.7,c.floor+.78,c.end-.88]],
    ['hold',750,[0,a.y+1.6,4.94],[0,a.y+.82,.1]],
    ['dusk',1497,[-2.34,H+1.51,1.25],[-.52,H+.71,-1.48]],
    ['night',1700,[-2.34,H+1.51,1.25],[-.52,H+.71,-1.48]]]){
    await v.ask('({w,arg})=>w.time=arg',time)
    await view(first,eye,target,84);await wait(1400);await v.snap(name)
   }
   const s=fit(ready('sovereign'),28)
   await v.ask('({p,w,arg})=>{w.time=660;Object.assign(p.ship,arg)}',s)
   await view(s.hull,[7,11,24],[0,3,1])
   await v.ask('({p,w})=>{Object.assign(p.ship,{anchor:false,canvas:1,sail:3,speed:33.528,gust:w.time+180,order:"sheet"})}')
   await page.keyboard.down('d')
   const film=await page.evaluate(async()=>{
    const stream=document.querySelector('#game canvas').captureStream(30)
    const rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:8000000})
    const chunks=[]
    rec.ondataavailable=e=>chunks.push(e.data)
    const done=new Promise(resolve=>rec.onstop=resolve)
    rec.start()
    const track=[]
    for(let i=0;i<30;i++){
     await new Promise(r=>setTimeout(r,200))
     const {speed,x,z,yaw}=window.kw.p.ship
     track.push({speed,x,z,yaw})
    }
    rec.stop();await done;stream.getTracks().forEach(t=>t.stop())
    const reader=new FileReader()
    const data=await new Promise(resolve=>{reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob(chunks))})
    return {video:data.split(',')[1],track}
   })
   await page.keyboard.up('d')
   console.log(film.track[0],film.track.at(-1))
   writeFileSync(v.out+'/turn.webm',Buffer.from(film.video,'base64'))
   writeFileSync(v.out+'/turn.json',JSON.stringify(film.track))
   assert.ok(film.track[0].speed>33&&Math.abs(film.track.at(-1).yaw-film.track[0].yaw)>1)
   await v.ask(`({p,w,arg})=>{
    p.ships=[arg];w.time=620
    Object.assign(p.ship,{anchor:true,x:arg.x-21*Math.cos(arg.yaw),z:arg.z-21*Math.sin(arg.yaw),yaw:arg.yaw,canvas:0,sail:0,speed:0,turn:0})
   }`,flagship)
   await wait(2000)
   await view(s.hull,[6,4,7],[14,2.1,0])
   await v.snap('buoy')
  }
  await hide.evaluate(el=>el.remove())
  await page.evaluate(()=>{window.survey=null})
  await v.ask(`({p,arg})=>{p.stores.stool=2;Object.assign(p.ship,arg)}`,ready('packet'))
  await wait(1400)
  await page.keyboard.press('e')
  await v.until(s=>s.nav?.deck)
  await wait(750)
  await page.keyboard.press('b')
  await page.waitForSelector('#build-bar')
  await page.locator('[data-do="shelf-Living"]').dispatchEvent('click')
  await page.locator('[data-do="room-stool"]').dispatchEvent('click')
  await page.keyboard.press('r')
  await page.keyboard.press(']')
  await wait(350)
  const pad=thumbs(page,v.snap)
  const selection=()=>page.evaluate(()=>{const {kind,r,rise,x,z,error}=kw.survey.room;return {kind,r,rise,x,z,error}})
  const keyboard=await selection();console.log('keyboard',keyboard)
  assert.equal(keyboard.rise,.05)
  await pad.down('A',0);await wait(550)
  await pad.press('X',180)
  await pad.down('LT');await pad.press('Up',160);await pad.down('LT',0)
  const xbox=await selection();console.log('controller',xbox)
  assert.equal(xbox.r,(keyboard.r+1)%4)
  assert.equal(xbox.rise,.1)
  await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementY:320})))
  await wait(450)
  let red=false,green=false
  for(let i=0;i<31;i++){
   const o=await selection()
   if(o.error&&!red){await v.snap('blocked');red=true}
   if(!o.error&&red){await v.snap('place');green=true;break}
   await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:114})))
   await wait(350)
  }
  assert.ok(green,'No free boards at the helm')
  await pad.press('RT',190)
  await v.until(q=>q.player.ship.quarterFurniture?.some(f=>f.kind==='stool'&&f.rise===.1),4500)
  await pad.press('B',180)
 }
 assert.deepEqual(await page.evaluate(()=>[...kw.safe.seen]),[])
 if(v.errors.length)throw Error(v.errors[0])
}catch(e){await v.snap('failure');throw e}finally{await v.close()}
