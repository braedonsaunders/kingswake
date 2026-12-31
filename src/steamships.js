import {ride} from './webgpu/lakeMotion.js'
import {helm} from './errands.js'
import {single} from './props.js'
import {house} from '../shared/steamDeck.js'
import {founder} from '../shared/marine.js'
import {reek} from './reek.js'
import * as T from 'three'
import {rounds,ships,steamAt,lagOf,stopped,hull,line,wheelGone} from '../shared/steamers.js'
import {windAt,apparentWind} from '../shared/navy.js'
import {Y0,Y1,Y2,stacks,saloon,office,main,plank,aboard,toWorld,toShip} from '../shared/steamDeck.js'
import {fleetSamples,steamship,assemble,nameplate,BEAM,ensign,truck} from './steamship.js'
import {wheel} from '../shared/steamDeck.js'
import {carry} from './optics.js'
import {makeSteamFolk} from './steamFolk.js'
import {lightDecks} from './deckLamps.js'
import {timeBoard} from './steamBoard.js'
import {follow,been,once,gap} from './steamCourse.js'

// The nineteen steamers, wherever the clock has got them to. A few miles off
// there is a smear of smoke; then a white shape; then paddles, bunting, people.
const {sin,cos,PI,abs,min,max,hypot,exp,floor}=Math,smooth=T.MathUtils.smoothstep,puffs=132,steamers=5,wounds=70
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
 // The weave, the hem at the staff, and what a season of soot does to the fly.
 for(let i=0;i<W;i+=3){x.fillStyle='rgba(20,14,8,'+(.02+.05*((i*7919)%97)/97)+')';x.fillRect(i,0,1,H)}
 x.fillStyle='rgba(60,42,24,.4)';x.fillRect(0,0,7,H);const soot=x.createLinearGradient(W*.45,0,W,0);soot.addColorStop(0,'rgba(45,38,32,0)');soot.addColorStop(1,'rgba(45,38,32,.3)');x.fillStyle=soot;x.fillRect(0,0,W,H)
 // Cut to a swallow's tail.
 x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(W+2,-2);x.lineTo(W+2,H+2);x.lineTo(W*.77,H/2);x.closePath();x.fill()
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 bolts.set(colour,m=new T.MeshStandardMaterial({name:'Steamer · colours',map,alphaTest:.5,side:T.DoubleSide,roughness:.86}));return m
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
export function makeSteamships(scene,chart,g,throng,quality,u,renderer){
 const low=quality==='low',root=new T.Group();root.name='Steamers';root.matrixAutoUpdate=false;scene.add(root)
 const smoke=reek(puffs*steamers+wounds);smoke.mesh.matrixAutoUpdate=false;smoke.mesh.matrixWorldAutoUpdate=false;root.add(smoke.mesh)
 const list=ships.map(s=>({s,at:{},turn:0,d:1e9,far:null,near:null,rooms:null,shown:false,hist:null,sail:null})),past={},v=new T.Vector3()
 const folk=makeSteamFolk(g,throng,quality),times=timeBoard(root,chart,g)
 let kit=null,clock=null,told=false,smokeAt=-1e9,samples,helmStart=0,helmCount=0
 const names=new Map(),lead=l=>{let m=names.get(l.s.id);if(!m)names.set(l.s.id,m=nameplate(l.s.name,l.s.round.sash));return m}
 // The lake clock already interpolates between messages. Integrating
 // capped frame deltas again leaves a slower client astern.
 function now(){return clock=g.w?.time??0}
 const state=s=>g.w?.province?.steam?.[s.id]
 // Where she is in the picture about to be drawn, for whoever stands on her.
 const pose=(id,dt)=>{if(!told){now(dt);told=true}const l=list.find(l=>l.s.id===id);return l&&g.w?.province.damageAtSea?.['s'+id]?.sunk==null?follow(chart,l,clock,state(l.s),g.steam?.orders?.(id)):null}
 function engine(l,near){
  const e=new T.Group();e.matrixAutoUpdate=false
  const w=assemble(near?kit.wheel:kit.wheelFar,l.s.round.sash,{shadow:near&&!low});w.position.set(0,wheel.y,wheel.z);for(const c of w.children)still(c)
  const b=assemble(kit.beam,l.s.round.sash,{shadow:near&&!low});b.position.set(0,BEAM.y,BEAM.z);for(const c of b.children)still(c)
  e.add(w,b)
  const rods=near?[-1,1].map(f=>{const r=assemble(f>0?kit.piston:kit.rod,0);for(const c of r.children)still(c);e.add(r);return r}):[]
  return Object.assign(e,{wheel:w,beam:b,rods})
 }
 function build(l,k){
  const c=l.s.round.sash,o=new T.Group();o.name=l.s.name+' · '+k
  if(k==='far'){o.add(still(assemble(kit.far,c,{shadow:false})));o.engine=engine(l,false);o.add(o.engine)}
  else if(k==='near'){
   o.add(still(assemble(kit.near,c,{shadow:!low})));o.engine=engine(l,true);o.add(o.engine)
   o.helm=new T.Group();o.helm.position.set(0,Y2+helm.y,house.z0+.62);o.add(o.helm)
   const rim=single('helm',{close:true});rim.scale.setScalar(helm.k);rim.position.y=-.58*helm.k;still(rim);o.helm.add(rim)
   o.planks=[-1,1].map(f=>{const p=assemble(kit.plank,c,{shadow:!low});for(const ch of p.children)still(ch);p.position.set(f*(plank.x-.35),Y0+.03,plank.z);p.rotation.set(0,f*PI/2,0,'YXZ');p.rails=still(assemble(kit.rails,c,{shadow:!low}));p.add(p.rails);o.add(p);return p});o.blinds=still(assemble(kit.blinds,c,{shadow:false}));o.add(o.blinds)
   carry(o,8.2,Y2+9,24.5,-1)
  }else{o.add(still(assemble(kit.rooms,c)));o.box=assemble(kit.box,c);for(const ch of o.box.children)still(ch);o.box.position.set(aboard.box.x-.1,Y0,aboard.box.z);o.box.rotation.y=PI/2;o.box.updateMatrix();o.box.matrixAutoUpdate=false;o.lid=assemble(kit.lid,c);for(const ch of o.lid.children)still(ch);o.lid.position.set(-.4,.1,.38);o.box.add(o.lid,still(assemble(kit.loot,c)));o.add(o.box)}
  o.userData.adrift=true
  if(k!=='rooms'){const name=new T.Mesh(kit.letters,lead(l));name.matrixAutoUpdate=false;o.add(o.nameplate=name)}
  if(k!=='rooms')o.add(o.colours=colours(c))
  if(low)o.cullRadius=46
  root.add(o);return o
 }
 function drop(l,k){
  const o=l[k];if(!o)return
  o.traverse(q=>{
   // BatchedMesh.dispose also frees the shared library on every other ship.
   if(q.isGoods)q.release()
   else if(q.isBatchedMesh)q.dispose()
   if(q.name==='Fire'||q.name==='Cloth')q.geometry.dispose()
  })
  o.removeFromParent();l[k]=null
 }
 // A chart needs their positions even when nobody can see the models.
 function positions(time){
  for(const l of list){
   follow(chart,l,time,state(l.s),g.steam?.orders?.(l.s.id));if(l.sail)been(l,time)
   const d=l.damage=g.w?.province.damageAtSea?.['s'+l.s.id]
   if(d?.sunk!=null)Object.assign(l.at,{x:d.x,z:d.z,yaw:d.yaw,speed:0,port:null})
  }
  told=false
 }
 function draw(dt,camera){
  const time=told?clock:now(dt),{x:ex,y:ey,z:ez}=camera.position,reach=low?1700:ey>120?5200:3200
  kit??=steamship()
  // Draw zero indices with the real world targets behind the curtain.
  if(renderer?.late?.all){
   if(!samples){samples=fleetSamples(rounds);root.add(samples)}
  }else if(samples){
   samples.removeFromParent()
   for(const m of samples.children)m.geometry.dispose()
   samples=null
  }
  smoke.m.uniforms.density.value=u.visibility.value
  positions(time)
  for(const l of list){
   const d=l.damage
   l.d=d?.sunk!=null&&time>d.sunk+9?Infinity:hypot(l.at.x-ex,l.at.z-ez)
  }
  const order=list.slice().sort((a,b)=>a.d-b.d),ns_=min(steamers,list.filter(l=>l.d<(low?5000:12000)).length);let ns=0,nh=0
  const nearD=order[0]?.d??Infinity,anyHurt=order.some(l=>l.d<2600&&state(l.s)?.hurt>0&&state(l.s)?.mend>time)
  const doSmoke=ns_>0&&(nearD<500||anyHurt||abs(time-smokeAt)>=.1||smoke.mesh.geometry.instanceCount===0)
  if(doSmoke)helmCount=0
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
     l.far.engine.visible=l.far.engine.matrixWorldAutoUpdate=l.d<(low?260:750)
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
   const e=(near?l.near:far?l.far:null)?.engine
   if(e&&e.visible){
    const a=l.turn,k=Math.asin(-cos(a)*.95/BEAM.arm);e.wheel.rotation.x=a;e.beam.rotation.x=k
    // One that has been shot to pieces does not hang straight any more.
    const hurt=state(l.s),bad=hurt?.wheel>time;e.wheel.rotation.z=bad?.045*(hurt.side||1):0
    e.rods.forEach((r,j)=>{const f=j?1:-1;r.position.set(0,BEAM.y-f*BEAM.arm*sin(k),BEAM.z+f*BEAM.arm*cos(k));r.rotation.x=j?0:.16*sin(a)})
   }
   if(near){
    const out=at.port&&at.at>4&&at.left>9;l.gang=T.MathUtils.damp(l.gang??(out?1:0),out?1:0,2.2,dt)
    l.near.planks.forEach((p,j)=>{const k=j?l.gang:0;p.rotation.x=(1-k)*-1.42+k*.2;p.rails.visible=p.rails.matrixWorldAutoUpdate=k>.6})
    // Beyond a stone's throw nobody has furnished the office.
    l.near.blinds.visible=l.near.blinds.matrixWorldAutoUpdate=!(l.rooms&&inside)
   }
   // Smoke.
   if(doSmoke&&ns<steamers&&l.d<(low?5000:12000)){
    // Close overlapping puffs at the funnels. Once they have spread, keep
    // every other puff, alternating funnels down the length of the plume.
    const w=windAt(time),wx=sin(w.yaw),wz=cos(w.yaw),st=state(l.s),life=44,first=floor(time/gap);let j=0
    for(let n=first;j<puffs&&n>first-life/gap;n--){
     const t0=n*gap,age=time-t0,old=n%2===0;if(age>8&&!old)continue
     // Fixed once she has been there, whoever steers her now.
     const {x:px,z:pz,c:pc,s:ps,port:inPort,lost}=once(chart,l,n,st,past);if(lost)continue
     const f=((n>>1)%2+2)%2,fx=stacks[f][0],fz=stacks[f][1],k=age/life,r=abs(sin(n*12.9898)*43758.5)%1,drift=w.speed*.33*age*(1-.25*k)
     const x=px+fx*pc-fz*ps+wx*drift+(r-.5)*14*k,z=pz+fx*ps+fz*pc-wz*drift+sin(n*7.7)*7*k,y=Y2+7.6+(1-exp(-age*.2))*11+age*.12
     const o=(ns*puffs+j)*4;smoke.site.array[o]=x;smoke.site.array[o+1]=y;smoke.site.array[o+2]=z;smoke.site.array[o+3]=1.3+3.2*(1-exp(-age*.55))+age*.34
     const h=(ns*puffs+j)*3;smoke.habit.array[h]=k;smoke.habit.array[h+1]=r;smoke.habit.array[h+2]=(inPort?.22:.67)*(.6+.4*sin(n*.21)**2)*Math.pow(1-k,1.5)*min(1,age*4)*(old?1:1-smooth(age,4,8));j++
    }
    if(g.steam?.steering()&&g.steam.deck?.id===l.s.id){helmStart=ns*puffs;helmCount=j}
    for(;j<puffs;j++)smoke.habit.array[(ns*puffs+j)*3+2]=0
    ns++
   }
   // What a broadside leaves: a column of it, out of the paddle box.
   const b=state(l.s);if(doSmoke&&b?.hurt>0&&b.mend>time&&l.d<2600&&!nh){
    const k0=min(1,b.hurt/wheelGone)*(1-smooth(time,b.mend-90,b.mend)),w=windAt(time),life=17;nh=1
    for(let j=0;j<wounds;j++){
     const p=(j+.5)/wounds,turn_=time/life+p,age=(turn_-floor(turn_))*life,n=floor(turn_)*7+j,r=abs(sin(n*12.9898)*43758.5)%1,q=abs(sin(n*78.233)*12543.1)%1,k=age/life,drift=w.speed*.3*age*(.2+.8*k)
     const at0=toWorld(at,(b.side||1)*(5.7+r*1.3),(q-.5)*4.6),o=(puffs*ns_+j)*4,h=(puffs*ns_+j)*3
     smoke.site.array[o]=at0.x+sin(w.yaw)*drift+(r-.5)*3*k;smoke.site.array[o+1]=Y0+1.9+age*1.05+(q-.5)*1.5;smoke.site.array[o+2]=at0.z-cos(w.yaw)*drift+(q-.5)*3*k;smoke.site.array[o+3]=1+age*.4
     smoke.habit.array[h]=.02+.42*k;smoke.habit.array[h+1]=r;smoke.habit.array[h+2]=k0*Math.pow(1-k,1.15)*min(1,age*2.6)
    }
   }
   if(b?.white>time&&(near||far)){l.cloth??=root.add(tablecloth()).children.at(-1);l.cloth.visible=l.cloth.matrixWorldAutoUpdate=true;l.cloth.position.set(-2.7,Y2,-10).applyMatrix4((near?l.near:l.far).matrix);l.cloth.rotation.y=PI/2-windAt(time).yaw;if(near)l.cloth.wave(time)}
   else if(l.cloth)l.cloth.visible=l.cloth.matrixWorldAutoUpdate=false
   if(abs(at.speed||0)>.3&&l.d<1050){const f=at.way<0?PI:0;l.now=time;g.trails?.pass('p'+l.s.id,at.x,at.z,at.yaw+f,at.speed,47,14.4,{wheels:1,past:l.past??=(age,out)=>{const o=once(chart,l,floor((l.now-age)/gap),state(l.s),past);out.x=o.x;out.z=o.z;out.yaw=o.yaw+(o.v<0?PI:0);out.speed=o.v}})}
  })
  // Her lamps go where she goes, so they are not in anybody's map of the town.
  // They are on a map of her own, and all of them burn whoever is looking.
  const by=order[0],seen=by&&(by.near?.visible||by.far?.visible);lightDecks(seen?by.at:null,seen?(1-smooth(by.d,250,330))*(1+.025*sin(time*11)):0)
  folk.update(dt,list,time,camera);times.update(ex,ez,time)
  smoke.helm(helmStart,g.steam?.steering()&&ns_?helmCount:0)
  if(!ns_){smoke.mesh.geometry.instanceCount=0;smoke.mesh.visible=false}
  else if(doSmoke){
   const sc=ns*puffs+(nh?wounds:0);smoke.mesh.geometry.instanceCount=sc;smoke.mesh.visible=sc>0;smokeAt=time
   if(sc){smoke.site.clearUpdateRanges();smoke.site.addUpdateRange(0,sc*4);smoke.site.needsUpdate=true;smoke.habit.clearUpdateRanges();smoke.habit.addUpdateRange(0,sc*3);smoke.habit.needsUpdate=true}
  }
 }
 const rooms=eye=>{
  const out=[];for(const l of list)if(l.rooms?.visible){const a=-l.at.yaw,add=(x,z,w,d,y0,y1)=>{const p=toWorld(l.at,x,z);out.push({x:p.x,z:p.z,a,w,d,y0,y1})};add(0,(saloon.z0+saloon.z1)/2,saloon.x,(saloon.z1-saloon.z0)/2,Y1-.1,Y2-.1);add(0,(office.z0+office.z1)/2,main.x,(office.z1-office.z0)/2,Y0-.1,Y1-.1)}
  return out
 }
 return {update:draw,positions,rooms,list,folk,times,pose,now:()=>clock,get nearest(){return list.reduce((a,b)=>a.d<b.d?a:b)}}
}
