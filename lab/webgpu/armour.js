// Open armour.html?make=stove&view=side&grade=2&wet or call showArmour
// with a different view, sex or body shape. This uses the game rig,
// cloth, WebGPU light, close hands and crowd ledger throughout.
import * as T from 'three/webgpu'
import {viewport} from '../../src/viewport.js'
import {dressFigures,watchFrom} from '../../src/figures.js'
import {outfitted} from '../../src/cloth.js'
import {dressed,dressArmour} from '../../src/dress.js'
import {makeThrong} from '../../src/throng.js'
import {suits,uniformOf} from '../../shared/armourRack.js'
import {armour} from '../../shared/armour.js'
import {loadProps} from '../../src/props.js'
import {loadSurfaces} from '../../src/surfaces.js'
import {sit,take} from '../../src/rides.js'
import {posture} from '../../src/posture.js'
import {makeHands} from '../../src/hands.js'
import {studioReady,hang} from '../../src/easel.js'
import {sharedLight,lightData} from '../../src/webgpu/light.js'

const delay=ms=>new Promise(done=>setTimeout(done,ms))
const {renderer:r,canvas}=await viewport({options:{quality:'balanced'},p:{},clean:true})
sharedLight(r);dressFigures(r)
await Promise.all([loadProps(r),loadSurfaces(r)])
let W=innerWidth,H=innerHeight
const screen=new T.RenderTarget(W,H,{type:T.HalfFloatType,samples:4})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(23,W/H,.01,150)
const hands=makeHands(),sun=new T.DirectionalLight(0xfff5e9,3)
sun.position.set(-4,7,6)
scene.add(sun,new T.HemisphereLight(0xd0e7ff,0xffeed1,1.1))
hands.scene.add(sun.clone(),new T.HemisphereLight(0xd0e7ff,0xffeed1,1.1))
document.body.append(canvas)
const rain=new T.BufferGeometry(),drops=[]
for(let i=0;i<2400;i++){
 const x=4*Math.sin(i*23.36),y=1+1.6*Math.sin(i*5721.09),z=4*Math.cos(i*467.17)
 drops.push(x,y,z,x+.009,y-.056,z)
}
rain.setAttribute('position',new T.Float32BufferAttribute(drops,3))
const streaks=new T.LineSegments(rain,new T.LineBasicMaterial({color:0xd8ecf4,transparent:true,opacity:.23,depthWrite:false}))
scene.add(streaks)
const shade=new Uint8Array(64*64*4)
for(let i=0;i<4096;i++){
 const radius=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32
 shade[4*i+3]=180*Math.max(0,1-radius*radius)**3
}
const falloff=new T.DataTexture(shade,64,64)
falloff.magFilter=T.LinearFilter;falloff.needsUpdate=true
const shadow=new T.Mesh(new T.PlaneGeometry(1.39,1.06),new T.MeshBasicMaterial({map:falloff,transparent:true,depthWrite:false}))
shadow.rotation.x=-Math.PI*.5;scene.add(shadow)
const spray=streaks.clone()
spray.position.set(0,-1,-4.3);hands.scene.add(spray)
const lake=location.search.includes('lake')?await (await import('./armourLake.js')).lakeNoon(r,scene):null
const ink=new T.MeshBasicMaterial({color:0,side:T.DoubleSide})
let man
async function show({make='lakeguard',view='front',wet=false,dusk=false,grade=3,sex='m',shape={},walk=0,far=false,pose={}}={}){
 const outline=view==='outline'
 dusk||=view==='dusk'
 far||=outline||view==='far'
 const p={id:1,hp:100,worn:{},gear:{},tool:'hands',look:{sex,face:sex==='w'?'w14':'m23',body:shape,wear:['shirt','trousers','boots']},...pose}
 for(const k of suits[make]||[]){p.gear[k]=grade;p.worn[armour[k].at]=k}
 if(view==='sit')p.doing={k:'sit',y:.43}
 if(view==='swim'){p.swim=true;walk=.91}
 if(view==='aim'){p.tool='bow';p.aim=true;p.draw=1}
 if(view==='crouch')p.posture=1
 const fp=view==='hands'||view==='gloves',detail=view==='detail',side=view==='side',back=view==='back'
 shadow.visible=!far&&!['swim','climb','ride','row'].includes(view)
 if(man){scene.remove(man.group);man.group.children[0].skeleton.dispose()}
 man=dressed(p,true);man.studio=!far
 if(view==='row'){
  // Match the inboard reach from the thole pins to the oar handles.
  const grips=[-1,1].map(e=>{
   const pin=new T.Group(),grip=new T.Group()
   pin.position.set(e*.78,.57,-.31);grip.position.set(-e*.625,.13,-.05)
   pin.add(grip);man.group.add(pin);return grip
  })
  man.aboard={oars:{root:{grips},beat:.55,l:1,r:1}}
 }
 scene.add(man.group)
 const body=man.group.children[0],cut=body.material.userData.cut
 if(!cut.ready)await new Promise(done=>cut.waiting.push(done))
 for(let i=0;i<100&&!outfitted(body.material,true);i++)await delay(45)
 const moving=['climb','sit','aim','row','run','swim','ride','walk','crouch'].includes(view)
 man.group.rotation.y=back ? .32 : side ? Math.PI*.5 : Math.PI+(detail ? .29 : moving ? .81 : .12)
 camera.position.set(0,detail?1.54:view==='crouch'?1.05:1.24,detail?2.35:5.6)
 camera.lookAt(0,detail?1.545:view==='crouch'?.84:1.035,0)
 camera.updateMatrixWorld(true)
 if(far){
  camera.position.z=40;camera.lookAt(0,1,0);camera.updateMatrixWorld(true)
  man.group.rotation.y=Math.PI+.48
 }
 camera.userData.hairWind=new T.Vector2(wet?9:4,2)
 watchFrom(camera,'high')
 const path=view==='run'?{v:7.5,yaw:0,x:0,z:0}:null
 for(let i=0;i<32;i++){
  if(path)path.z-=path.v/60
  man.update(i/60,view==='walk'?.7:walk,0,false,p,i/60,null,path)
 }
 if(view==='swim')man.group.position.y=.52
 if(view==='ride'){
  const yaw=man.group.rotation.y
  sit(man,[0,.93,0],{thigh:.62,calf:-.84,apart:.66})
  man.bones.chest.rotation.x=-.13;man.bones.head.rotation.x=.09
  for(const side of [-1,1]){
   man.bones['calf'+side].rotation.z=-side*.28;man.bones['foot'+side].rotation.z=-side*.32
   take(man,side,[side*.1,1.15,-.42],[0,-.1,-1]);man.grasp(side,1)
  }
  man.group.rotation.y=yaw
 }
 if(['sit','row','climb'].includes(view))posture(man,p,1,{y:0,rung:view==='climb'})
 if(fp)for(let i=0;i<36;i++)hands.update(1/60,i/60,view==='gloves'?'hands':'sword',.18,0,W/H,{p})
 document.body.classList.toggle('wet',wet)
 spray.visible=streaks.visible=wet
 lightData.set(dusk?[-.82,.26,.51,1,3.25,1.62,.76,.22,.28,.32,.52,0,.58,.44,.52,0,.18,.14,.16,-1,.24,.22,.28,0]:
  wet?[.47,.71,.52,.92,1.05,1.33,1.58,.05,.52,.66,.85,1,.81,.91,1.1,0,.21,.24,.26,-1,.36,.45,.53,0]:
  [-.49,.62,.61,1,3.32,2.76,2.05,.3,.36,.51,.82,0,.98,.94,.89,0,.36,.29,.21,-1,.3,.3,.3,0])
 lake?.light(wet,fp||!shadow.visible)
 scene.overrideMaterial=outline?ink:null
 if(W!==innerWidth||H!==innerHeight){W=innerWidth;H=innerHeight;camera.aspect=W/H;camera.updateProjectionMatrix();screen.setSize(W,H)}
 r.setSize(W,H);r.setClearColor(outline?0xffffff:dusk?0x262838:wet?0x364952:0x544b42,1)
 const draw=()=>{
  r.setRenderTarget(screen);r.clear()
  if(!outline)lake?.draw(screen)
  r.render(fp?hands.scene:scene,fp?hands.camera:camera)
  hang(r,screen.texture,{exposure:dusk?.88:wet?.91:.73,dim:.29})
 }
 for(let i=0;i<180;i++){
  const ready=studioReady(r,draw)
  if(ready===null)throw Error('Could not draw the fitting')
  if(ready&&i>1)break
  if(i===179)throw Error('Fitting did not finish compiling')
  await delay(60)
 }
 await r.gpu.device.queue.onSubmittedWorkDone()
 return {ready:true,triangles:man.shell?.geometry.index.count/3,cut:cut.key,clothes:outfitted(body.material,true),faults:r.gpu.faults}
}
// Four people standing side by side to compare bare and armoured frame times.
window.benchQuartet=async(sets=[])=>{
 if(W!==innerWidth||H!==innerHeight){W=innerWidth;H=innerHeight;screen.setSize(W,H);r.setSize(W,H)}
 const group=new T.Scene(),cam=new T.PerspectiveCamera(34,W/H,.01,150)
 cam.position.set(0,1.45,5.8);cam.lookAt(0,1.02,0);cam.updateMatrixWorld(true);watchFrom(cam,'high')
 group.add(sun.clone(),new T.HemisphereLight(0xd0e7ff,0xffeed1,1.1))
 const actors=[]
 for(let i=0;i<4;i++){
  const make=sets[i],p={id:10+i,hp:100,worn:{},gear:{},tool:'hands',look:{sex:i%2?'w':'m',face:i%2?'w14':'m23',body:{},wear:['shirt','trousers','boots']}}
  if(make)for(const k of suits[make]||[]){p.gear[k]=3;p.worn[armour[k].at]=k}
  const a=dressed(p,true);a.studio=true;a.group.position.set((i-1.5)*1.15,0,0);a.group.rotation.y=Math.PI+.15
  group.add(a.group);actors.push({a,p})
 }
 for(const {a} of actors){
  const body=a.group.children[0],cut=body.material.userData.cut
  if(!cut.ready)await new Promise(done=>cut.waiting.push(done))
  for(let i=0;i<100&&!outfitted(body.material,true);i++)await delay(30)
 }
 const draw=t=>{
  for(const {a,p} of actors)a.update(1/60,.6,0,false,p,t)
  r.setRenderTarget(screen);r.clear();r.render(group,cam);hang(r,screen.texture,{exposure:.73,dim:.29})
 }
 for(let i=0;i<120;i++){if(studioReady(r,()=>draw(i/60))&&i>4)break;await delay(30)}
 await r.gpu.device.queue.onSubmittedWorkDone()
 const samples=[]
 for(let i=0;i<40;i++){
  const t0=performance.now()
  draw(2+i/60)
  await r.gpu.device.queue.onSubmittedWorkDone()
  samples.push(performance.now()-t0)
 }
 samples.sort((a,b)=>a-b)
 const tris=actors.reduce((n,{a})=>n+(a.shell?.geometry.index.count||0)/3,0)
 for(const {a} of actors){group.remove(a.group);a.group.children[0].skeleton.dispose()}
 return {median:samples[samples.length>>1],p90:samples[Math.floor(samples.length*.9)],tris,faults:r.gpu.faults}
}
// Forty people in four files. Count the sets by draw and verify
// their instance counts return to zero after the people hand the gear back.
window.showStreet=async(sets=['stove','lakeguard'])=>{
 if(W!==innerWidth||H!==innerHeight){W=innerWidth;H=innerHeight;screen.setSize(W,H);r.setSize(W,H)}
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,innerWidth/innerHeight,.01,150)
 camera.position.set(0,3,11);camera.lookAt(0,1,-1);camera.updateMatrixWorld(true);watchFrom(camera,'high')
 scene.add(sun.clone(),new T.HemisphereLight(0xd0e7ff,0xffeed1,1.1))
 const street=makeThrong(scene,{most:2,room:48,renderer:r})
 street.update.hurry=true
 const folks=Array.from({length:40},(_,i)=>{
  const q=street.add({as:'sailor',detail:0})
  if(i<10)dressArmour(q,uniformOf(sets[i%sets.length],3))
  q.put((i%10-4.5)*.9,0,-Math.floor(i/10)*1.8,Math.PI,'idle');return q
 })
 let ready=false
 for(let i=0;i<150;i++){
  street.update(1/60,camera,2+i/60)
  if(street.update.shown===40){
   ready=studioReady(r,()=>{r.setRenderTarget(screen);r.clear();r.render(scene,camera);hang(r,screen.texture)})
   if(ready&&i>20)break
  }
  await delay(40)
 }
 await r.gpu.device.queue.onSubmittedWorkDone()
 const counts=[]
 street.root.traverse(m=>{if(m.name.startsWith('Throng · armour'))counts.push([m.count,m.geometry.index.count/3])})
 const shown=street.update.shown
 for(const q of folks)dressArmour(q,null)
 street.update(1/60,camera,6)
 let left=0
 street.root.traverse(m=>{if(m.name.startsWith('Throng · armour'))left+=m.count})
 street.dispose()
 return {ready,shown,counts,left,faults:r.gpu.faults}
}
window.showArmour=show
const query=new URLSearchParams(location.search)
window.lab=await show({make:query.get('make')||'lakeguard',view:query.get('view')||'front',grade:Number(query.get('grade'))||3,wet:query.has('wet'),dusk:query.has('dusk')})
