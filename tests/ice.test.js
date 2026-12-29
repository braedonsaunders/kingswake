import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {yearStartFor} from '../shared/season.js'
import {iceClock,bearingIce,iceHeight,channelGap,freezeAt} from '../shared/ice.js'
import {walkable} from '../shared/lakeside.js'
import {plot} from '../shared/navy.js'
import {berthOf} from '../shared/works.js'
import {ways} from '../shared/steamWays.js'
import {lanes} from '../shared/lanes.js'
import {vehicle,travelSeat} from '../shared/transport.js'
import {driver} from './driver.mjs'
import {launch,glide,landing} from '../shared/skiffs.js'
const floe={x:-21760,z:400,y:iceHeight,yaw:Math.PI,pitch:0,steps:0}
function winter(){
 const world=new World(),w=world.w
 w.yearStart=yearStartFor(w.time,1,7)
 const ice=iceClock(world.atlas,w,plot)
 return {world,ice,chart:world.atlas,land:w.province}
}
test('the packet lanes, every scheduled steamer track and harbour approaches remain open at maximum ice',()=>{
 const {ice,chart}=winter()
 function check(p,k,scale){
  for(let i=k;i<p.length;i+=k){
   const x=p[i-k]/scale,z=p[i-k+1]/scale,dx=p[i]/scale-x,dz=p[i+1]/scale-z
   const n=Math.ceil(Math.hypot(dx,dz)/21)
   for(let j=0;j<=n;j++)assert(channelGap(ice,x+j*dx/n,z+j*dz/n)<-25)
  }
 }
 for(const [,,p] of lanes)check(p,2,1)
 for(const a of Object.values(ways))for(const [,p] of a)check(p,3,10)
 const reached=new Set(['west'])
 for(let i=0;i<chart.ports.length;i++)for(const [a,b] of lanes)if(reached.has(a)||reached.has(b)){reached.add(a);reached.add(b)}
 for(const port of chart.ports){
  assert(reached.has(port.id))
  assert(!bearingIce(chart,port.x,port.z))
 }
})
test('shoals freeze before open water, and adding or removing a pier updates its channel',()=>{
 const {chart,ice,world,land}=winter()
 let shallow,deep
 for(let x=-22200;x<-21100;x+=9)for(let z=30;z<1700;z+=17){
  if(!chart.water(x,z)||channelGap(ice,x,z)<100)continue
  const h=chart.height(x,z)
  if(h>-.8&&h<-.1)shallow=freezeAt(chart,ice,x,z)
  if(h<-10)deep=freezeAt(chart,ice,x,z)
 }
 assert(shallow<deep,[shallow,deep])
 const b={id:10,...floe,kind:'harbour',jetty:15,done:true,r:0}
 const q=berthOf(b)
 assert(bearingIce(chart,q.x,q.z))
 land.builds.push(b);world.w.time+=1;iceClock(chart,world.w,plot)
 assert(!bearingIce(chart,q.x,q.z))
 land.builds.pop();world.w.time++;iceClock(chart,world.w,plot)
 assert(bearingIce(chart,q.x,q.z))
})
test('one surface for walking, riding and stepping off a frozen boat',()=>{
 const {world,land,chart}=winter(),q={...floe}
 for(let i=0;i<80;i++)assert(walkable(chart,q,q.x,q.z+.14,land)&&!q.swim)
 assert.equal(q.y,iceHeight)
 const p=world.add('rider','Rider'),horse=land.vehicles[42]=vehicle(42,'horse',p.id,floe)
 p.travel=travelSeat(horse)
 const me=driver(world,p).go({go:1},30)
 assert.equal(me.back,null)
 assert(horse.onIce&&horse.z>floe.z+7&&Math.abs(horse.y-iceHeight)<.02)
 const s=launch(floe.x,floe.z,0)
 s.vz=3;glide(s,.1,chart,land)
 assert.equal(s.z,floe.z)
 assert.equal(landing(chart,land,s,0)?.y,iceHeight)
})
test('a walker goes into the water where the ice stops bearing',()=>{
 const {chart,ice,land}=winter(),q={...floe}
 ice.level=freezeAt(chart,ice,q.x,q.z)+.001
 assert(walkable(chart,q,q.x,q.z,land)&&!q.swim)
 ice.level-=.002
 assert(walkable(chart,q,q.x,q.z,land)&&q.swim&&q.y<0)
})
test('a player and an unattended horse return to dry ground after a thaw, including across a restart',()=>{
 const {world,land}=winter(),p=world.add('alice','Alice')
 p.travel={...floe};land.vehicles[42]=vehicle(42,'horse',p.id,floe)
 world.w.time+=1;world.tick()
 assert(p.onIce&&land.vehicles[42].onIce)
 world.remove(p)
 const saved=JSON.parse(JSON.stringify(world.save()))
 saved.w.yearStart=yearStartFor(saved.w.time,6,2)
 const thaw=new World(saved),back=thaw.add('alice','Alice')
 for(const q of [back.travel,thaw.w.province.vehicles[42]])assert(!q.swim&&!thaw.atlas.water(q.x,q.z)&&q.y>0)
})

test('a cutter caught away from port stays intact on reconnect, her captain can step off and send her back to berth',async()=>{
 const {district}=await import('../shared/streets.js')
 const {underway}=await import('../server/flotilla.js')
 const {world}=winter(),p=world.add('pilot','Pilot')
 p.first={s:4};p.travel=null;p.atYard=false
 world.w.fleet.enemies=[]
 Object.assign(p.ship,{active:true,x:-21760,z:660,yaw:0,anchor:false,sail:3,canvas:1,speed:10})
 const hp=p.ship.hp
 for(let i=0;i<40;i++)world.tick()
 assert(p.ship.anchor&&p.ship.z>=648&&p.ship.hp===hp,[p.ship.anchor,p.ship.z,p.ship.hp])
 Object.assign(p.ship,{x:-21760,z:400})
 world.remove(p)
 const notices=[]
 const thaw=new World(JSON.parse(JSON.stringify(world.save())),m=>{if(m.text)notices.push(m.text)})
 const r=thaw.add('pilot','Pilot'),s=r.ship
 assert.equal(s.hp,hp)
 thaw.action(r,{type:'expedition',op:'land'})
 assert.equal(r.travel?.y,iceHeight,notices.join(' '))
 const west=district(thaw.atlas.source,thaw.atlas.ports.find(p=>p.id==='west'))
 r.travel={...west.spawn,pitch:0,steps:0}
 thaw.action(r,{type:'fleet',op:'send',uid:s.uid})
 assert(s.eta,notices.join(' '))
 thaw.w.time=s.eta+1;underway(thaw)
 assert(!s.eta&&!s.active&&s.port==='west'&&!s.waiting)
 assert.equal(s.hp,hp)
})
