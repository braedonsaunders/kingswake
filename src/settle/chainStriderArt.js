import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {registerProp} from './registry.js'
import {onKitClose} from '../wonders/stopArt.js'
import {
 STRIDER_ID,STRIDER_HULL_X,STRIDER_HULL_W,STRIDER_HULL_L,
 STRIDER_SKIRT_Y,STRIDER_DECK_Y,STRIDER_CROWN_Y,STRIDER_ARCH_OUT,STRIDER_ARCH_IN,
 STRIDER_ARCH_HALF_Z,STRIDER_WHEEL_R,
 chainStriderPose,chainStriderArchY,chainStriderBuoys
} from '../../shared/chainStrider.js'

const {abs,sin,cos,hypot,atan2,PI}=Math

function pushBox(list,w,h,d,x,y,z,rx=0,ry=0,rz=0){
 const g=new T.BoxGeometry(w,h,d)
 if(rx)g.rotateX(rx)
 if(ry)g.rotateY(ry)
 if(rz)g.rotateZ(rz)
 g.translate(x,y,z)
 const ng=g.index?g.toNonIndexed():g
 if(ng!==g)g.dispose()
 list.push(ng)
}

function pushCyl(list,rt,rb,h,seg,x,y,z,rx=0,ry=0,rz=0){
 const g=new T.CylinderGeometry(rt,rb,h,seg)
 if(rx)g.rotateX(rx)
 if(ry)g.rotateY(ry)
 if(rz)g.rotateZ(rz)
 g.translate(x,y,z)
 const ng=g.index?g.toNonIndexed():g
 if(ng!==g)g.dispose()
 list.push(ng)
}

function pushStrutYZ(list,w,h,x,y0,z0,y1,z1){
 const dy=y1-y0,dz=z1-z0,len=hypot(dy,dz)
 const rx=atan2(-dy,dz)
 pushBox(list,w,h,len+.04,x,(y0+y1)/2,(z0+z1)/2,rx,0,0)
}

function finishParts(parts,mat,disposables){
 if(!parts.length)return null
 const geo=mergeGeometries(parts,false)
 for(const g of parts)g.dispose()
 const m=new T.Mesh(geo,mat)
 m.castShadow=true;m.receiveShadow=true
 disposables.push(geo)
 return m
}

