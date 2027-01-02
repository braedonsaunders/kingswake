import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {strips,tube} from './woodlandTrees.js'
import {barkMoss as moss} from './webgpu/places.js'
import {worked} from './webgpu/lightPlain.js'
import {field,nearbyGrove} from '../shared/grove.js'
import {SPAN,rng,plot,talus,fall,breaks,heelDepth,eachShelf,thrown,lies} from '../shared/forestThings.js'
import {narrows} from '../shared/rockPlanes.js'
import {cliffFaces} from './cliffMesh.js'
import {bankStone} from './webgpu/landGround.js'
import {weathered,bankBlocks} from './wildRocks.js'
import {snowOn} from './seasonView.js'
import {skin,scale} from './surfaces.js'

const {floor,sin,cos,min,max,abs,hypot}=Math
const Y=new T.Vector3(0,1,0)

// Ribbed bark log along Y in [-0.5, 0.5] so orientation matches any ground slope.
function makeLogGeo(detail){
 const g=new T.CylinderGeometry(.82,1.06,1,9,4,false)
 const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,c=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x)
  const rib=1+.08*sin(a*5+y*4)+.05*cos(a*3-y*7)
  // The broken end recedes in strips where the fibre tore away.
  const split=y>.48?(.028*sin(a*4)+.021*sin(a*7))*hypot(x,z):0
  p.setXYZ(i,x*rib,y+split,z*rib)
  u.setXY(i,u.getX(i)*1.2,u.getY(i)*2.4)
  const end=abs(n.getY(i))>.95
  const v=.68+.22*sin(a*3+y*9)
  if(end){c[3*i]=1.48;c[3*i+1]=1.13;c[3*i+2]=.79}
  else{c[3*i]=v;c[3*i+1]=v*.93;c[3*i+2]=v*.84}
 }
 g.setAttribute('color',new T.BufferAttribute(c,3))
 g.computeVertexNormals()
 // Make the branches before the long axis is stretched to fit the
 // actual log. A few broken stubs stick up through the brush.
 const limbs=strips()
 for(let i=0;i<detail;i++){
  const a=i*2.39,y=-6+16*i/detail
  const v=(r,h,b=0)=>new T.Vector3(cos(a+b)*r,y+h,sin(a+b)*r)
  const elbow=v(1.37,.45),length=1.74+.6*sin(a)
  tube(limbs,[v(.65,0),elbow,v(length,.98,.17)],[.35,.19,.087],5,.69,false,false)
  if(i%3===0)tube(limbs,[elbow,v(1.83,.31,-.23),v(2.43,.57,-.35)],[.14,.085,.025],4,.76,false,false)
 }
 return mergeGeometries([g,limbs.finish().scale(1,1/24,1)])
}

// Weathered mossy cedar boardwalk pole with dark wet bark and olive moss on top.
function makeCedarPoleGeo(){
 const g=new T.CylinderGeometry(.92,1,1,9,3,false)
 const p=g.attributes.position,u=g.attributes.uv,c=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x)
  const rib=1+.05*sin(a*5+y*7)
  const flat=x>0?x*.8:x // Slightly adzed top face.
  p.setXYZ(i,flat*rib,y,z*rib)
  u.setXY(i,u.getX(i)*1.1,u.getY(i)*2.2)
  const end=abs(y)>.48,moss=x>.25?1:0,grain=.78+.18*sin(y*19+z*7)
  if(end){c[3*i]=.54;c[3*i+1]=.42;c[3*i+2]=.3}
  else if(moss){c[3*i]=.34*grain;c[3*i+1]=.44*grain;c[3*i+2]=.24*grain}
  else{c[3*i]=.48*grain;c[3*i+1]=.4*grain;c[3*i+2]=.31*grain}
 }
 g.setAttribute('color',new T.BufferAttribute(c,3))
 g.computeVertexNormals()
 return g
}

