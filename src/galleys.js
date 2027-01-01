import {ride} from './webgpu/lakeMotion.js'
import {helm} from './errands.js'
import {single} from './props.js'
import {team} from './galleyTeam.js'
import {ensign,truck} from './galleyRig.js'
import {yard} from './shipwright.js'
import {founder} from '../shared/marine.js'
import * as T from 'three'
import {rounds,ships} from '../shared/galleys.js'
import {windAt,apparentWind} from '../shared/navy.js'
import {Y0,Y1,Y2,house,tread,wheel,saloon,office,main,plank,aboard,toWorld} from '../shared/galleyDeck.js'
import {fleetSamples,galley,assemble,nameplate} from './galley.js'
import {carry} from './optics.js'
import {makeGalleyFolk} from './galleyFolk.js'
import {lightDecks} from './deckLamps.js'
import {timeBoard} from './galleyBoard.js'
import {follow,been,once,gap} from './galleyCourse.js'

// The nineteen galleys, wherever the clock has got them to.
const {sin,cos,PI,abs,min,max,hypot,exp,floor}=Math,smooth=T.MathUtils.smoothstep
const still=o=>{o.traverse(m=>{m.updateMatrix();m.matrixAutoUpdate=false});return o}
// What goes up the pole when a passenger ship has had enough. It was to hand.
function tablecloth(){
 const o=new T.Group(),c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#f3ecdc';x.fillRect(0,0,64,64)
 x.fillStyle='#b8343455';for(let i=0;i<64;i+=16){x.fillRect(i,0,8,64);x.fillRect(0,i,64,8)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1.5,1);map.anisotropy=4
 const pole=new T.Mesh(new T.CylinderGeometry(.04,.065,5.4,7).translate(0,2.7,0),new T.MeshStandardMaterial({color:0x7a5634,roughness:.8})),g=new T.PlaneGeometry(3.3,2.1,16,8).translate(1.7,4.25,0)
 const cloth=new T.Mesh(g,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.9}));cloth.castShadow=pole.castShadow=true;pole.matrixAutoUpdate=cloth.matrixAutoUpdate=false;const rest=g.attributes.position.array.slice()
 o.add(pole,cloth);o.wave=t=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=rest[i*3],Y=rest[i*3+1],k=X/3.35;p.setXYZ(i,X*(1-.06*k),Y-.16*k*k+.05*k*sin(t*5+X*3),k*.24*sin(t*6.4-X*3.4+Y)+k*.1*sin(t*3.1+Y*2))}p.needsUpdate=true;g.computeVertexNormals()}
 return o
}
// Her colours: the ensign on its staff and a long pennant at the masthead. One
// piece of painted cloth to each house on the lake: a paddle wheel, on white.
const bolts=new Map()
function bolt(colour){
 let m=bolts.get(colour);if(m)return m
 const W=384,H=208,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),tint='#'+new T.Color(colour).getHexString(),gold='#d9a441',cream='#f1e8d4'
 x.fillStyle=tint;x.fillRect(0,0,W,H);x.fillStyle=cream;x.fillRect(0,H*.13,W,H*.075);x.fillRect(0,H*.795,W,H*.075)
 x.beginPath();x.arc(W*.36,H/2,H*.27,0,7);x.fill();x.strokeStyle=tint;x.lineWidth=7;x.beginPath();x.arc(W*.36,H/2,H*.205,0,7);x.stroke();x.lineWidth=5
 for(let i=0;i<10;i++){const a=i*PI/5;x.beginPath();x.moveTo(W*.36,H/2);x.lineTo(W*.36+H*.235*cos(a),H/2+H*.235*sin(a));x.stroke()}
 x.fillStyle=gold;x.beginPath();x.arc(W*.36,H/2,H*.055,0,7);x.fill()
 // The weave, the hem at the staff, and what a season of weather does to the fly.
 for(let i=0;i<W;i+=3){x.fillStyle='rgba(20,14,8,'+(.02+.05*((i*7919)%97)/97)+')';x.fillRect(i,0,1,H)}
 x.fillStyle='rgba(60,42,24,.4)';x.fillRect(0,0,7,H);const fade=x.createLinearGradient(W*.45,0,W,0);fade.addColorStop(0,'rgba(45,38,32,0)');fade.addColorStop(1,'rgba(45,38,32,.3)');x.fillStyle=fade;x.fillRect(0,0,W,H)
 // Cut to a swallow's tail.
 x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(W+2,-2);x.lineTo(W+2,H+2);x.lineTo(W*.77,H/2);x.closePath();x.fill()
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 bolts.set(colour,m=new T.MeshStandardMaterial({name:'Galley · colours',map,alphaTest:.5,side:T.DoubleSide,roughness:.86}));return m
}
function colours(colour){
 const o=new T.Group(),list=[];o.name='Colours';o.matrixAutoUpdate=false
 for(const [at,L,H,n] of [[ensign,3.3,1.8,18],[truck,2.9,.62,14]]){
  const g=new T.PlaneGeometry(L,H,n,5).translate(L/2,-H/2,0),m=new T.Mesh(g,bolt(colour));m.name='Cloth';m.position.set(0,at.y,at.z);o.add(m);list.push({m,g,L,rest:g.attributes.position.array.slice()})
 }
 // Lying down the wind she feels, which is mostly her own.
 o.fly=(t,at)=>{
  const w=apparentWind(at,windAt(t)),k=min(1,w.speed/14),lee=max(-1.95,min(1.95,Math.atan2(sin(w.rel-PI),cos(w.rel-PI))))
  list.forEach(({m,g,L,rest},j)=>{
   m.rotation.y=-PI/2-lee;const p=g.attributes.position,a=t*(4.6+1.5*j)+j*2
   for(let i=0;i<p.count;i++){const X=rest[i*3],Y=rest[i*3+1],e=X/L,limp=(1-k)*.62+.06;p.setXYZ(i,X*(1-.3*limp*e),Y-L*limp*e*e*.75+.045*e*sin(a+X*2.4),max(0,e)**.7*(.2*sin(a*1.1-X*2.7+Y*.8)+.07*sin(a*1.9-X*5+Y*2)))}
   p.needsUpdate=true;g.computeVertexNormals()
  })
 }
 return o
}
export function makeGalleys(scene,chart,g,throng,quality,renderer){
 const low=quality==='low',root=new T.Group();root.name='Galleys';root.matrixAutoUpdate=false;scene.add(root)
 const list=ships.map(s=>({s,at:{},turn:0,d:1e9,far:null,near:null,rooms:null,shown:false,hist:null,sail:null})),past={}
 const folk=makeGalleyFolk(g,throng,quality),times=timeBoard(root,chart,g)
 let kit=null,clock=null,told=false,samples
 const names=new Map(),lead=l=>{let m=names.get(l.s.id);if(!m)names.set(l.s.id,m=nameplate(l.s.name,l.s.round.sash));return m}
 // The lake clock already interpolates between messages. Integrating
 // capped frame deltas again leaves a slower client astern.
 function now(){return clock=g.w?.time??0}
 const state=s=>g.w?.province?.galley?.[s.id]
 // Where she is in the picture about to be drawn, for whoever stands on her.
 const pose=(id,dt)=>{if(!told){now(dt);told=true}const l=list.find(l=>l.s.id===id);return l&&g.w?.province.damageAtSea?.['s'+id]?.sunk==null?follow(chart,l,clock,state(l.s),g.galley?.orders?.(id)):null}
 function wheels(l,near){
  const e=new T.Group(),make=(piece,y)=>{
   const q=assemble(piece,l.s.round.sash,{shadow:near&&!low})
   q.position.y=y
   for(const c of q.children)still(c)
   e.add(q);return q
  }
  e.matrixAutoUpdate=false
  e.wheel=make(near?kit.wheel:kit.wheelFar,wheel.y)
  e.drum=make(near?kit.drum:kit.drumFar,tread.y);e.drum.position.x=tread.x
  if(near){
   e.pinion=make(kit.pinion,tread.y-1.27);e.pinion.position.x=tread.x+tread.w+.12
   e.add(e.pair=team(kit.team,yard().canvas,!low))
  }
  return e
 }
 function build(l,k){
  const c=l.s.round.sash,o=new T.Group();o.name=l.s.name+' · '+k
  if(k==='far'){o.add(still(assemble(kit.far,c,{shadow:false})));o.wheels=wheels(l,false);o.add(o.wheels)}
  else if(k==='near'){
   o.add(still(assemble(kit.near,c,{shadow:!low})));o.wheels=wheels(l,true);o.add(o.wheels)
   o.helm=new T.Group();o.helm.position.set(0,Y2+helm.y,house.z0+.62);o.add(o.helm)
   const rim=single('helm',{close:true});rim.scale.setScalar(helm.k);rim.position.y=-.58*helm.k;still(rim);o.helm.add(rim)
   o.planks=[-1,1].map(f=>{const p=assemble(kit.plank,c,{shadow:!low});for(const ch of p.children)still(ch);p.position.set(f*(plank.x-.35),Y0+.03,plank.z);p.rotation.set(0,f*PI/2,0,'YXZ');p.rails=still(assemble(kit.rails,c,{shadow:!low}));p.add(p.rails);o.add(p);return p});o.blinds=still(assemble(kit.blinds,c,{shadow:false}));o.add(o.blinds)
   carry(o,8.2,Y2+9,24.5,-1)
  }else{o.add(still(assemble(kit.rooms,c)));o.box=assemble(kit.box,c);for(const ch of o.box.children)still(ch);o.box.position.set(aboard.box.x-.1,Y0,aboard.box.z);o.box.rotation.y=PI/2;o.box.updateMatrix();o.box.matrixAutoUpdate=false;o.lid=assemble(kit.lid,c);for(const ch of o.lid.children)still(ch);o.lid.position.set(-.4,.1,.38);o.box.add(o.lid,still(assemble(kit.loot,c)));o.add(o.box)}
  o.userData.adrift=true
  if(k!=='rooms'){const name=new T.Mesh(kit.letters,lead(l));name.matrixAutoUpdate=false;o.add(o.nameplate=name)}
  if(k!=='rooms'){
   o.add(still(assemble(kit.rig(l.s.round.people,k==='near'),c,{shadow:k==='near'&&!low})))
   o.add(o.colours=colours(c))
  }
  if(low)o.cullRadius=46
  root.add(o);return o
 }
 function drop(l,k){
  const o=l[k];if(!o)return
  o.traverse(q=>{
   // BatchedMesh.dispose also frees the shared library on every other ship.
   if(q.isGoods)q.release()
   else if(q.isBatchedMesh)q.dispose()
   if(q===o.wheels?.pair||q.name==='Fire'||q.name==='Cloth')q.geometry.dispose()
  })
  o.removeFromParent();l[k]=null
 }
 // A chart needs their positions even when nobody can see the models.
 function positions(time){
  for(const l of list){
   follow(chart,l,time,state(l.s),g.galley?.orders?.(l.s.id));if(l.sail)been(l,time)
   const d=l.damage=g.w?.province.damageAtSea?.['s'+l.s.id]
   if(d?.sunk!=null)Object.assign(l.at,{x:d.x,z:d.z,yaw:d.yaw,speed:0,port:null})
  }
  told=false
 }
 function draw(dt,camera){
  const time=told?clock:now(dt),{x:ex,y:ey,z:ez}=camera.position,reach=low?1700:ey>120?5200:3200
  kit??=galley()
  // Draw zero indices with the real world targets behind the curtain.
  if(renderer?.late?.all){
   if(!samples){samples=fleetSamples(rounds);root.add(samples)}
  }else if(samples){
   samples.removeFromParent()
   for(const m of samples.children)m.geometry.dispose()
   samples=null
  }
  positions(time)
  for(const l of list){
   const d=l.damage
   l.d=d?.sunk!=null&&time>d.sunk+9?Infinity:hypot(l.at.x-ex,l.at.z-ez)
  }
  const order=list.slice().sort((a,b)=>a.d-b.d)
  order.forEach((l,i)=>{
   const {at}=l,near=l.d<(low?(l.near?104:85):(l.near?215:190))&&i<2,far=!near&&l.d<reach
   l.turn+=dt*(at.speed||0)/3.35
   if(l.near)l.near.helm.rotation.z+=(-(state(l.s)?.drive?.rudder||0)*2.1-l.near.helm.rotation.z)*(1-exp(-dt*9))
   if(near&&!l.near)l.near=build(l,'near');if(far&&!l.far)l.far=build(l,'far')
   if(l.near&&!near&&(l.d>400||i>2))drop(l,'near');if(l.far&&l.d>reach+900)drop(l,'far')
   const inside=near&&l.d<62;if(inside&&!l.rooms)l.rooms=build(l,'rooms');if(l.rooms&&!inside){if(l.d>120)drop(l,'rooms');else l.rooms.visible=l.rooms.matrixWorldAutoUpdate=false}
   if(l.near)l.near.visible=l.near.matrixWorldAutoUpdate=near
   if(l.far){
    l.far.visible=l.far.matrixWorldAutoUpdate=far
    if(far){
     l.far.nameplate.visible=l.far.nameplate.matrixWorldAutoUpdate=l.d<(low?180:480)
     l.far.colours.visible=l.far.colours.matrixWorldAutoUpdate=l.d<(low?460:900)
     l.far.wheels.visible=l.far.wheels.matrixWorldAutoUpdate=l.d<(low?260:750)
    }
   }
   if(l.rooms&&inside)l.rooms.visible=l.rooms.matrixWorldAutoUpdate=true
   const water=ride(g.seaWave,at.x,at.z,at.yaw,47,14.4,g.clock)
   const motion=l.motion??=water
   motion.y=T.MathUtils.damp(motion.y,water.y,5,dt)
   motion.pitch=T.MathUtils.damp(motion.pitch,water.pitch,4,dt)
   motion.roll=T.MathUtils.damp(motion.roll,water.roll,3,dt)
   for(const o of [l.near,l.far,l.rooms])if(o?.visible){
    const a=founder(l.damage,time,10)
    o.position.set(at.x,motion.y-a.drop,at.z);o.rotation.set(motion.pitch,-at.yaw,a.roll+motion.roll*.38,'YXZ')
    o.updateMatrix()
   }
   // Past a kilometre a flag is four dots, and four dots do not flap.
   const cloth=(near?l.near:far?l.far:null)?.colours;const step=l.d<220?0:l.d<500?.06:.14;if(cloth&&cloth.visible&&(l.d<900||!cloth.set)&&(!cloth.set||abs(time-(cloth.last||0))>=step)){cloth.fly(time,at);cloth.set=true;cloth.last=time}
   const e=(near?l.near:far?l.far:null)?.wheels
   if(e&&e.visible){
    e.wheel.rotation.x=-l.turn
    e.drum.rotation.x=-l.turn/6
    if(e.pinion)e.pinion.rotation.x=l.turn
    // Throw water where the floats break the surface. Use the oars' pool,
    // with fewer strokes than the long ribbons of foam in the wake.
    const stroke=floor(l.turn*8/PI)
    if(l.d<92&&abs(at.speed)>.65&&stroke!==l.stroke){
     const f=stroke%2?1:-1,p=toWorld(at,f*(wheel.x1-.08),at.speed>0?3.36:-3.36)
     g.ripple?.(p.x,p.z,min(1.7,.36+.13*abs(at.speed)),{spin:f,wet:.83})
    }
    l.stroke=stroke
    e.pair?.walk(l.turn,time,at.speed)
    const hurt=state(l.s)
    e.wheel.rotation.z=hurt?.wheel>time?.045*(hurt.side||1):0
   }
   if(near){
    const out=at.port&&at.at>4&&at.left>9;l.gang=T.MathUtils.damp(l.gang??(out?1:0),out?1:0,2.2,dt)
    l.near.planks.forEach((p,j)=>{const k=j?l.gang:0;p.rotation.x=(1-k)*-1.42+k*.2;p.rails.visible=p.rails.matrixWorldAutoUpdate=k>.6})
    // Beyond a stone's throw nobody has furnished the office.
    l.near.blinds.visible=l.near.blinds.matrixWorldAutoUpdate=!(l.rooms&&inside)
   }
   const b=state(l.s)
   if(b?.white>time&&(near||far)){l.cloth??=root.add(tablecloth()).children.at(-1);l.cloth.visible=l.cloth.matrixWorldAutoUpdate=true;l.cloth.position.set(-2.7,Y2,-10).applyMatrix4((near?l.near:l.far).matrix);l.cloth.rotation.y=PI/2-windAt(time).yaw;if(near)l.cloth.wave(time)}
   else if(l.cloth)l.cloth.visible=l.cloth.matrixWorldAutoUpdate=false
   if(abs(at.speed||0)>.3&&l.d<1050){const f=at.way<0?PI:0;l.now=time;g.trails?.pass('p'+l.s.id,at.x,at.z,at.yaw+f,at.speed,47,14.4,{wheels:1,past:l.past??=(age,out)=>{const o=once(chart,l,floor((l.now-age)/gap),state(l.s),past);out.x=o.x;out.z=o.z;out.yaw=o.yaw+(o.v<0?PI:0);out.speed=o.v}})}
  })
  // Her lamps go where she goes, so they are not in anybody's map of the town.
  // They are on a map of her own, and all of them burn whoever is looking.
  const by=order[0],seen=by&&(by.near?.visible||by.far?.visible);lightDecks(seen?by.at:null,seen?(1-smooth(by.d,250,330))*(1+.025*sin(time*11)):0)
  folk.update(dt,list,time,camera);times.update(ex,ez,time)
 }
 const rooms=eye=>{
  const out=[];for(const l of list)if(l.rooms?.visible){const a=-l.at.yaw,add=(x,z,w,d,y0,y1)=>{const p=toWorld(l.at,x,z);out.push({x:p.x,z:p.z,a,w,d,y0,y1})};add(0,(saloon.z0+saloon.z1)/2,saloon.x,(saloon.z1-saloon.z0)/2,Y1-.1,Y2-.1);add(0,(office.z0+office.z1)/2,main.x,(office.z1-office.z0)/2,Y0-.1,Y1-.1)}
  return out
 }
 return {update:draw,positions,rooms,list,folk,times,pose,now:()=>clock,get nearest(){return list.reduce((a,b)=>a.d<b.d?a:b)}}
}
