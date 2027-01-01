// The Fallen Pine & Two-Player Crosscut "Misery Whip" Saw.
// A wind-thrown eastern white pine blocking the granite bush road: organic furrowed
// grey-brown pine bark with lichen, short gnarled broken branch stubs with pale snapped
// wood, an honest notched fresh-wood kerf showing pale heartwood rings, granular spilled
// golden pine sawdust & shavings, a six-foot toothed steel crosscut saw, and a clean
// split roll uncovering the brass survey stake underneath.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedMetalMaterial,sharedPaintedWoodMaterial,sharedTimberMaterial
} from './stopArt.js'
import {sawPos} from '../../shared/pair.js'

const {PI,sin,cos,abs,min,max}=Math

let _barkTex=null,_barkBump=null,_heartTex=null,_dustTex=null,_dustAlpha=null

function hash2(x,y){
 const n=sin(x*127.1+y*311.7)*43758.5453
 return n-Math.floor(n)
}

// Procedural furrowed eastern white pine bark albedo + bump maps (WebGPU-safe CanvasTexture).
// Wavy longitudinal ridges, flaky irregular bark scales, warm inner-bark crevices, and subtle lichen.
function getPineBarkTextures(){
 if(_barkTex)return {map:_barkTex,bump:_barkBump}
 const W=512,H=512
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 const bc=document.createElement('canvas');bc.width=W;bc.height=H
 const bg=bc.getContext('2d')

 // Deep inner-bark umber-cinnamon base (visible inside deep fissures)
 g.fillStyle='#3b2b21';g.fillRect(0,0,W,H)
 bg.fillStyle='#141414';bg.fillRect(0,0,W,H)

 // Soft warm reddish-brown inner bark streaks along fissure walls
 for(let i=0;i<90;i++){
  const x=hash2(i,3)*W,w=3+hash2(i,4)*9
  g.fillStyle=`rgba(${82+Math.round(hash2(i,5)*26)},${52+Math.round(hash2(i,6)*18)},${36+Math.round(hash2(i,7)*14)},0.45)`
  g.beginPath()
  g.moveTo(x,0)
  for(let y=32;y<=H;y+=32)g.lineTo(x+sin(y*.025+i)*8+(hash2(i,y*.04)-.5)*5,y)
  g.lineTo(x+w,H)
  for(let y=H;y>=0;y-=32)g.lineTo(x+w+sin(y*.025+i)*8+(hash2(i+1,y*.04)-.5)*5,y)
  g.closePath();g.fill()
 }

 // Layered organic longitudinal pine-bark ridges (irregular tapered strips, NO brick grid!)
 for(let i=0;i<240;i++){
  const cx=hash2(i,11)*W
  const cy=hash2(i,12)*H
  const rw=7+hash2(i,13)*19
  const rh=46+hash2(i,14)*130
  const shade=hash2(i,15)
  // Weathered silvery-grey-brown eastern white pine outer bark plates
  const r=Math.round(78+shade*44+(hash2(i,16)-.5)*14)
  const gr=Math.round(69+shade*38+(hash2(i,17)-.5)*12)
  const b=Math.round(60+shade*32+(hash2(i,18)-.5)*10)
  const bv=Math.round(125+shade*105)
  const drawStrip=(ox,oy)=>{
   g.fillStyle=`rgba(${r},${gr},${b},0.82)`
   bg.fillStyle=`rgba(${bv},${bv},${bv},0.78)`
   const pts=[]
   const steps=6
   for(let k=0;k<=steps;k++){
    const t=k/steps
    const y=oy+t*rh
    const pinch=sin(t*PI)
    const sway=sin(t*PI*1.5+i)*4.5
    const hw=rw*.5*(.35+.65*pinch)*(0.82+hash2(i+k,19)*.36)
    pts.push([ox+sway-hw,ox+sway+hw,y])
   }
   for(const ctx of [g,bg]){
    ctx.beginPath()
    ctx.moveTo(pts[0][0],pts[0][2])
    for(let k=1;k<=steps;k++)ctx.lineTo(pts[k][0],pts[k][2])
    for(let k=steps;k>=0;k--)ctx.lineTo(pts[k][1],pts[k][2])
    ctx.closePath();ctx.fill()
   }
   // Subtle weathered grey ridge highlight along one edge of the flake
   g.strokeStyle=`rgba(${min(255,r+26)},${min(255,gr+24)},${min(255,b+20)},0.30)`
   g.lineWidth=1.4
   g.beginPath()
   g.moveTo(pts[1][0]+2,pts[1][2])
   for(let k=2;k<steps;k++)g.lineTo(pts[k][0]+2,pts[k][2])
   g.stroke()
  }
  // Wrap seamlessly across canvas edges
  for(const ox of [cx,cx-W,cx+W]){
   if(ox+rw<-10||ox-rw>W+10)continue
   for(const oy of [cy,cy-H]){
    if(oy+rh<0||oy>H)continue
    drawStrip(ox,oy)
   }
  }
 }

 // Irregular wavy dark longitudinal fissures cutting between the bark plates
 for(let i=0;i<54;i++){
  const fx=hash2(i,41)*W
  const lw=1.2+hash2(i,42)*2.8
  g.strokeStyle='rgba(26,18,13,0.72)'
  g.lineWidth=lw
  bg.strokeStyle='#060606'
  bg.lineWidth=lw+1.6
  for(const ox of [fx,fx-W,fx+W]){
   if(ox<-24||ox>W+24)continue
   g.beginPath();bg.beginPath()
   let curX=ox
   g.moveTo(curX,0);bg.moveTo(curX,0)
   for(let y=24;y<=H;y+=24){
    curX=ox+sin(y*.02+i*1.7)*7+(hash2(i,y*.06)-.5)*5
    g.lineTo(curX,y);bg.lineTo(curX,y)
   }
   g.stroke();bg.stroke()
  }
 }

 // Fine fibrous bark grain micro-streaks for tactile close-up realism
 for(let i=0;i<900;i++){
  const x=hash2(i,61)*W,y=hash2(i,62)*H
  const len=8+hash2(i,63)*24
  const bright=hash2(i,64)>.45
  g.fillStyle=bright?'rgba(155,144,130,0.18)':'rgba(24,17,12,0.26)'
  g.fillRect(x,y,1.3,len)
 }

 // Soft feathered pale sage-grey northern pine lichen & olive moss patches
 for(let i=0;i<28;i++){
  const lx=hash2(i,71)*W,ly=hash2(i,72)*H
  const lr=8+hash2(i,73)*16
  const grad=g.createRadialGradient(lx,ly,1,lx,ly,lr)
  if(i%3===0){
   grad.addColorStop(0,'rgba(152,166,138,0.34)')
   grad.addColorStop(1,'rgba(152,166,138,0)')
  }else{
   grad.addColorStop(0,'rgba(92,108,72,0.26)')
   grad.addColorStop(1,'rgba(92,108,72,0)')
  }
  g.fillStyle=grad
  g.beginPath();g.arc(lx,ly,lr,0,PI*2);g.fill()
 }

 // Subtle pale resin pitch tears
 for(let i=0;i<14;i++){
  const px=hash2(i,91)*W,py=hash2(i,92)*H
  g.fillStyle='rgba(222,202,160,0.22)'
  g.beginPath();g.ellipse(px,py,1.6,9+hash2(i,93)*14,0,0,PI*2);g.fill()
 }

 _barkTex=new T.CanvasTexture(c)
 _barkTex.wrapS=_barkTex.wrapT=T.RepeatWrapping
 _barkTex.colorSpace=T.SRGBColorSpace

 _barkBump=new T.CanvasTexture(bc)
 _barkBump.wrapS=_barkBump.wrapT=T.RepeatWrapping
 return {map:_barkTex,bump:_barkBump}
}

