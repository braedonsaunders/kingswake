import {fakePad,thumbs} from './gamepad.mjs'
// A pistol and a blunderbuss keep what is in them: they are filled on R or X, or once empty.
process.env.VITE_DIAG='1'
const assert=(await import('node:assert/strict')).default,{voyage,wait}=await import('./harness.mjs')
const v=await voyage('reload-keys',({w,p,world})=>{
 const X=24300,Z=12800;w.time=700;p.shipless=false;p.district='';p.travel={x:X,z:Z,y:world.atlas.height(X,Z),yaw:0,pitch:.5,steps:0}
 Object.assign(p.gear,{pistol:true,scatter:true});p.belt=['pistol','scatter','sword','axe','lantern'];Object.assign(p.goods,{ammo:60});p.loaded={pistol:6,scatter:2}
},{width:960,height:540,quality:'low',init:fakePad})
const {page}=v,{press}=thumbs(page),left=()=>page.evaluate(()=>kw.gun.left())
try{
 await wait(2500)
 await page.evaluate(()=>{window.__pad.connected=true});await wait(300)
 for(const [key,holds] of [['Digit1',6],['Digit2',2]]){
  await v.key(key,140);await wait(900);assert.equal(await left(),holds)
  await page.mouse.click(480,200);await wait(3200);assert.equal(await left(),holds-1,'filled itself')
  await v.key('KeyR',120);await wait(2900);assert.equal(await left(),holds,'R did not fill it')
  await page.mouse.click(480,200);await wait(650)
  await press('X',120);await wait(2900);assert.equal(await left(),holds,'Xbox X did not fill it')
  for(let i=0;i<holds;i++){await page.mouse.click(480,200);await wait(520)}
  for(let j=0;j<8;j++){await wait(400);if(process.env.SAY)console.log(await page.evaluate(()=>JSON.stringify([kw.p.tool,kw.gun.left(),kw.p.loaded,kw.p.reload,+kw.w.time.toFixed(2),kw.p.stagger,kw.p.sprintUntil,kw.p.hp,kw.mode,kw.p.justice?.arrest])))};assert.equal(await left(),holds,'an empty one was not filled')
 }
 assert.equal(v.errors.length,0);console.log('reload keys ok')
}finally{await v.close()}
