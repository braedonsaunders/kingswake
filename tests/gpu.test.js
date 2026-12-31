import test from 'node:test'
import assert from 'node:assert/strict'
import {rank,plain,suits} from '../src/gpu.js'
test('a built-in graphics chip is told from a gaming card',()=>{
 for(const n of ['Intel(R) HD Graphics 530','Intel(R) UHD Graphics','Intel(R) Iris(R) Xe Graphics'])assert.equal(rank(n),0,n)
 for(const n of ['AMD Radeon(TM) Graphics','AMD Radeon(TM) Vega 8 Graphics','AMD Radeon 680M','AMD Radeon(TM) RX Vega 10 Graphics'])assert.equal(rank(n),0,n)
 for(const n of ['NVIDIA GeForce GTX 1650','NVIDIA GeForce GTX 1660 Ti','NVIDIA GeForce RTX 3050 Laptop GPU'])assert.equal(rank(n),1,n)
 for(const n of ['NVIDIA GeForce RTX 2060','NVIDIA GeForce RTX 3060 Laptop GPU','NVIDIA GeForce RTX 3070 Laptop GPU'])assert.equal(rank(n),2,n)
 assert.equal(rank('AMD Radeon RX 6600M'),2);assert.equal(rank('AMD Radeon RX 5500M'),1)
 assert.equal(rank('Apple M5 Max'),2)
 assert.equal(rank('SwiftShader Device'),0)
 assert.equal(suits({rank:0}),'low');assert.equal(suits({rank:1}),'balanced')
})
test('its name reads like a name',()=>{
 assert.equal(plain('NVIDIA GeForce RTX 3060 Laptop GPU'),'GeForce RTX 3060 Laptop GPU')
 assert.equal(plain('Intel(R) UHD Graphics'),'Intel UHD Graphics')
 assert.equal(plain('Apple M5 Max'),'Apple M5 Max')
})

test('a returning player keeps picture settings, controls and volume',async()=>{
 const {loadOptions}=await import('../src/gpu.js')
 for(const [name,quality] of [['low','low'],['balanced','balanced'],['high','high'],['medium','balanced'],['Performance','low']]){
  const old={quality:name,buttons:{use:'KeyU'},volume:0,invert:true,uiSize:115,resolution:'75',captions:'always',music:30,mute:false}
  const settings=loadOptions(JSON.stringify(old),{rank:0})
  for(const [key,value] of Object.entries({...old,quality}))assert.deepEqual(settings[key],value)
 }
 for(const resolution of ['auto','full','quality','balanced','performance','75','50']){
  assert.equal(loadOptions(JSON.stringify({quality:'high',resolution}),{rank:0}).resolution,resolution)
 }
 assert.equal(loadOptions('{"resolution":"broken"}',{rank:2}).resolution,'auto')
 assert.equal(loadOptions('{',{rank:0}).quality,'low')
 assert.equal(loadOptions('{"quality":"broken"}',{rank:2}).quality,'balanced')
})

