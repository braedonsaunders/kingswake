// A fixed step lets two views of the same shot be compared joint by joint.
// The range is empty except for one person. The delay is round trip.
import {createServer} from 'vite'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {harm,tickCitizens} from '../server/citizens.js'
import {clear,jurisdiction} from '../server/justice.js'
import {start,hitRoad,tickTraffic} from '../server/wayfarers.js'
import {journeys} from '../shared/wayfarers.js'
import {homeAt} from '../shared/farms.js'
import {keeperAt} from '../shared/processionPeople.js'
import {absent} from '../shared/citizens.js'
import {layDown} from '../server/loot.js'
import {DAY} from '../shared/holds.js'

const out='output/human',width=258,height=260
let server,browser,timer
async function run(){
 await mkdir(out,{recursive:true})
 const world=new World(),{w}=world,p=world.add('one','Marin')
 let pen
 for(let i=-245;i<=245&&!pen;i++)for(let j=-50;j<=50&&!pen;j++)pen=homeAt(world.atlas,i,j)?.pens.find(b=>b.kind==='sheepfold')
 const pearl=keeperAt(pen,630)
 const rows=[
  ['Pearl Rowe',pearl.key,pearl.as,'tend',0],
  ['Hotel driver','cab','docker','car',1],
  ['City','city.walker','clerk','walk',2],
  ['Crew','crew.31.0','sailor','haul',3],
  ['Bandit',41,'raider','walk'],['Watch',-42,'guard','walk'],
  ['Town','town.west.5','elder'],['Camp','camp.host','sailor'],
  ['Fair','noelville-fairground.fortune','goodwife'],['Wayfarer','pack','docker','walk'],
  ['Rider','doctor','goodwife','horse'],['Ferry','steam.augusta.hand','sailor','sit'],
  ['Train','rail.seat','merchant','sit'],['Shop','town.west.0','smith'],
  ['Quest','quest.veil/nest','goodwife']
 ].map(([name,key,as,clip,picture])=>{
  const road=journeys.find(j=>j.role===key)
  const v=road&&start(road,630).v
  return {name,as,clip,picture,id:v?.id??key,car:v&&{...v,x:0,y:0,z:0,yaw:0,pitch:0,v:1.6},seed:Math.round(pen.x*101+pen.z*331)}
 })
 server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'})
 await server.listen()
 browser=await chromium.launch({channel:'chrome',timeout:25000})
 const page=await browser.newPage({viewport:{width:width*6,height:height*4}})
 page.on('pageerror',e=>console.error(e.message))
 page.on('console',m=>{if(m.type()==='error'||m.text().startsWith('shot '))console.log(m.text().slice(0,180))})
 await page.exposeFunction('settle',async(i,m)=>{
  const {name,id,as,car}=rows[i],at=m.at
  w.time=630;w.province.bodies=[];w.province.casualties={}
  p.travel={x:0,y:0,z:6};p.tool='rifle'
  const target={x:0,y:0,z:0,as,key:id,name,saved:true,angle:0}
  let back
  if(car){
   const j=journeys.find(j=>j.id===id)
   world.traffic=new Map([[id,{...start(j,630),v:car}]])
   hitRoad(world,{id},p,128,{...m.wound,time:w.time})
  }else if(typeof id==='number'){
   layDown(world,{...target,id,wound:m.wound,kind:id>0?'bandit':'vanguard'})
  }else harm(world,p,target,128,null,[],clear,{at,gun:'rifle',kind:'pierce'})
  const body=structuredClone(w.province.bodies[0])
  assert.equal(body.actor,id)
  p.travel.x=450;w.time++;world.beats=10
  if(car){tickTraffic(world);back=w.roadBook[id]?.hp===57}
  else if(typeof id==='string'){
   tickCitizens(world,clear,jurisdiction)
   back=!absent(w,id)&&!w.province.bodies.some(o=>o.actor===id)
  }
  return {body,back}
 })
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"></body>'}))
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/blank')
 const records=await page.evaluate(async({rows,W,H})=>{
  const {T,r,sheet,photo,ready}=await (await import('/tests/studio.mjs')).studio()
  const {loadProps}=await import('/src/props.js'),{loadSurfaces}=await import('/src/surfaces.js')
  await Promise.all([loadProps(r),loadSurfaces(r)])
  const {makePerson}=await import('/src/people.js'),{wear,dressFigures}=await import('/src/figures.js')
  const {outfit}=await import('/src/wardrobe.js'),{seeded}=await import('/shared/rules.js')
  const {errand}=await import('/src/errands.js'),{sit}=await import('/src/rides.js')
  const {driver}=await import('/src/wayfarers.js')
  const {ownShot}=await import('/src/ownShot.js'),{sight}=await import('/src/shotView.js')
  const {hitPerson,finishHits}=await import('/src/humanImpact.js'),{remains}=await import('/src/remains.js')
  dressFigures(r)
  const records=[],ctx=sheet.getContext('2d'),dt=1/60
  function stage(row){
   const {id,car,as,clip,seed}=row,scene=new T.Scene(),camera=new T.PerspectiveCamera(36,W/H,.02,70)
   const game={p:{id:1,x:0,y:0,z:6,gear:{}},walker:{x:0,z:6},clock:1,w:{time:630,province:{builds:[],bodies:[]},traffic:car?[car]:[],enemies:[],builds:[]},t:{ray:()=>null,camps:[]}}
   const fighter=!car&&typeof id==='number'
   if(fighter)game.w.enemies.push({id,x:0,y:0,z:0,hp:57})
   const own=ownShot(game,()=>[]),draw=remains(scene,game)
   const rnd=seeded(seed),look=row.picture===0?outfit(as,rnd):clip==='car'?driver({root:scene},car).look:null
   const who=wear(makePerson(fighter?id>0?'bandit':'vanguard':'settler',as),id,look)
   const group=who.group,habit=errand(group)
   if(row.picture===0)group.scale.setScalar(.94+rnd()*.1)
   group.shotId=id
   if(fighter&&id>0)game.actorOf=()=>who
   scene.add(group,new T.HemisphereLight(0xdaf1ff,0x927255,2.4))
   const sun=new T.DirectionalLight(0xffefdf,3.6)
   sun.position.set(3,5,4);scene.add(sun)
   scene.background=new T.Color(0x718797)
   const floor=new T.Mesh(new T.PlaneGeometry(30,30),new T.MeshStandardMaterial({color:0x625e52}))
   floor.rotation.x=-Math.PI/2;scene.add(floor)
   function pose(n){
    const t=630+n*dt
    who.update(t,clip==='walk'?.6:0,0,false,{id:8,tool:'hands'},t)
    if(clip==='car'||clip==='sit')sit(who,[0,clip==='car'?1.19:.57,0])
    if(clip==='horse')sit(who,[0,1.74,0],{thigh:.62,calf:-.84,apart:.66})
    if(clip==='haul'||clip==='tend')habit.do(clip,1,t,{since:t})
    group.position.x=car?n*dt*1.6:0
    finishHits(scene,game.w.time)
    scene.updateMatrixWorld(true)
   }
   function hit(m){
    if(fighter)who.struck(m.wound.x,m.wound.z,1,0,m.wound)
    else hitPerson(scene,m,game.w.time,game.w.traffic)
   }
   return {game,own,who,group,scene,camera,pose,hit,draw}
  }
  for(const [i,row] of rows.entries()){
   const {name,id,picture}=row
   const a=stage(row),b=stage(row)
   await ready(a.group)
   for(let n=-8;n<=0;n++){a.pose(n);b.pose(n)}
   const {camera,scene,game,own}=a
   const joint=(o,k)=>o.getObjectByName(k).getWorldPosition(new T.Vector3())
   const look=joint(a.group,'chest');look.y+=.06
   camera.position.set(0,1.6,6);camera.lookAt(look);camera.updateMatrixWorld()
   const view=sight(scene,camera,630,'rifle')
   const {events,report}=own.fire({k:'rifle',sight:view,seed:51,steady:true})
   const m=events.find(m=>m.enemy===id)
   if(!m)throw Error(name+' no hit '+JSON.stringify(view.poses))
   const wait=new Promise(done=>setTimeout(done,150))
   const result=window.settle(i,m)
   a.hit(m)
   let reaction=0,reply
   camera.position.set(2.8,1.53,2.97);camera.lookAt(0,1.12,0)
   const samples=[a,b].map(v=>({v,step:[0,0],last:['head','hips'].map(k=>joint(v.group,k))}))
   for(let n=1;n<=220;n++){
    if(n===9){
     await wait;reply=await result
     own.answer(report)
     if(!own.shown({...m,early:false}))throw Error('Unmatched answer')
     b.hit({...m,wound:reply.body.wound})
    }
    for(const s of samples){
     const {v}=s
     v.game.clock=1+n*dt;v.game.w.time=630+n*dt
     if(n===10)v.game.w.province.bodies=[reply.body]
     v.draw()
     if(n<10)v.pose(n)
     v.scene.updateMatrixWorld(true)
     const o=n>=10?v.scene.getObjectByName('Body · '+reply.body.by):v.group
     const points=['head','hips'].map(k=>joint(o,k))
     if(n===1&&v===b)reaction=points[0].distanceTo(samples[0].last[0])
     if(n>=10){
      const delta=points.map((p,j)=>p.distanceTo(s.last[j]))
      if(n===10)s.handoff=Math.max(...delta)
      s.step=s.step.map((d,j)=>Math.max(d,delta[j]))
     }
     s.last=points
    }
    if(picture!=null&&n>=8&&n<14){
     const x=(n-8)*W,y=picture*H
     photo(scene,camera,x,4*H-y-H,W,H)
     ctx.fillStyle='#162229';ctx.fillRect(x,y+H-24,W,24)
     ctx.fillStyle='white';ctx.font='14px sans-serif'
     ctx.fillText(name+'    '+Math.round(n*1000/60)+' ms',x+10,y+H-7)
    }
   }
   const mm=x=>Math.round(1000*x),data={name,reaction:mm(reaction),handoff:mm(Math.max(...samples.map(s=>s.handoff))),
    head:mm(Math.max(...samples.map(s=>s.step[0]))),hips:mm(Math.max(...samples.map(s=>s.step[1]))),
    height:mm(Math.max(...samples.flatMap(s=>s.last.map(p=>p.y)))),returned:reply.back}
   console.log('shot '+JSON.stringify(data))
   records.push(data)
  }
  return records
 },{rows,W:width,H:height})
 await page.screenshot({path:out+'/handoff.jpg',quality:94})
 await writeFile(out+'/handoff.json',JSON.stringify(records,null,1))
 for(const q of records){
  assert.ok(q.reaction>0&&q.handoff<6&&q.height<400&&q.returned!==false,JSON.stringify(q))
 }
}
try{
 await Promise.race([run(),new Promise((_,fail)=>timer=setTimeout(()=>fail(Error('Deadline')),195000))])
}finally{
 clearTimeout(timer)
 await browser?.close()
 await server?.close()
}
