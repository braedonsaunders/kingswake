import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {stock} from '../shared/dealers.js'
import {ahead,vehicle} from '../shared/transport.js'

process.env.VITE_DIAG='1'
const v=await voyage('floatplane',({world,w,p,ashore})=>{
 const plane=stock.find(q=>q.id==='drift-plane')
 const u=ahead(plane,0,-3.3)
 ashore(u.x,u.z,-.59,plane.yaw+Math.PI/2)
 w.province.vehicles={[++w.serial]:vehicle(w.serial,'plane',p.id,plane)}
 w.province.sold={[plane.id]:2460}
 p.travel.swim=true;p.shipless=false;p.gold=300;p.goods.wood=12;p.goods.ore=4;w.time=660
},{width:1600,height:900,init:fakePad,options:{controlHints:'always'}})
const {page,snap,until}=v,pad=thumbs(page,snap)
const data=()=>page.evaluate(()=>({...kw.w.province.vehicles?.[kw.walker.ride],slow:kw.transport.own?.slow}))
const started=Date.now()
async function stage(name,when,ms=18000){
 const end=Date.now()+ms
 do{
  const q=await data()
  if(q&&when(q)){
   console.log(name,((Date.now()-started)/1000).toFixed(1),...[q.x,q.z,q.y,q.v,q.vy,q.hp,q.fuel,q.bank*180/Math.PI].map(n=>n.toFixed(1)))
   return q
  }
  await wait(60)
 }while(Date.now()<end)
 throw Error(name+' timed out '+JSON.stringify(await data()))
}
try{
 await wait(800)
 await pad.press('A');await wait(450)
 await snap('at-mooring')
 await pad.press('X',1180)
 await until(s=>s.travel?.ride,4500)
 await pad.press('Y')
 await stage('boiler',q=>q.fuel>140,3000)
 await pad.down('RT')
 await pad.down('A')
 await stage('takeoff run',q=>q.v>7)
 await snap('run')
 await stage('airborne',q=>q.air&&q.y>6)
 await page.evaluate(()=>{
  const o=kw.scenery.getObjectByName('vehicle-'+kw.walker.ride)
  window.banking=[]
  const start=performance.now()
  function record(){
   banking.push([performance.now()-start,o.rotation.z,o.position.y])
   if(performance.now()-start<900)requestAnimationFrame(record)
  }
  record()
 })
 await pad.stick('L',.85,0)
 await snap('climb')
 await pad.push('R',.78,.21,460)
 await snap('bank')
 await page.waitForFunction(()=>banking.at(-1)[0]>=900)
 const result=await page.evaluate(()=>({
  frames:banking.length,
  changes:banking.filter((q,i)=>i&&Math.abs(q[1]-banking[i-1][1])>.00001).length,
  icons:document.querySelectorAll('#ride-ui .pb').length,
  places:document.querySelectorAll('.ride-mark:not([hidden])').length
 }))
 console.log('banking',result)
 assert(result.icons>=2&&result.places>0)
 assert(result.changes>result.frames*.45,'banking should advance between network packets')
 await pad.stick('L',0,0)
 await stage('climb',q=>q.y>30)
 await pad.down('A',0);await pad.down('RT',0)
 await pad.down('LT')
 await stage('stall',q=>q.slow>.5&&q.vy<0)
 assert.match(await page.locator('.ride-advice').innerText(),/Stall/)
 await snap('stall')
 await page.keyboard.down('KeyX')
 await stage('dive',q=>q.y<18)
 // Bank the other way so the next takeoff still points along the bay.
 await pad.stick('L',-1,0)
 await stage('splashdown',q=>!q.air&&q.hp<100)
 await page.keyboard.up('KeyX')
 await pad.stick('L',0,0)
 await stage('stopped',q=>Math.abs(q.v)<1)
 await pad.down('LT',0)
 await wait(1250)
 await page.keyboard.press('KeyR')
 await stage('repair',q=>q.hp===100,4200)
 await snap('on-water')
 await page.keyboard.down('KeyW')
 await page.keyboard.down('Space')
 await stage('keyboard takeoff',q=>q.air&&q.y>4)
 await page.keyboard.up('Space')
 await stage('level out',q=>q.v>25)
 await page.keyboard.up('KeyW')
 await page.keyboard.down('KeyS')
 await stage('approach',q=>q.y<9)
 const down=await stage('gentle landing',q=>!q.air)
 assert.equal(down.hp,100)
 await stage('braked',q=>Math.abs(q.v)<1.3)
 await page.keyboard.up('KeyS')
 await wait(660)
 await snap('glide')
 await page.keyboard.press('KeyE')
 await until(s=>s.travel?.swim&&!s.travel.ride,5500)
 await wait(400);await snap('parked')
 assert.deepEqual(v.errors,[])
}catch(e){
 console.log('errors',v.errors.map(String).slice(0,3).map(s=>s.slice(0,254)),await page.evaluate(()=>[kw.mode,kw.walker,document.querySelector('#prompt').innerText]))
 await snap('failure');throw e
}finally{await v.close()}
