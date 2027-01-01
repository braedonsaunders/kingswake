// The map screen: the whole glass, a rail of collections, a list that comes and
// goes, a card beside the thing itself. With a mouse and with a controller.
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import assert from 'node:assert/strict'
const v=await voyage('lakemap',({at,p,w})=>{p.shipless=false;at('swing1',.3,-.9,undefined,0);w.time=900;p.cups={town:3,arm:1};p.heard=['fleche','camp'];p.shoot={best:94,won:2,shot:5};p.skies=['wall','aurora','moon'];p.beasts=['moose','loon'];p.keeps=['weatherglass'];p.maps=['pipe','anchor'].filter(Boolean);p.places=['west-bay'];p.odd=['bench1','bell1','swing1'];p.sights=['nightglass','haven'];p.waypoint={x:p.travel.x+350,z:p.travel.z+240,name:'Waypoint'}},{width:1440,height:860,init:fakePad})
const {page,snap}=v,{press,push,down}=thumbs(page,snap),q=s=>page.locator(s),open=()=>page.evaluate(()=>{const e=document.querySelector('.lakebook');return e?.checkVisibility()?e.classList.contains('open'):null})
const box=s=>q(s).boundingBox(),inside=async s=>{const b=await box(s),z=page.viewportSize();assert(b&&b.x>=0&&b.y>=56&&b.x+b.width<=z.width&&b.y+b.height<=z.height,s+' '+JSON.stringify(b));return b}
const apart=(a,b)=>a.x+a.width<=b.x+1||b.x+b.width<=a.x+1||a.y+a.height<=b.y+1||b.y+b.height<=a.y+1
try{
 await wait(2500)
 const only=process.env.ONLY||'mouse,pad'
 if(only.includes('mouse')){
  await v.key('KeyM');await wait(900)
  assert.equal(await open(),false)
  const m=await box('#lb-map');assert.deepEqual([m.x,m.y,m.width,m.height],[0,0,1440,860])
  await snap('map');await inside('#lb-card')
  await page.click('[data-lb="tab/places"]');await wait(700);assert.equal(await open(),true);await snap('places')
  await page.locator('.lb-row',{hasText:'Gull Island'}).first().click();await wait(1100)
  const a=await inside('#lb-card'),d=await box('.lb-drawer');assert(apart(a,d));await snap('place')
  for(const k of ['wonders','echoes','beasts','races','legend']){await page.click(`[data-lb="tab/${k}"]`);await wait(500)
   if(k==='beasts'){await page.click('[data-lb="see/b.moose"]');await wait(350);assert(await q('.lb-list .lb-note').isVisible())}
   await snap(k)}
  await v.key('Escape');await wait(350);assert.equal(await open(),false)
  await page.setViewportSize({width:1280,height:720});await wait(500)
  await page.click('[data-lb="all"]');await wait(700)
  // Every town on the chart opens its card where it can be read.
  const spot=await page.evaluate(()=>{const b=document.getElementById('lb-map').getBoundingClientRect();return {w:b.width,h:b.height}});assert.equal(spot.w,1280)
  // The map now shares the ledger's exit button and top rail.
  const exit=await box('#ledger [data-exit]'),rail=await box('#ledger')
  // At 720p the rail is 7vh, including its one-pixel bottom rule.
  assert.ok(Math.abs(rail.height-page.viewportSize().height*.07)<1/64)
  assert.equal(exit.y,0);assert.equal(exit.height,rail.height-1)
  assert(exit.width>0&&exit.x+exit.width<=spot.w)
  await page.mouse.click(1130,470);await wait(500);await inside('#lb-card');await snap('small-town')
  // A town says which steamers are due.
  const town=await page.evaluate(()=>{const k=window.kw,c=document.getElementById('lb-map');window.kw.book.pick('h.west');return !!c});assert(town);await wait(900);assert.equal(await q('#lb-card .lb-times span').count(),3);await snap('small-harbour')
  await page.click('[data-lb="off"]');await wait(250);assert.equal(await q('#lb-card').isVisible(),false)
  await page.click('[data-lb="tab/echoes"]');await wait(500);await page.click('.lb-row >> nth=2');await wait(1100);await inside('#lb-card');await snap('small-echoes')
  await v.key('Escape');await wait(300);await v.key('Escape');await wait(400);assert.equal(await open(),null)
  await page.setViewportSize({width:1440,height:860})
 }
 if(only.includes('pad')){
  await down('A',0);await wait(600);await press('Left');await wait(900);assert.equal(await open(),false);await snap('pad-map')
  await push('L',.5,-.2,500);await push('L',0,0,250);await snap('pad-moved')
  await press('X');await wait(900);await page.evaluate(()=>window.kw.book.show('places'));await press('Y');await wait(500);assert.equal(await open(),true);await snap('pad-list')
  await press('Down');await press('Down');await press('A');await wait(1000);await snap('pad-chosen');await inside('#lb-card')
  await press('X');await wait(400);assert.match(await q('.lb-drawer h2').innerText(),/Wonders/i);for(let i=0;i<9&&!/Map symbols/i.test(await q('.lb-drawer h2').innerText());i++){await press('X');await wait(150)}await wait(300);assert.match(await q('.lb-drawer h2').innerText(),/Map symbols/i);await snap('pad-symbols')
  await press('B');await wait(350);assert.equal(await open(),false)
  await press('Down');await wait(250);assert.equal(await q('#lb-card .pad-at').count(),1);await snap('pad-card')
  await press('RB');await wait(600);assert.equal(await open(),null);await press('LB');await wait(600);assert.equal(await open(),false)
  await page.setViewportSize({width:1280,height:720});await press('Y');await wait(600);const a=await box('#lb-keys'),b=page.viewportSize();assert(a.x>=480&&a.x+a.width<=b.width,JSON.stringify(a));await snap('small-pad-list')
  await press('B');await wait(300);await press('B');await wait(500);assert.equal(await open(),null)
 }
 assert.deepEqual(v.errors,[]);console.log('ok lakemap')
}catch(e){console.log(v.errors);await snap('failure');throw e}finally{await v.close()}
