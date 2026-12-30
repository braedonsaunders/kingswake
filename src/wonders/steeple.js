import * as T from 'three'
import {sides,brass} from '../portsMason.js'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedPaintedWoodMaterial,sharedMetalMaterial,addCastBellParts
} from './stopArt.js'

const {sin,cos,PI,max,min,abs}=Math,white=0xe7dcc5,copper=0x46675f,trim=0x854831

function steepleFar(m){
 for(const f of sides){
  m.beam('plain',copper,[f*4.32,.48,0],[0,5.16,0],.21,11.5)
  m.box('plain',white,f*3.84,-2,0,.19,3.12,10.9)
  const b=m.at(0,0,f*5.43,f<0?PI:0)
  for(const side of sides)b.face('plain',white,[-side*2.15,2.69,0],[side*2.15,2.69,0],[0,5.19,0])
  for(const side of sides){
   b.face('plain',white,[1.57*side,-.86,0],[3.86*side,-.86,0],[3.86*side,1,0],[1.57*side,3.42,0])
   b.face('plain',white,[1.57*side,3.42,0],[3.86*side,1,0],[3.86*side,-.86,0],[1.57*side,-.86,0])
   b.box('plain',trim,1.57*side,-1,0,.22,2.24,.23)
   b.beam('plain',white,[0,5.16,.3],[4.33*side,.48,.3],.24,.32)
  }
 }
 m.box('plain',trim,0,5.07,0,.21,.19,11.6)
 const b=m.at(0,4.05,-2.8)
 b.box('plain',white,0,0,0,2.4,1.56,2.4)
 for(const f of sides)for(const h of sides)b.box('plain',white,f,1.48,h,.24,2.23,.24)
 b.box('plain',white,0,3.66,0,2.5,.32,2.5)
 b.facets('plain',copper,0,3.98,0,1.92,4.64,.053,8)
 b.round('plain',trim,0,8.5,0,.07,1.98)
 b.box('plain',trim,0,9.71,0,1.2,.15,.15)
}

// Helper to tint clapboard walls with authentic damp greenish-brown lake waterline rot & algae stain.
function waterlineTint(_,py){
 if(py>1.25)return 1.0
 const u=max(0,min(1,(py+0.15)/1.40))
 // Damp darkened olive-brown moss/rot stain hugging the water surface, fading up to weathered whitewash.
 return [0.42+0.58*u, 0.48+0.52*u, 0.40+0.60*u]
}