// Procedural pale fresh-cut white pine growth rings + radial saw striations.
function getHeartwoodTexture(){
 if(_heartTex)return _heartTex
 const S=256
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 const cx=S/2,cy=S/2
 const grad=g.createRadialGradient(cx,cy,6,cx,cy,S*.5)
 grad.addColorStop(0,'#cf9f60')
 grad.addColorStop(0.42,'#e0ba7c')
 grad.addColorStop(0.76,'#f3e0b5')
 grad.addColorStop(0.94,'#f8eaca')
 grad.addColorStop(1,'#533f2e')
 g.fillStyle=grad;g.fillRect(0,0,S,S)
 // Concentric growth rings with natural wobble
 for(let r=9;r<S*.48;r+=5.2){
  g.strokeStyle=r<S*.28?'rgba(146,94,44,0.40)':'rgba(174,128,70,0.32)'
  g.lineWidth=1.0+(r%10<4?.5:0)
  g.beginPath()
  for(let a=0;a<=PI*2+.1;a+=.2){
   const wobble=sin(a*3+r*.08)*2.0+cos(a*5-r*.05)*1.1
   const px=cx+(r+wobble)*cos(a),py=cy+(r+wobble)*sin(a)
   if(a===0)g.moveTo(px,py);else g.lineTo(px,py)
  }
  g.stroke()
 }
 // Fine crosscut saw striations
 g.strokeStyle='rgba(155,118,68,0.20)'
 g.lineWidth=1
 for(let y=0;y<S;y+=4.5){
  g.beginPath();g.moveTo(0,y);g.lineTo(S,y+(hash2(y,3)-.5)*2.5);g.stroke()
 }
 _heartTex=new T.CanvasTexture(c)
 _heartTex.colorSpace=T.SRGBColorSpace
 return _heartTex
}

