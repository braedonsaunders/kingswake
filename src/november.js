import {wetBoards} from './webgpu/lakeWake.js'
import {ride} from './webgpu/lakeMotion.js'
import {uniform} from 'three/tsl'
import {ghost} from './webgpu/placesShips.js'
import * as T from 'three'
import {galley} from './galley.js'
import {wheel as paddles,tread} from '../shared/galleyDeck.js'
import {makeFolk} from './folk.js'
import {inferno} from './flames.js'
import {glowball} from './beacons.js'
import {novemberAt,crossing} from '../shared/november.js'
const {sin,cos,PI,min,max,hypot}=Math,{smoothstep,damp}=T.MathUtils

// Paint that is only partly there. It lets go in flecks, chars as it burns, and
// has a cold edge to it when nothing else is lighting it.
const power={k:uniform(0),fire:uniform(0),rim:uniform(1),lamps:uniform(0),clock:uniform(0)}
function paint(name,{window=false,...o}={}){
 const m=new T.MeshStandardMaterial({name:'Galley · '+name,vertexColors:true,roughness:.82,...o})
 m.kw=ghost(power,window)
 return m
}

// The lost boat was smaller than the Line's present fleet. Borrow their
// distant shape and leave the ghost's paint, light and fire on her alone.
function build(palette){
 const own={oak:wetBoards(paint('boards',{map:palette.oak.map})),plain:paint('iron',{roughness:.6}),brass:paint('brass',{roughness:.4}),lit:paint('window',{window:true})}
 const root=new T.Group(),model=new T.Group(),kit=galley()
 root.name='Old galley';root.add(model);model.scale.setScalar(.74)
 function fit(pack,x=0,y=0){
  const piece=new T.Group();piece.position.set(x,y,0);model.add(piece)
  for(const [k,g] of Object.entries(pack.parts)){
   const m=new T.Mesh(g,k==='fire'?own.lit:own[k]||own.oak)
   m.userData.shared=true;piece.add(m)
  }
  return piece
 }
 fit(kit.far);fit(kit.rig('human',false))
 const wheel=fit(kit.wheelFar,0,paddles.y),drum=fit(kit.drumFar,tread.x,tread.y)
 const glows=[]
 for(const f of [-1,1])for(const [x,y,z] of [[2.38,9.5,6.3],[2.38,9.5,9.1],...[-9.4,-3.4,2.6,8.6,12.2].map(z=>[4.1,6.9,z])]){
  const m=glowball(0xffb45a,2.3);m.position.set(f*x*.74,y*.74,z*.74);root.add(m);glows.push(m)
 }
 // Everything that burns.
 const list=[],put=(...a)=>list.push(a)
 for(let i=0;i<9;i++){const z=-7+i*2.3;for(const f of [-1,1])put('flame',f*(2.7+.2*sin(i*3+f)),2.3+.5*sin(i*5+f),z+.5*f,1.7+.4*sin(i),3.0+.8*sin(i*2.3+f));put('flame',1.6*sin(i*2.1),4.3,z,2.6+.6*sin(i*1.7),4.6+1.5*sin(i*3.1))}
 put('flame',0,6.3,-6.3,2.6,4.8);put('flame',0,5.7,9.6,3,5.2);put('flame',0,4.6,3.3,3.2,6.4)
 for(const f of [-1,1]){put('flame',f*4.4,3.7,.3,2.4,4.2);put('flame',f*4.5,3.4,2.6,2,3.4)}
 for(const z of [-8,-3,2,7,12])put('spark',0,5,z,3.4,17)
 for(const [z,w] of [[-5,30],[3,46],[10,30]])put('halo',0,5,z,w)
 const blaze=inferno(list,'fire');blaze.frustumCulled=false;root.add(blaze)
 const far=glowball(0xff7a2c,34);far.position.y=6;root.add(far)
 return {root,wheel,drum,glows,blaze,far,own}
}

