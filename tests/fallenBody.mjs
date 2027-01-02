// Whoever falls is the one who was standing there: the same people, clothes,
// hat and size, on the spot and again on a page opened afterwards.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'

const width=1280,height=720
const v=await voyage('fallenBody',({world,p,w,ashore})=>{
 const west=world.atlas.ports.find(o=>o.id==='west')
 w.time=700;p.shipless=false;p.god=true;p.testSky={time:'noon',front:0}
 const q=world.add('iris','Iris');q.shipless=false;q.testSky={time:'noon',front:0}
 ashore(west.landX,west.landZ);p.district=''
 q.travel={...p.travel,x:p.travel.x+2};q.district=''
},{width,height,quality:'balanced',preload:process.cwd()+'/tests/fightFixture.mjs'})
const {page}=v
process.env.VITE_DIAG='1'

// What can be seen of somebody: the model, what it is dressed in, how big it
// is and what is on its head.
const probe=()=>{
 const read=group=>{
  const mesh=group.children[0],u=mesh.material.userData
  const head=group.getObjectByName('head'),hats=[]
  for(const o of head.children)if(o.visible&&o.release)hats.push(o.userData.goods?.[0]?.name)
  const s=group.scale
  return {kind:u.kind,look:JSON.parse(JSON.stringify(u.look)),size:[s.x,s.y].map(n=>Math.round(n*1000)/1000),hats:hats.sort()}
 }
 window.figure=id=>{
  let found
  kw.scenery.traverseVisible(o=>{if(o.shotId===id&&o.shotBones&&o.children[0]?.material?.userData.look)found=o})
  return found&&read(found)
 }
 window.body=(x,z,by)=>{
  let best,far=.4
  for(const root of kw.scenery.children){
   if(root.name!=='Body · '+by)continue
   let group
   root.traverse(o=>{if(!group&&o.children[0]?.material?.userData.look)group=o})
   // The ragdoll moves the figure away from where the body was put.
   const d=Math.hypot(root.position.x-x,root.position.z-z)
   if(group&&d<far){far=d;best=group}
  }
  return best&&read(best)
 }
}
await page.evaluate(probe)

// Stand a few paces off, on whichever side has open ground all the way, and
// face them. The walker's place is the page's own, so it is moved on both sides.
const stand=async(t,far,pitch)=>{
 const to=await v.ask(`({world,w,p,arg:[t,far,pitch],walkable})=>{
  const open=a=>{
   const from={x:t.x,y:t.y,z:t.z}
   for(let r=.4;r<=far;r+=.4)if(!walkable(world.atlas,from,t.x+Math.sin(a)*r,t.z+Math.cos(a)*r,w.province))return false
   return true
  }
  const a=[0,4,2,6,1,7,3,5].map(n=>n*Math.PI/4).find(open)??0
  const q={x:t.x+Math.sin(a)*far,y:t.y,z:t.z+Math.cos(a)*far,yaw:-a,pitch}
  Object.assign(p.travel,q);p.district='';return q
 }`,[t,far,pitch])
 await page.evaluate(q=>Object.assign(kw.walker,q),to)
 await wait(900)
}
const meet=async find=>{
 const t=await v.ask(`({world,w,p,peopleNear,walkable})=>{
  const t=(${find})({world,w,p,peopleNear,walkable})
  return t&&{id:t.key??t.id,x:t.x,y:t.y,z:t.z}
 }`)
 if(t)await stand(t,3.2,-.2)
 return t
}

async function seen(id,label){
 const end=Date.now()+40000
 let a
 while(Date.now()<end){
  const q=await page.evaluate(()=>({x:kw.walker?.x,z:kw.walker?.z}))
  a=await page.evaluate(id=>window.figure(id),id)
  if(a&&a.hats!=null){await wait(900);a=await page.evaluate(id=>window.figure(id),id);if(a)return a}
  await wait(300)
 }
 await v.snap(label+'-missing')
 throw Error(label+' never came into view')
}
const record=async id=>{
 const end=Date.now()+15000
 while(Date.now()<end){
  const b=await page.evaluate(id=>kw.w.province.bodies?.filter(b=>b.actor===id).at(-1),id)
  if(b){const got=await page.evaluate(([x,z,by])=>window.body(x,z,by),[b.x,b.z,b.by]);if(got)return {b,got}}
  await wait(200)
 }
 throw Error('no body for '+id)
}
const same=(alive,fallen,label)=>{
 assert.equal(fallen.kind,alive.kind,label+' model')
 assert.deepEqual(fallen.look,alive.look,label+' clothes')
 assert.deepEqual(fallen.size,alive.size,label+' size')
 assert.deepEqual(fallen.hats,alive.hats,label+' hat')
}