// Granular pine sawdust + wood-shaving texture with soft radial alpha edge (zero plastic blobs!).
function getSawdustTextures(){
 if(_dustTex)return {map:_dustTex,alpha:_dustAlpha}
 const S=512
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 const ac=document.createElement('canvas');ac.width=S;ac.height=S
 const ag=ac.getContext('2d')

 // Base warm fresh pine sawdust colour
 g.fillStyle='#dfc080';g.fillRect(0,0,S,S)
 // Thousands of individual pale pine sawdust grains, amber flakes & bark crumbs
 for(let i=0;i<7500;i++){
  const x=hash2(i,21)*S,y=hash2(i,22)*S
  const sz=1.2+hash2(i,23)*3.4
  const pick=hash2(i,24)
  if(pick<.42)g.fillStyle='#f4e0a8'
  else if(pick<.74)g.fillStyle='#d8b26c'
  else if(pick<.92)g.fillStyle='#c49552'
  else g.fillStyle='#6d5238' // tiny dark pine-bark crumb mixed in
  g.save()
  g.translate(x,y);g.rotate(hash2(i,25)*PI)
  g.fillRect(-sz*.6,-sz*.28,sz*1.2,sz*.56)
  g.restore()
 }
 // Soft granular alpha mask so edges feather naturally into soil & grass
 ag.fillStyle='#000';ag.fillRect(0,0,S,S)
 const cx=S/2,cy=S/2
 const rg=ag.createRadialGradient(cx,cy,S*.14,cx,cy,S*.49)
 rg.addColorStop(0,'rgba(255,255,255,1)')
 rg.addColorStop(0.55,'rgba(255,255,255,0.92)')
 rg.addColorStop(0.80,'rgba(255,255,255,0.38)')
 rg.addColorStop(1,'rgba(255,255,255,0)')
 ag.fillStyle=rg;ag.fillRect(0,0,S,S)
 // Break up the outer alpha rim with scattered sawdust grains
 for(let i=0;i<900;i++){
  const ang=hash2(i,31)*PI*2
  const rad=S*(.32+hash2(i,32)*.17)
  const gx=cx+cos(ang)*rad,gy=cy+sin(ang)*rad
  const r=1.5+hash2(i,33)*4.2
  ag.fillStyle=`rgba(255,255,255,${0.25+hash2(i,34)*0.65})`
  ag.beginPath();ag.arc(gx,gy,r,0,PI*2);ag.fill()
 }

 _dustTex=new T.CanvasTexture(c)
 _dustTex.colorSpace=T.SRGBColorSpace
 _dustAlpha=new T.CanvasTexture(ac)
 return {map:_dustTex,alpha:_dustAlpha}
}

// Organic sculpted bark cylinder with longitudinal furrows, slight crook, and butt flare.
function makeSculptedTrunk(zStart,zEnd,rStart,rEnd,flareButt){
 const len=abs(zEnd-zStart),midZ=(zStart+zEnd)/2
 const geo=new T.CylinderGeometry(rEnd,rStart,len,28,22,true)
 geo.rotateX(PI/2)
 const pos=geo.attributes.position
 const uv=geo.attributes.uv
 for(let i=0;i<pos.count;i++){
  let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const wz=z+midZ
  const ang=Math.atan2(y,x)
  const rad=Math.hypot(x,y)||1
  // Longitudinal bark furrow fluting + subtle natural knots
  const furrow=sin(ang*11+wz*.85)*.016+sin(ang*21-wz*1.4)*.009+cos(ang*6+wz*.5)*.014
  const knot=sin(ang*4+wz*2.1)*sin(wz*1.3)*.012
  // Slight natural tree crook & root-flare swell near the butt end
  const u=max(0,min(1,(wz-zStart)/(zEnd-zStart||1)))
  const flare=flareButt?Math.pow(max(0,1-u*3.2),2.2)*(.15+.08*sin(ang*5+1.1)):0
  const nr=rad+furrow+knot+flare
  const crookY=sin(wz*.40)*.030
  const crookX=cos(wz*.33)*.026
  pos.setXYZ(i,(x/rad)*nr+crookX,(y/rad)*nr+crookY,wz)
  // Proportional bark UV along circumference and length (natural scale, zero tiling look)
  uv.setXY(i,(ang+PI)/(2*PI)*2.4,(wz-zStart)*.52)
 }
 geo.computeVertexNormals()
 return geo
}