// Upturned earthy rootball plate lifted at the butt of a windthrown trunk.
function makeRootballGeo(detail){
 const g=new T.IcosahedronGeometry(1,1)
 const p=g.attributes.position,c=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const r=.72+.34*abs(sin(x*7.3+z*5.1+y*4.7))
  p.setXYZ(i,x*r,y*.31*r,z*r)
  const dark=.36+.2*abs(cos(x*5-z*9))
  c[3*i]=dark*1.05;c[3*i+1]=dark*.82;c[3*i+2]=dark*.58
 }
 g.setAttribute('color',new T.BufferAttribute(c,3))
 g.computeVertexNormals()
 // The roots curl back around the clod. Most break off at the rim,
 // leaving a few crooked lengths of lighter wood on the outside.
 const mat=strips(),woody=()=>[1.16,.97,.76],tips=()=>[1.67,1.39,1.08]
 function broken(path,width,sides,tint,bark=woody){
  // Round the bend where a root turns around an obstacle. Keep the
  // broken face blunt, even at the ends of the smaller forks.
  const tip=path.pop(),r=width.pop(),bend=path.pop(),w=width.pop()
  const from=path.at(-1),out=tip.clone().sub(bend).normalize()
  path.push(bend.clone().lerp(from,.34),bend.clone().lerp(tip,.35),tip,tip.clone().addScaledVector(out,r*.42))
  width.push(w*1.12,w*.8+r*.2,r,0)
  tube(mat,path,width,sides,tint,false,false,bark)
 }
 for(let i=0;i<detail;i++){
  const a=i*2.39996,f=i%2?1:-1,b=.24*sin(a*4),r=.071+.026*cos(a*3)
  const v=(d,h,k=0)=>new T.Vector3(d*cos(a+k),f*h,d*sin(a+k))
  const stem=v(.52,.29,b),elbow=v(.83,.19,b*.6)
  const torn=.95+.104*cos(a*6),bend=.11+.075*sin(9*a)
  broken([v(.08,.29),stem,elbow,v(torn,.15,bend),v(torn+.064,.08,bend+.1)],
   [r*1.54,r*1.08,r*.75,r*.42,r*.28],5,.87)
  const fork=v(.73,.28,b+.19),knuckle=v(.85,.24,b+.33)
  broken([stem,fork,knuckle,v(.94+.07*sin(a*7),.17,b+.26)],[r*.68,.032,.024,.018],4,.9)
  if(i%3===0){
   const toe=v(torn+.11,.24,b-.18),end=v(torn+.12,.29,b-.28)
   broken([elbow,v(.97,.31,b-.11),toe,end],[r*.48,.027,.019,.013],4,.86,tips)
  }
 }
 g.setIndex(Array.from({length:p.count},(_,i)=>i))
 return mergeGeometries([g,mat.finish()])
}

// Beaver-chewed hourglass stump with pale freshly gnawed wood at the waist.
function makeStumpGeo(){
 const g=new T.CylinderGeometry(.22,1,1,9,4,false)
 const p=g.attributes.position,c=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const h=y+.5
  const pinch=h>.45&&h<.88?.42+abs(h-.68)*2.4:1
  p.setXYZ(i,x*pinch,h,z*pinch)
  const chewed=h>.42
  c[3*i]=chewed?.82:.38
  c[3*i+1]=chewed?.68:.31
  c[3*i+2]=chewed?.44:.24
 }
 g.setAttribute('color',new T.BufferAttribute(c,3))
 g.computeVertexNormals()
 return g
}

// Where a hardwood snapped, the high slivers surround a hollow of
// darker heartwood. Leave enough of the flare for a broad foot.
function brokenStump(){
 const g=new T.CylinderGeometry(.7,1,1,13,3)
 const {position:p,normal:n}=g.attributes,c=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),a=Math.atan2(x,z),y=p.getY(i)+.5
  const flare=1+(.23-.14*y)*sin(a*5+y),end=n.getY(i)>.9
  const chip=.18*sin(5*a)+.094*cos(7*a)-.11
  p.setXYZ(i,x*flare,y+y**4*(hypot(x,z)>.1?chip:-.34),z*flare)
  const light=.44+.42*y+.14*cos(3*a)
  c[3*i]=end?1.52:light;c[3*i+1]=end?1.22:light;c[3*i+2]=end?.86:light
 }
 g.setAttribute('color',new T.BufferAttribute(c,3))
 g.computeVertexNormals()
 return g
}

