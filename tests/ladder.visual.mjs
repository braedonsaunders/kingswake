// Run with URL pointing to Vite and OUTDIR pointing to a scratch folder.
import {fakePad} from './gamepad.mjs'
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUTDIR
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1600,height:900}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log(e)})
 page.on('console',e=>{if(e.type()==='log'||e.type()==='error'&&!/WebSocket|vite/.test(e.text()))console.log(e.text().slice(0,250))})
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<link rel="stylesheet" href="/src/style.css"><body></body>'}))
 await page.addInitScript(fakePad)
 await page.goto(process.env.URL+'blank')
 await page.evaluate(async()=>{
  const {viewport}=await import('/src/viewport.js'),{renderer}=await viewport({options:{quality:'balanced'},p:{},clean:true})
  window.programs=()=>Object.values(renderer._pipelines.programs).map(m=>m.size).join('/')
  const {loadProps}=await import('/src/props.js'),{loadSurfaces}=await import('/src/surfaces.js'),{loadPlants}=await import('/src/foliage.js')
  const {sharedLight}=await import('/src/webgpu/light.js');sharedLight(renderer)
  const {dressFigures}=await import('/src/figures.js');dressFigures(renderer)
  await Promise.all([loadProps(renderer),loadSurfaces(renderer),loadPlants(renderer)])
  const {dressGuns}=await import('/src/firearms.js'),{guns}=await import('/shared/arms.js')
  await dressGuns(renderer,Object.keys(guns))
  const {createWorkshop}=await import('/src/workshop.js')
  const {tech}=await import('/shared/workshop.js')
  const b={id:9,x:0,y:1,z:0,r:0,done:true,kind:'cottage',furniture:['bench','loom','tanner','gunsmith','table'].map((kind,i)=>({id:10+i,kind,x:0,z:-i,r:0}))}
  const p={hp:100,gear:{greatsword:4,knife:3,boardingaxe:3,steel:4},goods:{metal5:3,wood4:2,bar:3,cloth:1,wood:15,peg:5,food:4},travel:{x:0,y:1,z:.8}}
  const g={p,walker:p.travel,mode:'play',w:{time:100,province:{builds:[b]},workshop:{known:Object.fromEntries(Object.keys(tech).map(k=>[k,true])),made:{}}}}
  const book=createWorkshop(g,{mode:m=>g.mode=m,pose(){},send:(type,a)=>window.sent=a})
  book.open(b,b.furniture[0])
  window.refresh=book.update
  window.render_game_to_text=()=>JSON.stringify(book.state())
 })
 const wk=id=>page.locator('[data-wk="'+id+'"]')
 await wk('recipe:greatsword').click()
 await wk('tier:1').focus();await page.keyboard.press('Enter')
 await wk('tier:-1').click()
 await wk('binding:-1').click()
 for(const [width,height] of [[1600,900],[3840,2160]]){
  await page.setViewportSize({width,height})
  for(let i=0;i<7;i++){await page.evaluate(()=>window.refresh());await page.waitForTimeout(150)}
  assert.ok(await page.locator('.wk-result canvas').evaluate(c=>{
   const r=c.getBoundingClientRect(),panel=c.closest('aside').getBoundingClientRect()
   return r.x>=panel.x&&r.y>=panel.y&&r.right<=panel.right&&r.bottom<panel.bottom
  }))
  await page.screenshot({path:out+'/workshop-'+width+'.png'})
 }
 const walked=await page.evaluate(async()=>{
  const {pad}=await import('/src/pad.js'),{driveMenu}=await import('/src/padMenu.js')
  const root=document.querySelector('#workshop'),joy=window.__pad
  joy.connected=true;pad.wake();pad.poll()
  function tap(i){
   for(const v of [1,0]){
    joy.buttons[i]={value:v,pressed:!!v};joy.timestamp++
    pad.poll();driveMenu(root,1/60)
   }
   return document.activeElement.dataset.wk
  }
  root.querySelector('[data-wk="recipe:greatsword"]').focus()
  const path=[tap(15),tap(13),tap(13)]
  if(path.at(-1)==='craft')tap(0)
  return path
 })
 console.log('Xbox',walked)
 assert.equal(walked.at(-1),'craft')
 const sent=await page.evaluate(()=>window.sent)
 console.log(sent)
 assert.equal(sent.tier,5);assert.equal(sent.binding,4)
 const offers=await page.evaluate(async()=>{
  const {makeShops}=await import('/src/shopBook.js'),{shopPlan}=await import('/shared/shops.js')
  const {shores}=await import('/shared/harbors.js')
  const items={}
  for(const i of [0,2]){
   const l={x:0,y:0,z:0,w:10,d:10,a:0}
   l.shop=shopPlan(shores.west,l,null,{i})
   const c=l.shop.counters[0]
   const g={p:{id:'ash',tool:'hands',gear:{},goods:{},worn:{},look:{sex:'m',face:'m01',wear:['shirt','trousers']}},
    w:{time:100,workshop:{}},walker:{x:c.x,y:0,z:c.z+1.6,yaw:Math.PI,pitch:0},
    townAt:()=>({local:(x,z)=>({x,z}),yaw:0,shops:[l]}),
    counter:{open:read=>{for(const s of read().sections)for(const item of s.items)
     if(item.stats)items[item.id]=item.stats.map(v=>v.value)}}}
   makeShops(g,{send(){}}).offer().go()
  }
  return items
 })
 assert.deepEqual(offers.cloak,[14,7])
 assert.deepEqual(offers.wand,[133,87])
 assert.equal(offers.targe[0],72)
 assert.equal(offers.steel[0],53)
 assert.equal(offers.bow[0],40)
 const images=await page.evaluate(async()=>{
  document.getElementById('workshop').hidden=true
  const {turntable}=await import('/src/pack.js'),{uniformOf}=await import('/shared/armourRack.js'),{gearName}=await import('/shared/equipment.js')
  const {tiers}=await import('/shared/ladder.js'),{easel}=await import('/src/easel.js'),{dressed}=await import('/src/dress.js'),T=await import('/tools/preview.js').then(m=>m.T)
  const list=[1,5,10,15],keys=['knife','shortsword','sword','longsword','boardingaxe','greatsword','waraxe','maul','spear','bow','crossbow','wand','staff','musket','pistol','scatter','repeater','rifle','targe','heater']
  function board(w,h){
   const c=document.createElement('canvas');c.width=w;c.height=h
   const g=c.getContext('2d');g.fillStyle='#0d1b20';g.fillRect(0,0,w,h)
   g.textBaseline='middle';g.textAlign='center';return g
  }
  function label(g,s,x,y,size=21,col='#eac384'){
   g.fillStyle=col;g.font='500 '+size+'px "Barlow Condensed"';g.fillText(s,x,y)
  }
  const stage=turntable(),g=board(2320,2010)
  const scene=easel(),cam=new T.OrthographicCamera(-.55,.55,1.04,-1.04,.01,15)
  cam.position.set(0,.97,10)
  cam.updateMatrixWorld()
  const {watchFrom}=await import('/src/figures.js')
  watchFrom(cam,'balanced')
  const actors=list.flatMap(t=>['hide','mail'].map(k=>{
   const p={...uniformOf(k,t),name:'Alder',id:t,hp:100,tool:'hands',look:{sex:'m',face:'m01',wear:['shirt','trousers']}}
   const who=dressed(p,true);who.group.rotation.y=Math.PI+.3
   return {who,p}
  }))
  await new Promise(r=>setTimeout(r,2700))
  for(const [i,k] of keys.entries()){
   let count
   const y=Math.floor(i/10)*986
   label(g,gearName(k),115+i%10*232,y+34,24)
   for(const [j,t] of list.entries()){
    const x=i%10*232,top=y+65+j*228
    g.fillStyle=(i+j)%2?'#213239':'#192930';g.fillRect(x+3,top,226,223)
    const gear={[k]:t,...k==='sword'&&{steel:t}}
    const c=stage.attach(document.body,k,gear,{look:{sex:'m'}});await new Promise(r=>setTimeout(r,25))
    await new Promise((done,fail)=>{
     const timer=setTimeout(()=>fail(Error('missing '+k)),8000)
     stage.render(.28,image=>{clearTimeout(timer);image?done():fail(Error(k))})
    })
    const n=window.programs()
    if(count&&count!==n)throw Error(k+' tier '+t+' changed program count '+count+' to '+n)
    count=n
    g.drawImage(c,x+3,top+5,225,215);label(g,String(t),x+23,top+21,19,'#a4d7c7')
   }
  }
  const h=board(2520,760)
  console.log('No extra programs across tiers, totals '+window.programs())
  for(const [i,{who,p}] of actors.entries()){
   const t=list[i>>1],x=315*i
   scene.scene.add(who.group)
   for(let j=0;j<5;j++)who.update(.1*j,0,0,false,p,.1*j)
   await new Promise(done=>scene.paint(cam,484,916,done))
   h.drawImage(scene.canvas,x-20,48,355,672)
   label(h,'Tier '+t+'   /   '+(i%2?'Heavy':'Light'),x+158,37,27)
   label(h,tiers[t][i%2?'metal':'cloth'].name,x+158,717,23,'#b0cec7')
   scene.scene.remove(who.group)
  }
  return [g,h].map(ctx=>ctx.canvas.toDataURL().split(',')[1])
 })
 for(const [i,name] of ['rack','armour'].entries())writeFileSync(out+'/'+name+'.png',Buffer.from(images[i],'base64'))
 assert.deepEqual(errors,[])
}finally{await browser.close()}
