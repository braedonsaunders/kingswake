import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {mouthBasis} from '../../shared/caves/stone.js'
import {railCurve,cartPose,liftLevels,liftY} from '../../shared/caves/rails.js'

const {sin,cos,abs,hypot,atan2,min,max,PI}=Math

function hash(x,y,z){
 const n=sin(x*127.1+y*311.7+z*74.7)*43758.5453
 return n-Math.floor(n)
}

// Procedural rough-hewn damp cedar timber grain texture (disposed automatically on cave leave).
export function cedarTexture(){
 const cv=document.createElement('canvas');cv.width=128;cv.height=128
 const ctx=cv.getContext('2d')
 ctx.fillStyle='#4a3320'
 ctx.fillRect(0,0,128,128)
 for(let x=0;x<128;x++){
  const v=hash(x,3.1,7.4)
  const band=sin(x*.38+v*2.2)*.5+.5
  const r=Math.round(52+band*30+v*12)
  const g=Math.round(37+band*21+v*9)
  const b=Math.round(24+band*13+v*6)
  ctx.fillStyle=`rgb(${r},${g},${b})`
  ctx.fillRect(x,0,1,128)
 }
 // Fine saw marks & damp splits.
 for(let i=0;i<90;i++){
  const x=hash(i,1,5)*128,y=hash(i,2,6)*128,len=14+hash(i,3,7)*42
  ctx.fillStyle=i%3?'rgba(20,12,7,0.32)':'rgba(118,90,62,0.16)'
  ctx.fillRect(x,y,1.5,len)
 }
 // Occasional dark cedar knots.
 for(let k=0;k<4;k++){
  const kx=16+hash(k,9,2)*96,ky=16+hash(k,4,8)*96
  ctx.fillStyle='rgba(24,14,8,0.55)'
  ctx.beginPath();ctx.ellipse(kx,ky,4.5,9,0,0,PI*2);ctx.fill()
 }
 const tex=new T.CanvasTexture(cv)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.colorSpace=T.SRGBColorSpace
 tex.needsUpdate=true
 return tex
}

// Push a box transform cleanly into an array for static merging.
function pushBox(list,w,h,d,x,y,z,rx=0,ry=0,rz=0){
 const g=new T.BoxGeometry(w,h,d)
 if(rx||ry||rz){
  const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
  g.applyMatrix4(m)
 }
 g.translate(x,y,z)
 list.push(g)
}

// Distance from point (x,y,z) to horizontal segment ab.
function segDist(x,y,z,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l2=dx*dx+dz*dz||1
 const t=max(0,min(1,((x-a[0])*dx+(z-a[2])*dz)/l2))
 const px=a[0]+dx*t,py=a[1]+dy*t,pz=a[2]+dz*t
 return abs(y-py)>2.4?99:hypot(x-px,z-pz)
}

