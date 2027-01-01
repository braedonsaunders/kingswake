// Every kind of shot out of the guns, on its way, and what it does to a ship.
//  KINDS=round,chain,grape,hot HULL=gunscow FOE=trader FAR=70 OUT=dir node tests/gunnery.mjs
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
import {vessel,offset,specs,bearing,wrap} from '../shared/navy.js'
const kinds=(process.env.KINDS||'round,chain,grape,hot').split(','),hull=process.env.HULL||'gunscow',far=+process.env.FAR||70
let foe
const v=await voyage('gunnery',({p,w})=>{
 const s=p.ship;p.shipless=false;p.travel=null;p.atYard=false;w.time=+process.env.CLOCK||820
 Object.assign(s,{hull,rev:1,active:true,anchor:true,sail:0,canvas:0,x:-14000,z:-2200,yaw:1.6,speed:0,grace:1e9,ambush:1e9,hp:specs({...s,hull}).hp,crew:specs({...s,hull}).hands,fit:{...s.fit,hold:'locker'},order:'gun',mag:{chain:40,grape:40,hot:30}})
 const at=offset(s,far,-6),e=foe=vessel(-900001,{...at,yaw:s.yaw+.35},process.env.FOE||'crown');Object.assign(e,{name:'The Mark',company:1,sail:0,canvas:0,speed:0,active:true,anchor:true,rig:14,ready:{left:1e9,right:1e9,deck:1e9,stern:1e9}})
},{quality:process.env.QUALITY||'balanced'})
const {page}=v
const send=(op,o={})=>page.evaluate(([op,o])=>window.kwSend('navy',{op,...o}),[op,o])
try{
 // The lake clears its enemies away while nobody is on it, so this one comes after the player.
 v.enemy(foe)
 await wait(2600)
 const nav=async()=>(await v.state()).nav,push=(x,y)=>page.evaluate(([x,y])=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:x,movementY:y,buttons:2,bubbles:true})),[x,y])
 const turn=async()=>{for(let i=0;i<30;i++){const n=await nav(),e=n.enemies[0],d=wrap(bearing(n.drawn,e)-n.viewYaw);if(Math.abs(d)<.03)return;await push(Math.max(-220,Math.min(220,Math.round(d/.0021))),0);await wait(40)}}
 await page.mouse.move(600,400);await turn()
 await page.mouse.down({button:'right'});await wait(900);await v.snap('aim');if(!process.env.WIDE){await page.keyboard.press('ShiftLeft');await wait(700);await v.snap('aim-close')}
 for(const k of kinds){
  await send('ammo',{ammo:k});await wait(300)
  await page.mouse.down();await page.mouse.up()
  // Two pictures on the way and three of what it did.
  for(const [i,t] of [120,150,230,350,700].entries()){await wait(t);await v.snap(k+i)}
  await wait(+process.env.LOAD||3300)
 }
 console.log(v.errors.length?v.errors.slice(0,3):'ok gunnery')
}finally{await v.close()}