test('the built page holds every asset until the graphics check passes',async()=>{
 const {graphicsPlugin}=await import('../tools/graphicsPlugin.mjs')
 const {handler}=graphicsPlugin().transformIndexHtml
 const assets=['<link rel="icon" href="/stamp.svg">','<link rel="stylesheet" href="/style.css">','<link rel="modulepreload" href="/chunk.js">','<script type="module" src="/start.js"></script>']
 const html=handler('<head>'+assets.join('')+'</head><body><img src="/art.webp"></body>')
 const template=html.match(/<template id="lake-page">([\s\S]*?)<\/template>/)[1]
 for(const tag of [...assets,'<img src="/art.webp">'])assert.ok(template.includes(tag))
 assert.doesNotMatch(html.replace(template,''),/<(?:link|img|script)\b[^>]*(?:src|href)="(?!data:)/)
 assert.throws(()=>handler('<head></head><body></body>'),/Missing game entry/)
})

test('the forest art benches use node materials for both sides of the crown sheet',async()=>{
 const {portrait}=await import('../tools/forest/portraits.js')
 const {Texture}=await import('three/webgpu')
 for(const pass of ['tree','crown','normal'])for(const leaves of [false,true]){
  const m=portrait(new Texture(),leaves,pass)
  assert.ok(m.isNodeMaterial&&m.colorNode.isNode)
  assert.equal(m.alphaTest,leaves?.42:0)
 }
})

test('allocation totals include whole texture blocks through the last mip and array layer',async()=>{
 const {monitor}=await import('./gpuMemory.mjs'),{runInNewContext}=await import('node:vm')
 class GPUTexture{destroy(){}}
 class GPUBuffer{destroy(){}}
 class GPUDevice{createTexture(t){return Object.assign(new GPUTexture(),t)}}
 const page={window:{},requestAnimationFrame(){},performance,GPUDevice,GPUTexture,GPUBuffer}
 runInNewContext('('+monitor+')()',page,{timeout:2000})
 const gpu=new GPUDevice()
 function check(format,width,height,depthOrArrayLayers,mipLevelCount,bytes){
  const t=gpu.createTexture({width,height,depthOrArrayLayers,mipLevelCount,sampleCount:1,format})
  assert.equal(page.window.minuteStats().bytes,bytes,format)
  t.destroy()
  assert.equal(page.window.minuteStats().bytes,0)
 }
 // At 4 by 4, 2 by 2 and 1 by 1 the last three levels each take one block.
 check('etc2-rgba8unorm-srgb',2048,2048,28,12,((4**10-1)/3+2)*16*28)
 check('bc1-rgba-unorm',4,4,1,3,24)
 check('astc-6x5-unorm',12,10,1,1,64)
 check('rgba16float',1920,1080,1,1,1920*1080*8)
})

test('a small laptop card and a hidden model start conservatively',async()=>{
 const {preset}=await import('../src/gpu.js')
 for(const name of ['NVIDIA GeForce RTX 3050 Ti Laptop GPU','RTX 3040','RTX3050','Dedicated 4096 MiB','Graphics 4GB']){
  assert.equal(preset({name,rank:rank(name)},.9),'low',name)
 }
 for(const name of ['NVIDIA','NVIDIA Ampere']){
  const chip={name,rank:rank(name)}
  assert.equal(preset(chip,.9),'balanced')
  assert.equal(preset(chip,7),'low')
 }
 assert.equal(preset({name:'RTX 4080',rank:2},1),'high')
})

test('a sustained shortfall lowers automatic quality and leaves a manual choice alone',async()=>{
 const {watchPace,saveOptions}=await import('../src/gpu.js')
 const options={quality:'high',autoQuality:true},step=watchPace(options),changes=[]
 function run(seconds,hz){
  for(let i=0;i<seconds*hz;i++){
   const next=step(1/hz)
   if(next)changes.push(options.quality=next)
  }
 }
 run(6,60);run(3,30);run(10,60)
 assert.deepEqual(changes,[])
 run(5,40);run(20,60)
 assert.deepEqual(changes,['balanced'])
 run(5,30);run(60,60)
 assert.deepEqual(changes,['balanced','low'])
 const storage=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 try{
  Object.defineProperty(globalThis,'localStorage',{value:{},configurable:true})
  options.quality='high';saveOptions(options,true)
  assert.equal(JSON.parse(localStorage.kwOptions).autoQuality,undefined)
  run(40,24)
  assert.equal(options.quality,'high')
 }finally{
  if(storage)Object.defineProperty(globalThis,'localStorage',storage)
  else delete globalThis.localStorage
 }
})

test('automatic quality responds within about five seconds even at twelve fps',async()=>{
 const {watchPace}=await import('../src/gpu.js')
 const step=watchPace({quality:'balanced',autoQuality:true})
 let n=0
 while(n<72&&!step(1/12))n++
 assert.ok(n>=48&&n<=65,n)
})

test('automatic detail steps stay in order and a manual choice resets them',async()=>{
 const {watchPace}=await import('../src/gpu.js')
 const options={quality:'balanced',autoQuality:true},steps=[],step=watchPace(options,n=>steps.push(n))
 for(let i=0;i<100;i++)step(1/40)
 assert.deepEqual(steps,[])
 for(let i=0;i<120;i++)options.quality=step(1/40)||options.quality
 assert.deepEqual(steps,[1,2,3])
 assert.equal(options.quality,'low')
 for(let i=0;i<600;i++)step(1/60)
 assert.deepEqual(steps,[1,2,3])
 delete options.autoQuality
 step(.025)
 assert.deepEqual(steps,[1,2,3,0])
})

test('reducing the shadow distance preserves the near map and schedules a far refresh',async()=>{
 const T=await import('three/webgpu'),{sunShadow}=await import('../src/webgpu/lightShadows.js')
 const renderer=new T.WebGPURenderer({canvas:{width:32,height:32}}),scene=new T.Scene()
 renderer.gpu={detailStep:0}
 const shadow=sunShadow(renderer),eye=new T.PerspectiveCamera(),draws=[]
 const p=new T.Vector3(0,2,0),sun=new T.Vector3(1,2,0).normalize()
 renderer.render=()=>draws.push(renderer.getRenderTarget())
 shadow.follow(p,sun);shadow.draw(scene,eye)
 const original=shadow.wide.shadow.camera.right
 draws.length=0
 for(const step of [1,0]){
  renderer.gpu.detailStep=step
  shadow.follow(p,sun);shadow.draw(scene,eye,false)
  assert.equal(shadow.wide.shadow.camera.right,step?96:original)
  assert.deepEqual(draws.splice(0),[shadow.maps.far])
 }
 shadow.dispose()
})
test('what was chosen for one chip is not forced on another',async()=>{
 const {loadOptions}=await import('../src/gpu.js')
 const intel={name:'Intel(R) Iris(R) Xe Graphics',rank:0},card={name:'GeForce RTX 3060 Laptop GPU',rank:2}
 assert.equal(rank('intel'),0)
 assert.equal(loadOptions('{"quality":"high"}',intel).quality,'low')
 assert.equal(loadOptions(JSON.stringify({quality:'balanced',chosenFor:intel.name}),intel).quality,'balanced','a choice made on this very chip stands')
 assert.equal(loadOptions(JSON.stringify({quality:'low',chosenFor:intel.name}),card).quality,'balanced','a gaming card starts afresh')
 assert.equal(loadOptions('{"quality":"high"}',card).quality,'high')
 assert.equal(loadOptions('{"quality":"low","resolution":"performance"}',card).quality,'balanced','lowered after a crash, before the choice kept its chip')
})

test('the chip is named plainly on every system',async()=>{
 const {chipName}=await import('../src/gpu.js')
 for(const [said,name] of [['ANGLE (Apple, ANGLE Metal Renderer: Apple M5 Max, Unspecified Version)','Apple M5 Max'],['ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x000046A6) Direct3D11 vs_5_0 ps_5_0, D3D11)','Intel(R) Iris(R) Xe Graphics'],['ANGLE (NVIDIA, NVIDIA GeForce RTX 4080 (0x00002704) Direct3D11 vs_5_0 ps_5_0, D3D11)','NVIDIA GeForce RTX 4080'],['Mali-G78','Mali-G78']])assert.equal(chipName(said),name)
})