// Merged mine square-set timber frames, portal headframes, hoist cribbing, and stope stulls.
export function buildMineTimbers(c){
 const wood=[],iron=[]
 // Pre-sample rail curves so no timber post ever encroaches on a sweeping rail junction.
 const railPts=[]
 for(const r of c.rails||[]){
  const curve=railCurve(r)
  for(let s=0;s<=curve.len;s+=1.2)railPts.push(curve.at(s))
 }
 const postBlocked=(px,py,pz,ownIdx)=>{
  for(const rp of railPts)if(abs(py-rp.y)<2.8&&hypot(px-rp.x,pz-rp.z)<1.35)return true
  for(let j=0;j<(c.passages||[]).length;j++){
   if(j===ownIdx)continue
   const pts=c.passages[j].path
   for(let m=1;m<pts.length;m++)if(segDist(px,py,pz,pts[m-1],pts[m])<1.45)return true
  }
  return false
 }

 // Timbered adit portal framing for mouths with timber:true (projects slightly forward so cedar frames the mouth boldly).
 for(const m of c.mouths||[]){
  if(!m.timber)continue
  const [dx,dz]=mouthBasis(m),yaw=atan2(dx,dz)
  const rx=-dz,rz=dx,fl=Array.isArray(m.floor)?m.floor[0]:(m.y??0)
  for(const sOff of [-m.d-.45,-m.d+1.0,-m.d+2.45]){
   const t=max(0,min(1,(sOff+m.d)/(2*m.d)))
   const fy=Array.isArray(m.floor)?m.floor[0]+(m.floor[1]-m.floor[0])*t:fl
   const cx=m.x+dx*sOff,cz=m.z+dz*sOff,hw=m.w-.18,hh=m.h-.1
   pushBox(wood,.34,hh+.25,.34,cx-rx*hw,fy+hh*.5-.05,cz-rz*hw,0,yaw,0)
   pushBox(wood,.34,hh+.25,.34,cx+rx*hw,fy+hh*.5-.05,cz+rz*hw,0,yaw,0)
   pushBox(wood,hw*2+.92,.36,.38,cx,fy+hh+.12,cz,0,yaw,0)
   // Angled knee braces.
   pushBox(wood,.20,1.02,.20,cx-rx*(hw-.34),fy+hh-.34,cz-rz*(hw-.34),0,yaw,-.72)
   pushBox(wood,.20,1.02,.20,cx+rx*(hw-.34),fy+hh-.34,cz+rz*(hw-.34),0,yaw,.72)
   // Iron tie plates at headframe joints.
   pushBox(iron,.40,.16,.38,cx-rx*hw,fy+hh+.06,cz-rz*hw,0,yaw,0)
   pushBox(iron,.40,.16,.38,cx+rx*hw,fy+hh+.06,cz+rz*hw,0,yaw,0)
  }
  // Overhead cribbed timber lagging across the portal.
  for(let u=-m.w+.15;u<=m.w-.1;u+=.46){
   pushBox(wood,.24,.15,3.5,m.x+rx*u+dx*(-m.d+1.0),fl+m.h+.14,m.z+rz*u+dz*(-m.d+1.0),-.14,yaw,0)
  }
 }

 // Square-set cedar frames along every timber:true passage (skipping shafts, open rooms, and branch/rail junctions).
 for(let pi=0;pi<(c.passages||[]).length;pi++){
  const p=c.passages[pi]
  if(!p.timber)continue
  const pts=p.path
  for(let i=1;i<pts.length;i++){
   const [ax,ay,az]=pts[i-1],[bx,by,bz]=pts[i]
   const dx=bx-ax,dy=by-ay,dz=bz-az,len=hypot(dx,dz)
   if(len<1.5)continue
   const tx=dx/len,tz=dz/len,rx=-tz,rz=tx,yaw=atan2(tx,tz)
   const step=3.8,count=Math.max(1,Math.floor(len/step))
   const hw=max(1.2,p.r-.24),hh=max(2.1,p.h-.28)
   for(let k=0;k<=count;k++){
    const u=(k+.5)/(count+1)
    if(u<.12||u>.88)continue
    const cx=ax+dx*u,cy=ay+dy*u,cz=az+dz*u
    // Skip frames inside vertical shafts or open stope/chamber rooms.
    if((c.shafts||[]).some(sh=>hypot(cx-sh.x,cz-sh.z)<sh.r+1.3))continue
    if((c.rooms||[]).some(rm=>abs(cy-rm.y)<rm.h&&hypot((cx-rm.x)/rm.rx,(cz-rm.z)/rm.rz)<.98))continue
    // Skip frames whose posts would sit across a rail turn or intersecting drift.
    const lx=cx-rx*hw,lz=cz-rz*hw,rxp=cx+rx*hw,rzp=cz+rz*hw
    if(postBlocked(lx,cy,lz,pi)||postBlocked(rxp,cy,rzp,pi))continue
    // Left & right posts + cap beam + knee braces.
    pushBox(wood,.24,hh,.24,lx,cy+hh*.5,lz,0,yaw,0)
    pushBox(wood,.24,hh,.24,rxp,cy+hh*.5,rzp,0,yaw,0)
    pushBox(wood,hw*2+.46,.26,.28,cx,cy+hh+.06,cz,0,yaw,0)
    pushBox(wood,.14,.78,.14,cx-rx*(hw-.26),cy+hh-.3,cz-rz*(hw-.26),0,yaw,-.72)
    pushBox(wood,.14,.78,.14,cx+rx*(hw-.26),cy+hh-.3,cz+rz*(hw-.26),0,yaw,.72)
    // Iron bolt plates at cap joints.
    pushBox(iron,.32,.14,.30,lx,cy+hh,lz,0,yaw,0)
    pushBox(iron,.32,.14,.30,rxp,cy+hh,rzp,0,yaw,0)
   }
  }
 }

 // Timber shaft cribbing for square hoist & manway shafts.
 for(const sh of c.shafts||[]){
  if(!sh.square)continue
  const r=sh.r-.12
  for(let y=sh.y0+.6;y<=sh.y1-.4;y+=2.0){
   // Skip East side (+X) at landing elevations so passages stay clear.
   const atLanding=(c.lifts||[]).some(l=>hypot(l.x-sh.x,l.z-sh.z)<1&&liftLevels(l).some(ly=>y>=ly-.2&&y<=ly+3.1))
   pushBox(wood,r*2+.2,.22,.22,sh.x,y,sh.z-r)
   if(!atLanding)pushBox(wood,r*2+.2,.22,.22,sh.x,y,sh.z+r)
   pushBox(wood,.22,.22,r*2+.2,sh.x-r,y,sh.z)
   if(!atLanding)pushBox(wood,.22,.22,r*2+.2,sh.x+r,y,sh.z)
  }
  // 4 vertical shaft guide posts.
  const h=sh.y1-sh.y0,ym=(sh.y0+sh.y1)*.5
  for(const sx of [-r,r])for(const sz of [-r,r])pushBox(wood,.26,h,.26,sh.x+sx,ym,sh.z+sz)
 }

 if(!wood.length)return null
 const g=new T.Group()
 const tex=cedarTexture()
 const woodMat=new T.MeshStandardMaterial({color:0x9b7a5a,map:tex,bumpMap:tex,bumpScale:.045,roughness:.9,metalness:.04})
 const ironMat=new T.MeshStandardMaterial({color:0x34373c,roughness:.58,metalness:.76})
 const wm=new T.Mesh(mergeGeometries(wood,false),woodMat);g.add(wm)
 for(const b of wood)b.dispose()
 if(iron.length){
  const im=new T.Mesh(mergeGeometries(iron,false),ironMat);g.add(im)
  for(const b of iron)b.dispose()
 }
 return g
}

