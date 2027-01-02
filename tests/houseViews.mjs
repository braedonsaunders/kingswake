// One visitor, at the same bearing, height and hour for both surveys.
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {siteById,siteFloor,toWorld} from '../shared/sites.js'
import {house,houseAt} from '../shared/driftingHouse.js'
import {tendHouse} from '../server/redwake.js'
import {movingToWorld,syncMovingSiteRide} from '../shared/movingSites.js'
import {yearStartFor} from '../shared/season.js'
import {iceClock} from '../shared/ice.js'
import {plot} from '../shared/navy.js'
import {voyage,wait} from './harness.mjs'

const stops=[
 ['low-water',[0,7.65,0,1],[23,2,68,0,4,10],[0,3.75]],
 ['second-bell',[0,-33,0,-20],[-16,2,-107,0,10,-24],[0,-24]],
 [house,[-.95,8.4,0,1],[32,1.9,38,0,2.9,0],[-1,4.8]],
 ['still-pool',[-17,-5.13,0,-5.13],[-121,2,-58,15,31,-6],[-12.6,-5.13]]
]
function visit(world,p,{i,time,month,threshold}){
 const {w,atlas}=world,[id,door,,near]=stops[i],site=siteById.get(id)
 w.time=time;w.yearStart=yearStartFor(time,month,9)
 iceClock(atlas,w,plot);tendHouse(world)
 const state=w.province.sites.state,pose=houseAt(time,w)
 const point=(x,z)=>id===house?movingToWorld(x,z,pose):toWorld(site,x,z)
 const from=point(...(threshold?near:door)),look=point(...door.slice(2))
 const yaw=Math.atan2(look.x-from.x,from.z-look.z)
 const floor=siteFloor(from.x,from.z,site.y+1,1,time,state)
 const y=id===house?floor:Math.max(floor,atlas.height(from.x,from.z))
 p.district='';p.ship.active=false;p.atYard=false
 p.travel={...from,y,yaw,steps:0,pitch:0}
 p.jobs.orders={};p.jobs.track='';p.jobs.open={};p.jobs.rev++
 if(id==='still-pool'){
  p.jobs.orders.tidecallers={standing:2,state:'joined'}
  p.jobs.done['tide.crossing']={b:[]}
 }
 syncMovingSiteRide(p.travel,time,state)
 p.safe=time+120
}
if(process.send){
 let world
 const add=World.prototype.add
 World.prototype.add=function(...args){world=this;return add.apply(this,args)}
 process.on('message',({arrival})=>{
  if(!arrival||!world)return
  for(const p of world.active.values()){
   visit(world,p,arrival)
   world.emit({type:'expedition',only:p.id,travel:p.travel,atYard:false,district:''})
  }
 })
}else{
 const game=await voyage('house-views',({world,p})=>visit(world,p,{i:0,time:970,month:7}),
  {preload:import.meta.url,width:1600,height:940,quality:'high'})
 const {page,snap}=game
 try{
  await page.addStyleTag({content:'body > *:not(#game){visibility:hidden!important}'})
  for(const [i,[id,door,water]] of stops.entries()){
   if(process.env.HOUSES&&!process.env.HOUSES.split(',').includes(id))continue
   const site=siteById.get(id)
   const stage=async(time,month=7,threshold=false)=>{
    game.fixture({arrival:{i,time,month,threshold}})
    await page.waitForFunction(({time,x,z})=>Math.abs(kw.w.time-time)<7&&kw.walker&&Math.hypot(kw.walker.x-x,kw.walker.z-z)<55,
     {time,x:site.x,z:site.z},{timeout:21000})
    await wait(1800)
    // The stockade silhouette precedes the pier, plants and gate hardware.
    await page.waitForFunction(id=>{
     for(const [site,entry] of kw.sites.live)if(site.id===id)
      return !entry.job&&(!entry.far||entry.near.visible)
     return false
    },id,{timeout:30000})
    if(time===980)await page.waitForFunction(()=>document.getElementById('prompt').textContent.trim(),null,{timeout:6500}).catch(()=>{})
    const q=await game.state()
    console.log(id,time,month,q.mode,q.travel?.y,q.prompt,JSON.stringify(q.travel?.rideSite||null))
    assert.equal(q.mode,'play')
    assert.ok(!q.travel.swim)
   }
   async function view(name,waterView=false){
    const [x,y,z,u,v,r]=name==='path'?[.2,2.7,-53,0,6.3,-28]:waterView?water:[door[0],0,door[1],door[2],0,door[3]]
    const pose=id===house?houseAt(...await page.evaluate(()=>[kw.w.time,{province:{sites:{state:kw.w.province.sites.state}}}])):site
    const point=(x,z)=>id===house?movingToWorld(x,z,pose):toWorld(site,x,z)
    const from=point(x,z),to=point(u,r)
    const eye=waterView?y:1.59+await page.evaluate(()=>kw.walker.y)
    const rise=[.38,1.45,.04,.8][i]
    await page.evaluate(({from,to,eye,aim})=>{
     kw.night.pose=cam=>{
      cam.position.set(from.x,eye,from.z);cam.lookAt(to.x,aim,to.z);return false
     }
    },{from,to,eye,aim:waterView?v:eye+rise})
    await wait(1200)
    await snap(id+'-'+name)
   }
   await stage(980)
   await view('water',true)
   if(id==='second-bell')await view('path',true)
   await view('door')
   await stage(990,7,true)
   await stage(1580);await view('evening')
   await stage(980,1);await view('winter')
  }
  assert.deepEqual(game.errors,[])
 }catch(e){await snap('failed');throw e}
 finally{await game.close()}
}
