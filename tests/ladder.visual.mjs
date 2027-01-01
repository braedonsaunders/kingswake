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
 const views=await page.evaluate(async()=>{
  const {makeHands}=await import('/src/hands.js'),{weaponHand}=await import('/src/armsHands.js')
  const {uniformOf}=await import('/shared/armourRack.js'),{tiers}=await import('/shared/ladder.js')
  const {easel}=await import('/src/easel.js'),{dressed}=await import('/src/dress.js'),{watchFrom}=await import('/src/figures.js'),{T}=await import('/tools/preview.js')
  const list=[1,3,6,8,10,12,13,15],all=tiers.slice(1).map((_,i)=>i+1)
  const studio=easel(),paint=(cam,w,h)=>new Promise((ok,no)=>studio.paint(cam,w,h,c=>c?ok(studio.canvas):no(Error('paint'))))
  const sheet=(w,h)=>{
   const c=document.createElement('canvas'),g=c.getContext('2d')
   c.width=w;c.height=h
   const sky=g.createLinearGradient(0,0,0,h)
   sky.addColorStop(0,'#7b98a6');sky.addColorStop(.5,'#b1bdb9');sky.addColorStop(1,'#6a746a')
   g.fillStyle=sky;g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle'
   return g
  }
  const tag=(g,x,y,w,name)=>{
   g.fillStyle='#162329';g.fillRect(x,y,w,49);g.fillStyle='#eacb99';g.font='500 26px "Barlow Condensed"'
   g.fillText(name,x+w/2,y+24,w-12)
  }
  const player=(t,make,tool)=>({...uniformOf(make,t),name:'Alder',id:t,hp:100,tool,look:{sex:'m',face:'m01',wear:['shirt','trousers']}})
  const people=list.map((t,i)=>{
   const p=player(t,'hide','longsword');p.gear.longsword=t
   return [dressed(p,true),p]
  })
  people.push(...list.map((t,i)=>{
   const p=player(t,'mail','longsword');p.gear.longsword=t
   return [dressed(p,true),p]
  }))
  const faces=all.map(t=>{
   const p=player(t,'mail','hands')
   return [dressed(p,true),p]
  })
  const coats=list.map(t=>{
   const p=player(t,'hide','hands');p.gear.cloak=t;p.worn.cloak='cloak'
   return [dressed(p,true),p]
  })
  const cam=new T.OrthographicCamera(-.76,.76,1.07,-1.07,.01,15)
  cam.position.set(0,.96,5);cam.updateMatrixWorld();watchFrom(cam,'balanced')
  const detail=sheet(2700,1260)
  const lens=new T.OrthographicCamera(-.165,.165,.67,-.67,.01,12)
  lens.position.set(0,.37,5)
  for(const [i,t] of all.entries()){
   const m=weaponHand('longsword',t);m.rotation.set(Math.PI/2,1.38,0,'YXZ')
   studio.scene.add(m)
   detail.drawImage(await paint(lens,240,1210),180*i,50,180,1210)
   tag(detail,180*i,0,180,t+'  '+tiers[t].metal.name)
   studio.scene.remove(m)
  }
  const line=sheet(2880,1320)
  for(const [i,[who,p]] of people.entries()){
   const col=i%8,y=i>=8?660:0
   who.group.rotation.y=Math.PI+.08
   studio.scene.add(who.group)
   for(let j=0;j<6;j++)who.update(.04*j,0,0,false,p,.04*j)
   line.drawImage(await paint(cam,470,750),360*col-10,y+50,380,605)
   tag(line,360*col,y,360,list[col]+'  '+tiers[list[col]][p.gear.coat?'metal':'cloth'].name)
   studio.scene.remove(who.group)
  }
  const helmets=sheet(2250,1350)
  const close=new T.OrthographicCamera(-.263,.263,.25,-.25,.01,12)
  close.position.set(0,1.745,5)
  for(const [i,[who,p]] of faces.entries()){
   const x=i%5*450,y=Math.floor(i/5)*450
   who.group.rotation.y=Math.PI+.36
   studio.scene.add(who.group)
   for(let j=0;j<6;j++)who.update(.04*j,0,0,false,p,.04*j)
   if(all[i]===6)who.update(.67,0,0,false,p,.67)
   helmets.drawImage(await paint(close,540,480),x,y+50,450,400)
   tag(helmets,x,y,450,all[i]+'  '+tiers[all[i]].metal.name)
   studio.scene.remove(who.group)
  }
  const {single}=await import('/src/props.js'),{makeTool}=await import('/src/hands.js'),{fitting}=await import('/src/people.js'),{finishGear}=await import('/src/tierSurface.js')
  const gloves=sheet(2000,1020),craft=sheet(3000,2100),locks=sheet(2700,1320)
  async function frame(ctx,m,x,y,w,h,name){
   const box=new T.Box3().setFromObject(m),mid=box.getCenter(new T.Vector3()),span=box.getSize(new T.Vector3())
   const d=(ctx===locks?.62:.54)*Math.max(span.x,span.y*w/(h-50)),v=d*(h-50)/w
   const camera=new T.OrthographicCamera(-d,d,v,-v,.001,100)
   camera.position.copy(mid);camera.position.z+=25
   studio.scene.add(m)
   ctx.drawImage(await paint(camera,w,h-50),x,y+50,w,h-50)
   tag(ctx,x,y,w,name)
   studio.scene.remove(m)
  }
  for(const [i,k] of ['glove','gloveswim'].entries())for(let j=0;j<4;j++){
   const m=single(k,{close:true,own:'hide'})
   m.rotation.y=Math.PI*j/2
   await frame(gloves,m,j*500,i*510,500,510,(i?'Open':'Grip')+'   '+j*90+'°')
  }
  const kinds=['boardingaxe','waraxe','maul','bow','crossbow','targe','heater']
  for(const [j,k] of kinds.entries())for(const [i,t] of [1,2,3,6,7,9,10,12,13,15].entries()){
   const shield=j>4,m=shield?finishGear(fitting(k),k,t):makeTool(k,{[k]:t})
   m.rotation.set(shield?.11:k==='crossbow'?.21:0,shield?Math.PI+.26:k==='bow'?.21:.12,k==='bow'?-.42:shield?0:.55)
   await frame(craft,m,300*i,300*j,300,300,t+'   '+tiers[t].metal.name)
  }
  const gunList=['pistol','musket','scatter']
  for(const [j,k] of gunList.entries())for(const [i,t] of [8,10,13].entries()){
   const m=makeTool(k,{[k]:t})
   m.rotation.x=.21
   await frame(locks,m,i*900,j*440,900,440,['Pistol','Musket','Blunderbuss'][j]+'   /   '+tiers[t].wood.name)
  }
  const hands=makeHands(),hand=sheet(2800,960)
  studio.scene.add(hands.scene)
  for(const [i,t] of list.entries()){
   const p=player(t,'hide','longsword');p.gear.longsword=t
   for(let j=0;j<15;j++)hands.update(.033,.033*j,'longsword',0,0,1.63,{p,w:{time:400}})
   const x=i%4*700,y=i>3?480:0
   hand.drawImage(await paint(hands.camera,1050,645),x,y+50,700,430)
   tag(hand,x,y,700,t+'  '+tiers[t].metal.name)
  }
  const grips=sheet(2800,1440)
  for(const [i,k] of ['pistol','musket','scatter','bow','crossbow','maul','waraxe','boardingaxe','shortsword','wand','spear','staff'].entries()){
   const t=[8,13,10,12,6,10,13,1,8,15,6,14][i],p=player(t,'hide',k)
   p.gear[k]=t
   if(i===8){p.gear.targe=t;p.worn.shield='targe'}
   for(let j=0;j<22;j++)hands.update(.033,.033*j,k,0,0,1.63,{p,w:{time:400}})
   const x=i%4*700,y=Math.floor(i/4)*480
   grips.drawImage(await paint(hands.camera,1050,645),x,y+50,700,430)
   tag(grips,x,y,700,t+'   '+tiers[t].wood.name)
  }
  const reload=sheet(2800,1440)
  for(const [j,k] of gunList.entries()){
   const t=[8,13,10][j],p=player(t,'hide',k)
   p.gear[k]=t
   const gun={left:()=>1,fired:-9,shots:0,lean:0,gun:{x:0}}
   for(const [i,time] of [0,.71,1.04,k==='musket'?2.07:1.56].entries()){
    gun.load=i?{k,t:time,want:1}:null
    for(let n=0;n<28;n++)hands.update(.033,.033*n,k,0,0,1.63,{p,w:{time:400},gun,aim:i===0})
    const x=i*700,y=j*480
    reload.drawImage(await paint(hands.camera,1050,645),x,y+50,700,430)
    tag(reload,x,y,700,['Pistol','Musket','Blunderbuss'][j]+'   /   '+['Aim','Charge','Seat','Prime'][i])
   }
  }
  studio.scene.remove(hands.scene)
  window.cloaks=async time=>{
   const cloth=sheet(1920,440)
   for(const [i,[who,p]] of coats.entries()){
    who.group.rotation.y=.51*Math.sin(time*2+i*.2)
    studio.scene.add(who.group)
    who.update(time,.6,0,false,p,time)
    cloth.drawImage(await paint(cam,280,448),i*240,50,240,387)
    tag(cloth,i*240,0,240,list[i]+'  '+tiers[list[i]].cloth.name)
    studio.scene.remove(who.group)
   }
   return cloth.canvas.toDataURL().split(',')[1]
  }
  return [detail,line,hand,helmets,gloves,craft,locks,grips,reload].map(g=>g.canvas.toDataURL().split(',')[1])
 })
 for(const [i,name] of ['blades','people','hands','helmets','gloves','craft','locks','grips','reload'].entries())writeFileSync(out+'/'+name+'.png',Buffer.from(views[i],'base64'))
 for(let i=0;i<(process.env.MOTION?48:1);i++){
  const f=await page.evaluate(i=>window.cloaks(i/16),i)
  writeFileSync(out+'/cloak'+i+'.png',Buffer.from(f,'base64'))
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
