// The counter uses the same studio and WebP pictures as Workshop. Build the
// detailed ships here so browsing twenty hulls never creates a second fleet.
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'
import {hulls,fittings,special} from '../shared/navy.js'

const parts=[...Object.values(fittings).flatMap(t=>Object.keys(t)),...special,'all']
const dir=process.env.OUT||(process.argv[2]==='--check'?'output/yard':'public/art/gear')
mkdirSync(dir,{recursive:true})
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false}})
let browser
try{
 await server.listen()
 browser=await chromium.launch({channel:'chrome',headless:true})
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(e))
 page.on('console',m=>{if(['error','log'].includes(m.type()))console.log(m.text().slice(0,320))})
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}))
 await page.goto(server.resolvedUrls.local[0]+'blank')
 await page.exposeFunction('savePicture',(key,data)=>writeFileSync(dir+'/'+(key==='krakenink'?key:'yard-'+key)+'.webp',Buffer.from(data,'base64')))
 await page.evaluate(async keys=>{
  const {viewport}=await import('/src/viewport.js'),{renderer}=await viewport({options:{quality:'balanced'},p:{},clean:true})
  const {sharedLight}=await import('/src/webgpu/light.js');sharedLight(renderer)
  const {dressFigures}=await import('/src/figures.js');dressFigures(renderer)
  const {loadProps,single}=await import('/src/props.js'),{loadSurfaces}=await import('/src/surfaces.js')
  await Promise.all([loadProps(renderer),loadSurfaces(renderer)])
  const {easel}=await import('/src/easel.js'),{canvas,scene,paint}=easel({exposure:1})
  const {model,yard,castRam,chainClaw}=await import('/src/shipwright.js'),{vessel,hulls,fittings}=await import('/shared/navy.js')
  const T=await import('/node_modules/three/build/three.module.js')
  if(keys[0]==='--check'){
   const {inspectFittings}=await import('/tools/yardCheck.js')
   return inspectFittings({canvas,scene,paint,model,T})
  }
  const c=document.createElement('canvas'),g=c.getContext('2d')
  async function picture(key,o,yaw,pitch){
   const stand=new T.Group()
   stand.add(o);stand.rotation.set(pitch,yaw,0)
   scene.add(stand)
   stand.updateMatrixWorld(true)
   const box=new T.Box3(),q=new T.Box3()
   stand.traverseVisible(m=>{
    if(!m.isMesh||m.isGoods||m.isSkinnedMesh||m.material.transparent&&m.material.opacity<.5)return
    const geo=m.geometry
    if(!geo.boundingBox)geo.computeBoundingBox()
    if(m.isInstancedMesh){m.computeBoundingBox();q.copy(m.boundingBox)}
    else q.copy(geo.boundingBox)
    box.union(q.applyMatrix4(m.matrixWorld))
   })
   const size=box.getSize(new T.Vector3()),radius=Math.max(size.x,size.y)*.59
   const camera=new T.OrthographicCamera(-radius,radius,radius,-radius,.01,radius*10)
   camera.position.copy(box.getCenter(new T.Vector3()));camera.position.z+=radius*5
   console.log(key+' '+size.toArray().map(n=>n.toFixed(2)).join(' '))
   await new Promise((resolve,reject)=>paint(camera,1152,1152,image=>image?resolve():reject(Error(key))))
   const bytes=canvas.getContext('2d').getImageData(0,0,1152,1152).data
   let x=1152,y=x,r=0,b=0
   for(let j=0;j<1152;j++)for(let i=0;i<1152;i++)if(bytes[(j*1152+i)*4+3]>40){
    x=Math.min(x,i);y=Math.min(y,j);r=Math.max(r,i);b=Math.max(b,j)
   }
   const w=r-x+1,h=b-y+1
   if(Math.min(w,h)<80||!x||!y||r===1151||b===1151)throw Error(key+' bounds '+[x,y,r,b])
   const scale=420/Math.max(w,h)
   c.width=Math.round(w*scale)+14;c.height=Math.round(h*scale)+14
   g.imageSmoothingQuality='high'
   g.filter='brightness(1.04) saturate(1.14)'
   g.drawImage(canvas,x,y,w,h,7,7,c.width-14,c.height-14)
   await window.savePicture(key,c.toDataURL('image/webp',.83).split(',')[1])
   stand.removeFromParent()
  }
  const {Mason,sides,iron,brass}=await import('/src/portsMason.js')
  const {bolt}=await import('/src/portsMarket.js'),{provision}=await import('/src/supplies.js')
  const {armament}=await import('/src/shipArms.js'),{lines}=await import('/src/shipLines.js')
  const {ringed}=await import('/src/timbers.js')
  // Take the working guns off their pivots, with the same proportions as
  // on deck. For stores, lay out a sample from the prop library.
  function fitting(key){
   const b=new Mason(),root=new T.Group()
   const prop=(id,x,y,z,a=0,r=1)=>{
    const o=single(id,{close:true})
    o.scale.setScalar(r);o.position.set(x,y,z);o.rotation.y=a;root.add(o)
    return o
   }
   let yaw=-.54,pitch=.4
   if(fittings.battery[key]||fittings.deck[key]){
    const s=vessel(1,{x:0,z:0},'brig')
    s.powder=true
    if(fittings.battery[key])s.fit.battery=key
    else s.fit.deck=key
    const guns=armament(new T.Group(),new Mason(),s,lines(s),yard().gilt)
    if(fittings.battery[key]){
     const gun=new T.Mesh(guns.broad.geometry,guns.broad.material),matrix=new T.Matrix4()
     guns.broad.getMatrixAt(0,matrix)
     gun.scale.setFromMatrixScale(matrix)
     root.add(gun)
    }else root.add(guns.find(q=>q.bank==='deck').obj)
    yaw=key==='bolt'?2.65:2.17;pitch=key==='bolt'?.68:.32
   }else if(fittings.cloth[key]){
    const {tier,colour}=fittings.cloth[key]
    const dyes=tier?[colour,new T.Color(colour).lerp(new T.Color(0xe4d6b6),.14).getHex()]:{silk:[0xf5ebca,0xb35c39],linen:[0xd7b690,0xf4e6c1],hemp:[0x61432d,0x896d41]}[key]
    for(const e of sides)bolt(b,0,.14,e*.16,.15,1.2,dyes[1],e*.05)
    bolt(b,.04,.41,0,.15,1.14,dyes[0],.07)
    if(tier){
     const m=b.at(.04,.41,0,.07)
     for(let i=0;i<tier;i++){
      const x=.18-i%5*.057,a=.5+Math.floor(i/5)*.29
      m.beam('canvas',0xffda91,[x,.16*Math.sin(a),.16*Math.cos(a)],[x+.024,.16*Math.sin(a+.19),.16*Math.cos(a+.19)],.014)
     }
    }
    prop('coil',-.42,.3,.04,.2,.56)
   }else if(key==='beak'){
    castRam(b,[0,0,.96],[0,.24,-1.48],.52);yaw=2.18
   }else if(key==='iron'){
    for(let i=0;i<3;i++){
     const q=b.at(0,i*.12,0,i*.13)
     q.box('plain',0x617185,0,0,0,1.55,.11,.76)
     for(const e of sides){
      q.box('plain',iron,e*.54,.064,0,.16,.028,.78)
      for(const z of [-.27,0,.27])q.round('brass',brass,e*.54,.08,z,.047,.03,.035,10)
     }
    }
   }else if(key==='krakenplate'){
    // Three lapped plates off an arm, humped like the arm they came from,
    // with the pale rounds its suckers left.
    const pale=new T.MeshStandardMaterial({color:0xd8c0b0,roughness:.35})
    const hump=x=>.34*(1-x*x/.72)
    for(let i=0;i<3;i++){
     const g=new T.BoxGeometry(1.5,.1,.86,48,2,24),v=g.attributes.position,paint=new Float32Array(v.count*3),tint=new T.Color()
     for(let j=0;j<v.count;j++){
      const x=v.getX(j),z=v.getZ(j),u=x/.75,w=z/.43
      v.setXYZ(j,x*(1-.16*w*w),v.getY(j)+hump(x)+.018*Math.sin(x*23+z*9)*Math.sin(z*31),z*(1-.3*u*u*u*u))
      tint.set(0x24111a).lerp(new T.Color(0x5c2c37),.5+.5*Math.sin(x*11+Math.sin(z*8)*2)*Math.sin(z*13+x*3))
      paint.set([tint.r,tint.g,tint.b],j*3)
     }
     g.setAttribute('color',new T.BufferAttribute(paint,3));g.computeVertexNormals()
     const plate=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.28}))
     plate.position.set(i*.2-.2,i*.17,i*.34-.34);plate.rotation.y=i*.13-.13;root.add(plate)
     for(const [k,x] of [-.5,-.22,.06,.32,.55].entries()){
      const r=.125-k*.017,o=new T.Mesh(new T.TorusGeometry(r,r*.34,12,28),pale)
      o.position.set(x,hump(x)+.085,.13);o.rotation.set(Math.PI/2,Math.atan(-.94*x),0);plate.add(o)
     }
    }
    pitch=.72
   }else if(key==='krakenink'){
    // A stoppered flask of it, black, with the neck waxed.
    const glass=new T.MeshStandardMaterial({color:0x140c1c,roughness:.06,metalness:.35})
    const body=new T.Mesh(new T.LatheGeometry([[0,0],[.42,0],[.52,.08],[.55,.4],[.47,.68],[.2,.84],[.16,1.08],[.2,1.12],[0,1.12]].map(([x,y])=>new T.Vector2(x,y)),48),glass)
    const wax=new T.Mesh(new T.CylinderGeometry(.2,.21,.17,32),new T.MeshStandardMaterial({color:0x6d1a1e,roughness:.35}))
    const cork=new T.Mesh(new T.CylinderGeometry(.13,.12,.16,24),new T.MeshStandardMaterial({color:0xa57a4c,roughness:.9}))
    wax.position.y=1.1;cork.position.y=1.26;root.add(body,wax,cork)
    yaw=-.4;pitch=.22
   }else if(key==='cedar')root.add(provision('wood'))
   else if(key==='reedbark'){
    for(let i=0;i<18;i++)b.tube('oak',i%2?0xb09145:0x65744a,[[-.68,.12*(i%3),.08*(i-9)],[0,.18+.08*(i%3),.08*(i-9)],[.68,.12*(i%3),.08*(i-9)]],.066,9)
    for(const x of [-.4,.4])for(let i=0;i<16;i++)b.cord([[x,.1,(i-9)*.08],[x,.37,(i-8)*.08],[x,.1,(i-7)*.08]],.016,0xe2c58a,5)
   }else if(key==='claw'){chainClaw(b);yaw=-1.03}
   else if(key==='fog'){
    for(let i=-1;i<=1;i++){prop('keg',i*.55,0,0,0,.67);b.box('oak',0x825737,i*.55,-.06,0,.53,.12,.56)}
   }else if(key==='keg'){
    for(const z of [-.4,.4])b.box('oak',0x986034,0,0,z,1.84,.16,.12)
    for(const x of [-.39,.39])prop('barrel',x,.46,-.44).rotation.x=Math.PI/2
   }else if(key==='shop'){
    prop('anvil',.08,0,.18);prop('brazier',-.62,0,-.3)
    prop('hammer',.14,.78,.27,.8,1.65).rotation.x=Math.PI/2
   }else if(key==='racks'){
    for(const x of [-.57,.57])prop('crate',x,0,0,Math.PI/2,.94)
    prop('crate',.03,.434,0,Math.PI/2+.07,.94);prop('coil',-.7,.44,0,.3,.63)
   }else if(key==='hammocks'){
    for(let i=0;i<3;i++)prop('bedroll',i===2?0:i*.57-.28,i===2?.33:0,0,i*.12)
   }else if(key==='locker'){
    prop('chest',-.45,0,0);prop('keg',.38,0,-.1,0,.86);prop('keg',.21,0,.4,0,.5)
   }else{
    const ball=(x,y,z,r,hot=false)=>{
     const o=new T.Mesh(new T.SphereGeometry(r,32,20),new T.MeshStandardMaterial({color:hot?0xe14a1c:0x596272,metalness:.55,roughness:.34,emissive:hot?0xc52d03:0}))
     o.position.set(x,y,z);root.add(o)
    }
    if(key==='chain'){
     for(const e of sides)ball(e*.62,0,0,.31)
     for(let i=-2;i<=2;i++)b.tube('plain',0x717573,ringed([i*.14,0,0],[0,i%2,1-Math.abs(i%2)],.088,0,1),.022,8)
    }else{
     for(let i=0;i<3;i++)for(let j=i;j<3;j++)for(let k=i;k<3;k++)
      ball((j-1-i/2)*.39,i*.29,(k-1-i/2)*.39,.194,key==='hot')
     for(const e of sides)b.box('oak',0x88502d,e*.6,-.09,0,.11,.23,1.29)
     for(const e of sides)b.box('oak',0xaf7341,0,-.09,e*.6,1.18,.23,.11)
     if(key==='all'){prop('barrel',-.56,-.2,-.91,0,1.37);prop('keg',.57,-.2,-.86)}
    }
   }
   root.add(b.finish(yard()))
   return picture(key,root,yaw,pitch)
  }
  for(const key of keys){
   if(!hulls[key]&&!fittings.rig[key]){await fitting(key);continue}
   if(fittings.rig[key]){
    const s=vessel(1,{x:0,z:0},{lug:'swift',lateen:'schooner',square:'crown'}[key])
    s.fit.rig=key
    Object.assign(s,{active:true,anchor:false,canvas:1,trim:0,sail:3})
    const ship=model(s,true),rig=new T.Group(),courses=[]
    ship.update(s,8,1,null)
    ship.root.traverseVisible(o=>{if(['square','lateen','lug'].includes(o.name))courses.push(o.parent)})
    for(const o of courses)if(o.position.z===courses[0].position.z)rig.add(o)
    await picture(key,rig,key==='lateen'?1.85:2.7,.14)
    ship.dispose()
    continue
   }
   const h=hulls[key],s=vessel(1,{x:0,z:0,id:'west'},key)
   s.fit.paint=h.people
   Object.assign(s,{name:h.name,active:true,anchor:false,canvas:1,trim:['heron','mackinaw','schooner','sovereign'].includes(key)?39:-24,speed:7,sail:3,powder:true})
   const ship=model(s,true)
   ship.update(s,8,1,null)
   ship.root.position.set(0,0,0);ship.root.rotation.set(0,0,0)
   await picture(key,ship.root,2.2,h.oared?.52:.24)
   ship.dispose()
  }
 },process.argv[2]==='parts'?parts:process.argv.slice(2).length?process.argv.slice(2):[...Object.keys(hulls),...parts])
}finally{try{await browser?.close()}finally{await server.close()}}