// Add a natural short-to-medium broken pine branch stub: bark collar, crooked wood, flush pale snap-face + slim splinter.
function addBrokenStub(barkParts,heartParts,origin,tip,rBase,rTip){
 const [ox,oy,oz]=origin,[tx,ty,tz]=tip
 // Swollen bark collar knot where branch joins trunk
 const collar=new T.SphereGeometry(rBase*1.38,8,6)
 collar.scale(1.12,1.0,1.22)
 collar.translate(ox,oy,oz)
 addPart(barkParts,collar,0xc2b9ae)
 // Crooked two-segment bark stub
 const mid=[ox+(tx-ox)*.52,oy+(ty-oy)*.52+.02,oz+(tz-oz)*.52]
 const seg1=beamGeo(origin,mid,rBase,rBase*.78,7)
 const seg2=beamGeo(mid,tip,rBase*.78,rTip,6)
 if(seg1)addPart(barkParts,seg1,0xcac1b6)
 if(seg2)addPart(barkParts,seg2,0xbcb3a7)
 // Flush pale broken heartwood cross-section + one modest jagged wood splinter (no oversized yellow cones!)
 const dx=tx-mid[0],dy=ty-mid[1],dz=tz-mid[2],L=Math.hypot(dx,dy,dz)||1
 const ux=dx/L,uy=dy/L,uz=dz/L
 const cap=beamGeo([tx-ux*.01,ty-uy*.01,tz-uz*.01],[tx+ux*.022,ty+uy*.022,tz+uz*.022],rTip*.88,rTip*.78,6)
 if(cap)addPart(heartParts,cap,0xe8d2a0)
 const spl=beamGeo([tx+uy*.012,ty-ux*.012,tz],[tx+ux*.065+uy*.018,ty+uy*.065-ux*.018,tz+uz*.065],rTip*.34,.005,4)
 if(spl)addPart(heartParts,spl,0xdfc288)
}

// Build one log half: sculpted pine bark, varied broken branch stubs, honest pale fresh-cut face & scarf notch.
function buildLogHalf(barkParts,heartParts,needleParts,zStart,zEnd,rStart,rEnd,cutAtStart,stubs,foliage){
 const trunk=makeSculptedTrunk(zStart,zEnd,rStart,rEnd,!cutAtStart)
 addPart(barkParts,trunk,0xe2dad0)

 // Fresh pale creamy-pine cut face right at the kerf (radial heartwood + sapwood disc)
 const rCut=cutAtStart?rStart:rEnd
 const zCut=cutAtStart?zStart:zEnd
 const dir=cutAtStart?1:-1
 const face=new T.CylinderGeometry(rCut*.97,rCut*.97,.024,24)
 face.rotateX(PI/2)
 face.translate(0,0,zCut+dir*.012)
 addPart(heartParts,face,0xfff4d8)

 // Chamfered fresh axe-scarf bevel on the top lip of the cut (shows pale fresh wood cleanly recessed from the bark!)
 const scarf=new T.CylinderGeometry(rCut*.92,rCut*.99,.075,22,1,true,-PI*.42,PI*.84)
 scarf.rotateZ(PI/2);scarf.rotateX(PI/2)
 scarf.translate(0,.01,zCut+dir*.036)
 addPart(heartParts,scarf,0xf3dfa8)

 // Opposite weathered end cap
 const rFar=cutAtStart?rEnd:rStart
 const zFar=cutAtStart?zEnd:zStart
 const endCap=new T.CylinderGeometry(rFar*.94,rFar*.94,.05,14)
 endCap.rotateX(PI/2)
 endCap.translate(0,0,zFar)
 addPart(heartParts,endCap,0x9c825c)

 // Broken branch stubs with swollen collars & recessed pale snap-faces
 for(const st of stubs){
  addBrokenStub(barkParts,heartParts,st[0],st[1],st[2],st[3])
 }
 // Sparse feathery olive-green white-pine needle tufts clinging to crown boughs
 for(const [nx,ny,nz,nr] of foliage||[]){
  for(let k=0;k<3;k++){
   const puff=new T.DodecahedronGeometry(nr*(.70+k*.15),0)
   puff.scale(1.45,.48,1.20)
   puff.rotateY(k*1.1);puff.rotateZ((k-1)*.22)
   puff.translate(nx+(k-1)*nr*.45,ny+k*nr*.20,nz+(k-1)*nr*.28)
   addPart(needleParts,puff,k%2?0x455a32:0x52683b)
  }
 }
}