// Water runs down the seams and leaves the lower part of the tub rusty.
function cartIron(){
 const cv=document.createElement('canvas');cv.width=256;cv.height=128
 const ctx=cv.getContext('2d'),pixels=ctx.createImageData(256,128)
 for(let x=0;x<256;x++)for(let y=0;y<128;y++){
  const i=(y*256+x)*4,grain=hash(x,y,31),streak=hash(x,0,13)
  const wet=.16*sin(x*.22+y*.04)+.11*cos(x*.53+y*.12)+.18*streak
  const rust=max(0,min(1,3*(wet+y/128+.21*grain-1)))
  const grey=76+grain*51+streak*26+12*sin(x*.1+y*.05)
  pixels.data.set([grey+45*rust,grey-38*rust,grey+5-74*rust,255],i)
 }
 ctx.putImageData(pixels,0,0)
 const map=new T.CanvasTexture(cv)
 map.colorSpace=T.SRGBColorSpace
 return map
}

// Merged parallel steel I-rails + crossties + animated 2-seat iron mine cart with brake lever & headlamp.
export function buildRails(c){
 if(!c.rails?.length)return null
 const group=new T.Group(),ties=[],rails=[],carts=[]
 const gauge=.48
 const tex=cedarTexture()
 for(const r of c.rails){
  const curve=railCurve(r),step=.85
  for(let s=0;s<=curve.len;s+=step){
   const p=curve.at(s),yaw=atan2(p.tx,p.tz)
   pushBox(ties,1.38,.09,.17,p.x,p.y+.045,p.z,0,yaw,0)
  }
  for(let s=.4;s<curve.len;s+=.8){
   const p=curve.at(s),yaw=atan2(p.tx,p.tz),pitch=-p.pitch
   const rx=-p.tz/p.horiz,rz=p.tx/p.horiz
   for(const side of [-1,1]){
    pushBox(rails,.065,.09,.84,p.x+rx*gauge*side,p.y+.11,p.z+rz*gauge*side,pitch,yaw,0)
   }
  }
  // End buffer blocks.
  for(const endS of [.18,curve.len-.18]){
   const p=curve.at(endS),yaw=atan2(p.tx,p.tz)
   pushBox(ties,1.45,.42,.24,p.x,p.y+.24,p.z,0,yaw,0)
  }
  // Animated 2-seat iron ore mine cart.
  if(r.cart){
   const cart=new T.Group()
   const bodyMat=new T.MeshStandardMaterial({color:0x50565d,map:cartIron(),roughness:.71,metalness:.44})
   const trimMat=new T.MeshStandardMaterial({color:0x967554,map:tex,roughness:.86,metalness:.06})
   const wheelMat=new T.MeshStandardMaterial({color:0x272a30,roughness:.46,metalness:.86})
   const lampMat=new T.MeshBasicMaterial({color:0xffd98a})
   // A rolled lip on the tub, riveted straps, oak footboards and a
   // grab rail at the back. Batch by finish so the rivets ride for free.
   const iron=[],oak=[],rim=[]
   const box=(a,x,y,z,w,h,d,roll=0)=>pushBox(a,w,h,d,x,y,z,0,0,roll)
   const stud=(x,y,z)=>rim.push(new T.SphereGeometry(.021,7,5).translate(x,y,z))
   box(iron,0,.35,0,1.06,.13,1.92)
   for(let i=-3;i<=3;i++)box(oak,.128*i,.427,0,.122,.035,1.82)
   for(const sign of [-1,1]){
    const sx=sign*.52,sz=sign*.95
    box(iron,sx,.68,0,.07,.62,1.94,-sign*.14)
    box(iron,0,.68,sz,1.12,.62,.07)
    box(rim,.564*sign,.99,0,.1,.06,2.02)
    box(rim,0,.99,sz,1.1,.06,.106)
    for(const z of [-.84,0,.84]){
     box(rim,.563*sign,.676,z,.024,.61,.094,-sign*.14)
     for(const y of [.45,.68,.91])stud(sign*(.575+.14*(y-.68)),y,z)
    }
    for(const x of [-.45,.45]){
     box(rim,x,.68,sign*.992,.084,.61,.024)
     for(const y of [.45,.68,.91])stud(x,y,sign*1.006)
    }
    box(rim,.24*sign,.84,-1.05,.04,.045,.17)
   }
   rim.push(new T.CylinderGeometry(.024,.024,.52,10).rotateZ(PI/2).translate(0,.84,-1.125))
   rim.push(new T.CylinderGeometry(.135,.135,.14,14).rotateX(PI/2).translate(0,.84,1.04))
   for(const z of [.36,-.44])for(const side of [-1,1])box(oak,0,.56,z+.083*side,.96,.07,.158)
   const edgeMat=new T.MeshStandardMaterial({color:0x736e67,map:bodyMat.map,roughness:.5,metalness:.65})
   for(const [parts,mat] of [[iron,bodyMat],[oak,trimMat],[rim,edgeMat]]){
    cart.add(new T.Mesh(mergeGeometries(parts),mat))
    for(const geo of parts)geo.dispose()
   }
   // Interactive hand brake lever (pulls back when braking).
   const brakePivot=new T.Group();brakePivot.position.set(.44,.52,.52)
   const lever=new T.Mesh(new T.CylinderGeometry(.024,.028,.62,7),wheelMat);lever.position.y=.31;brakePivot.add(lever)
   const grip=new T.Mesh(new T.CylinderGeometry(.038,.038,.14,7),trimMat);grip.position.y=.62;brakePivot.add(grip)
   cart.add(brakePivot)
   // Front brass headlamp glow + non-shadow sweeping headlight so timbers & rails gleam as you ride!
   const bulb=new T.Mesh(new T.SphereGeometry(.09,8,6),lampMat);bulb.position.set(0,.84,1.1);cart.add(bulb)
   const headLight=new T.PointLight(0xffb454,5.5,16,1.6);headLight.castShadow=false;headLight.position.set(0,1.05,1.3);cart.add(headLight)
   // 4 flanged iron wheels.
   const wheels=[],wGeo=new T.CylinderGeometry(.21,.21,.08,14);wGeo.rotateZ(PI/2)
   for(const sx of [-gauge,gauge])for(const sz of [-.58,.58]){
    const w=new T.Mesh(wGeo,wheelMat);w.position.set(sx,.22,sz);cart.add(w);wheels.push(w)
   }
   group.add(cart)
   carts.push({rail:r,cart,wheels,brakePivot})
  }
 }
 const tieMat=new T.MeshStandardMaterial({color:0x84674c,map:tex,bumpMap:tex,bumpScale:.03,roughness:.92,metalness:.03})
 const railMat=new T.MeshStandardMaterial({color:0x767e88,roughness:.36,metalness:.88})
 if(ties.length){group.add(new T.Mesh(mergeGeometries(ties,false),tieMat));for(const g of ties)g.dispose()}
 if(rails.length){group.add(new T.Mesh(mergeGeometries(rails,false),railMat));for(const g of rails)g.dispose()}
 return {
  group,
  sync(st){
   for(const item of carts){
    const pose=cartPose(c,item.rail,st)
    item.cart.position.set(pose.lx,pose.ly,pose.lz)
    // Align +Z of cart mesh along rail forward direction (tx, ty, tz).
    item.cart.rotation.set(-pose.pitch,atan2(pose.tx,pose.tz),0,'YXZ')
    const spin=pose.s/.21
    for(const w of item.wheels)w.rotation.x=spin
    item.brakePivot.rotation.x=pose.brake?-.52:.14
   }
  }
 }
}