// Keep boardwalks and windthrow clear of standing trunks so no stem pierces a log.
function clearOfSegment(nodes,x0,z0,x1,z1,pad,stones=false){
 const dx=x1-x0,dz=z1-z0,l2=dx*dx+dz*dz||1
 for(const n of nodes){
  if(!stones&&n.type!=='tree')continue
  const t=max(0,min(1,((n.x-x0)*dx+(n.z-z0)*dz)/l2))
  const px=x0+dx*t,pz=z0+dz*t
  if((n.x-px)**2+(n.z-pz)**2<(n.radius+pad)**2)return false
 }
 return true
}

// Cut two thick flanges from each bed. The crack is deeper at the
// head, the exposed edge is bevelled and the back runs into the hill.
// Local X follows the shore, Z points uphill.
function ledgeGeometry(variant){
 const pos=[],colour=[]
 const face=(a,b,c)=>{
  for(const p of [a,b,c]){
   pos.push(p[0],p[1],p[2])
   colour.push(p[3],p[3],p[3])
  }
 }
 const seam=breaks[variant]
 const section=[[-1,heelDepth,.64],[-.97,.46,.54],[-.51,.1,.58],[-.16,-.24,.49],[-.09,-.45,.69],[.13,-.41,.91],[.19,-.32,.98],[.53,.39,1],[1,1.29,.94],[.44,heelDepth,.88]]
 for(const side of [-1,1]){
  let last
  const from=side<0?-1:seam,to=side<0?seam:1
  for(const t of [0,.13,.39,.76,1]){
   const edge=t===0||t===1,split=side<0?t===1:t===0
   const x=from+(to-from)*t,warp=sin(variant*2+x*6)*.082
   // One end dives back into the rock, the other shears off. Offset
   // the broken halves in depth so a joint only opens at the lip.
   const taper=variant===0?x:variant===1?-x:x*.53-.16
   const row=section.map(([y,z,c],k)=>{
    const nick=sin(9*k+variant*4+side)*.04
    const cut=split?.061*y+side*(.012+.01*y):0
    // Return both outer ends into the wall. Leave only the middle
    // of a projecting layer exposed to the sky on its underside.
    const turn=max(0,abs(x)-.26)*1.92
    const chip=sin(17*x+variant*4+side)*.12
    const front=z+max(0,taper)*.56+turn+(split?.17:0)+warp+nick+chip*max(0,1-abs(y))
    const inset=side===(variant===1?-1:1)?.28:0
    // The lower edge runs out on a diagonal. Leave only a broken
    // tooth of the harder half where the other half has fallen away.
    const bevel=max(0,-y)*(.24+turn)+max(0,y-.39)*.69
    // Keep the heel buried. The visible bed thins away from the split,
    // so the last bit of its upper face runs flush into the slope.
    const high=y*(.78-.46*inset)-abs(x-seam)*max(0,y)*.31+warp+nick-turn*.16*(1-abs(y))
    return [x+cut+y*.07,high,z===heelDepth?z:min(heelDepth-.1,max(-1,front+inset+bevel)),c*(split?.68:1)]
   })
   for(let k=0;k<row.length;k++){
    const j=(k+1)%row.length
    if(last){face(last[k],last[j],row[k]);face(row[k],last[j],row[j])}
    if(edge)face([x,0,.3,.66],row[t?k:j],row[t?j:k])
   }
   last=row
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colour,3))
 g.computeVertexNormals()
 return g
}

