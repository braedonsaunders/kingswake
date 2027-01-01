// Isolated lighting and input checks. The long traverse is a separate run.
import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'
import {siteById,toWorld} from '../shared/sites.js'

for(const key of ['tender','linen','plait']){
 const id='tide.'+key,pool='still-pool',keel='stop-barge-keel'
 const v=await voyage('ending',({at,p,w})=>{
  w.time=key==='plait'?1505:1510
  p.jobs.orders={tidecallers:{state:'joined',standing:key==='plait'?20:19}}
  p.awakened=true;p.focus='hand'
  Object.assign(p.jobs.done,{'tide.crossing':1,'tide.stop':1,'tide.here':1,'tide.nail':1,'tide.reed':1})
  if(key!=='tender')p.jobs.done['tide.tender']=1
  p.jobs.open[id]={s:key==='linen'?5:key==='tender'?1:0,b:[],n:0};p.jobs.track=id
  if(key==='tender'){at(keel,8,20,undefined,Math.PI-siteById.get(keel).yaw);p.spell='hush'}
  if(key==='linen'){at(pool,.4,1,undefined,-Math.PI);p.spell='light'}
  if(key==='plait'){at(pool,-49,-40,undefined,-.93);p.spell='relief'}
 },{quality:'high',preload:new URL('./fightFixture.mjs',import.meta.url).href})
 try{
  async function cast(yaw,pitch,spell,step){
   if(spell)await v.ask("({world,p,arg})=>world.action(p,{type:'magic',choose:arg,focus:'hand'})",spell)
   await v.face(yaw,pitch);await v.look(yaw,pitch,5);await wait(270)
   await v.key('Slash');await wait(1330)
   const actual=await v.ask("({p,arg})=>[p.jobs.open[arg].s,p.spell,p.travel.y,p.travel.yaw,p.travel.pitch,p.will]",id)
   console.log(id,actual)
   await v.snap(key+step)
   assert.equal(actual[0],step)
  }
  if(key==='tender'){
   const s=siteById.get(keel),yaw=Math.PI-s.yaw
   await v.face(yaw,-.16);await wait(600);await v.snap('tender')
   await cast(yaw,-.4,null,2)
   const q=toWorld(s,8,26.85)
   await v.walk(q.x,q.z,{near:.48});await v.face(yaw,-.26);await wait(400);await v.snap('beds')
   await cast(yaw,-.4,'unclasp',4)
  }
  if(key==='linen'){
   await v.face(-Math.PI,.11);await wait(1200)
   await v.snap('linen')
   await cast(2.522,.1,null,6)
  }
  if(key==='plait'){
   await cast(-.89,-.31,null,1)
   await cast(-.89,-.55,'pin',2)
   await cast(-.89,-.31,'unclasp',3)
   await v.ask("({p,world})=>world.action(p,{type:'magic',stitch:'release',item:''})")
   assert.equal(await v.ask("({p})=>p.jobs.open['tide.plait'].s"),4)
  }
  assert.deepEqual(v.errors,[])
 }finally{await v.close()}
}