// Timbered winch hoist lift cage + overhead sheave wheel + twin cables + landing call levers.
export function buildLifts(c){
 if(!c.lifts?.length)return null
 const group=new T.Group(),items=[]
 const tex=cedarTexture()
 const woodMat=new T.MeshStandardMaterial({color:0x9b7a5a,map:tex,bumpMap:tex,bumpScale:.035,roughness:.88,metalness:.05})
 const ironMat=new T.MeshStandardMaterial({color:0x32353a,roughness:.52,metalness:.78})
 const cableMat=new T.MeshStandardMaterial({color:0x54504a,roughness:.80,metalness:.38})
 for(const l of c.lifts){
  const w=l.w||2.8,d=l.d||2.8,topY=(c.shafts?.find(sh=>hypot(sh.x-l.x,sh.z-l.z)<1)?.y1??l.y1+3.5)-.3
  // Overhead sheave wheel & headbeam at top of shaft.
  const head=new T.Mesh(new T.BoxGeometry(w+.6,.32,.32),woodMat)
  head.position.set(l.x,topY,l.z);group.add(head)
  const wheel=new T.Mesh(new T.TorusGeometry(.52,.07,8,16),ironMat)
  wheel.position.set(l.x,topY-.52,l.z);group.add(wheel)
  // Twin hoist cables that stretch from head sheave down to cage roof.
  const cables=[]
  for(const sx of [-.32,.32]){
   const cb=new T.Mesh(new T.CylinderGeometry(.026,.026,1,6),cableMat)
   cb.position.set(l.x+sx,topY,l.z);group.add(cb);cables.push(cb)
  }
  // Moving hoist cage.
  const cage=new T.Group()
  const deck=new T.Mesh(new T.BoxGeometry(w,.16,d),woodMat);deck.position.y=-.08;cage.add(deck)
  for(const sx of [-w*.46,w*.46])for(const sz of [-d*.46,d*.46]){
   const post=new T.Mesh(new T.BoxGeometry(.16,2.8,.16),woodMat);post.position.set(sx,1.4,sz);cage.add(post)
  }
  // Protective rail on west/north/south sides (East side open to landings).
  const rW=new T.Mesh(new T.BoxGeometry(.1,.1,d),ironMat);rW.position.set(-w*.46,1.0,0);cage.add(rW)
  const rN=new T.Mesh(new T.BoxGeometry(w,.1,.1),ironMat);rN.position.set(0,1.0,-d*.46);cage.add(rN)
  // Top bridle beam + hand winch crank inside cage.
  const bridle=new T.Mesh(new T.BoxGeometry(w+.1,.18,.22),ironMat);bridle.position.y=2.82;cage.add(bridle)
  const crank=new T.Mesh(new T.BoxGeometry(.16,.52,.16),ironMat);crank.position.set(-w*.36,1.12,.3);cage.add(crank)
  group.add(cage)
  // Wall call-lever box at each landing level.
  for(const ly of liftLevels(l)){
   const box=new T.Mesh(new T.BoxGeometry(.22,.46,.22),ironMat);box.position.set(l.x+w*.5+.35,ly+1.05,l.z-d*.42);group.add(box)
   const hdl=new T.Mesh(new T.CylinderGeometry(.024,.024,.44,6),woodMat);hdl.position.set(l.x+w*.5+.35,ly+1.3,l.z-d*.42);hdl.rotation.x=.4;group.add(hdl)
  }
  items.push({l,cage,wheel,cables,topY})
 }
 return {
  group,
  sync(st){
   for(const it of items){
    const y=liftY(it.l,st)
    it.cage.position.set(it.l.x,y,it.l.z)
    it.wheel.rotation.z=y*1.9
    const len=max(.2,it.topY-(y+2.85))
    for(const cb of it.cables){
     cb.scale.set(1,len,1)
     cb.position.y=y+2.85+len*.5
    }
   }
  }
 }
}

