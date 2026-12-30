// Building with a controller, from an empty shore to a furnished floor, without
// once touching a key. Every press goes through the real game server.
import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'
import {nearbyGrove} from '../shared/grove.js'
import {fakePad,thumbs} from './gamepad.mjs'

const X=-18390,Z=2271,size=(process.env.SIZE||'1280x720').split('x').map(Number)
const v=await voyage('build-pad',({world,w,p,ashore})=>{
 w.time=700;p.first={s:3};ashore(X,Z+8);p.district=''
 for(const q of nearbyGrove(world.atlas.source||world.atlas,X+14,Z+4,34))w.province.felled[q.id]=q.type==='rock'?w.time+6000:-1
 p.goods.wood=200;world.action(p,{type:'expedition',op:'plan',kind:'camp',x:X,z:Z,r:0})
 const camp=w.province.builds[0];Object.assign(camp,{done:true,count:camp.total,paid:{...camp.cost}})
 if(w.province.holds?.[0])w.province.holds[0].grade=4
 Object.assign(p.goods,{wood:400,stone:200});p.gold=900
 Object.assign(p.travel,{x:X+10,z:Z+8,y:world.atlas.height(X+10,Z+8)})
},{options:{god:true},init:fakePad,width:size[0],height:size[1]})
const {page,state,snap}=v,errs=[];page.on('pageerror',e=>errs.push(e.message))
const pad=thumbs(page,snap),{press,push,down}=pad
const on=q=>page.evaluate(q=>[...document.querySelectorAll(q)].map(e=>e.innerText.trim()),q)
const lit=async()=>{const a=await on('#build-bar .on');assert.equal(a.length,1,'one category is lit: '+a);return a[0].toLowerCase()}
const page_=async()=>(await on('#build-pages .on')).join().toLowerCase()
const said=async()=>(await on('#build-action')).join()
const built=async()=>(await state()).outposts
const shot=async n=>{await wait(350);await snap(n)}
try{
 await wait(900);await press('A',160);await wait(700)
 await press('Down');await wait(500)
 let s=await state();assert.equal(s.mode,'survey');assert.equal(s.survey.first,true,'it opens on foot')
 // --- one category is always lit, whichever page or thing it is
 const seen=new Set()
 for(let i=0;i<10;i++){seen.add(await lit());await press('RB')}
 assert(seen.size>=9,[...seen].join())
 while(await lit()!=='foundations')await press('LB')
 // --- what it is made of
 const kinds=[]
 for(let i=0;i<4;i++){kinds.push((await state()).survey.house.kind);await press('Down')}
 assert.deepEqual([...new Set(kinds)].sort(),['block','brick','deck','piles'])
 while((await state()).survey.house.kind!=='brick')await press('Down')
 await v.face(Math.PI/2,-.62);await wait(350);await shot('1-brick')
 // --- it stands there at once, and so does the one beside it
 let n=(await built()).length;await press('RT');await wait(450)
 let list=await built();assert.equal(list.length,n+1,await said());assert(list.at(-1).done,'a floor needs no second visit')
 await shot('2-floor')
 for(let i=0;i<3;i++){await press('RT');await wait(330)}
 list=await built();assert(list.length>=n+3,'more floor the way one looks: '+list.length);assert(list.every(b=>b.done))
 await shot('3-floors')
 // --- walls
 await press('RB');assert.equal(await lit(),'walls')
 await v.face(Math.PI/2,-.35);await wait(300);await press('RT');await wait(500)
 assert(list.length&&(await built()).some(b=>Object.keys(b.joinery||{}).length),'a wall is up: '+await said());await shot('4-wall')
 // --- the pages, and never from above by itself
 await press('View');await wait(350);assert.equal(await page_(),'buildings');await lit()
 await press('R3');await press('R3');assert.equal((await state()).survey.first,true,'a stick pressed in changes nothing')
 await press('View');await wait(900);assert.equal(await page_(),'furniture');await lit();await shot('5-furniture')
 await press('View');await wait(300);assert.equal(await page_(),'pieces')
 await down('View');await wait(520);await down('View',0);await wait(700)
 assert.equal((await state()).survey.first,false,'held, it looks from above');await lit();await shot('6-above')
 await down('View');await wait(520);await down('View',0);await wait(500);assert.equal((await state()).survey.first,true)
 // --- taken down again with a long press
 while(await lit()!=='foundations')await press('LB')
 n=(await built()).length;await v.face(Math.PI/2,-.9);await wait(300);await down('Y');await wait(600);await shot('7-remove');await wait(1100);await down('Y',0);await wait(500)
 assert((await built()).length<=n);console.log('after a long press',n,(await built()).length)
 await press('B');await wait(300);assert.equal((await state()).mode,'play')
 assert.deepEqual(errs,[]);console.log('build-pad: all right')
}catch(e){console.log('FAILED',e.message,await said().catch(()=>''),errs.slice(0,3));await snap('failed').catch(()=>{});process.exitCode=1}finally{await v.close()}