// Somebody hostile, put down by the player and held still until looked at.
const foe=extra=>`({world,w,p})=>{
 const e={id:++w.serial,hp:60,full:60,wild:true,angle:Math.PI,walk:0,wind:0,beat:0,stun:1e9,next:1e9,x:p.travel.x+(w.enemyRow=(w.enemyRow||0)+1)*3-6,z:p.travel.z-4,y:p.travel.y,${extra}}
 w.province.enemies.push(e);return e
}`
const strike="({world,w,p,arg})=>{const e=w.province.enemies.find(e=>e.id===arg);world.marches.strike(e,{id:p.id,growth:p.growth},999,'cut');return e.hp}"
const cases=[
 ['raider',foe("kind:'cutthroat',name:'Camp raider',faction:'gull',index:1,group:'road-ash'"),strike],
 ['boarder',foe("kind:'cutlass',name:'Boarder',sailor:true,people:'krell',index:2,group:'e:1',seat:2"),strike],
 ['captain',foe("kind:'captain',name:'Line captain',sailor:true,as:'lord',index:3,group:'e:2'"),strike],
 ['watchman',`({w,p})=>w.province.justice.guards.filter(g=>g.hp>0).sort((a,b)=>Math.hypot(a.x-p.travel.x,a.z-p.travel.z)-Math.hypot(b.x-p.travel.x,b.z-p.travel.z))[0]`,
  "({world,w,leaveLoot,arg})=>{for(const post of world.watch.posts.values())for(const g of post.guards)if(g.id===arg){g.hp=0;leaveLoot(world,g);g.down=w.time}return 0}"],
 ['townsman',`({world,w,p,peopleNear,walkable})=>{
   // The one with the most open ground about them, so that they can be looked at.
   const open=t=>[0,1,2,3,4,5,6,7].filter(n=>[.5,1,1.5,2,2.5,3,3.5].every(r=>walkable(world.atlas,{x:t.x,y:t.y,z:t.z},t.x+Math.sin(n*Math.PI/4)*r,t.z+Math.cos(n*Math.PI/4)*r,w.province))).length
   const far=t=>Math.hypot(t.x-p.travel.x,t.z-p.travel.z)
   return peopleNear(world,p.travel,160).filter(t=>t.key?.startsWith('town.')&&!t.foe).sort((a,b)=>open(b)-open(a)||far(a)-far(b))[0]
  }`,
  "({world,p,harm,peopleNear,arg})=>{const t=peopleNear(world,p.travel,60).find(t=>t.key===arg);t.friend=false;harm(world,p,t,999,null,[],null,{kind:'pierce',gun:'pistol'});return 0}"],
 ['keeper',`({world,peopleNear})=>peopleNear(world,{x:-34562,z:4828},60).find(t=>t.key==='west.byre.keeper')`,
  "({world,p,harm,peopleNear,arg})=>{const t=peopleNear(world,p.travel,60).find(t=>t.key===arg);t.friend=false;harm(world,p,t,999,null,[],null,{kind:'pierce',gun:'pistol'});return 0}"],
]
const fell=[]
try{
 await wait(2500)
 for(const [label,find,kill] of cases){
  if(process.env.ONLY&&!process.env.ONLY.split(',').includes(label))continue
  const t=await meet(find)
  assert.ok(t,label+' is there to be found')
  const alive=await seen(t.id,label)
  await v.snap(label+'-alive')
  await v.ask(kill,t.id)
  const {b,got}=await record(t.id)
  same(alive,got,label)
  await wait(1400)
  // The sacks beside them would hide what is to be seen.
  await v.ask("({w})=>{w.province.loot=[];return 0}")
  await stand(b,2.4,-.6)
  await v.snap(label+'-down')
  console.log(label,'same',got.kind,got.size.join('×'),got.hats.join('+')||'bare')
  fell.push({label,id:t.id,alive,x:b.x,y:b.y,z:b.z})
 }
 // The page opened again.
 await page.reload()
 await page.locator('[data-do=continue]').click({timeout:20000}).catch(()=>{})
 await page.waitForFunction(()=>window.kw?.mode==='play'&&document.getElementById('loading')?.hidden,null,{timeout:90000})
 await page.evaluate(probe)
 for(const f of fell){
  await stand(f,2.4,-.6)
  await wait(1500)
  const {got}=await record(f.id)
  same(f.alive,got,f.label+' after a reload')
  await v.snap(f.label+'-reload')
  console.log(f.label,'same after a reload')
 }
}finally{await v.close()}