// Brass & cast-iron sump pump with rotating flywheel when draining.
export function buildPumps(c){
 if(!c.pumps?.length)return null
 const group=new T.Group(),items=[]
 const ironMat=new T.MeshStandardMaterial({color:0x2e3136,roughness:.48,metalness:.84})
 const brassMat=new T.MeshStandardMaterial({color:0xc99c42,roughness:.32,metalness:.88})
 const woodMat=new T.MeshStandardMaterial({color:0x5a3d24,roughness:.9,metalness:.05})
 for(const pm of c.pumps){
  const g=new T.Group();g.position.set(pm.at[0],pm.at[1],pm.at[2])
  const base=new T.Mesh(new T.BoxGeometry(1.15,.22,.85),ironMat);base.position.y=.11;g.add(base)
  const cyl=new T.Mesh(new T.CylinderGeometry(.24,.26,1.18,14),brassMat);cyl.position.set(-.18,.78,0);g.add(cyl)
  const pipe=new T.Mesh(new T.CylinderGeometry(.09,.09,1.75,10),ironMat);pipe.position.set(-.68,.42,0);pipe.rotation.z=.72;g.add(pipe)
  const wheel=new T.Group();wheel.position.set(.34,.82,0)
  const rim=new T.Mesh(new T.TorusGeometry(.42,.055,8,16),ironMat);wheel.add(rim)
  for(let k=0;k<3;k++){const sp=new T.Mesh(new T.BoxGeometry(.05,.8,.05),ironMat);sp.rotation.z=k*PI/3;wheel.add(sp)}
  g.add(wheel)
  const handle=new T.Mesh(new T.CylinderGeometry(.03,.03,.72,7),woodMat);handle.position.set(.1,1.38,.28);handle.rotation.x=.55;g.add(handle)
  group.add(g)
  items.push({pm,wheel})
 }
 return {
  group,
  update(st,dt){
   for(const it of items)if(st?.pumps?.[it.pm.id])it.wheel.rotation.z-=dt*4.2
  }
 }
}

