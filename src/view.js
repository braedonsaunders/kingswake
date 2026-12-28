import {away} from '../shared/expedition.js'
import {diveSites} from './dives.js'
import {houseSurvey} from './joinery.js'
import * as T from 'three'
import {loadSurfaces,skin} from './surfaces.js'
import {loadProps,detail} from './props.js'
import {dressFigures,watchFrom,wear} from './figures.js'
import {loadPlants} from './foliage.js'
import {capital} from './capital.js'
import {gauge} from './earthworks.js'
import {optics} from './optics.js'
import {setLamps,daylight} from './light.js'
import {makeLand} from './land.js'
import {makeSkiff,roadstead} from './boats.js'
import {makePerson} from './people.js'
import {building,windowGlow} from './architecture.js'
import {building as frontier} from './frontier.js'
import {villagers} from '../shared/guilds.js'
import {makeLife} from './life.js'
import {relics} from './relics.js'
import {makePier} from './harbor.js'
import {makeCombat} from './combat.js'
import {viewport,frameScale} from './viewport.js'
import {flora} from './flora.js'
import {lake} from './lake.js'
import {structure,construction,disposeBuild} from './foundation.js'
import {footing,doorway,at,tieFloor} from '../shared/foundation.js'
import {pieces,pieceHeight} from '../shared/carpentry.js'
import {sites} from '../shared/discover.js'
import {posture} from './posture.js'
import {dressed,same,eldest} from './dress.js'
import {distance,inside,built,placeError,plans,townSites,size} from '../shared/rules.js'

