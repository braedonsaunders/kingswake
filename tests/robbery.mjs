// A sword out in the saloon of a steamer: who ducks, who runs, what is asked of you, and the captain.
// PART=saloon|deck|captain
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
import {loadAtlas} from '../server/atlas.js'
import {shipOf,steamAt} from '../shared/steamers.js'
import {toWorld} from '../shared/steamDeck.js'
const A=loadAtlas(),S=shipOf.get('augusta'),part=process.env.PART||'saloon',SPOT=process.env.SPOT?.split(',').map(Number),T=+(process.env.T||560)
const [x,z,y,yaw]={saloon:[0,1.9,4.72,Math.PI],deck:[4.1,-7,4.72,Math.PI],captain:[.3,-6.4,7.5,0]}[part].map((v,i)=>SPOT?.[i]??v)
const v=await voyage('robbery-'+part,({world,p,w})=>{
 w.time=T;p.gold=40;p.first={s:9};p.gear={...p.gear,sword:true};const s=steamAt(A,S,T),q=toWorld(s,x,z)
 p.travel={x:q.x,z:q.z,y,yaw:s.yaw+yaw,pitch:-.05,steps:0,deck:{id:'augusta',x,z,y,yaw}};p.district='';p.line={paid:'augusta'}
 const o=toWorld(s,-9.6,6);Object.assign(p.ship,{active:true,x:o.x,z:o.z,yaw:s.yaw,speed:0,sail:0,canvas:0,anchor:true,tow:'augusta'})
 if(part!=='saloon')w.province.steam={augusta:{white:T+900,mend:T+900,hurt:300}}
},{width:1280,height:720}),{page}=v
const look=(a,b=-.05)=>page.evaluate(([a,b])=>{const q=window.kw.walker;q.yaw=window.kw.steam.poseOf('augusta').yaw+a;q.pitch=b},[a,b])
const folk=()=>page.evaluate(()=>{const g=window.kw,o=g.steamers.folk.of('augusta'),n={};for(const e of o?.seats.values()||[])n[e.do]=(n[e.do]||0)+1;return {n,crew:Object.fromEntries((o?.all||[]).map(e=>[e.role,e.do])),quest:document.getElementById('quest').innerText,prompt:document.getElementById('prompt').innerText,notes:document.getElementById('notices')?.innerText}})
try{
 await wait(2500);await page.mouse.click(640,360);await wait(500);await v.snap('0');console.log(JSON.stringify(await folk()))
 await page.keyboard.press('Digit4');await wait(1800);await v.snap('1-drawn');console.log(JSON.stringify(await folk()))
 await wait(4300);await v.snap('2-alarm');await wait(1300);await v.snap('3-run');if(process.env.PICK)console.log('pick',await page.evaluate(async pts=>{const T=await import('/node_modules/three/build/three.module.js').catch(()=>import('three')),g=window.kw,c=window.kwCam();let r=g.steamers.list.find(l=>l.s.id==='augusta').near;while(r.parent)r=r.parent;const out=[];for(const [x,y] of pts){const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x/1280*2-1,1-y/720*2),c);ray.camera=c;const list=[];r.traverseVisible(o=>{if(o.isMesh||o.isSprite){try{for(const h of ray.intersectObject(o,false))list.push([h.distance.toFixed(2),o.name||o.type,o.material?.name||'',o.parent?.name||'',o.name==='Port · plain'?[o.count,o.geometry.boundingBox?.min,o.geometry.boundingBox?.max,o.getWorldPosition(new T.Vector3()),(()=>{const n=[];for(let p=o;p;p=p.parent)n.push(p.name||p.type+Object.keys(p.userData));return n.join('<')})(),h.point]:0,h.instanceId])}catch{}}});out.push([x,y,list.sort((a,b)=>a[0]-b[0]).slice(0,7)])}return JSON.stringify(out)},JSON.parse(process.env.PICK)));await wait(1800);await v.snap('4-after');console.log(JSON.stringify(await folk()))
 if(part==='captain'){
  await page.keyboard.press('KeyE');await wait(1500);await v.snap('5-order');await page.keyboard.press('Digit1');await wait(1500);await v.snap('6-held');console.log(JSON.stringify(await folk()))
  await page.keyboard.press('KeyE');await wait(1200);await page.keyboard.press('Digit2');await wait(3000);await v.snap('7-go');console.log(JSON.stringify(await folk()))
 }else{await look(part==='deck'?0:2.4);await wait(500);await v.snap('5-other');await wait(4000);await look(yaw);await wait(400);await v.snap('6-later');console.log(JSON.stringify(await folk()))}
}finally{console.log('errors',v.errors?.length,v.errors?.slice(0,2));await v.close()}
