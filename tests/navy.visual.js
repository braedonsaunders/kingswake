// Deterministic naval art and input review against the isolated dev source.
// No sockets or saved world. Run with OUT set to a scratch directory.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {chromium} from 'playwright'
const out=process.env.OUT
assert.ok(out,'Set OUT to an empty scratch folder')
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1360,height:820}})
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.route('**/src/main.js*',r=>r.fulfill({body:"import '/src/style.css'",contentType:'text/javascript'}))
 await page.goto('http://127.0.0.1:4181/')
 await page.evaluate(async()=>{
  const [{engine:T,province},{loadAtlas},{makeNavy},sim,rules]=await Promise.all([
   import('/src/province.js'),import('/src/atlas.js'),import('/src/navy.js'),import('/server/navy.js'),import('/shared/navy.js')
  ])
  const chart=await loadAtlas(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  renderer.setSize(innerWidth,innerHeight)
  window.addEventListener('resize',()=>renderer.setSize(innerWidth,innerHeight))
  renderer.autoClear=false;renderer.info.autoReset=false
  renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping
  document.body.replaceChildren(renderer.domElement)
  const p={id:1,goods:{wood:100,ore:30},skills:{sailing:0}},world={w:{time:95,
   province:{builds:[],logs:{},felled:{},damage:{}}},active:new Map([[1,p]]),msg(){}}
  sim.initNavy(world,chart);sim.joinNavy(world,p)
  const s=p.ship,f=world.w.fleet
  p.gold=999
  const g={p,players:[p],options:{fov:70,quality:'balanced'},w:world.w,clock:21,mode:'nav'}
  const pad={axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))}
  Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
  window.controller=(i,pressed)=>{pad.buttons[i].pressed=pressed}
  const env=await province(renderer,chart,g)
  const send=(type,a)=>sim.navyAction(world,p,a)
  const navy=makeNavy(env.scene,g,chart,{send,wave:env.sea.wave,note(){}})
  navy.open()
  window.render_game_to_text=()=>JSON.stringify({...navy.state(),gold:p.gold})
  let fraction=0
  function tick(){
   world.w.time=Math.round((world.w.time+.1)*10)/10
   sim.tickNavy(world)
  }
  window.advanceTime=ms=>{
   const count=Math.max(1,Math.round(ms/50))
   let helm
   for(let i=0;i<count;i++){
    const dt=ms/1000/count
    g.clock+=dt;fraction+=dt
    while(fraction>=.09999){tick();fraction-=.1}
    helm=navy.update(dt,env.camera)
   }
   env.render(.05,helm)
  }
  window.sceneTest=(action)=>{
   if(action==='broadside'){
    Object.assign(s,{anchor:false,sail:3,canvas:1})
    const q=rules.offset(s,-60,0)
    const e=rules.vessel(-301,{...chart.ports[0],...q,yaw:s.yaw},'brig')
    e.name='The Reeve';e.fit.paint='crow';e.fit.crest='star';e.fit.rig='square'
    e.ready.left=e.ready.right=e.ready.deck=400
    f.enemies.push(e)
   }
   if(action==='grapple'){
    const e=f.enemies[0]
    Object.assign(e,rules.offset(s,-21,0),{rig:12,turn:0,speed:0,yaw:s.yaw})
   }
   if(action==='wreck'){
    f.enemies.length=0
    const q=rules.offset(s,-28,0)
    const e=rules.vessel(-330,{...chart.ports[0],...q,yaw:s.yaw},'heron')
    e.hp=5;f.enemies.push(e);s.ready.deck=0
   }
   if(action==='night')world.w.time=1810
   if(action==='day')world.w.time=120
   if(action==='remap')g.options.buttons={attack:1,back:7}
   if(action==='escort'){
    p.realm={seen:['crown'],leg:1,track:'moths',letters:{}}
    world.w.realm={moths:[{from:'crown',to:'white'}],tales:{}}
   }
   if(action==='outpost'){
    const q=chart.ports[5]
    world.w.province.builds.push({kind:'cottage',id:301,x:q.landX,z:q.landZ,done:true,y:1,r:0})
   }
   if(action==='close'){navy.dispose();renderer.dispose()}
  }
  advanceTime(900)
 })
 const click=k=>page.locator('[data-nav="'+k+'"]').click()
 const press=k=>page.keyboard.press(k)
 const step=ms=>page.evaluate(ms=>advanceTime(ms),ms)
 const pad=i=>page.evaluate(i=>{
  controller(i,true);advanceTime(100)
  controller(i,false);advanceTime(100)
 },i)
 const state=()=>page.evaluate(()=>JSON.parse(render_game_to_text()))
 const setup=k=>page.evaluate(k=>sceneTest(k),k)
 const shot=async (name,ms=100)=>{
  await step(ms)
  await page.screenshot({path:out+'/'+name+'.jpg',quality:93})
  const {page:view,ship}=await state()
  console.log(name,view,ship.hull,ship.hp,ship.crew)
 }
 await shot('intro')
 for(const [width,height] of [[1024,690],[800,600],[412,840]]){
  await page.setViewportSize({width,height});await step(160)
  await shot('yard-'+width)
  const launch=await page.locator('[data-nav="depart"]').boundingBox()
  assert.ok(launch.x>0&&launch.x+launch.width<=width+1&&launch.y+launch.height<=height+1)
 }
 await page.setViewportSize({width:1360,height:820})
 await click('pins');await shot('fittings',850)
 assert.equal(await page.locator('#nv-pins button:visible').count(),6)
 await click('pin/deck');await shot('foredeck',950)
 await click('fit/deck/falcon')
 await click('camera/0')
 await click('tab/hull')
 await click('fit/hull/crown')
 await click('tab/rig');await click('fit/rig/square')
 await click('tab/gun');await click('fit/deck/falcon');await click('fit/stern/claw')
 await click('tab/paint');await page.fill('#nv-name','The Whistler');await click('fit/paint/night');await click('fit/crest/fir')
 await shot('royal',750)
 await click('apply');await step(200)
 assert.equal((await state()).gold,741)
 assert.equal((await state()).ship.name,'The Whistler')
 assert.equal((await state()).ship.fit.paint,'night')
 await click('camera/1')
 await shot('deck',1100)
 await click('camera/2')
 await shot('stern',1200)
 await click('depart');await step(200)
 await press('Space');await step(1600)
 await setup('outpost');await press('m');await step(100)
 await click('outpost');await shot('outpost')
 assert.ok((await state()).chartPin.site.id===301)
 await click('resetmap');await step(100)
 const box=await page.locator('#nv-map').boundingBox()
 await page.mouse.click(box.x+box.width*.60,box.y+box.height*.46)
 await shot('route')
 assert.ok((await state()).chartPin)
 await click('plot');await step(100)
 assert.ok((await state()).ship.route.length)
 await setup('broadside');await step(100);await press('t')
 await shot('watch',1000)
 assert.equal((await state()).aim,null)
 await page.keyboard.down('g')
 await shot('battery',130)
 assert.equal((await state()).aim.bank,'left')
 await page.keyboard.up('g')
 await press('2');await step(100);await press('q')
 await shot('volley',300)
 assert.equal((await state()).ship.mag.chain,3)
 await shot('damage',1100)
 assert.ok((await state()).enemies[0].rig<100)
 await setup('grapple');await step(200);await press('f')
 await shot('boarding',1000)
 assert.equal((await state()).page,'board')
 for(let i=0;i<4&&(await state()).ship.board;i++){
  const b=(await state()).ship.board
  await press(String(b.stance+1));await step(900)
 }
 assert.equal((await state()).ship.prizes,1)
 await setup('wreck');await step(300);await press('x');await shot('founder',1900)
 assert.equal((await state()).wrecks.length,1)
 await press('f');await step(200)
 assert.equal((await state()).wrecks.length,0)
 await press('Escape');await click('rescue');await click('tow')
 await step(100)
 await setup('night');await step(100)
 await shot('night',800)
 await setup('escort');await step(200)
 assert.equal(await page.locator('#nv-port').isDisabled(),true)
 await click('depart');await step(650)
 await press('w');await step(1900)
 await press('v');await shot('shipwheel',700)
 await page.keyboard.down('d');await shot('rudder',1300)
 await page.keyboard.up('d')
 assert.ok((await state()).ship.rudder>.45)
 await press('v')
 await page.keyboard.down('ArrowLeft')
 await step(1350)
 await page.keyboard.up('ArrowLeft')
 await shot('convoy',800)
 assert.match(await page.locator('#nv-tips').textContent(),/White Stair/)
 await setup('day');await step(100)
 await shot('families',250)
 await pad(3);assert.equal((await state()).page,'map')
 await pad(5);assert.equal((await state()).chartPin.id,'west')
 await pad(1);assert.equal((await state()).page,'helm')
 await pad(8);await shot('stations')
 assert.equal((await state()).page,'orders')
 await pad(1);await pad(0);assert.ok((await state()).ship.anchor)
 await press('Escape');await click('rescue');await click('tow');await step(300)
 await click('tab/gun');await click('fit/deck/pot');await click('apply');await step(150)
 await click('depart');await step(400)
 await page.mouse.move(395,363)
 await page.mouse.down({button:'right'})
 await shot('mortar',220)
 await page.mouse.click(395,363);await step(120)
 await page.mouse.up({button:'right'})
 assert.ok((await state()).shots.some(q=>q.kind==='pot'))
 await setup('remap');await pad(7);await shot('binnacle',900)
 await page.evaluate(()=>{controller(6,true);advanceTime(150)})
 assert.equal((await state()).aim.source,'pad')
 const yaw=(await state()).viewYaw
 await pad(1)
 assert.ok(Math.abs((await state()).viewYaw-yaw)<.01,'remapped attack must not cycle cameras')
 await page.evaluate(()=>{controller(6,false);advanceTime(100)})
 assert.equal((await state()).aim,null)
 await setup('close')
 assert.deepEqual(errors,[])
}finally{
 await browser.close()
}