const vec=(x,y,z)=>new T.Vector3(x,y,z)
const place=(scene,obj,x,y,z,rot=0)=>{
 obj.position.set(x,y,z);obj.rotation.y=rot;scene.add(obj);return obj
}
const materials=new Map()
const box=new T.BoxGeometry()
// Align coursed stone retaining walls with the actual grade of the north bank.
// The battered base projects below the timber frame at the exposed corners.
function abutment(scene,site,y){
 const {x,z,kind,rot}=site,{w,d}=plans[kind]
 const round=['watchtower','beacon'].includes(kind)
 const mat=skin(new T.MeshStandardMaterial(),'rubble',{unit:2.5,tone:[.27,.25,.2],bump:1.4})
 const stone=place(scene,new T.Group(),x,y-.1,z,rot)
 const course=(width,depth,top,h,shade)=>{
  const geo=round?new T.CylinderGeometry(width*.48,width*.49,h,12):new T.BoxGeometry(width,h,depth)
  const uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++){
   const scale=round?Math.round(Math.PI*width*.4):(Math.abs(geo.attributes.normal.getX(i))>.5?depth:width)*.4
   uv.setXY(i,uv.getX(i)*scale,uv.getY(i)*h*.4)
  }
  const m=place(stone,new T.Mesh(geo,mat.clone()),0,top-h/2,0)
  m.material.color.multiplyScalar(shade)
  m.castShadow=m.receiveShadow=true
 }
 course(w*.97,d*.97,0,5,.88)
 course(w+ .08,d+ .08,.01,.25,1.1)
 if(kind==='smithy'||kind==='keep'){
  course(w+.14,d+.14,-1.65,3.6,.73)
  course(w+.24,d+.24,-1.55,.18,1.04)
 }
}
function town(scene,t){

 const blocks=[]
 for(const {kind,x,z,rot}of townSites){
  const y=t.height(x,z)
  if(y<.3)continue
  place(scene,(z< -20?building:frontier)(kind),x,y-.1,z,rot)
  abutment(scene,{x,z,kind,rot},y)
  blocks.push({x,z,kind,r:0,y,rot})
 }
 place(scene,makePier(),-2.15,0,15,Math.PI);place(scene,makePier(),2.1,0,-26.5)
 return {blocks}
}
function beam(){
 const g=new T.Group()
 const cone=new T.Mesh(new T.ConeGeometry(4,43,24,1,true),new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec3 v,n;varying float along;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    n=normalMatrix*normal;v=-p.xyz;along=uv.y;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`varying vec3 v,n;varying float along;
   void main(){
    float f=abs(dot(normalize(v),normalize(n)));
    float a=pow(f,1.75)*pow(along,1.25);
    gl_FragColor=vec4(1.,.66,.31,a*.18);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 cone.rotation.z=Math.PI/2;cone.position.x=21.5;g.add(cone)

 return g
}
function shadowLabel(text){
 const cv=document.createElement('canvas');cv.width=384;cv.height=70
 const ctx=cv.getContext('2d')
 ctx.font='500 32px "Barlow Condensed",sans-serif';ctx.textAlign='center'
 ctx.fillStyle='#fff8dc';ctx.shadowColor='#000';ctx.shadowBlur=6;ctx.strokeStyle='#060f14';ctx.lineWidth=3
 ctx.strokeText(text,192,42);ctx.fillText(text,192,42)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
 const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}))
 sprite.userData.text=text;return sprite
}
// Roofed rooms near the eye, nearest first. Skylight falls away inside them.
const spaces={cottage:[4.6,4.2],forge:[4.6,4.2]}
function indoors(w,p){
 return []
}

// Only those who are at the homestead too can be seen from it.
// Close by, their own label is over them already.
const homebound=p=>o=>o.travel||o.ship?.active||o.atYard||Math.hypot(o.x-p.x,o.z-p.z)<18?null:{x:o.x,y:o.y,z:o.z}
export async function createView(game,progress,screen=viewport(game)){
 const {t,nodes,options}=game
 const {renderer}=screen
 const shadowFrom=vec(0,-100,0)
 let shadowAt=-1
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(70,1,.045,600)
 const ray=new T.Raycaster()
 const surfaces=loadSurfaces(renderer)
 loadProps(renderer)
 dressFigures(renderer)
 const plants=loadPlants(renderer)
 const stream=lake(scene,t,options.quality,renderer)
 const compose=optics(renderer,camera,stream.uniforms,options.quality)
 const measure=gauge(scene,t)
 const land=makeLand(t)
 scene.add(land.group)
 const resize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
 addEventListener('resize',resize);resize()
 await surfaces
 await plants
 const skyline=capital(scene,stream.uniforms)
 const {blocks}=town(scene,t),ships=roadstead(scene)
 game.blocks=blocks
 const life=makeLife(scene,t),treasure=relics(scene,t)
 const skiff=makeSkiff();scene.add(skiff)
 // The homestead's own share of the fighting: who is on their feet, and the one
 // who no longer is.
 game.fighters=()=>game.w.enemies.map(e=>[e,figures.get('e'+e.id)]).filter(q=>q[1])
 game.uncast=id=>{const o=figures.get('e'+id);if(!o)return;figures.delete('e'+id);if(o.label){scene.remove(o.label);o.label=null}return o}
 const combat=makeCombat(scene,game)
 const beaconLamp=new T.PointLight(0xffbf58,0,23);scene.add(beaconLamp)
 const lamp=new T.PointLight(0xffbd67,0,14);scene.add(lamp)
 progress('Raising the pines')
 const trees=await flora(scene,renderer,t,nodes,options.quality)
 const figures=new Map(),structures=new Map()
 const preview=new T.Group();scene.add(preview)
 const hologram=new T.MeshLambertMaterial({color:0x97fff4,opacity:.55,transparent:true,depthWrite:false})
 const outline=new T.LineBasicMaterial({color:0xfde0a7,depthTest:false,transparent:true})
 const border=new T.LineSegments(new T.EdgesGeometry(box),outline)
 border.renderOrder=99;preview.add(border)
 const front=new T.Mesh(new T.ConeGeometry(.28,.75,3),new T.MeshBasicMaterial({color:0xffebae,depthTest:false,transparent:true}))
 front.rotation.x=Math.PI/2;front.renderOrder=101;preview.add(front)
 let model,modelKey=''
 const spark=new T.IcosahedronGeometry(.032,0)
 const particles=[]
 function impact(pos,sound){
  const mat=sound==='hit'?0xffce75:sound==='metal'?0x80746a:0xa56f40
  if(!materials.has(mat))materials.set(mat,new T.MeshBasicMaterial({color:mat}))
  for(let i=0;i<11;i++){
   const bit=place(scene,new T.Mesh(spark,materials.get(mat)),pos.x,pos.y+.67,pos.z)
   bit.scale.setScalar(.4+Math.random()*.75);bit.scale.y*=1.65;bit.rotation.z=Math.random()*6
   particles.push({bit,v:vec(Math.random()*3-1.5,Math.random()*4,Math.random()*3-1.5),life:.55})
  }
 }
 function updateBuilds(){
  const {w}=game
  for(const [id,o] of structures)if(!w.builds.find(b=>b.id===id)){disposeBuild(o);structures.delete(id)}
  for(const b of w.builds){
   let o=structures.get(b.id)
   const custom=b.kind==='cottage'&&!!b.furniture
   if(!o||o.userData.done!==b.done||o.userData.joinRev!==(b.joinRev||0)||o.userData.custom!==custom){
    if(o)disposeBuild(o)
    o=structure(b)
    o.userData.custom=custom
    o.userData.joinRev=b.joinRev||0
    if(!b.done)o.userData.grow=construction(o,b)
    else if(b.kind==='beacon')o.userData.light=place(o,beam(),0,15.1,0)
    place(scene,o,b.x,b.y,b.z,b.r*Math.PI/2)
    o.userData.done=b.done;structures.set(b.id,o)
   }
   if(!b.done)o.userData.grow(b.count/b.total)
   if(o.userData.light){
    o.userData.light.visible=w.lit;o.userData.light.rotation.y=game.clock*.45
    beaconLamp.intensity=w.lit?180:0
    beaconLamp.position.set(b.x,b.y+15.1,b.z)
   }
  }
 }
 function people(dt,time){
  const {w,p}=game,ids=new Set()
  function draw(id,kind,x,y,z,angle,motion=0,attack=0,guard=false,name,actor){
   ids.add(id)
   let o=figures.get(id)
   const first=kind==='player'&&eldest(game.players,actor);if(o&&(o.kind!==kind||kind==='player'&&!same(o,actor,first))){scene.remove(o.group);if(o.label){scene.remove(o.label);o.label.material.map.dispose();o.label.material.dispose()}o=undefined}
   if(!o){
    o=kind==='player'?dressed(actor,first):makePerson(kind);o.kind=kind;figures.set(id,o);if(kind==='settler'||kind==='raider')wear(o,id)
    place(scene,o.group,x,y,z,angle)
    if(name)o.label=place(scene,shadowLabel(name),x,y+2.27,z)
   }
   o.group.position.lerp(vec(x,y,z),Math.min(1,dt*16))
   o.group.rotation.y=angle;o.update(time,motion,attack,guard,actor,w.time,t)
   const gap=distance(o.group.position,p)
   const overlaps=kind==='player'&&gap<.51&&Math.abs(o.group.position.y-p.y)<1.75
   o.group.visible=!overlaps&&gap<52||game.mode==='survey'
   if(o.label){
    if(o.label.userData.text!==name){
     scene.remove(o.label);o.label.material.map.dispose();o.label.material.dispose()
     o.label=place(scene,shadowLabel(name),x,y+2.27,z)
    }
    const d=distance(o.group.position,p)
    const width=Math.min(3.6,.32*d)
    o.label.scale.set(width,width*.182,1)
    o.label.position.copy(o.group.position);o.label.position.y+=2.27
    o.label.visible=!game.clean&&d<18&&d>.72&&game.mode!=='survey'
   }
   return o
  }
  for(const a of game.players){
   if(a.id===p.id||away(a))continue
   const old=figures.get('p'+a.id)
   const walk=old&&distance(old.group.position,a)>.1?1:0
   const other=draw('p'+a.id,'player',a.x,a.y,a.z,-a.yaw,walk,Math.max(0,1-(time-(game.swings[a.id]??-99))*2),a.guard,a.name,a)
   if(!a.boat){other.time=w.time;posture(other,a,time,a);if(a.resting)other.group.visible=false}
   if(a.boat&&!other.boat){other.boat=makeSkiff();scene.add(other.boat)}
   if(other.boat){other.boat.visible=a.boat;other.boat.position.copy(other.group.position);other.boat.rotation.y=-a.yaw;other.boat.row(dt,walk*.6,1-(game.day??1))}
  }
  for(const e of w.enemies){
   const a=Math.atan2(e.x-p.x,e.z-p.z)
   draw('e'+e.id,e.kind||'raider',e.x,e.y,e.z,e.angle??a,e.walk??(distance(e,p)>1.5?.8:0),e.wind?Math.max(0,.85-(e.wind-w.time)):0,e.guard,undefined,e)
  }
  draw('trade','merchant',0,t.height(0,-29),-29,Math.PI,0,0,false,'North Landing')
  const home=built(w,'cottage')
  if(home){
   const {x,z}=home.posts?at(home,.65,1.53):at(home,1.45,3.42)
   draw('first',w.guild==='glass'?'smith':'settler',x,home.posts?home.y:t.height(x,z),z,Math.atan2(x-p.x,z-p.z),0,0,false,w.guild==='glass'?'Elin  ·  Glassmaker':w.guild?'Torren  ·  Boatwright':'Guild envoy')
  }
  const halls=w.builds.filter(b=>b.done&&b.kind==='cottage')
  for(const [i,folk] of villagers(w).slice(1).entries()){
   const hall=halls[(i+1)%halls.length]
   if(!hall)continue
   const path=w.time*.22+i*3
   const localX=(i%2?1:-1)*(1.2+Math.sin(path)*.7)
   const q=at(hall,localX,3.75+.55*Math.cos(path))
   const y=t.height(q.x,q.z)
   if(y<0||w.builds.some(b=>b.done&&inside(b,q,.2)))continue
   const angle=folk.job?-hall.r*Math.PI/2:Math.atan2(q.x-p.x,q.z-p.z)
   draw('resident'+folk.id,folk.kind,q.x,y,q.z,angle,folk.job?.2:.45,folk.job?time%1:0,false,folk.name+'  ·  '+(folk.job||folk.role))
  }
  const job=w.builds.find(b=>!b.done)
  if(job){
   const {x,z}=at(job,Math.sin(time)*Math.min(1.1,plans[job.kind].w*.36),plans[job.kind].d*.5-.28)
   draw('work','smith',x,job.y,z,job.r*Math.PI/2,.3,time%1)
  }
  const x=5+Math.sin(time*.45)*6,z=-32+Math.cos(time*.45)
  draw('town','guard',x,t.height(x,z),z,-Math.atan2(Math.cos(time*.45)*6,Math.sin(time*.45)),.68)
  for(const [id,o]of figures)if(!ids.has(id)){
   scene.remove(o.group);if(o.boat)scene.remove(o.boat)
   if(o.label){scene.remove(o.label);o.label.material.map.dispose();o.label.material.dispose()}
   figures.delete(id)
  }
 }
 function project(x,y,z){
  const pt=vec(x,y,z).project(camera)
  return {x:(pt.x+1)*innerWidth/2,y:(1-pt.y)*innerHeight/2,visible:pt.z<1&&pt.z>0}
 }
 function survey(){
  const s=game.survey
  camera.fov=48
  const angle=s.bearing||0,sin=Math.sin(angle),cos=Math.cos(angle)
  const level=Math.max(0,t.height(s.x,s.z)-4)
  camera.position.set(s.x+sin*s.zoom*.55,s.zoom+level,s.z+cos*s.zoom*.55)
  camera.lookAt(s.x,level,s.z)
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);watchFrom(camera)
  if(s.house&&!s.house.base){preview.visible=false;return houseSurvey(game,camera,scene)}
  ray.setFromCamera({x:s.mx*2/innerWidth-1,y:1-s.my*2/innerHeight},camera)
  const pt=ray.ray.intersectPlane(new T.Plane(vec(0,1,0),0),new T.Vector3())
  if(!pt)return
  const b={kind:s.kind,x:Math.round(pt.x*2)/2,z:Math.round(pt.z*2)/2,r:s.r}
  for(let i=0;i<3;i++){
   if(Math.abs(b.x)>69||Math.abs(b.z)>69)break
   const y=pieces[b.kind]?pieceHeight(t,b):t.height(b.x,b.z)
   ray.ray.intersectPlane(new T.Plane(vec(0,1,0),-y),pt)
   b.x=Math.round(pt.x*2)/2;b.z=Math.round(pt.z*2)/2
  }
  if(s.trestle){b.trestle=true;b.rise=s.rise}
  const plan=plans[b.kind]
  if(s.snap){
   let anchor,best=.8,snap=null
   const [w,d]=size(b)
   for(const other of game.w.builds){
    const [u,v]=size(other)
    for(const side of [-1,1])for(const delta of [[(u+w)*side/2,0],[0,(v+d)*side/2]]){
     const q={x:other.x+delta[0],z:other.z+delta[1]}
     const gap=distance(q,b)
     if(gap<best){snap=q;best=gap;anchor=other.id}
    }
   }
   if(snap){Object.assign(b,snap);tieFloor(b,game.w.builds,anchor)}
  }
  s.ghost=b
  s.error=placeError(game.w,b,t)
  if(!s.error&&game.players.some(p=>inside(b,p,.4)))s.error='Someone is standing there'
  preview.visible=Math.abs(b.x)<64&&Math.abs(b.z)<64
  if(!preview.visible)return
  const site=s.site=footing(b,t,plan)
  preview.position.set(b.x,site.y,b.z)
  preview.rotation.y=b.r*Math.PI/2
  const key=[b.kind,site.posts?.join(),site.steps,site.ladder].join('/')
  if(key!==modelKey){
   if(model)disposeBuild(model)
   model=structure({...b,...site})
   model.traverse(m=>{if(m.userData.burning)m.visible=false;else if(m.isMesh){m.material=hologram;m.castShadow=false;m.receiveShadow=false}})
   preview.add(model);modelKey=key
  }
  border.position.y=.08;border.scale.set(plan.w,.16,plan.d)
  front.position.set(0,.4,plan.d*.5+.52)
  hologram.color.set(s.error?0xff6c51:0x91f8df)
  outline.color.set(s.error?0xff7150:0xffefb9)
 }
 const dives=diveSites(scene,t,false)
 let eye=game.p.y+1.6,scale=1
 const adapt=frameScale(options.quality)
 function render(dt){
  renderer.info.reset()
  const {p,w,mode,clock:time,pace}=game
  const planning=mode==='survey'
  preview.visible=false
  const bob=Math.sin(game.steps*7.6)*.03*pace
  const rocking=Math.sin(time*1.5)*.045
  const swim=game.swimmer
  const h=swim?.active?swim.eye:p.boat?1.26+rocking:p.y+1.63+bob
  eye=planning||Math.abs(eye-h)>1.5?h:T.MathUtils.damp(eye,h,24,dt)
  if(planning)survey()
  else{
   camera.fov=options.fov+(p.guard?-4:0)
   camera.position.set(p.x,eye,p.z)
   camera.rotation.set(p.pitch,-p.yaw,swim?.active?swim.roll:p.boat?rocking*.55:0,'YXZ')
   if(game.wounds?.on)game.wounds.pose(camera,p.y)
   if(game.mirror?.on)game.mirror.pose(camera,scene,dt,p)
   camera.updateProjectionMatrix()
  }
  skiff.position.set(p.boat?p.x:.85,p.boat?rocking:rocking*.65,p.boat?p.z:11.8)
  skiff.rotation.set(rocking*.23,p.boat?-p.yaw:.08,rocking*.6,'YXZ')
  skiff.row(dt,p.boat?pace:0,1-(game.day??1));ships.update(time,dt,game.day??1,w.time)
  lamp.position.copy(camera.position);lamp.intensity=p.tool==='lantern'?(p.lamp>w.time?28:13):game.p.boat?2:.55;lamp.distance=p.lamp>w.time?23:13
  for(let i=particles.length-1;i>=0;i--){
   const b=particles[i];b.bit.position.addScaledVector(b.v,dt);b.v.y-=9*dt;b.life-=dt;b.bit.rotation.x+=dt*10
   if(b.life<=0){scene.remove(b.bit);particles.splice(i,1)}
  }
  skyline();treasure(w,time,dt,camera.position);life(time,w,p);stream.update(time,camera,w.time,game);game.day=stream.uniforms?.day.value??1;windowGlow(game.day,time);game.gold=stream.uniforms?.gold.value??0;trees.update(p,w,false,planning&&game.survey,camera);updateBuilds();people(dt,time)
  dives(game,camera)
  measure(game)
  combat.update(dt,camera)
  // Geometry far from the viewer is mostly static. Reuse its shadow map
  // between motion samples, with a higher refresh rate in combat.
  if(time>=shadowAt||shadowFrom.distanceToSquared(camera.position)>2.25){
   renderer.shadowMap.needsUpdate=true
   shadowAt=time+(w.raid||game.swing?.058:game.pace>.05?.11:.23)
   shadowFrom.copy(camera.position)
  }
  scale=adapt(dt,game.mode)
  game.workshop?.draw(scene,camera,false)
  game.angling?.draw(scene,camera)
  setLamps();daylight(stream.uniforms,dt,time,{albedo:0x5c6a36,indoor:indoors(w,p)})
  game.tags?.update(dt,camera,homebound(p))
  compose(scene,scale,dt,!planning&&game.mode!=='workshop'?screen.hold(dt,camera,stream.uniforms):null)
 }
 screen.mount()
 return {...screen,render,prepare:()=>renderer.late.prepare(scene,camera),project,impact,combat,stats:()=>({...renderer.info.render,scale}),canvas:renderer.domElement,cut(e){
  land.update(e);stream.refresh();trees.adjust(e);trees.update(game.p,game.w,true)
 }}
}
