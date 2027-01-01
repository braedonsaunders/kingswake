// Cards, fishing, archery, swimming, building and a talk, all with a controller.
import {townSpot} from './townSpot.mjs'
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {townAt} from '../shared/lakeside.js'
import {seatOf} from '../shared/rivals.js'
import {cards} from '../shared/cards.js'
import {marks,butts,lead,push as gust} from '../shared/archery.js'
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),only=process.argv.slice(2)
async function begin(name,setup,o={}){
 const v=await voyage('pad-'+name,setup,{init:fakePad,...o}),t=thumbs(v.page,v.snap)
 await t.press('A');assert.ok(await v.page.evaluate(()=>document.body.classList.contains('pad')))
 // Look at something: push the stick the way it lies, less as it comes near.
 async function look(yaw,pitch=-.08,fine=.02){
  for(let i=0;i<160;i++){
   const q=(await v.state()).travel,dx=wrap(yaw-q.yaw),dy=pitch-q.pitch
   if(Math.abs(dx)<fine&&Math.abs(dy)<fine)break
   const k=(e,g)=>Math.abs(e)<fine*.6?0:Math.sign(e)*Math.min(1,.2+Math.abs(e)*g)
   await t.stick('R',k(dx,1.5),-k(dy,1.7));await wait(16)
  }
  await t.stick('R',0,0)
 }
 async function walk(x,z,near=.5){
  let q=(await v.state()).travel;await look(Math.atan2(x-q.x,q.z-z))
  const end=Date.now()+30000
  while(Date.now()<end){
   q=(await v.state()).travel;const d=Math.hypot(x-q.x,z-q.z);if(d<near)break
   const a=wrap(Math.atan2(x-q.x,q.z-z)-q.yaw);await t.stick('L',Math.sin(a),-Math.cos(a)*Math.min(1,.45+d*.3));await wait(24)
  }
  await t.stick('L',0,0);await wait(250)
  if(Date.now()>=end)throw Error('Never reached '+[x,z])
 }
 return {v,...t,look,walk}
}
let inn
const runs={
 async cards(){
  const {v,press,reach,look,walk}=await begin('cards',({world,ashore,p,w})=>{
   const q=world.atlas.ports.find(a=>a.id==='west'),town=townAt(world.atlas,q.landX,q.landZ),lot=town.lots.find(l=>l.room),s=seatOf(town),at=(x,z)=>town.world(x,z)
   inn={door:at(lot.x,lot.z+lot.d/2+.2),in:at(lot.x+.2,lot.z+lot.d/2-1.5),aisle:at(lot.x+.2,s.z-.72),chair:at(s.x+1.25,s.z-.76),man:at(s.x,s.z)}
   const o=at(lot.x,lot.z+lot.d/2+4);ashore(o.x,o.z,lot.y+.1);p.district='west';w.time=1500
  })
  try{
   await wait(3000);for(const k of ['door','in','aisle','chair'])await walk(inn[k].x,inn[k].z,.45)
   const q=(await v.state()).travel;await look(Math.atan2(inn.man.x-q.x,q.z-inn.man.z),-.12);await v.until(s=>/Sit down|Three Waters/.test(s.prompt));await v.snap('rival')
   await press('X');await wait(1200);await v.snap('lobby');await reach('deal');await press('A');await wait(4200);await v.snap('dealt')
   const game=()=>v.page.evaluate(()=>JSON.parse(window.render_game_to_text()).cards);let turns=0
   for(let i=0;i<500;i++){
    const s=await game();if(!s)throw Error('no table')
    if(s.over){console.log('cards',JSON.stringify(s.over),turns+' turns');await wait(1400);await v.snap('end');break}
    if(s.busy||!s.turn||!s.moves.length){await wait(150);continue}
    const lead=[0,1,2].filter(w=>s.totals[0][w]>s.totals[1][w]).length
    if(s.hand.length<5&&lead>=2&&turns>5){await press('View');await wait(500);continue}
    const [u,w]=s.moves.map(m=>[...m,(cards[m[2]].w||0)+Math.random()*2]).sort((a,b)=>b[3]-a[3])[0]
    for(let k=0;k<14&&(await v.page.evaluate(()=>document.querySelector('.tc.picked')?.dataset.u))!==String(u);k++){await press('Right',70);await wait(40)}
    if(turns===1)await v.snap('picked')
    await press(['X','Y','B'][w]);turns++;await wait(800)
   }
   assert.ok(turns>3);await press('B');await v.until(s=>s.mode==='play');assert.deepEqual(v.errors,[])
  }catch(e){await v.snap('failed');throw e}finally{await v.close()}
 },
 async fish(){
  const {v,down,press,stick,lean,look}=await begin('fish',({world,ashore,p})=>{const q=townSpot('west',0,36.4);ashore(q.x,q.z,q.y,q.yaw);p.angling&&(p.angling.xp=0)})
  try{
   await wait(1500);await look(townSpot('west',0,36.4).yaw+Math.PI,-.2);await lean('Fish');await wait(700);await v.snap('ready')
   assert.ok(await v.page.evaluate(()=>document.body.classList.contains('is-fishing')))
   const phase=()=>v.page.evaluate(()=>document.querySelector('#angling').dataset.phase)
   let landed=false,casts=0
   for(let round=0;round<6&&!landed;round++){
    await down('RT');casts++;await wait(750);if(!round)await v.snap('wind');await down('RT',0)
    let was='',reel=false
    for(let i=0;i<900;i++){
     const p=await phase()
     if(p!==was){if(!round||p==='fight'||p==='caught')await v.snap(p);was=p}
     if(p==='bite'){await press('RT',60)}
     else if(p==='fight'){
      const text=await v.page.evaluate(()=>document.querySelector('#angling').textContent)
      if(/Ease off|Running/.test(text)){if(reel){await down('RT',0);reel=false}}else if(!reel){await down('RT');reel=true}
      const side=/lean left/.test(text)?-1:1;await stick('L',side,0)
     }else if(p==='net'){await down('RT',0);reel=false;await stick('L',0,0);await press('A')}
     else if(p==='caught'){landed=true;break}
     else if(p==='lost'||p==='ready'&&i>30){break}
     await wait(45)
    }
    await down('RT',0);await stick('L',0,0);await wait(300)
   }
   console.log('fish',landed?'landed after '+casts+' casts':'none in '+casts)
   if(landed){await wait(1900);await v.snap('catch');await press('X');await wait(500)}
   await press('Y');await wait(400);await v.snap('book');await press('B');await wait(300)
   await press('Menu');await wait(300);assert.ok(!await v.page.evaluate(()=>document.body.classList.contains('is-fishing')))
   assert.ok(landed);assert.deepEqual(v.errors,[])
  }catch(e){await v.snap('failed');throw e}finally{await v.close()}
 },
 async bow(){
  const {v,down,press,look,walk,reach,stick}=await begin('bow',({p,w,at})=>{w.time=700;at('fleche',-9.6,-9.4,1.3,-1.2);p.name='Rowan'})
  try{
   await wait(2500);const s0=await v.state();await v.snap('0')
   const {siteById,toWorld}=await import('../shared/sites.js'),site=siteById.get('fleche'),m=site.marks.find(m=>m.id==='dibble'),d=toWorld(site,m.x,m.z)
   await look(Math.atan2(d.x-s0.travel.x,s0.travel.z-d.z),-.1);await press('X');await v.until(s=>s.page==='talk');await wait(300);await v.snap('talk')
   await press('A');await v.until(s=>s.butts?.phase==='gather')
   await walk(butts.x-1.2,butts.z-13.2);await look(0,.03)
   let total=0
   for(const [i,m]of marks.slice(0,2).entries()){
    await v.until(s=>s.butts?.mark===i&&s.butts.phase==='mark',60000);await wait(700)
    await down('LT');await wait(500)
    for(let n=0;n<m.n;n++){
     await v.until(s=>s.butts.now>s.butts.from+.2+n*.2,20000)
     for(let k=0;k<5;k++){
      const s=await v.state(),t=s.butts.now+.12,q=s.travel,pos={x:q.x-butts.x,y:q.y+1.67,z:q.z-butts.z},{v:g}=lead(pos,m,t,gust(t),{off:m.id==='pike'?[.62,.07]:[0,0]}),el=Math.atan2(g.y,Math.hypot(g.x,g.z))
      await look(Math.atan2(g.x,-g.z),el-.041*Math.cos(el-.04),.004)
     }
     if(!n)await v.snap(m.id+'-aim')
     await press('RT',70);await wait(700);if(!n)await v.snap(m.id+'-fly')
    }
    await down('LT',0)
   }
   const s=await v.state();console.log('bow',JSON.stringify(s.butts.list?.slice(0,4)||s.butts))
   assert.deepEqual(v.errors,[])
  }catch(e){await v.snap('failed');throw e}finally{await v.close()}
 },
 async swim(){
  const {v,down,press,push,stick,look}=await begin('swim',({ashore})=>ashore(-21230,430,-.6,-1.57))
  try{
   await wait(2500);let s=await v.state();assert.ok(s.travel.swim,'swimming');await v.snap('float')
   await press('L3');await push('L',0,-1,1500);const a=(await v.state()).travel;console.log('swam',Math.hypot(a.x-s.travel.x,a.z-s.travel.z).toFixed(1))
   await down('B');await stick('L',0,-1);await wait(2600);await v.snap('under');s=await v.state();console.log('depth',s.travel.depth.toFixed(1));assert.ok(s.travel.depth>1);await down('B',0);await stick('L',0,0)
   await down('A');await wait(3200);await down('A',0);s=await v.state();assert.ok(s.travel.depth<.6);assert.deepEqual(v.errors,[])
  }catch(e){await v.snap('failed');throw e}finally{await v.close()}
 },
 async build(){
  const {v,down,press,push,stick,reach,lean}=await begin('build',({world,ashore,p,w})=>{
   Object.assign(p.goods,{wood:100,stone:40,ore:20});let a
   for(let r=30;r<900&&!a;r+=14)for(let k=0;k<24&&!a;k++){const x=-21400+r*Math.cos(k/24*6.283),z=-700+r*Math.sin(k/24*6.283),h=[[0,0],[6,0],[-6,0],[0,6],[0,-6],[6,6],[-6,-6]].map(([i,j])=>world.atlas.height(x+i,z+j));if(Math.min(...h)>1.2&&Math.max(...h)-Math.min(...h)<.9)a={x,z}}
   ashore(a.x,a.z)
  })
  try{
   await wait(3000);await v.snap('0');await press('Down');await v.until(s=>s.mode==='survey');await wait(700);await push('L',.3,-.3,300)
   for(let i=0;i<12;i++){const s=await v.state();if(s.plan?.valid||s.survey&&!s.survey.error)break;await push('R',(i%4-1.5)*.5,(i%3-1)*.5,250);await wait(160)}
   await v.snap('survey');await press('X');await wait(200);await press('A');await wait(900);await v.snap('planned')
   await press('View');await wait(200);await reach('house');await press('A');await wait(700);await v.snap('house');await press('View');await wait(200);await press('RB');await wait(400);await v.snap('house-wall')
   await press('B');await v.until(s=>s.mode==='play');const s=await v.state();console.log('plans',JSON.stringify(s.outposts).slice(0,200));assert.deepEqual(v.errors,[])
  }catch(e){await v.snap('failed');throw e}finally{await v.close()}
 },
 async menus(){
  const {v,down,press,push,reach}=await begin('menus',({p})=>{p.shipless=false},{width:1920,height:1080})
  try{
   await wait(1200)
   await press('Left');await wait(400)
   assert.ok(await v.page.evaluate(()=>!!document.getElementById('lb-map')&&document.getElementById('padhelp').hidden))
   await down('RT');await wait(250);await down('RT',0)
   await press('Y');await wait(250);await press('RB');await wait(200)
   await press('B');await wait(200);await press('B');await v.until(s=>s.mode==='play')
   await press('Menu');await wait(300)
   assert.ok(await v.page.evaluate(()=>![...document.querySelectorAll('#dialog button')].some(b=>/F4/.test(b.innerText))))
   await reach('settings');await press('A');await wait(250)
   await press('Up');await press('RB');await reach('vibration')
   await v.page.evaluate(()=>{window.__felt.length=0})
   await press('A');await wait(150);await press('Down');await press('Up')
   assert.equal(await v.page.evaluate(()=>window.__felt.length),0,'vibration off must stay silent')
   await press('A');await wait(200)
   assert.ok(await v.page.evaluate(()=>window.__felt.length>0),'vibration on confirms with rumble')
   await reach('guide');await press('A');await wait(250)
   assert.equal(await v.page.evaluate(()=>document.querySelectorAll('#dialog .keylist').length),0)
   await v.page.keyboard.press('Shift');await wait(120)
   assert.ok(await v.page.evaluate(()=>!document.body.classList.contains('pad')&&document.querySelectorAll('#dialog .keylist').length===1))
   await press('Down',80);await wait(120)
   assert.ok(await v.page.evaluate(()=>document.body.classList.contains('pad')&&document.querySelectorAll('#dialog .keylist').length===0))
   await v.page.mouse.move(400,400);await wait(30);await v.page.mouse.move(560,500,{steps:5});await wait(120)
   assert.equal(await v.page.evaluate(()=>document.body.classList.contains('pad')),false)
   await press('B');await wait(200);await press('B');await wait(250)
   await reach('mirror');await press('A');await wait(500)
   assert.ok(await v.page.evaluate(()=>document.getElementById('dialog').classList.contains('mirror')&&document.querySelector('.mr .hint').hidden))
   await press('RB');await wait(200)
   assert.equal(await v.page.evaluate(()=>document.querySelector('.mr-tabs .active')?.textContent),'Face')
   await push('R',.9,0,300);await down('RT');await wait(250);await down('RT',0)
   await press('B');await v.until(s=>s.mode==='play');assert.deepEqual(v.errors,[])
  }catch(e){await v.snap('failed');throw e}finally{await v.close()}
 }
}
for(const k of only.length?only:Object.keys(runs)){console.log('---',k);try{await runs[k]();console.log(k,'ok')}catch(e){console.log(e.stack.slice(0,700));process.exitCode=1}}
