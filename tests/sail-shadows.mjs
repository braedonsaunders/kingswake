// Run against the isolated development server. Use the real light, water
// and post-processing passes, with deterministic movement and no sockets.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'

const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.route('**/src/main.js*',r=>r.fulfill({body:'',contentType:'text/javascript'}))
 await page.routeWebSocket('**/*',()=>{})
 await page.goto(process.env.URL||'http://127.0.0.1:4181/')
 const result=await page.evaluate(async()=>{
  const [{province},{viewport},{loadAtlas},{model},{visualTrim},{vessel,specs,sailing,windAt}]=await Promise.all([
   import('/src/province.js'),import('/src/viewport.js'),import('/src/atlas.js'),import('/src/shipwright.js'),import('/src/navyLoft.js'),import('/shared/navy.js')
  ])
  const {realmLand}=await import('/shared/lakeside.js')
  const chart=realmLand(await loadAtlas(),[]),s=vessel(1,chart.ports[0]),p={id:1,ship:s}
  const {stageWorld,settleView}=await import('/tests/studio.mjs')
  const g=stageWorld({p,players:[p],options:{quality:'balanced'},clock:80,mode:'nav',
   w:{time:1110,province:{builds:[],logs:{},felled:{},damage:{}}}})
  const {renderer}=g.view=await viewport(g)
  const env=await province(renderer,chart,g,{send(){}}),{camera}=env
  Object.assign(s,{x:-8000,z:-4000,active:true,anchor:false,sail:3,canvas:1,yaw:0,speed:10})
  const boat=model(s),h=specs(s),top=h.masts[0][1],r=top*1.65
  env.scene.add(boat.root)
  const passes=new Set()
  const sails=['lug','jib'].map(name=>boat.root.getObjectByName(name))
  const draw=renderer.renderObject
  renderer.renderObject=function(o,scene,camera,...rest){
   if(camera.sunEye&&sails.includes(o))passes.add(o)
   return draw.call(this,o,scene,camera,...rest)
  }
  const canvas=document.createElement('canvas'),means=[],shadows=[]
  canvas.width=130;canvas.height=120
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const dt=1/60,pitch=.26
  for(let i=-32;i<38;i++){
   g.clock+=dt;g.w.time+=dt
   if(i>=14)s.yaw+=.51*dt
   s.x+=Math.sin(s.yaw)*s.speed*dt
   s.z-=Math.cos(s.yaw)*s.speed*dt
   boat.update(s,g.clock,dt,env.sea.wave,0,false,g.day,g.w.time)
   const y=s.yaw+.43
   camera.position.set(s.x-Math.sin(y)*r*Math.cos(pitch),top*.34+r*Math.sin(pitch),s.z+Math.cos(y)*r*Math.cos(pitch))
   camera.rotation.set(-pitch,-y,0,'YXZ')
   passes.clear()
   env.render(dt,{...s,vessel:s,wind:windAt(g.w.time).yaw,length:h.L,beam:h.B})
   if(i===-32)await settleView(g,()=>env.render(0,{...s,vessel:s,wind:windAt(g.w.time).yaw,length:h.L,beam:h.B}))
   if(i<0)continue
   shadows.push(passes.size)
   // The still camera tracks the cutter. Before turning, sample inside
   // the mainsail over two cycles of the old six-frame shadow refresh.
   if(i>=14)continue
   const source=renderer.domElement
   ctx.drawImage(source,550,source.height-505,130,120,0,0,130,120)
   const pixels=ctx.getImageData(0,0,130,120).data
   let sum=0
   for(let j=0;j<pixels.length;j+=4)sum+=.2*pixels[j]+.7*pixels[j+1]+.1*pixels[j+2]
   means.push(4*sum/pixels.length)
  }
  const brace=(angle,trim=null)=>{
   const q={...s,yaw:windAt(g.w.time).yaw+angle,trim}
   return visualTrim(q,sailing(q,g.w.time))
  }
  return {min:Math.min(...means),max:Math.max(...means),casters:Math.min(...shadows),
   tack:Math.abs(brace(Math.PI+.001)-brace(Math.PI-.001)),manual:brace(Math.PI,45)}
 })
 assert.deepEqual(errors,[])
 assert.equal(result.casters,2,'Both sails must cast during forward motion and turns')
 assert.ok(result.min>50&&result.max-result.min<4,'Unstable or missing sail image '+JSON.stringify(result))
 assert.ok(result.tack<.005&&Math.abs(result.manual-Math.PI/4)<1e-5,'Check automatic and manual trim')
 console.log('Sailing shadows',result)
}finally{await browser.close()}