export function makeNovember(scene,chart,g,palette){
 const v=new T.Vector3()
 let owed=null,ship=null,folk=null,idle=0,left=null,k=0,seen=0,called=null,turn=0,omen=null,last=null,given=new Set()
 const site={id:'november',yaw:0,index:7}
 function make(){
  ship=build(palette);scene.add(ship.root)
  const kit={root:ship.root,palette,site,g,toWorld:(x,z)=>{const r=ship.root,a=-r.rotation.y;return {x:r.position.x+x*cos(a)-z*sin(a),z:r.position.z+x*sin(a)+z*cos(a)}}}
  folk=makeFolk(kit,[[3.05,-4.6,PI/2,'cook'],[-3.05,-3.9,-PI/2,'maid'],[3.05,6.4,PI/2,'docker'],[-3.05,7.4,-PI/2,'elder'],[0,-8.3,PI,'sailor'],[-3.05,10.8,-PI/2,'goodwife']].map(([x,z,a,as],i)=>({id:'hand'+i,x,z,y:3.5,a,as,ghost:true,pose:i%3===1?'lean':'cheer',far:240})))
 }
 function drop(){
  folk.dispose();ship.root.traverse(o=>{if(o.isGoods||o.userData.shared||o.geometry?.userData.shared)return;o.geometry?.dispose();if(o.material?.name==='Far light')o.material.dispose()})
  for(const m of Object.values(ship.own))m.dispose()
  ship.root.removeFromParent();ship=folk=null
 }
 const tell=id=>{if(!given.has(id)&&!g.p?.skies?.includes(id)){given.add(id);g.skies?.see(id)}}
 function event(m){if(m.type==='phantom')omen=m}
 function update(dt,camera,wave){
  const time=g.w?.time||0,lit=!!g.w?.province?.sites?.open?.['fraser.lit'],me=g.walker||(g.mode==='nav'?g.p?.ship:null)||camera.position
  let s=omen&&crossing(omen,time)
  if(omen&&!s&&time>omen.at+95)omen=null
  if(!s)s=novemberAt(time,lit)
  g.haunts=null
  if(owed&&(!s?.fog||k<.12&&s.k<.4||left&&k<.12)){tell(owed);owed=null}
  const d=s?hypot(s.x-camera.position.x,s.z-camera.position.z):1e9
  if(!s||d>11000){if(ship&&(idle+=dt)>4)drop();last=s;return}
  idle=0;if(!ship)make()
  const key=(s.fog?'f'+omen.at:'p')+(s.pass??''),near=hypot(s.x-me.x,s.z-me.z),reach=s.fog?22:s.lit?24:170
  // She lets you come only so close.
  if(near<reach&&left!==key&&s.k>.5){left=key;if(s.fire>.3){v.set(s.x,2,s.z);g.sound?.near('sizzle',v,me,1.2)}s.fog?owed='lantern':tell(s.lit?'november':'burning')}
  k=damp(k,left===key?0:s.k,left===key?.8:1.6,dt)
  if(last?.pass!==s.pass&&!s.fog)k=0
  if(last?.fire>.5&&!s.speed&&s.k<.5&&near<900)tell('burning')
  last=s
  const {root,wheel,drum,glows,blaze,far}=ship,t=g.clock,on=k>.004
  root.visible=on;if(!on)return
  const motion=ride(wave,s.x,s.z,s.yaw,40,10,t)
  root.position.set(s.x,motion.y+.1,s.z);root.rotation.set(motion.pitch,-s.yaw,motion.roll*.44,'YXZ')
  if(s.speed)g.trails?.pass('ghost',s.x,s.z,s.yaw,s.speed,40,10,{wheels:1})
  turn+=dt*s.speed/2.9;wheel.rotation.x=-turn;drum.rotation.x=-turn/6
  const night=1-(g.day??1),fire=s.fire*k
  power.k.value=smoothstep(k,0,.92);power.fire.value=s.fire;power.clock.value=t%1000;power.rim.value=(.35+.65*night)*(1-s.fire);power.lamps.value=(.35+1.7*night)*(s.fog?1.6:1)
  blaze.visible=fire>.01;blaze.material.uniforms.power.value=fire
  far.visible=fire>.01;far.material.uniforms.power.value=fire*(1.25+.2*sin(t*9.1)+.14*sin(t*15.7))*(.35+.65*smoothstep(d,40,400))
  for(const [i,m] of glows.entries())m.material.uniforms.power.value=k*(.35+.75*night)*(s.fire>.5?0:1)*(s.fog?5.5:1)*(1+.06*sin(t*7+i*2))
  for(const q of folk.all)q.o.when=()=>k>.55&&s.fire<.05
  folk.update({t,g,camera,night:night>.5})
  const at={x:s.x,y:3,z:s.z}
  g.haunts=[...(fire>.02?[['timbers',min(1,fire*1.1),{...at,r:900}]]:[]),['echo-paddles',k*(s.speed>1?.9:.2),{...at,r:s.fog?340:420}]]
  // One long note, when there is somebody to hear it.
  const hail=s.fog?170:s.lit?620:1500
  if(near<hail&&called!==key&&k>.5){called=key;g.sound?.near('horn',at,me,1)}
  // Looking at her for a while is enough.
  v.set(s.x-camera.position.x,0,s.z-camera.position.z).normalize();const face=v.dot(camera.getWorldDirection(new T.Vector3()))
  seen=s.fire<.3&&face>.6&&near<(s.fog?150:420)&&(s.fog||s.lit)&&k>.6?seen+dt:max(0,seen-dt)
  if(seen>(s.fog?1.6:3.5)){seen=-1e3;s.fog?owed='lantern':tell('november')}
  else if(seen<-500&&near>3000)seen=0
 }
 return {update,event,state:()=>({on:!!ship?.root.visible,k:+k.toFixed(2),fire:last?.fire||0,at:last&&{x:Math.round(last.x),z:Math.round(last.z)},fog:!!omen})}
}
