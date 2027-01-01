// Everybody with a name, photographed for their page in the town book, in the
// clothes they wear on the quay, before a canvas painted in the colours of their town.
//  URL=<a server running --dev> node tools/people/portraits.mjs [town-role …]
import {chromium} from 'playwright'
import {writeFileSync,mkdirSync} from 'node:fs'
import {World} from '../../server/world.js'
import {district} from '../../shared/streets.js'
import {household} from '../../src/wardrobe.js'
const atlas=new World().atlas,residents=Object.fromEntries(atlas.ports.flatMap(port=>{
 const d=district(atlas,port)
 return d.npc.map((npc,i)=>{
  const at=npc.day||npc
  return [port.id+'-'+npc.role,household(d,d.local(at.x,at.z),i+109)]
 })
}))
const url=process.env.URL||'http://127.0.0.1:4181',only=process.argv.slice(2),out=process.env.OUT||'public/folk/portraits',W=660,H=840
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:W,height:H}});page.setDefaultTimeout(110000);mkdirSync(out,{recursive:true})
 page.on('pageerror',e=>console.log(e.message.slice(0,500)));page.on('console',m=>['error','warning'].includes(m.type())&&!/WebSocket|403/.test(m.text())&&console.log(m.text().slice(0,900)))
 await page.exposeFunction('keep',(name,data)=>writeFileSync(out+'/'+name+'.webp',Buffer.from(data.split(',')[1],'base64')))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#000"></body>'}));await page.goto(url+'/blank')
 console.log(await page.evaluate(async({only,residents})=>{
  await import('/src/light.js')
  const {outfitted}=await import('/src/cloth.js'),{T,preview}=await import('/tools/preview.js'),{dressFigures,person,dressed}=await import('/src/figures.js'),{makePerson}=await import('/src/people.js'),{visage}=await import('/src/visages.js'),{folk}=await import('/src/portsCitizens.js'),{realmNPC}=await import('/shared/realm.js'),{loadProps,whenReady}=await import('/src/props.js'),{makeStage}=await import('/src/mirrorStage.js')
  const r=await preview();r.setSize(innerWidth,innerHeight);document.body.append(r.domElement);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.54;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;dressFigures(r);await loadProps(r);await new Promise(f=>whenReady(f))
  // The evening of each town: what is overhead, what is over the water, the light, and the water.
  const skies={dawn:['#385457','#c47f56','#ffeab4','#6d6a5e'],marsh:['#2e5660','#92a898','#fff6c7','#4d7472'],dusk:['#362939','#a8503a','#ffd597','#5f3f42'],stars:['#121731','#32466b','#c9d3e6','#29334c'],mist:['#465f76','#a3b1b6','#fff9e5','#56757a'],smoke:['#362731','#88483f','#f69a5f','#4a3739'],pine:['#333c35','#93895d','#ffea9e','#3d5a55'],violet:['#2d2444','#8a5a70','#ffdc98','#413858']}
  const over={west:'dawn',oak:'pine',veil:'marsh',thorn:'dusk',cairn:'mist',elm:'smoke',lamp:'stars',saint:'mist',salt:'pine',kiln:'smoke',rook:'dusk',white:'mist',crown:'violet',bell:'stars',pine:'pine',tarn:'marsh',drift:'dawn',ash:'smoke'}
  const paint=port=>{
   const c=document.createElement('canvas'),q=c.getContext('2d'),[high,low,sun,water]=skies[over[port]||'dawn'];c.width=1024;c.height=576;let n=[...port].reduce((a,x)=>a*31+x.charCodeAt(0)|0,7)>>>0;const any=()=>(n=n*1664525+1013904223>>>0)/4294967296
   // The canvas hangs from 0 to 3.6 m, and the eyes of who stands before it are at 1.7: the far shore goes behind the shoulders.
   const shore=576*(1-1.5/3.6),sky=q.createLinearGradient(0,576*.18,0,shore),sea=q.createLinearGradient(0,shore,0,576);sky.addColorStop(0,high);sky.addColorStop(.8,low);sky.addColorStop(1,low);sea.addColorStop(0,low);sea.addColorStop(.12,water);sea.addColorStop(1,high)
   q.fillStyle=sky;q.fillRect(0,0,1024,shore);q.fillStyle=sea;q.fillRect(0,shore,1024,576)
   const x=512+(any()*90-45)*(any()<.5?-1:1),y=shore-40-any()*30,glow=q.createRadialGradient(x,y,4,x,y,210);glow.addColorStop(0,sun+'d0');glow.addColorStop(.35,sun+'50');glow.addColorStop(1,sun+'00');q.fillStyle=glow;q.fillRect(0,0,1024,576)
   q.filter='blur(5px)';for(let i=0;i<150;i++){const X=any()*1024,Y=any()*shore*.92;q.fillStyle=(any()<.5?sun:high)+'16';q.beginPath();q.ellipse(X,Y,30+any()*90,3+any()*9,-.05,0,7);q.fill()}
   q.filter='blur(2.5px)';for(const [far,tall] of [[.45,16],[.8,30]]){q.fillStyle=high+(far>.6?'e0':'90');q.beginPath();q.moveTo(0,shore+3);for(let X=0;X<=1024;X+=5)q.lineTo(X,shore-tall*(.35+.4*Math.sin(X*.006*far+n%7)**2)-any()*tall*.45);q.lineTo(1024,shore+3);q.fill()}
   for(let i=0;i<120;i++){const Y=shore+4+any()**1.6*170;q.fillStyle=(any()<.45?sun:high)+'28';q.fillRect(any()*1024,Y,20+any()*120,1+any()*2)}
   // Brushwork, so that it is canvas and not a wall of light.
   q.filter='none';for(let i=0;i<2600;i++){q.fillStyle=any()<.5?'#ffffff07':'#00000009';q.fillRect(any()*1024,any()*576,8+any()*40,1+any()*3)}
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
  }
  const stage=makeStage(),roles=['court','market','local'],done=[];await new Promise(y=>setTimeout(y,1200))
  let cloth;stage.scene.traverse(o=>{if(o.material?.name==='Painted canvas')cloth=o.material});cloth.color.setHex(0xb4b0a8)
  for(const [port,l] of Object.entries(folk))for(const [i,as] of l.split(' ').slice(0,3).entries()){
   const id=port+'-'+roles[i];if(only.length&&!only.includes(id))continue
   const name=realmNPC(port,roles[i]).name,a=makePerson('settler',as);await new Promise(y=>{const q=person(as);q.ready?y():q.waiting.push(y)})
   dressed(a.group,as,visage(name,as,residents[id]),name)
   const body=a.group.children[0]
   for(let j=0;!outfitted(body.material,true)||!body.material.userData.cut.ready;j++){
    if(j>400)throw Error('Waiting for '+id)
    await new Promise(y=>setTimeout(y,30))
   }
   for(let k=0;k<9;k++)a.update(k*.1,0,0,false,{id:0},k*.1)
   // Turned a little towards the words beside them, and as tall in the picture whoever it is.
   cloth.map=paint(port);cloth.needsUpdate=true;a.group.rotation.y=-.34;stage.stand.add(a.group);a.group.updateMatrixWorld(true);const head=a.group.getObjectByName('head').getWorldPosition(new T.Vector3())
   // Leave room on the near side for a Gral’s long snout and barbels.
   const broad=residents[id]==='gral'
   stage.aim({y:head.y+.025,h:broad?.95:.80},0,{side:broad?-.19:0});for(let k=0;k<3;k++){await new Promise(requestAnimationFrame);stage.draw(r)}
   await window.keep(id,r.domElement.toDataURL('image/webp',.84));stage.stand.remove(a.group);cloth.map.dispose();done.push(id+' '+name)
  }
  return done.join('\n')
 },{only,residents}))
}finally{await browser.close()}
