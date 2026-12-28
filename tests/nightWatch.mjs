// Run against Vite. The same patrol models as on the street and the
// same close-up sleeping figures and blankets as in a handmade room.
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {URL='http://127.0.0.1:4181',OUT='output/nightWatch'}=process.env
await mkdir(OUT,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']})
try{
 const page=await browser.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error'&&!/WebSocket connection to |vite.*websocket/.test(m.text()))errors.push(m.text().slice(0,500))})
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body><div id="hud"></div></body>'}))
 await page.goto(URL+'/blank')
 await page.exposeFunction('photo',async(name,url)=>writeFile(OUT+'/'+name+'.jpg',Buffer.from(url.split(',')[1],'base64')))
 await page.evaluate(async()=>{
  await import('/src/light.js')
  const T=await import('/node_modules/.vite/deps/three.js'),{dressFigures,person}=await import('/src/figures.js')
  const {makeJustice}=await import('/src/justice.js'),{makeIndoors}=await import('/src/holdIndoors.js'),{makeThrong}=await import('/src/throng.js')
  const {loadProps}=await import('/src/props.js'),{model}=await import('/src/workshopArt.js')
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  r.setSize(1060,720);r.toneMapping=T.ACESFilmicToneMapping;dressFigures(r);await loadProps(r)
  const c=new T.PerspectiveCamera(41,1060/720,.03,50)
  const stage=()=>{
   const s=new T.Scene(),sun=new T.DirectionalLight(0xffedcd,3.8)
   sun.position.set(2,4,-3);s.background=new T.Color(0x555960);s.add(new T.HemisphereLight(0xcfe0ff,0x77634a,2.35),sun)
   const floor=new T.Mesh(new T.PlaneGeometry(15,15),new T.MeshStandardMaterial({color:0x94765c}))
   floor.rotation.x=-Math.PI/2;s.add(floor);return s
  }
  const snap=async(s,k)=>{r.render(s,c);await window.photo(k,r.domElement.toDataURL('image/jpeg',.95))}
  for(const name of ['captain','guard','goodwife','sailor']){
   const p=person(name)
   for(let i=0;i<500&&!p.ready;i++)await new Promise(r=>setTimeout(r,28))
   if(!p.ready)throw Error(name)
  }
  const s=stage(),guards=[-1,-2,-3].map(id=>({id,port:'west',x:id+2,y:0,z:0,angle:0,walk:0,hp:100,maxHp:100,target:1}))
  const g={clock:4,p:{id:1},mode:'dialog',w:{time:4,province:{justice:{guards}}}}
  c.position.set(.3,1.62,-3.5);c.lookAt(0,1,0)
  const watch=makeJustice(s,g)
  for(let i=0;i<30;i++)watch(1/30,c,{x:0,z:1})
  await snap(s,'patrol')
  for(const kind of ['cot','bed']){
   const scene=stage(),inside=makeIndoors(),throng=makeThrong(scene),room={id:-1,bays:[],things:[{kind,x:0,y:0,z:0,r:0}]}
   scene.add(model(kind))
   const folk=(kind==='cot'?['sailor']:['sailor','goodwife']).map((as,id)=>({id:id+1,a:'sleep',h:-1,in:-1,who:throng.add({as,hat:null})}))
   for(const [shot,x,y,z] of [['side',2.6,1.6,.3],['foot',.45,1.67,2.63]]){
    c.position.set(x,y,z);c.lookAt(0,.68,0)
    for(let i=0;i<36;i++){
     for(const q of folk)if(!inside.bed(scene,q,q,room,folk,2+i/60,c.position))throw Error('No bed')
     throng.update(1/60,c,2+i/60)
    }
    await snap(scene,kind+'-'+shot)
   }
  }
 })
 assert.deepEqual(errors,[])
}finally{await browser.close()}