// Blastable fractured rock wall (baked in cave-local coordinates so gneiss shader lights it seamlessly!) + powder keg + sputtering fuse spark.
export function buildDoors(c,rockMat){
 if(!c.doors?.length)return null
 const group=new T.Group(),items=[]
 const tex=cedarTexture()
 const woodMat=new T.MeshStandardMaterial({color:0x967554,map:tex,roughness:.9})
 const kegMat=new T.MeshStandardMaterial({color:0x782c1e,roughness:.76,metalness:.12})
 const hoopMat=new T.MeshStandardMaterial({color:0x222426,roughness:.5,metalness:.85})
 const sparkMat=new T.MeshBasicMaterial({color:0xffdd66})
 for(const d of c.doors){
  const [dx,dz]=mouthBasis(d),yaw=atan2(dx,dz)
  // Keep the wall at the cave origin so the strata line up with the surrounding gneiss.
  const wall=new T.Group()
  const w=d.w||4.2,h=d.h||3.4
  const mWall=new T.Matrix4().compose(new T.Vector3(d.at[0],d.at[1],d.at[2]),new T.Quaternion().setFromEuler(new T.Euler(0,yaw,0)),new T.Vector3(1,1,1))
  // Merged chunky fractured boulders sealing the drift.
  const bGeos=[]
  for(let i=0;i<13;i++){
   const rad=.68+hash(i,1,9)*.64
   const bGeo=new T.SphereGeometry(rad,10,8)
   const pos=bGeo.attributes.position
   for(let k=0;k<pos.count;k++){
    const vx=pos.getX(k),vy=pos.getY(k),vz=pos.getZ(k)
    const j=.76+.46*hash(vx*3+i,vy*3,vz*3)
    pos.setXYZ(k,vx*j*1.25,vy*j*.88,vz*j*.82)
   }
   bGeo.translate((hash(i,2,7)-.5)*(w-.7),.45+hash(i,3,5)*(h-.85),(hash(i,4,3)-.5)*.65)
   bGeo.applyMatrix4(mWall)
   bGeo.computeVertexNormals()
   bGeos.push(bGeo)
  }
  const rockMesh=new T.Mesh(mergeGeometries(bGeos,false),rockMat)
  for(const bg of bGeos)bg.dispose()
  wall.add(rockMesh)
  // Shoring props & powder keg in local sub-group at door position.
  const props=new T.Group();props.position.set(d.at[0],d.at[1],d.at[2]);props.rotation.y=yaw
  for(const sx of [-1.05,.95]){
   const prop=new T.Mesh(new T.BoxGeometry(.22,h-.2,.22),woodMat)
   prop.position.set(sx,h*.48,-.48);prop.rotation.z=sx>0?.18:-.22;prop.rotation.x=-.12;props.add(prop)
  }
  const fuseGrp=new T.Group();fuseGrp.position.set(0,.42,-.95);fuseGrp.visible=false
  const keg=new T.Mesh(new T.CylinderGeometry(.24,.24,.56,10),kegMat);fuseGrp.add(keg)
  for(const hy of [-.18,.18]){const hp=new T.Mesh(new T.TorusGeometry(.245,.02,6,12),hoopMat);hp.rotation.x=PI/2;hp.position.y=hy;fuseGrp.add(hp)}
  const spark=new T.Mesh(new T.SphereGeometry(.12,8,6),sparkMat);spark.position.set(0,.42,0);fuseGrp.add(spark)
  props.add(fuseGrp)
  wall.add(props)
  group.add(wall)
  items.push({d,wall,fuseGrp,spark})
 }
 return {
  group,
  update(st,now,time){
   for(const it of items){
    const open=!!st?.doors?.[it.d.id]
    it.wall.visible=!open
    const burning=!open&&st?.fuses?.[it.d.id]>now
    it.fuseGrp.visible=burning
    if(burning){
     const s=.8+.7*abs(sin(time*28))
     it.spark.scale.setScalar(s)
    }
   }
  }
 }
}