// Build a natural vertex-roughened granular sawdust pile + feathered ground scatter apron.
function makeGranularSawdust(side,dustMat,chipMat){
 const grp=new T.Group()
 // 1. Soft rough conical sawdust drift sloping naturally down to soil
 const mound=new T.ConeGeometry(.44,.22,22,5)
 const pos=mound.attributes.position
 const uv=mound.attributes.uv
 for(let i=0;i<pos.count;i++){
  let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const r=Math.hypot(x,z)
  const ang=Math.atan2(z,x)
  // Asymmetric spilled drift leaning outward from the kerf + organic micro-lumps
  const stretchX=1.0+side*.28*cos(ang)
  const stretchZ=.88+.18*sin(ang*2+side)
  const lump=sin(ang*5+r*14)*.018+cos(ang*9-r*20)*.012
  const ny=max(-.10,y+lump*(1-r/.5))
  const nx=x*stretchX+side*.06*(1-(y+.11)/.22)
  const nz=z*stretchZ
  pos.setXYZ(i,nx,ny+.11,nz)
  uv.setXY(i,.5+nx*.85,.5+nz*.85)
 }
 mound.computeVertexNormals()
 const moundMesh=new T.Mesh(mound,dustMat)
 moundMesh.receiveShadow=true
 grp.add(moundMesh)

 // 2. Feathered ground scatter apron blending sawdust grains out into the grass & earth
 const apron=new T.PlaneGeometry(1.15,1.05,8,8)
 apron.rotateX(-PI/2)
 const apos=apron.attributes.position
 for(let i=0;i<apos.count;i++){
  const ax=apos.getX(i),az=apos.getZ(i)
  apos.setY(i,.012+max(0,.035-Math.hypot(ax,az)*.05))
 }
 apron.computeVertexNormals()
 const apronMesh=new T.Mesh(apron,dustMat)
 apronMesh.position.set(side*.12,0,0)
 apronMesh.receiveShadow=true
 grp.add(apronMesh)

 // 3. Scattered pale wood curls & coarse shavings resting around the base of the drift
 const chipParts=[]
 for(let i=0;i<36;i++){
  const a=hash2(i+side*19,81)*PI*2
  const rad=.14+hash2(i+side*19,82)*.46
  const cx=side*.08+cos(a)*rad,cz=sin(a)*rad*.85
  const cy=max(.016,.14*(1-min(1,rad/.42))+.008)
  const cw=.018+hash2(i,83)*.024,cl=.032+hash2(i,84)*.038
  const g=new T.BoxGeometry(cw,.007,cl)
  g.rotateY(hash2(i,85)*PI);g.rotateX((hash2(i,86)-.5)*.4)
  g.translate(cx,cy,cz)
  addPart(chipParts,g,i%3===0?0xf6e4b4:i%3===1?0xe2c07a:0xd2a962)
 }
 const chipsGeo=mergeParts(chipParts)
 const chipsMesh=new T.Mesh(chipsGeo,chipMat)
 grp.add(chipsMesh)
 return {group:grp,geos:[mound,apron,chipsGeo]}
}

