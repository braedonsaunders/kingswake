// The approach, threshold, late watch and first snow. Keep the player on
// the actual approach so terrain, guards and winter footing come along.
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {companies} from '../shared/factions.js'
import {hideouts} from '../shared/marches.js'
import {campPoint} from '../shared/combat.js'
import {district} from '../shared/streets.js'
import {yearStartFor} from '../shared/season.js'
import {iceClock} from '../shared/ice.js'
import {plot} from '../shared/navy.js'
import {voyage,wait} from './harness.mjs'

const route=(process.env.SEATS||'mine,keep,mouth,depot,wreck,veil,white').split(',')
function stops(atlas,id){
 const c=hideouts.find(c=>c.kind===id)
 if(c){
  assert.ok(companies.some(f=>f.seat===c.id))
  const point=(x,z)=>campPoint(c,x,z)
  const foot=(x,z,dy)=>{
   const q=point(x,z)
   return {...q,y:atlas.height(q.x,q.z)+dy}
  }
  const [x,z]=c.objects.find(o=>o[0]===(id==='mine'?'adit':'gate')).slice(1)
  const shore=id==='wreck'||id==='mouth'
  const from=shore?{...point(68,31),y:2.3}:foot(x+1,id==='mine'?25:39,1.65)
  return {approach:[from,foot(0,3,3)],door:[foot(id==='mine'?-2.6:x,z+(id==='mine'?14:8),1.65),foot(x,z,2.57)]}
 }
 const d=district(atlas,atlas.ports.find(o=>o.id===id)),l=d.lots.find(o=>o.great)
 const at=(x,y,z)=>({...d.world(x,z),y})
 return {approach:[at(id==='veil'?54:67,2.46,129),at(4,id==='veil'?7:12,-20)],
  door:[at(l.x,l.y+1.65,l.z+l.great.Z+7.5),at(l.x,l.y+3.32,l.z+l.great.Z)]}
}
function visit(world,p,{id,time,month}){
 const {w,atlas}=world
 w.time=time;w.yearStart=yearStartFor(time,month,9)
 iceClock(atlas,w,plot)
 const poses=stops(atlas,id),[q,t]=poses.door
 p.ship.active=false;p.district=['veil','white'].includes(id)?id:'';p.atYard=false
 p.safe=time+90
 p.travel={safe:p.safe,x:q.x,y:q.y-1.65,z:q.z,yaw:Math.atan2(t.x-q.x,q.z-t.z),pitch:0,steps:0}
 return poses
}
if(process.send){
 let world
 const add=World.prototype.add
 World.prototype.add=function(...args){world=this;return add.apply(this,args)}
 process.on('message',({seat})=>{
  if(!seat||!world)return
  for(const p of world.active.values()){
   visit(world,p,seat)
   world.emit({type:'expedition',only:p.id,travel:p.travel,atYard:false,district:p.district})
  }
 })
}else{
 let views
 const game=await voyage('strongholds',({world,p})=>{
  views=Object.fromEntries(route.map(id=>[id,stops(world.atlas,id)]))
  visit(world,p,{id:route[0],time:970,month:7})
 },{preload:import.meta.url,width:1600,height:940,quality:'high'})
 const {page}=game
 try{
  await page.addStyleTag({content:'body > *:not(#game){visibility:hidden!important}'})
  for(const id of route){
   const {approach,door}=views[id]
   const stage=async(time,month=7)=>{
    game.fixture({seat:{id,time,month}})
    await page.waitForFunction(({x,z,time})=>kw.walker&&Math.abs(kw.w.time-time)<9&&Math.hypot(kw.walker.x-x,kw.walker.z-z)<4,
     {...door[0],time},{timeout:30000})
    await wait(time===980&&month===7?4700:1800)
    const s=await game.state()
    console.log(id,time,month,s.mode,s.travel?.y,s.prompt)
    assert.equal(s.mode,'play');assert.ok(!s.travel.swim)
    assert.ok(Math.hypot(s.travel.x-door[0].x,s.travel.z-door[0].z)<4,'visitor left '+id)
   }
   const view=async(name,pose)=>{
    await page.evaluate(([p,t])=>{
     kw.night.pose=cam=>{cam.position.set(p.x,p.y,p.z);cam.lookAt(t.x,t.y,t.z);return false}
    },pose)
    await wait(1650)
    await game.snap(id+'-'+name)
   }
   await stage(980);await view('water',approach);await view('door',door)
   await stage(1580);await view('evening',door)
   await stage(980,1);await view('winter',door)
  }
  assert.deepEqual(game.errors,[])
 }catch(e){await game.snap('failed');console.error(game.errors);throw e}
 finally{await game.close()}
}