// Foxfire shelf fungi on damp timbers + stone-ringed flickering mine gang campfires with warm non-shadow PointLights.
export function buildMineGlow(c){
 const list=(c.lamps||[]).filter(l=>l.kind==='foxfire'||l.kind==='camp')
 if(!list.length)return null
 const group=new T.Group(),flames=[]
 const foxMat=new T.MeshBasicMaterial({color:0x66e896,transparent:true,opacity:.82})
 const logMat=new T.MeshStandardMaterial({color:0x2b1d12,roughness:.95})
 const stoneMat=new T.MeshStandardMaterial({color:0x3b3a38,roughness:.94})
 const emberMat=new T.MeshBasicMaterial({color:0xff4d14})
 const flameOuter=new T.MeshBasicMaterial({color:0xff7b1c,transparent:true,opacity:.78,blending:T.AdditiveBlending,depthWrite:false})
 const flameInner=new T.MeshBasicMaterial({color:0xffd86b,transparent:true,opacity:.88,blending:T.AdditiveBlending,depthWrite:false})
 for(const l of list){
  const [x,y,z]=l.at
  if(l.kind==='foxfire'){
   for(let i=0;i<4;i++){
    const cap=new T.Mesh(new T.CylinderGeometry(.08+hash(i,x,1)*.08,.04,.035,7),foxMat)
    cap.position.set(x+(hash(i,1,z)-.5)*.38,y+(hash(i,2,z)-.5)*.45,z+(hash(i,3,x)-.5)*.38)
    group.add(cap)
   }
  }else if(l.kind==='camp'){
   const fire=new T.Group();fire.position.set(x,y,z)
   // Ring of rough mine hearth cobbles around the campfire.
   for(let i=0;i<8;i++){
    const a=i*PI*2/8+hash(i,x,z)*.2
    const st=new T.Mesh(new T.DodecahedronGeometry(.14+hash(i,2,x)*.05,0),stoneMat)
    st.scale.set(1.2,.68,1.0);st.position.set(cos(a)*.56,.08,sin(a)*.56);st.rotation.y=a;fire.add(st)
   }
   for(let i=0;i<5;i++){
    const a=i*PI*2/5
    const log=new T.Mesh(new T.CylinderGeometry(.065,.08,.82,7),logMat)
    log.position.set(cos(a)*.12,.10,sin(a)*.12);log.rotation.set(sin(a)*1.2,a,cos(a)*1.2);fire.add(log)
   }
   const coal=new T.Mesh(new T.SphereGeometry(.34,10,6),emberMat);coal.scale.set(1,.26,1);coal.position.y=.06;fire.add(coal)
   const tongues=new T.Group()
   const f1=new T.Mesh(new T.ConeGeometry(.24,.74,7),flameOuter);f1.position.set(0,.42,0);tongues.add(f1)
   const f2=new T.Mesh(new T.ConeGeometry(.14,.52,7),flameInner);f2.position.set(.05,.36,.04);f2.rotation.z=-.12;tongues.add(f2)
   const f3=new T.Mesh(new T.ConeGeometry(.13,.46,6),flameOuter);f3.position.set(-.07,.34,-.05);f3.rotation.z=.15;tongues.add(f3)
   fire.add(tongues)
   // Non-shadow warm firelight so timber frames, strongbox, lift, and bandits gleam richly in firelight.
   const light=new T.PointLight(0xff8c38,10,28,1.45);light.castShadow=false;light.position.y=1.15;fire.add(light)
   group.add(fire);flames.push({l,fl:tongues,coal,light})
  }
 }
 return {
  group,
  update(st,now,time){
   for(const f of flames){
    const on=st?.lamps?.[f.l.id]!==0
    f.fl.visible=on
    f.light.intensity=on?9.5+1.8*sin(time*11.3+f.l.at[0])+1.0*cos(time*19.7):0
    if(on){
     f.fl.scale.set(.9+.18*sin(time*17+f.l.at[0]),.85+.3*abs(sin(time*13.4+f.l.at[2])),.9+.18*cos(time*15))
     f.fl.rotation.y=time*2.1
    }
   }
  }
 }
}
