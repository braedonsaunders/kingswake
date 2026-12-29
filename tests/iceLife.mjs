import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {yearStartFor} from '../shared/season.js'
import {vehicle} from '../shared/transport.js'
import {iceHeight} from '../shared/ice.js'

process.env.VITE_DIAG='1'
for(const kind of (process.env.SHOTS||'plane,car,carriage,buggy,horse,hole,July,August').split(',')){
 const meadow=['June','July','August','September','October'].includes(kind)
 const game=await voyage('ice-life',({p,ashore,world,w})=>{
  p.first={s:5};w.time=680;w.yearStart=yearStartFor(w.time,meadow?6+['June','July','August','September','October'].indexOf(kind):1,meadow?11:7)
  w.fleet.enemies=[]
  if(meadow){ashore(-19640,-775,world.atlas.height(-19640,-775),-1);return}
  const q={x:kind==='car'?-21757:-21760,z:kind==='plane'?321:kind==='car'?601:400,y:iceHeight,yaw:Math.PI}
  if(kind==='hole'){ashore(q.x,q.z,q.y,q.yaw);return}
  const id=++w.serial
  w.province.vehicles[id]=vehicle(id,kind,p.id,q)
  ashore(q.x-2,q.z,q.y,Math.PI/2)
  p.goods.wood=5
 },{init:fakePad,options:{controlHints:'always'},width:1440,height:810})
 const {page,snap,until,key}=game,pad=thumbs(page,snap)
 const read=()=>page.evaluate(()=>kw.w.province.vehicles[kw.walker.ride])
 const untilDrive=async test=>{
  for(let i=0;i<220;i++){const v=await read();if(v&&test(v))return v;await wait(90)}
  throw Error(kind+' timed out '+JSON.stringify(await read()))
 }
 try{
  await wait(1350)
  if(meadow){
   await page.evaluate(()=>{kw.night.pose=c=>{const q=kw.walker;c.position.set(q.x,q.y+5,q.z);c.lookAt(q.x-24,q.y+1,q.z-15);return false}})
   await wait(2400);await snap(kind)
  }else if(kind==='hole'){
   await key('KeyK');await wait(1150);await snap('hole')
   await key('Space',795)
   await page.waitForFunction(()=>kw.p.fishing?.ice&&kw.p.fishing.phase==='wait',null,{timeout:6000})
   await snap('fishing')
   await page.evaluate(()=>{kw.night.pose=c=>{const q=kw.walker;c.position.set(q.x+3,2.7,q.z+4);c.lookAt(q.x,.93,q.z+.5);return false}})
   await wait(480);await snap('hut')
  }else{
   await pad.press('A');await wait(480);await pad.press('X')
   await until(s=>s.travel?.ride,5000)
   await pad.down('RT')
   if(kind==='plane'){
    await pad.stick('L',0,1)
    await untilDrive(q=>q.v>7&&q.onIce);await snap('run')
    await untilDrive(q=>q.air&&q.y>4)
    await pad.stick('L',0,-.7);await pad.down('RT',0);await pad.down('LT')
    await snap('flight')
    const landing=await untilDrive(q=>!q.air)
    assert(landing.onIce&&landing.hp===100,JSON.stringify(landing))
    console.log('Touchdown',landing.z,landing.v,landing.hp)
    await pad.stick('L',0,0)
    await untilDrive(q=>q.v<1);await pad.down('LT',0)
    await wait(440);await snap('parked')
    await pad.press('X')
    const q=(await until(s=>!s.travel.ride,5000)).travel
    assert(!q.swim&&q.y===iceHeight)
    await snap('dismounted')
    await pad.press('X');await until(s=>s.travel.ride,5000)
    await pad.stick('L',0,1);await pad.down('RT')
    await untilDrive(q=>q.air&&q.y>3);await snap('takeoff')
   }else{
    const moving=await untilDrive(v=>v.z>(kind==='car'?613:412))
    assert(moving.onIce&&Math.abs(moving.y-iceHeight)<.04)
    assert(await page.evaluate(()=>kw.scenery.getObjectByName('Tracks in snow')?.count>2))
    if(kind!=='car')await snap(kind+'-tracks')
    await pad.push('R',.9,.08,740)
    await wait(130)
    await snap(kind)
    if(['carriage','buggy'].includes(kind))assert(await page.evaluate(()=>kw.scenery.getObjectByName('Sleigh runners')?.visible))
    assert(await page.locator('#ride-ui .pb').count()>=2)
    if(kind==='car'){
     await untilDrive(q=>q.z>635)
     await page.waitForFunction(()=>document.querySelector('.ride-advice').innerText.includes('open water'),null,{timeout:9000})
     const edge=await untilDrive(q=>q.z>645&&Math.abs(q.v)<1)
     assert(edge.onIce)
     await snap('channel-stop')
     await pad.down('RT',0);await pad.down('LT')
     const back=await untilDrive(q=>q.v<0&&Math.hypot(q.x-edge.x,q.z-edge.z)>11)
     assert(back.onIce&&back.z<edge.z-2)
    }
   }
  }
  console.log(kind,game.errors.length)
  assert.deepEqual(game.errors,[])
 }catch(e){await snap(kind+'-failed');throw e}finally{await game.close()}
}