// First hand-in: pure matte-grey architectural massing + live turning 6.7 m chain-wheel
// + fixed-world floating track buoys gliding past so movement reads immediately.
function buildChainStrider(kit){
 const {root}=kit
 const disposables=[]
 const host=new T.Group()
 host.name='chain-strider-grey'
 root.add(host)

 const mLight=new T.MeshStandardMaterial({color:0xb8bdc2,roughness:.88,metalness:.04})
 const mMid=new T.MeshStandardMaterial({color:0x8c9299,roughness:.85,metalness:.08})
 const mDark=new T.MeshStandardMaterial({color:0x525860,roughness:.74,metalness:.24})
 const mAccent=new T.MeshStandardMaterial({color:0xd8dde2,roughness:.82,metalness:.03})
 disposables.push(mLight,mMid,mDark,mAccent)

 const pLight=[],pMid=[],pDark=[],pAccent=[]

 // 1. Twin 22 m slender double-ended catamaran hulls (leaving a 6.4 m open water canal between ±3.2 m!)
 for(const side of [-1,1]){
  const hx=side*STRIDER_HULL_X
  // Main pontoon hull (top deck flush with STRIDER_DECK_Y = 1.16 m)
  pushBox(pLight,STRIDER_HULL_W,1.56,15.6,hx,STRIDER_DECK_Y-.78,0)
  for(const end of [-1,1]){
   pushBox(pLight,1.56,1.52,2.6,hx,STRIDER_DECK_Y-.76,end*8.9)
   pushBox(pLight,.86,1.46,2.2,hx,STRIDER_DECK_Y-.73,end*10.7)
   pushBox(pMid,.34,1.38,1.1,hx,STRIDER_DECK_Y-.69,end*11.9)
   // Raised rub-rail & mooring bollards
   pushCyl(pDark,.14,.16,.46,8,hx+side*.74,STRIDER_DECK_Y+.23,end*5.5)
   pushCyl(pDark,.14,.16,.46,8,hx-side*.74,STRIDER_DECK_Y+.23,end*5.5)
  }
  pushBox(pMid,STRIDER_HULL_W+.18,.14,15.8,hx,STRIDER_DECK_Y-.07,0)
  // Low outer boarding skirt (y = 0.54 m) for dry skiff boarding & tying alongside
  pushBox(pMid,.96,.24,10.6,hx+side*1.52,STRIDER_SKIRT_Y-.12,0)
  // Outer deck rail posts & top bar (gap left open along skirt stairs at |z| < 3.6 for boarding!)
  for(const z of [-8.8,-6.6,-4.4,4.4,6.6,8.8]){
   pushCyl(pDark,.04,.04,.94,6,hx+side*.98,STRIDER_DECK_Y+.47,z)
  }
  pushBox(pDark,.07,.07,4.5,hx+side*.98,STRIDER_DECK_Y+.94,-6.6)
  pushBox(pDark,.07,.07,4.5,hx+side*.98,STRIDER_DECK_Y+.94,6.6)
 }

 // 2. Fore & aft high-clearance tie-beams (y = 4.55 m so skiffs pass freely underneath!)
 for(const z of [-6.8,6.8]){
  pushBox(pMid,9.8,.38,.46,0,4.55,z)
  for(const side of [-1,1]){
   pushBox(pMid,.28,3.6,.32,side*4.1,2.85,z,0,0,side*.18)
   pushBox(pDark,.22,2.4,.24,side*3.3,3.55,z,0,0,-side*.62)
  }
  // Overhead chain fairlead sheaves
  pushCyl(pDark,.55,.55,.34,12,0,4.55,z,0,0,PI/2)
 }

 // 3. Soaring twin parabolic truss arch ribs + climbable stepped arch walkways matching chainStriderArchY!
 const segs=16
 for(const side of [-1,1]){
  for(let i=0;i<segs;i++){
   const x0=side*(STRIDER_ARCH_OUT-(STRIDER_ARCH_OUT-STRIDER_ARCH_IN)*i/segs)
   const x1=side*(STRIDER_ARCH_OUT-(STRIDER_ARCH_OUT-STRIDER_ARCH_IN)*(i+1)/segs)
   const y0=chainStriderArchY(abs(x0)),y1=chainStriderArchY(abs(x1))
   const mx=(x0+x1)/2,my=(y0+y1)/2
   const len=hypot(x1-x0,y1-y0),ang=atan2(y1-y0,x1-x0)
   for(const az of [-STRIDER_ARCH_HALF_Z+.15,STRIDER_ARCH_HALF_Z-.15]){
    pushBox(pLight,len+.08,.38,.32,mx,my-.08,az,0,0,ang)
    const iy0=y0-1.10,iy1=y1-1.10
    if(iy0>1.35&&iy1>1.35){
     pushBox(pMid,len+.06,.24,.22,mx,(iy0+iy1)/2,az,0,0,ang)
     if(i%2===0)pushBox(pDark,.16,1.12,.18,x0,(y0+iy0)/2,az,0,0,ang)
    }
   }
   // Continuous climbable tread steps spanning between the two arch ribs!
   pushBox(pMid,abs(x1-x0)+.18,.12,STRIDER_ARCH_HALF_Z*1.86,mx,my-.06,0)
   // Cross-tie struts every 2nd step
   if(i%2===0)pushBox(pDark,.20,.20,STRIDER_ARCH_HALF_Z*2.02,x0,y0-.22,0)
  }
 }

 // 4. Elevated open-air Crown Pulpit (y = 8.96 m, 3.5 m x 4.7 m, zero roof/walls!)
 pushBox(pLight,3.5,.24,STRIDER_ARCH_HALF_Z*2,0,STRIDER_CROWN_Y-.12,0)
 for(const sx of [-1.66,1.66])pushBox(pDark,.08,.08,STRIDER_ARCH_HALF_Z*2,sx,STRIDER_CROWN_Y+1.0,0)
 for(const sz of [-STRIDER_ARCH_HALF_Z+.06,STRIDER_ARCH_HALF_Z-.06]){
  pushBox(pDark,3.4,.08,.08,0,STRIDER_CROWN_Y+1.0,sz)
  for(const sx of [-1.66,0,1.66])pushCyl(pDark,.04,.04,1.0,6,sx,STRIDER_CROWN_Y+.5,sz)
 }
 // Crown brake-clutch wheel & open signal lantern gallows
 pushCyl(pDark,.55,.55,.10,14,.95,STRIDER_CROWN_Y+.98,.2,0,0,PI/2)
 pushBox(pMid,.22,.92,.44,.75,STRIDER_CROWN_Y+.46,.2)
 for(const sx of [-.54,.54])pushCyl(pDark,.05,.06,2.2,6,sx,STRIDER_CROWN_Y+1.1,-1.65)
 pushBox(pDark,1.32,.12,.16,0,STRIDER_CROWN_Y+2.2,-1.65)
 pushCyl(pAccent,.26,.22,.50,8,0,STRIDER_CROWN_Y+1.75,-1.65)

 // 5. Twin A-frame wheel bearing piers & main horizontal axle (at y = 5.15 m)
 const wY=5.15
 pushCyl(pDark,.22,.22,9.1,12,0,wY,0,0,0,PI/2)
 for(const side of [-1,1]){
  pushBox(pMid,.44,4.1,.52,side*3.85,3.12,-1.1,.26,0,0)
  pushBox(pMid,.44,4.1,.52,side*3.85,3.12,1.1,-.26,0,0)
  pushBox(pDark,.64,.52,.92,side*3.85,wY,0)
 }

 // 6. Lower hull snag-davit & pawl-capstan on starboard inner deck
 pushCyl(pDark,.32,.38,1.02,10,3.62,STRIDER_DECK_Y+.51,3.5)
 pushBox(pMid,1.72,.10,.10,3.62,STRIDER_DECK_Y+.86,3.5)
 pushCyl(pDark,.10,.13,3.1,8,3.30,STRIDER_DECK_Y+1.52,-2.9,0,0,.32)
 pushCyl(pDark,.03,.03,2.1,6,2.30,STRIDER_DECK_Y+1.72,-2.9)
 pushBox(pAccent,.60,.44,.46,2.30,STRIDER_DECK_Y+.66,-2.9)

 // 7. Iron lake chain rising cleanly from inside bow/stern water up through fairlead sheaves to wheel crown!
 for(const end of [-1,1]){
  pushStrutYZ(pDark,.16,.16,0,-.6,end*10.4,4.55,end*6.8)
  pushStrutYZ(pDark,.16,.16,0,4.55,end*6.8,7.65,end*2.3)
 }

 for(const [parts,mat] of [[pLight,mLight],[pMid,mMid],[pDark,mDark],[pAccent,mAccent]]){
  const mesh=finishParts(parts,mat,disposables)
  if(mesh)host.add(mesh)
 }

 // 8. LIVE ROTATING 6.7-METRE SPOKED CHAIN-WHEEL (smooth circular iron rim + 24 pocket bars + 12 twin spokes!)
 const wheelPivot=new T.Group()
 wheelPivot.position.set(0,wY,0)
 host.add(wheelPivot)
 const wDark=[],wMid=[]
 const rimSegs=24
 for(let i=0;i<rimSegs;i++){
  const a0=(i/rimSegs)*PI*2,a1=((i+1)/rimSegs)*PI*2,am=(a0+a1)/2
  const segL=2*STRIDER_WHEEL_R*sin(PI/rimSegs)+.12
  const cy=sin(am)*STRIDER_WHEEL_R,cz=cos(am)*STRIDER_WHEEL_R
  // Exact tangent rotation around X: (0, -sin(rx), cos(rx)) = (0, cos(am), -sin(am))
  const rimRx=atan2(-cos(am),-sin(am))
  for(const rx of [-.58,.58])pushBox(wDark,.26,.40,segL,rx,cy,cz,rimRx,0,0)
  pushCyl(wMid,.09,.09,1.34,8,0,cy,cz,0,0,PI/2)
 }
 for(let i=0;i<12;i++){
  const a=(i/12)*PI*2
  const cy=sin(a)*STRIDER_WHEEL_R*.5,cz=cos(a)*STRIDER_WHEEL_R*.5
  for(const rx of [-.56,.56])pushBox(wMid,.14,.20,STRIDER_WHEEL_R,rx,cy,cz,-a,0,0)
 }
 pushCyl(wDark,.78,.78,1.56,14,0,0,0,0,0,PI/2)
 const wMeshDark=finishParts(wDark,mDark,disposables)
 const wMeshMid=finishParts(wMid,mMid,disposables)
 if(wMeshDark)wheelPivot.add(wMeshDark)
 if(wMeshMid)wheelPivot.add(wMeshMid)

 // 9. FIXED-WORLD FLOATING CHANNEL BUOYS (starboard marker line clear of canal & hulls!)
 const buoySpecs=chainStriderBuoys()
 const buoyGroup=new T.Group()
 buoyGroup.name='chain-strider-buoys'
 const buoyGeoBody=new T.CylinderGeometry(.62,.62,1.35,10)
 const buoyGeoMast=new T.CylinderGeometry(.06,.06,2.45,6)
 const buoyGeoFlag=new T.BoxGeometry(.58,.48,.08)
 disposables.push(buoyGeoBody,buoyGeoMast,buoyGeoFlag)
 const buoyNodes=[]
 for(const b of buoySpecs){
  const g=new T.Group()
  const body=new T.Mesh(buoyGeoBody,b.end?mDark:mMid);body.position.y=.35
  const mast=new T.Mesh(buoyGeoMast,mDark);mast.position.y=1.55
  const flag=new T.Mesh(buoyGeoFlag,mAccent);flag.position.y=2.55
  g.add(body,mast,flag)
  g.position.set(b.x,0,b.z)
  buoyGroup.add(g)
  buoyNodes.push({g,z:b.z})
 }
 kit.scene.add(buoyGroup)

 const prevTurn=kit.turn
 kit.turn=env=>{
  prevTurn?.(env)
  const {t,g,state,d}=env
  const wTime=g?.w?.time??t
  const sState=state?.state??g?.w?.province?.sites?.state
  const pose=chainStriderPose(wTime,sState)
  // Exact rolling rotation: every metre along the chain rotates the 6.7 m wheel by 1 / 3.35 rad!
  wheelPivot.rotation.x=-pose.wheelAngle
  // Bob only nearby track buoys (within 330 m) for near-zero CPU cost!
  buoyGroup.visible=(d??0)<335
  if(buoyGroup.visible){
   for(let i=0;i<buoyNodes.length;i++){
    const bn=buoyNodes[i],dz=abs(bn.z-pose.z)
    if(dz>330){bn.g.visible=false;continue}
    bn.g.visible=true
    bn.g.position.y=.06*sin(t*1.6+i*1.3)
    bn.g.rotation.z=.07*sin(t*1.3+i)
   }
  }
 }

 onKitClose(kit,()=>{
  buoyGroup.removeFromParent()
  host.removeFromParent()
  for(const d of disposables)d.dispose?.()
 })
}

// Ultra-cheap 1.5 km distant silhouette stand-in (6 boxes in Mason -> 1 draw call, zero cost past 1.5 km!).
export function distantChainStrider(b,s){
 if(s.settle?.id!==STRIDER_ID)return
 const wall=0x9ba2a8,dark=0x585e66
 // Twin hulls
 b.box('plain',wall,-STRIDER_HULL_X,-.35,0,STRIDER_HULL_W,1.5,STRIDER_HULL_L)
 b.box('plain',wall,STRIDER_HULL_X,-.35,0,STRIDER_HULL_W,1.5,STRIDER_HULL_L)
 // Parabolic arch flanks & crown pulpit
 b.box('plain',wall,-3.3,.95,0,1.1,6.5,4.2)
 b.box('plain',wall,3.3,.95,0,1.1,6.5,4.2)
 b.box('plain',wall,0,8.55,0,4.6,1.4,4.4)
 // Central 6.7 m chain-wheel silhouette block
 b.box('plain',dark,0,1.85,0,1.5,6.6,6.6)
}

registerProp(STRIDER_ID,buildChainStrider)