export function steeple(m,far,kit){
 if(far||!kit){steepleFar(m);return}
 const host=new T.Group()
 host.name='Drowned steeple'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()

 // 1. Weathered whitewashed clapboard drowned church nave, open arched gable ends,
 // rose wheel-window, timber arch ribs, cornice trim & belfry tower (1 shadow-casting draw!).
 const wParts=[]
 const clapWhite=0xe2d8c3,trimRed=0x6e3a28,trimDark=0x4f2c1f,mullionCol=0x5e4a38

 // Helper for custom flat quad/triangle walls with clean horizontal clapboard UVs.
 function addWallFace(pts,col,uvS=0.55){
  const pos=[],uvs=[],idx=[]
  for(const [x,y,z] of pts){
   pos.push(x,y,z)
   uvs.push((abs(pts[0][2]-pts[1][2])>0.1?z:x)*uvS, y*uvS)
  }
  for(let k=2;k<pts.length;k++)idx.push(0,k-1,k)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  g.setIndex(idx)
  g.computeVertexNormals()
  addPart(wParts,g,col,waterlineTint)
 }

 // Submerged side nave walls (clapboard siding with waterline stain).
 for(const f of sides){
  const sw=new T.BoxGeometry(0.22,3.12,10.94)
  const suv=sw.attributes.uv
  for(let i=0;i<suv.count;i++)suv.setXY(i,suv.getX(i)*4.5,suv.getY(i)*1.8)
  sw.translate(f*3.84,-0.44,0)
  addPart(wParts,sw,clapWhite,waterlineTint)
 }

 // Front (+Z = 5.43) and rear (-Z = -5.43) open arched clapboard church gable walls!
 for(const f of sides){
  const z=f*5.43,dz=f*0.14
  // Upper gable triangle above the semicircular nave arch.
  for(const side of sides){
   const pA=[-side*2.18,2.68,z],pB=[side*2.18,2.68,z],pC=[0,5.20,z]
   addWallFace(f>0?[pA,pB,pC]:[pB,pA,pC],clapWhite)
   addWallFace(f>0?[pB,pA,pC]:[pA,pB,pC],0xc4bba8) // shaded interior gable face
  }
  // Left & right spandrel cheeks flanking the open boat-passage archway.
  for(const side of sides){
   const quad=[
    [1.57*side,-0.88,z],[3.88*side,-0.88,z],[3.88*side,1.02,z],[1.57*side,3.44,z]
   ]
   addWallFace(side>0?quad:[...quad].reverse(),clapWhite)
   addWallFace(side>0?[...quad].reverse():quad,0xc4bba8)
   // Vertical arched-doorway timber jamb pilasters & bargeboard rake fascia.
   const jamb=new T.BoxGeometry(0.24,2.30,0.28)
   jamb.translate(1.57*side,0.12,z)
   addPart(wParts,jamb,trimRed,waterlineTint)
   addPart(wParts,beamGeo([0,5.20,z+dz],[4.35*side,0.48,z+dz],0.13,0.15,4,{square:true,uvScale:0.6}),clapWhite,waterlineTint)
  }
  // Semicircular wooden arch surround & arched clapboard spandrel infill.
  for(let i=0;i<16;i++){
   const pt=j=>[cos(j*PI/16)*1.57, 1.24+sin(j*PI/16)*1.57, z+f*0.09]
   const a=pt(i),e=pt(i+1)
   addPart(wParts,beamGeo(a,e,0.11,0.11,6,{square:true}),trimRed,waterlineTint)
   addWallFace([e,a,[a[0],3.00,z+f*0.04],[e[0],3.00,z+f*0.04]],clapWhite)
   addWallFace([a,e,[e[0],3.00,z+f*0.04],[a[0],3.00,z+f*0.04]],0xc4bba8)
  }
  // Recessed wheel rose-window frame & 12 timber radial spokes in the upper gable.
  const roseRing=new T.TorusGeometry(0.50,0.068,8,20)
  roseRing.translate(0,3.66,z+f*0.12)
  addPart(wParts,roseRing,trimRed)
  const roseHub=new T.CylinderGeometry(0.09,0.09,0.10,12)
  roseHub.rotateX(PI/2)
  roseHub.translate(0,3.66,z+f*0.12)
  addPart(wParts,roseHub,trimDark)
  for(let i=0;i<12;i++){
   const ra=i*PI/6
   addPart(wParts,beamGeo([0,3.66,z+f*0.12],[0.48*sin(ra),3.66+0.48*cos(ra),z+f*0.12],0.028,0.024,6),mullionCol)
  }
 }

 // Timber roof ridge board.
 const ridge=new T.BoxGeometry(0.24,0.22,11.66)
 ridge.translate(0,5.12,0)
 addPart(wParts,ridge,trimRed)

 // Square whitewashed clapboard belfry base, open corner posts, wooden balustrades & moulded cornice.
 const bZ=-2.80,bY=4.05
 const towerBase=new T.BoxGeometry(2.42,1.58,2.42)
 const tuv=towerBase.attributes.uv
 for(let i=0;i<tuv.count;i++)tuv.setXY(i,tuv.getX(i)*1.4,tuv.getY(i)*1.1)
 towerBase.translate(0,bY+0.78,bZ)
 addPart(wParts,towerBase,clapWhite)
 // Open belfry corner posts & wooden louver railings.
 for(const f of sides){
  for(const h of sides){
   const post=new T.BoxGeometry(0.25,2.24,0.25)
   post.translate(f*1.00,bY+2.58,bZ+h*1.00)
   addPart(wParts,post,clapWhite)
  }
  const railZ=new T.BoxGeometry(2.36,0.16,0.14)
  railZ.translate(0,bY+1.64,bZ+f*1.12)
  addPart(wParts,railZ,trimRed)
  const railX=new T.BoxGeometry(0.14,0.16,2.36)
  railX.translate(f*1.12,bY+1.64,bZ)
  addPart(wParts,railX,trimRed)
 }
 // Stepped moulded belfry cornice capping the bell chamber.
 const cornice=new T.BoxGeometry(2.58,0.30,2.58)
 cornice.translate(0,bY+3.72,bZ)
 addPart(wParts,cornice,clapWhite)
 const corniceTrim=new T.BoxGeometry(2.74,0.12,2.74)
 corniceTrim.translate(0,bY+3.88,bZ)
 addPart(wParts,corniceTrim,trimRed)

 const churchGeo=mergeParts(wParts)
 disposables.push(churchGeo)
 const churchMesh=new T.Mesh(churchGeo,paintMat)
 churchMesh.castShadow=true
 churchMesh.receiveShadow=true
 host.add(churchMesh)

 // 2. Patinated verdigris standing-seam copper roof slopes, octagonal copper steeple spire
 // & weathered wrought-iron church cross (1 draw, sharedMetalMaterial!).
 const mParts=[]
 const copperBody=0x497366,copperRib=0x658e80,crossIron=0x4b3528
 const slopeLen=Math.hypot(4.36,4.72),slopeAng=Math.atan2(4.72,4.36)
 for(const f of sides){
  // Main verdigris standing-seam copper nave roof slope.
  const roof=new T.BoxGeometry(slopeLen,0.18,11.56)
  const ruv=roof.attributes.uv
  for(let i=0;i<ruv.count;i++)ruv.setXY(i,ruv.getX(i)*3.5,ruv.getY(i)*4.5)
  roof.rotateZ(-f*slopeAng)
  roof.translate(f*2.18,2.84,0)
  addPart(mParts,roof,copperBody)
  // 18 raised copper standing-seam batten ribs running down the roof slope.
  for(let i=0;i<18;i++){
   const rz=i*0.64-5.45
   addPart(mParts,beamGeo([f*4.34,0.58,rz],[0,5.26,rz],0.036,0.036,5,{square:true}),copperRib)
  }
 }
 // Octagonal verdigris copper steeple spire + corner seam ribs.
 const spire=new T.ConeGeometry(1.88,4.68,8)
 spire.rotateY(PI/8)
 spire.translate(0,bY+6.26,bZ)
 addPart(mParts,spire,copperBody)
 const finialBall=new T.SphereGeometry(0.18,12,8)
 finialBall.translate(0,bY+8.62,bZ)
 addPart(mParts,finialBall,0xb8964e)
 // Wrought-iron/bronze church steeple cross crowning the spire.
 const crossV=new T.CylinderGeometry(0.055,0.070,1.98,10)
 crossV.translate(0,bY+9.54,bZ)
 addPart(mParts,crossV,crossIron)
 const crossH=new T.BoxGeometry(1.22,0.14,0.14)
 crossH.translate(0,bY+9.82,bZ)
 addPart(mParts,crossH,crossIron)

 const copperGeo=mergeParts(mParts)
 disposables.push(copperGeo)
 const copperMesh=new T.Mesh(copperGeo,metalMat)
 copperMesh.castShadow=false
 copperMesh.receiveShadow=true
 host.add(copperMesh)

 // 3. Moving swinging cast-bronze belfry bell (replaces old Mason bell part!).
 const bell=new T.Group()
 bell.position.set(0,bY+3.64,bZ)
 const bParts=[]
 const yoke=new T.BoxGeometry(1.36,0.22,0.22)
 yoke.translate(0,-0.08,0)
 addPart(bParts,yoke,0x3a2a1e)
 addCastBellParts(bParts,{
  scale:0.92,
  yTop:-0.18,
  bodyHex:0x7e7246,
  rimHex:0xbfa056,
  innerHex:0x2b2416,
  crack:false
 })
 addPart(bParts,beamGeo([0,-0.40,0],[0,-1.68,0],0.032,0.038,8),0x302e2d)
 const clapper=new T.SphereGeometry(0.12,10,8)
 clapper.translate(0,-1.72,0)
 addPart(bParts,clapper,0x423e3b)
 const bellGeo=mergeParts(bParts)
 disposables.push(bellGeo)
 const bellMesh=new T.Mesh(bellGeo,metalMat)
 bellMesh.castShadow=false
 bellMesh.receiveShadow=true
 bell.add(bellMesh)
 host.add(bell)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })

 kit.turn=({g})=>{
  bell.rotation.z=0.18*sin(g.w.time*1.86)+0.043*sin(g.w.time*3.42)
 }
}