export function fallenPineSaw(m,far,kit){
 const s=kit?.site
 const baseY=kit?.ground?kit.ground(0,0):0
 if(far){
  m.beam('plain',0x5f554a,[0,.48,-5],[0,.42,5],.48)
  m.box('plain',0x8d959c,0,.95,0,2.1,.14,.04)
  return
 }

 const host=new T.Group()
 host.name='Fallen Pine Crosscut Saw'
 kit.root.add(host)

 const disposables=[]
 const {map:barkMap,bump:barkBump}=getPineBarkTextures()
 const heartMap=getHeartwoodTexture()
 const {map:dustMap,alpha:dustAlpha}=getSawdustTextures()

 const barkMat=new T.MeshStandardMaterial({
  map:barkMap,bumpMap:barkBump,bumpScale:.075,
  vertexColors:true,roughness:.95,metalness:0,name:'pine-saw-bark'
 })
 const heartMat=new T.MeshStandardMaterial({
  map:heartMap,vertexColors:true,roughness:.76,metalness:0,name:'pine-saw-heart'
 })
 const needleMat=new T.MeshStandardMaterial({
  vertexColors:true,roughness:.9,metalness:0,name:'pine-saw-needles'
 })
 const dustMat=new T.MeshStandardMaterial({
  map:dustMap,alphaMap:dustAlpha,transparent:true,depthWrite:false,
  roughness:.98,metalness:0,name:'pine-saw-dust'
 })
 const dustChipMat=new T.MeshStandardMaterial({
  vertexColors:true,roughness:.92,metalness:0,name:'pine-saw-shavings'
 })
 const handleWoodMat=sharedTimberMaterial({roughness:.72,name:'pine-saw-handles'})
 const metalMat=sharedMetalMaterial({metalness:.72,roughness:.32,name:'pine-saw-steel'})
 const paintMat=sharedPaintedWoodMaterial({roughness:.78,name:'pine-saw-paint'})
 disposables.push(barkMat,heartMat,needleMat,dustMat,dustChipMat)

 // 1. Static butt half of the fallen white pine (z = -5.2 to -0.055) + upturned roots & short gnarled stubs.
 const southBark=[],southHeart=[],southNeedles=[]
 buildLogHalf(southBark,southHeart,southNeedles,-5.2,-.055,.60,.50,false,[
  [[.45,.15,-1.55],[.76,.26,-1.44],.085,.046],
  [[-.44,.24,-2.45],[-.82,.44,-2.28],.095,.050],
  [[.32,.38,-3.55],[.58,.68,-3.42],.082,.042],
  [[-.40,.14,-4.25],[-.78,.28,-4.45],.095,.052]
 ],[])
 // Upturned gnarled root spurs at z = -5.2
 for(let i=0;i<7;i++){
  const a=i*2*PI/7+.25
  const rOut=1.05+(i%3)*.30
  const mid=[rOut*.5*cos(a),.18+rOut*.40*sin(a),-5.40]
  const end=[rOut*cos(a),.24+rOut*.68*sin(a),-5.72-(i%3)*.20]
  const r1=beamGeo([0,.10,-5.05],mid,.15,.095,6)
  const r2=beamGeo(mid,end,.095,.036,5)
  if(r1)addPart(southBark,r1,0xc0b6aa)
  if(r2)addPart(southBark,r2,0xaea498)
 }
 // Two sturdy hemlock skids wedging the trunk on the granite bush road
 for(const sz of [-2.45,-1.05]){
  const skid=new T.BoxGeometry(1.55,.15,.22)
  skid.translate(0,-.43,sz)
  addPart(southBark,skid,0x9e8972)
 }
 const southBarkGeo=mergeParts(southBark),southHeartGeo=mergeParts(southHeart)
 disposables.push(southBarkGeo,southHeartGeo)
 const southGroup=new T.Group()
 southGroup.position.set(0,baseY+.52,0)
 const sbMesh=new T.Mesh(southBarkGeo,barkMat),shMesh=new T.Mesh(southHeartGeo,heartMat)
 sbMesh.castShadow=sbMesh.receiveShadow=shMesh.receiveShadow=true
 southGroup.add(sbMesh,shMesh)
 host.add(southGroup)

 // 2. Mobile crown half of the fallen white pine (z = +0.055 to +5.1); rolls aside when cut through!
 const northBark=[],northHeart=[],northNeedles=[]
 buildLogHalf(northBark,northHeart,northNeedles,.055,5.1,.50,.35,true,[
  [[-.44,.16,1.25],[-.74,.30,1.40],.082,.044],
  [[.41,.24,2.15],[.78,.46,2.38],.088,.046],
  [[.32,.26,3.45],[1.12,.52,4.18],.090,.042],
  [[-.32,.18,3.85],[-1.18,.42,4.62],.086,.040],
  [[.14,.30,4.35],[.62,.78,5.28],.075,.034]
 ],[
  [1.10,.54,4.20,.36],[-1.16,.44,4.64,.38],[.64,.78,5.30,.34]
 ])
 const northBarkGeo=mergeParts(northBark),northHeartGeo=mergeParts(northHeart),northNeedleGeo=mergeParts(northNeedles)
 disposables.push(northBarkGeo,northHeartGeo,northNeedleGeo)
 const northGroup=new T.Group()
 northGroup.position.set(0,baseY+.52,0)
 const nbMesh=new T.Mesh(northBarkGeo,barkMat),nhMesh=new T.Mesh(northHeartGeo,heartMat),nnMesh=new T.Mesh(northNeedleGeo,needleMat)
 nbMesh.castShadow=nbMesh.receiveShadow=nhMesh.receiveShadow=nnMesh.castShadow=true
 northGroup.add(nbMesh,nhMesh,nnMesh)
 host.add(northGroup)

 // 2b. Recessed pale inner kerf-core cylinder connecting the two halves inside the saw slot (shrinks as saw cuts down!)
 const kerfCoreGeo=new T.CylinderGeometry(.465,.465,.11,22)
 kerfCoreGeo.rotateX(PI/2)
 const kerfCoreMat=new T.MeshStandardMaterial({map:heartMap,color:0xe8cf96,roughness:.88,metalness:0})
 disposables.push(kerfCoreGeo,kerfCoreMat)
 const kerfCore=new T.Mesh(kerfCoreGeo,kerfCoreMat)
 kerfCore.position.set(0,baseY+.44,0)
 host.add(kerfCore)

 // 3. Unearthed Surveyor's Brass-Capped Road Stake & Steel Splitting Wedge beneath the log at (0, 0.38)!
 const stakeMetal=[],stakeWood=[]
 const post=new T.BoxGeometry(.16,.62,.16)
 post.translate(0,.31,.38)
 addPart(stakeWood,post,0x9a7148)
 const brassCap=new T.CylinderGeometry(.095,.105,.07,10)
 brassCap.translate(0,.64,.38)
 addPart(stakeMetal,brassCap,0xd4a442)
 const wedge=new T.ConeGeometry(.09,.24,4)
 wedge.rotateZ(PI/2);wedge.translate(.36,.08,.48)
 addPart(stakeMetal,wedge,0x545b63)
 const stakeMGeo=mergeParts(stakeMetal),stakeWGeo=mergeParts(stakeWood)
 disposables.push(stakeMGeo,stakeWGeo)
 const stakeGroup=new T.Group()
 stakeGroup.position.set(0,baseY,0)
 stakeGroup.add(new T.Mesh(stakeWGeo,handleWoodMat),new T.Mesh(stakeMGeo,metalMat))
 stakeGroup.visible=false
 host.add(stakeGroup)

 // 4. Granular pine sawdust drifts + feathered scatter aprons + spilled wood shavings on both sides of the kerf!
 const dL=makeGranularSawdust(-1,dustMat,dustChipMat)
 const dR=makeGranularSawdust(1,dustMat,dustChipMat)
 disposables.push(...dL.geos,...dR.geos)
 const dustL=dL.group,dustR=dR.group
 dustL.position.set(-.58,baseY+.005,0)
 dustR.position.set(.58,baseY+.005,0)
 host.add(dustL,dustR)

 // 5. Sleek Two-Man 2.2 m Steel Crosscut "Misery Whip" Saw (thin curved belly, upright handle at each end)
 const sawGroup=new T.Group()
 sawGroup.position.set(0,baseY+.98,0)
 host.add(sawGroup)
 const bladeParts=[],handleParts=[],paintParts=[]
 // Thin crescent-bellied flexible steel blade (2.16 m tip-to-tip, 0.005 m thin gauge, tapering toward each handle)
 const bladeSegs=18,halfSpan=1.08
 for(let i=0;i<bladeSegs;i++){
  const t0=(i/bladeSegs)*2-1,t1=((i+1)/bladeSegs)*2-1,tm=(t0+t1)*.5
  const segW=(2*halfSpan)/bladeSegs+.004
  // Sleek tapered back + gently curved belly (0.092 m center, 0.048 m at handles)
  const hMid=.048+.044*(1-tm*tm)
  const yCenter=.022-.018*(1-tm*tm)
  const seg=new T.BoxGeometry(segW,hMid,.0055)
  seg.translate(tm*halfSpan,yCenter,0)
  addPart(bladeParts,seg,0xb8c2ca)
 }
 // Fine lance-and-raker crosscut teeth following the curved lower belly edge
 for(let i=-16;i<=16;i++){
  const u=i/16,tx=u*.96
  const yBot=(.022-.018*(1-u*u))-(.048+.044*(1-u*u))*.5
  const isRaker=(i%4===0)
  const tooth=new T.ConeGeometry(isRaker?.011:.014,isRaker?.026:.034,3)
  tooth.rotateX(PI);tooth.translate(tx,yBot-(isRaker?.011:.015),0)
  addPart(bladeParts,tooth,0xd2dae2)
 }
 // Compact iron loop-clamps + slender turned beechwood upright handles at each extreme end (x = +-1.08 m)
 for(const fx of [-1,1]){
  const hx=fx*1.08
  const clamp=new T.BoxGeometry(.055,.042,.020)
  clamp.translate(hx,.022,0)
  addPart(bladeParts,clamp,0x3a4046)
  const ferrule=new T.CylinderGeometry(.016,.019,.055,8)
  ferrule.translate(hx,.060,0)
  addPart(bladeParts,ferrule,0x454b52)
  const grip=new T.CylinderGeometry(.017,.021,.28,10)
  grip.translate(hx,.22,0)
  addPart(handleParts,grip,0xc69458)
  const knob=new T.SphereGeometry(.023,8,6)
  knob.translate(hx,.365,0)
  addPart(paintParts,knob,0x8f2e22)
 }
 const bladeGeo=mergeParts(bladeParts),handleGeo=mergeParts(handleParts),sPaintGeo=mergeParts(paintParts)
 disposables.push(bladeGeo,handleGeo,sPaintGeo)
 const bladeM=new T.Mesh(bladeGeo,metalMat)
 const handleM=new T.Mesh(handleGeo,handleWoodMat)
 const paintM=new T.Mesh(sPaintGeo,paintMat)
 bladeM.castShadow=handleM.castShadow=true
 sawGroup.add(bladeM,handleM,paintM)

 // 6. Bursting golden sawdust spray particles (28 pale wood-chip specs spraying out of the kerf on each pull!).
 const CHIP_N=28
 const chipGeo=new T.BoxGeometry(.026,.014,.024)
 const chipMat=new T.MeshBasicMaterial({color:0xf6dfa0})
 const chips=new T.InstancedMesh(chipGeo,chipMat,CHIP_N)
 chips.frustumCulled=false
 host.add(chips)
 disposables.push(chipGeo,chipMat)
 const dummy=new T.Object3D(),zero=new T.Matrix4().makeScale(0,0,0)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })

 let burstAt=-99,burstDir=1,lastSawX=0
 kit.turn=({g,state})=>{
  const t=g.w.time,st=state?.state?.[s.id+'.saw']
  const pos=sawPos(st,t)
  if(abs(pos.x-lastSawX)>.10){
   burstAt=t
   burstDir=pos.x>lastSawX?1:-1
   lastSawX=pos.x
  }
  const splitK=pos.split?min(1,max(0,(t-(st?.splitAt??t))/.85)):0
  const ease=splitK*splitK*(3-2*splitK)
  northGroup.position.set(ease*1.28,baseY+.52-ease*.06,ease*.28)
  northGroup.rotation.set(0,ease*.24,-ease*1.32)
  // Inner kerf wood drops as the saw cuts deeper, disappearing when split
  kerfCore.visible=!pos.split&&pos.c<.96
  const remain=max(.08,1-pos.c*.92)
  kerfCore.scale.set(1,remain,1)
  kerfCore.position.set(0,baseY+.52-(1-remain)*.46,0)
  sawGroup.visible=!pos.split||ease<.25
  sawGroup.position.set(pos.x,baseY+.96-pos.c*.82,0)
  stakeGroup.visible=ease>.35
  // Granular golden sawdust drifts swell as the cut deepens
  const dScale=.68+pos.c*.68
  dustL.scale.set(dScale,dScale,dScale)
  dustR.scale.set(dScale,dScale,dScale)
  // Animate flying pine sawdust chips for 0.60 s after each pull stroke
  const age=t-burstAt
  for(let i=0;i<CHIP_N;i++){
   if(age<0||age>.60||pos.split){
    chips.setMatrixAt(i,zero)
    continue
   }
   const frac=age/.60
   const side=i%3===0?-burstDir:burstDir
   const spread=((i*17)%11)/11-.5
   const spd=1.15+(i%5)*.26
   const x=side*(.48+spd*age)
   const y=baseY+.94-pos.c*.78+(.48+(i%4)*.12)*age-2.4*age*age
   const z=spread*.45
   const sc=(1-frac*.75)*(.75+(i%3)*.25)
   dummy.position.set(x,max(baseY+.02,y),z)
   dummy.rotation.set(age*8+i,age*6+i,0)
   dummy.scale.set(sc,sc,sc)
   dummy.updateMatrix()
   chips.setMatrixAt(i,dummy.matrix)
  }
  chips.instanceMatrix.needsUpdate=true
 }
}