export function forestFeatures(stage,chart,quality,stone,banks,gpu){
 const source=chart.source||chart,country=source.country
 if(!country)return Object.assign(()=>{},{dispose(){}})
 const {group,begin,end}=stage.pool()
 const barkMat=(name,surf,tone,bump=1.2)=>{
  const m=skin(new T.MeshStandardMaterial({name,vertexColors:true}),surf,{unit:[scale(surf)[0]*2,4],tone,own:.65,bump})
  if(surf==='pine')m.kw=worked({key:'nurse log',colour:args=>moss(args)},'log')
  snowOn(m,false,'log')
  return m
 }
 const detail=quality==='high'?9:quality==='low'?4:6
 const bark=barkMat('Windthrow bark','pine',[.3,.24,.18],1.35)
 const poles=group('Cedar boardwalk logs',makeCedarPoleGeo(),barkMat('Boardwalk cedar','bark',[.36,.31,.24],1.25),quality==='low'?160:320,true)
 const fallen=group('Windthrown trunks',makeLogGeo(detail),bark,quality==='low'?120:260,true)
 const charred=group('Charred burn logs',makeLogGeo(detail),barkMat('Charred timber','bark',[.11,.1,.095],1.4),quality==='low'?80:160,true)
 const roots=group('Rootball mounds',makeRootballGeo(detail*2),barkMat('Rootball earth','mud',[.24,.18,.13],1.3),quality==='low'?80:160,true)
 // The same stone as every other boulder, which grows moss wherever rain can lie.
 const boulders=group('Mossy talus boulders',weathered(519,false,quality==='low'?3:6),stone,quality==='low'?140:300,true)
 const rock=banks.pool(),granite=bankStone(stone)
 snowOn(granite,false,'stone')
 const cliffs=cliffFaces(gpu,source,quality,granite)
 const beds=breaks.map((_,k)=>rock.group('Granite ledges '+k,ledgeGeometry(k),granite,quality==='low'?90:300,true))
 const stumps=group('Beaver meadow stumps',makeStumpGeo(),barkMat('Gnawed stump','timber',[.55,.45,.32],1.0),quality==='low'?60:120,true)
 const snapped=group('Broken stumps',brokenStump(),bark,96,true)
 const shore=bankBlocks(rock.group,granite)

 const reach=quality==='low'?44:quality==='high'?72:58
 const ledgeReach=quality==='low'?74:quality==='high'?238:148
 const chipReach=quality==='high'?350:235
 const cache=new Map()
 const plate=new T.Matrix4()
 const obj=new T.Object3D(),axis=new T.Vector3(),quat=new T.Quaternion(),q2=new T.Quaternion()
 let lx=Infinity,ly=Infinity,lz=Infinity,walking=false,lastRev=-1,lastStamp=-1

 function placeLog(pool,x0,y0,z0,x1,y1,z1,r,cr,cg,cb){
  const dx=x1-x0,dy=y1-y0,dz=z1-z0,len=Math.sqrt(dx*dx+dy*dy+dz*dz)
  if(len<.2)return
  axis.set(dx/len,dy/len,dz/len)
  quat.setFromUnitVectors(Y,axis)
  obj.position.set((x0+x1)*.5,(y0+y1)*.5+r*.55,(z0+z1)*.5)
  obj.quaternion.copy(quat)
  obj.scale.set(r,len,r)
  obj.updateMatrix()
  pool(obj.matrix,cr,cg,cb)
 }

 function buildCell(ci,cj){
  const list=[],q=plot(chart,ci,cj),blocks=fall(chart,ci,cj)
  if(blocks)for(const o of blocks)list.push({t:'rock',...o})
  if(!q)return list
  const {x,y,z,r0,r1,r2,r3,k,s,slope}=q

  if(k==='cedar_swamp'){
   // Raised weathered mossy cedar boardwalk logs laid across damp swamp flats.
   if(slope<.35&&r2<.62*s){
    const ang=field(x*.008+3,z*.008-5)*3.1416
    const ux=cos(ang),uz=sin(ang),px=-uz,pz=ux
    const nodes=nearbyGrove(source,x,z,6)
    // Shift slightly sideways if a standing cedar stands on the line.
    let bx=x,bz=z,ok=false
    for(const shift of [0,1.4,-1.4,2.6,-2.6]){
     const tx=x+px*shift,tz=z+pz*shift
     if(clearOfSegment(nodes,tx-ux*3.4,tz-uz*3.4,tx+ux*3.4,tz+uz*3.4,.95)){bx=tx;bz=tz;ok=true;break}
    }
    if(ok){
     if(r3<.55){
      const len=5.2+r3*2.4,hl=len*.5
      const x0=bx-ux*hl,z0=bz-uz*hl,x1=bx+ux*hl,z1=bz+uz*hl
      const y0=chart.height(x0,z0),y1=chart.height(x1,z1)
      if(abs(y1-y0)<1.2){
       for(const f of [.15,.5,.85]){
        const sx=x0+(x1-x0)*f,sz=z0+(z1-z0)*f,sy=chart.height(sx,sz)+.04
        list.push({t:'pole',x0:sx-px*.78,y0:sy,z0:sz-pz*.78,x1:sx+px*.78,y1:sy,z1:sz+pz*.78,r:.13,c:.82})
       }
       for(const side of [-.32,0,.32])list.push({t:'pole',x0:x0+px*side,y0:y0+.18,z0:z0+pz*side,x1:x1+px*side,y1:y1+.18,z1:z1+pz*side,r:.15+.025*r0,c:.92+.18*r1})
      }
     }else{
      const len=4.2,hl=len*.5,x0=bx-ux*hl,z0=bz-uz*hl,x1=bx+ux*hl,z1=bz+uz*hl
      const y0=chart.height(x0,z0),y1=chart.height(x1,z1)
      if(abs(y1-y0)<1.0){
       for(const side of [-.65,.65])list.push({t:'pole',x0:x0+px*side,y0:y0+.04,z0:z0+pz*side,x1:x1+px*side,y1:y1+.04,z1:z1+pz*side,r:.12,c:.78})
       for(let m=-4;m<=4;m++){
        const ox=bx+ux*m*.42,oz=bz+uz*m*.42,oy=chart.height(ox,oz)+.16
        const hw=.92+.14*rng(ci+m,cj,91)
        list.push({t:'pole',x0:ox-px*hw,y0:oy,z0:oz-pz*hw,x1:ox+px*hw,y1:oy,z1:oz+pz*hw,r:.13+.02*r1,c:.88+.22*rng(ci,cj+m,77)})
       }
      }
     }
    }
   }else if(r2>.78){
    const ang=r3*6.283,len=4.5+r0*3.5,x1=x+cos(ang)*len,z1=z+sin(ang)*len
    list.push({t:'log',x0:x,y0:y-.04,z0:z,x1,y1:chart.height(x1,z1)-.04,z1,r:.18+.09*r1,cr:.78,cg:.92,cb:.68})
   }
  }else if(k==='blowdown'){
   // Windthrown trunks aligned mostly NW-SE with upturned rootball mounds.
   if(thrown(q)){
    const ang=lies(q),len=5.4+r0*5.2
    const x1=x+cos(ang)*len,z1=z+sin(ang)*len
    const y1=chart.height(x1,z1)
    const prop=r1<.32?.28+.24*r1:0,r=.17+.14*r0
    list.push({t:'log',x0:x,y0:y+prop*.5,z0:z,x1,y1:y1+prop,z1,r,cr:.92+.18*r1,cg:.86+.14*r1,cb:.74+.1*r1})
    list.push({t:'root',x,y:y+.42*r+.22,z,ang,s:.85+.75*r0})
    if(r1<.42){
     const a2=ang+(r0<.5?.65:-.65),l2=4.2+r3*3.4
     const bx=x+cos(ang)*len*.42,bz=z+sin(ang)*len*.42
     const cx=bx+cos(a2)*l2,cz=bz+sin(a2)*l2
     list.push({t:'log',x0:bx,y0:chart.height(bx,bz)+.18,z0:bz,x1:cx,y1:chart.height(cx,cz),z1:cz,r:.14+.09*r3,cr:.88,cg:.82,cb:.7})
    }
   }
  }else if(k==='burn'){
   // Blackened charred fallen timber amid the fireweed.
   if(r2<.56*s&&slope<.55){
    const ang=r3*6.283,len=4.6+r0*4.2
    const x1=x+cos(ang)*len,z1=z+sin(ang)*len
    list.push({t:'char',x0:x,y0:y-.02,z0:z,x1,y1:chart.height(x1,z1)-.02,z1,r:.15+.11*r1,c:.82+.32*r0})
   }
  }else if(k==='boulder_field'){
   // Clusters of moss-capped glacial boulders half-sunk in the soil.
   for(const o of talus(chart,ci,cj,q))list.push({t:'rock',...o,c:.85+.25*r1})
  }else if(k==='beaver_meadow'){
   // Gnawed beaver stumps and bleached birch poles around meadow margins.
   if(r2<.44*s&&slope<.4){
    const sh=.48+.36*r0,sr=.14+.09*r1
    list.push({t:'stump',x,y:y-.04,z,ang:r3*6.283,r:sr,h:sh})
    if(r1<.6){
     const ang=r3*6.283,len=2.8+r0*2.6
     const px=x+cos(ang)*.45,pz=z+sin(ang)*.45,qx=px+cos(ang)*len,qz=pz+sin(ang)*len
     list.push({t:'log',x0:px,y0:chart.height(px,pz),z0:pz,x1:qx,y1:chart.height(qx,qz),z1:qz,r:sr*.82,cr:1.15,cg:1.08,cb:.95})
    }
   }
  }else if(k==='sugar_bush'||k==='birch_hill'){
   // A broken stump and a rotting section of bole. Keep them low
   // enough to step over, and clear of the live trees and boulders.
   if(r2<.46*s&&slope<.24){
    const len=2.4+3*r0,r=.11+.07*r1,ang=r3*6.283
    const nodes=nearbyGrove(source,x,z,len+2)
    for(const turn of [ang,ang+2.4,ang-2.4]){
     const dx=cos(turn),dz=sin(turn),x1=x+dx*len,z1=z+dz*len
     if(!clearOfSegment(nodes,x,z,x1,z1,.36,true))continue
     const y1=chart.height(x1,z1)
     if(abs(y1-y)>len*.25||abs(chart.height((x+x1)*.5,(z+z1)*.5)-(y+y1)*.5)>r)continue
     list.push({t:'stump',snapped:true,x,y:y-.06,z,ang:turn,r:r*1.85,h:.31+.09*r3})
     list.push({t:'log',x0:x+dx*.33,y0:y-.02,z0:z+dz*.33,x1,y1:y1-.03,z1,r,cr:.88,cg:.84,cb:.71})
     break
    }
   }
  }else if(k==='hemlock_dark'){
   // Moss-draped nurse logs along the dark needle floor.
   if(r2<.28*s&&slope<.45){
    const ang=r3*6.283,len=5.2+r0*3.8
    const x1=x+cos(ang)*len,z1=z+sin(ang)*len
    list.push({t:'log',x0:x,y0:y-.06,z0:z,x1,y1:chart.height(x1,z1)-.06,z1,r:.22+.1*r1,cr:.58,cg:.72,cb:.5})
   }
  }
  return list
 }

 function update(camera,excluded,revision,close){
  const {x,y,z}=camera.position
  // From above the crowns the forest floor can go away, but blocks
  // on either side of the narrows are still visible against water.
  const visible=close||y<ledgeReach&&!!narrows(x,z,ledgeReach)
  banks.show(visible)
  cliffs.update(x,z,close,excluded,revision)
  if(!visible)return
  if((x-lx)**2+(y-ly)**2+(z-lz)**2<25&&walking===close&&revision===lastRev&&lastStamp===country.stamp)return
  lx=x;ly=y;lz=z;walking=close;lastRev=revision;lastStamp=country.stamp
  rock.begin()
  if(close)floorCover(x,z,excluded)
  eachShelf(chart,x,z,ledgeReach,t=>{
   if(excluded&&excluded(t))return
   const c=cos(t.ang),s=sin(t.ang)
   plate.set(c*t.sx,0,s*t.sz,t.x,t.dip*t.sx,t.sy,0,t.y,-s*t.sx,0,c*t.sz,t.z,0,0,0,1)
   beds[t.variant](plate)
  },t=>{
   // Cull the smallest chips before filling the draw list.
   if((t.x-x)**2+(t.y-y)**2+(t.z-z)**2>(t.sx*chipReach)**2||excluded&&excluded(t))return
   shore(t.x,t.y,t.z,t.sx,t.sy,t.sz,t.ang,t.variant)
  })
  rock.end()
 }
 function floorCover(x,z,excluded){
  begin()
  const r2=reach*reach
  const i0=floor((x-reach)/SPAN),i1=floor((x+reach)/SPAN)
  const j0=floor((z-reach)/SPAN),j1=floor((z+reach)/SPAN)
  for(let ci=i0;ci<=i1;ci++)for(let cj=j0;cj<=j1;cj++){
   const cx=(ci+.5)*SPAN,cz=(cj+.5)*SPAN
   if((cx-x)**2+(cz-z)**2>(reach+SPAN)**2)continue
   const key=ci+65536*cj
   let items=cache.get(key)
   if(!items){
    items=buildCell(ci,cj)
    cache.set(key,items)
   }
   for(const it of items){
    const ix=it.x??it.x0,iz=it.z??it.z0
    if((ix-x)**2+(iz-z)**2>r2||excluded&&excluded({x:ix,z:iz}))continue
    if(it.t==='pole')placeLog(poles,it.x0,it.y0,it.z0,it.x1,it.y1,it.z1,it.r,it.c,it.c,it.c)
    else if(it.t==='log')placeLog(fallen,it.x0,it.y0,it.z0,it.x1,it.y1,it.z1,it.r,it.cr,it.cg,it.cb)
    else if(it.t==='char')placeLog(charred,it.x0,it.y0,it.z0,it.x1,it.y1,it.z1,it.r,it.c,it.c,it.c)
    else if(it.t==='root'){
     obj.position.set(it.x,it.y,it.z)
     quat.setFromAxisAngle(Y,-it.ang)
     q2.setFromAxisAngle(axis.set(0,0,1),1.24)
     obj.quaternion.copy(quat).multiply(q2)
     obj.scale.set(it.s,it.s*.92,it.s)
     obj.updateMatrix()
     roots(obj.matrix,1,1,1)
    }else if(it.t==='rock'){
     if(it.split){
      shore(it.x,it.y,it.z,it.sx,it.sy,it.sz,it.ang,floor(abs(it.ang)*9)%3)
      continue
     }
     obj.position.set(it.x,it.y,it.z)
     obj.rotation.set(it.tilt??.08*sin(it.ang),it.ang,.1*cos(it.ang))
     obj.scale.set(it.sx,it.sy,it.sz)
     obj.updateMatrix()
     boulders(obj.matrix,it.c*.84,it.c*1.18,it.c*.74)
    }else if(it.t==='stump'){
     obj.position.set(it.x,it.y,it.z)
     obj.rotation.set(0,it.ang,0)
     obj.scale.set(it.r,it.h,it.r)
     obj.updateMatrix()
     if(it.snapped)snapped(obj.matrix)
     else stumps(obj.matrix)
    }
   }
  }
  end()
  if(cache.size>360){
   const keep=(reach+40)**2
   for(const key of cache.keys()){
    const cj=Math.round(key/65536),ci=key-cj*65536
    if(((ci+.5)*SPAN-x)**2+((cj+.5)*SPAN-z)**2>keep)cache.delete(key)
   }
  }
 }

 update.dispose=cliffs.dispose
 update.renew=under=>{
  for(const key of cache.keys()){
   const j=Math.round(key/65536),i=key-j*65536
   if(under(i*SPAN,j*SPAN,SPAN))cache.delete(key)
  }
 }
 return update
}
