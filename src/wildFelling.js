import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {treeStrikes, rockStrikes, settleTime} from '../shared/woods.js'
import {seeded} from '../shared/rules.js'
import {paint,stroke,tau} from './wildPlants.js'
import {block,rockMaterial,slopeNormal} from './wildRocks.js'

const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const up=vec(0,1,0)
const {cos,sin,abs,max,min}=Math
const {smoothstep}=T.MathUtils
const CUT=.81
const contactTime=settleTime*.634

function heartwood(){
 const rng=seeded(731)
 const map=paint(384,384,ctx=>{
  ctx.fillStyle='#714228';ctx.fillRect(0,0,384,384)
  for(let k=23;k>0;k--){
   const r=7.9*k+1.7*rng(),offset=9*(1-k/23)
   ctx.beginPath()
   for(let i=0;i<=160;i++){
    const a=i*tau/160, radius=r*(1+.024*cos(a*4)+.014*sin(a*7+k*.08)+.009*rng())
    ctx.lineTo(192+offset+radius*cos(a),192-offset+radius*sin(a))
   }
   const tone=156+min(k,19)*3.38+23*rng()
   ctx.fillStyle='rgb('+tone+','+tone*.721+','+tone*.432+')'
   ctx.fill()
   ctx.strokeStyle='#67341aa4';ctx.lineWidth=k%4?1.38:2.46;ctx.stroke()
  }
  for(let j=0;j<10;j++){
   const a=tau*rng(),r=56+rng()*108
   stroke(ctx,'#452309bd',3.2,192+185*cos(a),192+185*sin(a),192+r*cos(a+.04),192+r*sin(a+.04))
  }
  for(let i=0;i<4900;i++){
   const x=rng()*384,y=rng()*384
   stroke(ctx,'#ffe7a347',.8,x,y,x+rng()*13,y-1)
  }
 })
 return new T.MeshLambertMaterial({map,color:new T.Color(1.28,1.24,1.19),emissive:0x392615,side:T.DoubleSide})
}

// Split the actual trunk triangles at a common plane. Moving the cut
// vertices opens a wedge toward the axe. The faces meet at the hinge and
// retain the original bark UVs and exact irregular outline of the bole.
function splitTrunk(geometry,dir,progress,includeTop){
 const {position,normal,uv,color}=geometry.attributes
 const index=geometry.index.array
 const points=[]
 const parts=[[],[]],edge=[]
 for(let i=0;i<position.count;i++){
  points.push({p:vec().fromBufferAttribute(position,i),n:vec().fromBufferAttribute(normal,i),
   c:vec().fromBufferAttribute(color,i),uv:new T.Vector2().fromBufferAttribute(uv,i)})
 }
 for(let i=0;i<index.length;i+=3){
  const triangle=[points[index[i]],points[index[i+1]],points[index[i+2]]]
  const low=[],high=[]
  for(let k=0;k<3;k++){
   const a=triangle[k], b=triangle[(k+1)%3]
   const under=a.p.y<CUT
   if(under)low.push(a)
   else high.push(a)
   if(under===(b.p.y<CUT))continue
   const f=(CUT-a.p.y)/(b.p.y-a.p.y)
   const v={}
   for(const key of ['p','n','c','uv'])v[key]=a[key].clone().lerp(b[key],f)
   low.push(v);high.push(v);edge.push(v)
  }
  for(const [j,face] of [low,high].entries()){
   if(j&&!includeTop)continue
   for(let k=2;k<face.length;k++)parts[j].push(face[0],face[k-1],face[k])
  }
 }
 const center=edge.reduce((s,a)=>s.add(a.p),vec()).divideScalar(edge.length)
 const angle=v=>Math.atan2(v.p.z-center.z,v.p.x-center.x)
 edge.sort((a,b)=>angle(a)-angle(b))
 const radius=Math.max(...edge.map(a=>a.p.distanceTo(center)))
 const hinge=radius*(.91-progress*1.69)
 for(const v of edge){
  const span=v.p.clone().sub(center).dot(dir)
  v.gap=max(0,span-hinge)*(.438-progress*.193+.048*cos(13*angle(v)))
 }
 if(!includeTop)parts.pop()
 return parts.map((face,i)=>{
  const pos=[],norm=[],colors=[],uvs=[],sign=i?1:-1
  function add(v){
   pos.push(v.p.x,v.p.y+sign*(v.gap||0),v.p.z)
   norm.push(v.n.x,v.n.y,v.n.z)
   colors.push(v.c.x,v.c.y,v.c.z)
   uvs.push(v.uv.x,v.uv.y)
  }
  for(const v of face)add(v)
  // Jagged cambium, a bright sapwood rim and darker, checked heartwood.
  const hub=center.clone().addScaledVector(dir,hinge)
  function cap(p,gap){
   pos.push(p.x,p.y+sign*(gap||0),p.z)
   norm.push(dir.x*.43,-sign*.91,dir.z*.43)
   const light=progress<1 ? .083+.98*smoothstep(gap||0,0,radius*progress*.39) : 1
   colors.push(light,light**1.12,light**1.35)
   uvs.push(.5+.481*(p.x-center.x)/radius,.5+.481*(p.z-center.z)/radius)
  }
  for(let k=0;k<edge.length;k++){
   const a=edge[k],b=edge[(k+1)%edge.length]
   cap(hub)
   if(i){cap(a.p,a.gap);cap(b.p,b.gap)}
   else {cap(b.p,b.gap);cap(a.p,a.gap)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  g.addGroup(0,face.length,0)
  g.addGroup(face.length,edge.length*3,1)
  return g
 })
}

function splitGrain(){
 const rng=seeded(819)
 const map=paint(192,512,ctx=>{
  ctx.fillStyle='#c78444';ctx.fillRect(0,0,192,512)
  for(let i=0;i<2300;i++){
   const x=rng()*192,y=rng()*650-180,span=rng()**3*201+14
   const tone=151+104*rng()
   ctx.strokeStyle='rgba('+tone+','+tone*.717+','+tone*.416+',.81)'
   ctx.lineWidth=.53+rng()**3*4.5
   ctx.beginPath()
   for(let j=0;j<=10;j++){
    const h=y+span*j*.1
    const knot=Math.exp(-(((h-322)/43)**2+((x-108)/25)**2))
    ctx.lineTo(x+3.11*cos(h*.017)+Math.sign(x-108)*knot*16+rng(),h)
   }
   ctx.stroke()
  }
  ctx.fillStyle='#6c3e1c99'
  ctx.beginPath();ctx.ellipse(112,322,10,27,.13,0,tau);ctx.fill()
 })
 return new T.MeshLambertMaterial({map,bumpMap:map,bumpScale:.017,side:T.DoubleSide})
}

function bole(half=false){
 const sides=half?9:18
 const g=new T.CylinderGeometry(.94,1,1,sides,5,false,0,half?Math.PI:tau)
 const {position:p,uv}=g.attributes
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=p.getY(i),a=Math.atan2(z,x)
  const radius=1+.037*sin(a*6+y)+.022*cos(a*8)
  p.setXYZ(i,x*radius,y+Math.sign(y)*.009*sin(a*8),z*radius)
  if(i<(sides+1)*6)uv.setXY(i,uv.getX(i)*(half?.5:1),uv.getY(i)*.72)
 }
 g.computeVertexNormals()
 if(!half)return g
 // Close each half log along its actual ragged edges. Opposing halves
 // are exact mates before the axe drives them apart.
 const wood=new T.PlaneGeometry(2,1,1,5).rotateY(-Math.PI*.5)
 for(let i=0;i<12;i++){
  const from=Math.floor(i/2)*(sides+1)+(i%2?0:sides)
  wood.attributes.position.setXYZ(i,0,p.getY(from),p.getZ(from))
 }
 const joined=mergeGeometries([g,wood])
 for(const group of g.groups)joined.addGroup(group.start,group.count,group.materialIndex)
 joined.addGroup(g.index.count,wood.index.count,3)
 return joined
}

// A few broken, widening rings of aerated water. Keep the wake just above
// wave level, so the terrain itself clips it at the waterline.
function splashes(scene){
 const rng=seeded(482)
 const foam=paint(256,256,ctx=>{
  for(let j=0;j<3;j++){
   for(let i=0;i<780;i++){
    const a=i*tau/780
    const r=115-24*j+3.2*sin(6*a+j)+1.7*cos(13*a)+1.1*sin(38*a)
    if(rng()<.32+.17*sin(17*a))continue
    const d=r-rng()**3*16
    ctx.fillStyle='rgba(202,242,234,'+(.21+rng()*.7)+')'
    ctx.beginPath()
    ctx.ellipse(128+cos(a)*d,128+sin(a)*d,.42+2*rng(),1+4*rng(),a,0,tau)
    ctx.fill()
   }
  }
 })
 const plane=new T.PlaneGeometry(1,1)
 const ripples=[]
 function splash(at,p){
  let ring=ripples.find(m=>!m.visible)
  if(!ring){
   ring=new T.Mesh(plane,new T.MeshBasicMaterial({map:foam,transparent:true,depthWrite:false}))
   ring.name='Windfall foam'
   ring.rotation.x=-Math.PI*.5
   scene.add(ring)
   ripples.push(ring)
  }
  ring.visible=true
  ring.userData.at=at
  ring.position.set(p.x,.032,p.z)
  ring.rotation.z=tau*rng()
 }
 function update(now){
  for(const ring of ripples){
   if(!ring.visible)continue
   const age=now-ring.userData.at
   ring.visible=age>=0&&age<1.62
   const width=.37+3.32*(1-Math.exp(-1.45*age))
   ring.scale.set(width,width*1.14,1)
   ring.material.opacity=.83*(1-smoothstep(age,.038,1.62))
  }
 }
 return {splash,update}
}

function debris(scene,t,low){
 const waves=splashes(scene)
 const count=low?100:212
 const g=new T.IcosahedronGeometry(1,0)
 const bits=new T.InstancedMesh(g,new T.MeshLambertMaterial(),count)
 bits.name='Bark, splinters and spray'
 bits.frustumCulled=false
 const haze=paint(64,64,ctx=>{
  const gradient=ctx.createRadialGradient(32,32,0,32,32,32)
  gradient.addColorStop(0,'#fff');gradient.addColorStop(.47,'#ffffffac');gradient.addColorStop(1,'#ffffff00')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64)
 })
 const smoke=new T.BufferGeometry()
 const vertices=new T.BufferAttribute(new Float32Array(72*3),3)
 const colors=new T.BufferAttribute(new Float32Array(72*4),4)
 smoke.setAttribute('position',vertices);smoke.setAttribute('color',colors)
 const puffs=new T.Points(smoke,new T.PointsMaterial({map:haze,size:.58,vertexColors:true,transparent:true,depthWrite:false}))
 puffs.name='Harvest dust'
 puffs.frustumCulled=false
 scene.add(bits,puffs)
 const dust=[],chips=[],temp=new T.Object3D(),rng=seeded(2751)
 const types={
  wood:[0xe5b66d,0xb88046,0x81402a,0xffdf9c],
  stone:[0x99867b,0xc2bdb6,0x564e48,0x665b52],
  needles:[0x54632e,0x9aab44,0x4a5b29,0x624027],
  water:[0xa9e5df,0xe7f6ef,0x6cb9d9,0x80bdcb]
 }
 function burst(at,p,kind,amount,dir=vec()){
  const wet=kind==='water',rock=kind==='stone'
  if(wet)waves.splash(at,p)
  for(let i=0;i<amount*(low?.54:1);i++){
   const a=rng()*tau,r=.44+rng()*2.36
   const v=vec(cos(a)*r,1.12+rng()*(wet?4.8:3.08),sin(a)*r).addScaledVector(dir,1.26*rng())
   const size=(rock?.028:.019)+rng()*(rock?.052:.029)
   const scale=vec(size*(wet?.6:rock?1:2.18),size*(wet?2.2:rock?.78:.31),size*.76)
   const c=new T.Color(types[kind][Math.floor(rng()*4)])
   const q=p.clone().addScaledVector(v,.45)
   const floor=max(0,t.height(q.x,q.z))
   chips.push({at,p:p.clone(),v,scale,c,floor,life:.58+.68*rng(),spin:r*7,wet})
   if(i%5===0){
    const color=new T.Color(wet?0xc1eff9:rock?0xc6b9ac:0xc69768)
    dust.push({at,p:p.clone(),v:v.clone().multiplyScalar(.32),color,life:.45+rng()*.43})
   }
  }
  if(chips.length>count)chips.splice(0,chips.length-count)
  if(dust.length>72)dust.splice(0,dust.length-72)
 }
 function update(now){
  waves.update(now)
  bits.count=0
  for(let i=chips.length-1;i>=0;i--){
   const {at,p,v,scale,c,floor,life,spin,wet}=chips[i],u=now-at
   if(u>=life||u<0){chips.splice(i,1);continue}
   const dy=v.y*u-5.84*u*u
   const landed=p.y+dy<floor
   if(landed&&wet)continue
   const sec=landed?max(0,(v.y+Math.sqrt(max(0,v.y*v.y+23.36*(p.y-floor))))/11.68):u
   temp.position.copy(p).addScaledVector(v,sec)
   temp.position.y=landed?floor+.014:max(p.y+dy,floor)
   if(wet)temp.quaternion.setFromUnitVectors(up,vec(v.x,v.y-sec*11.68,v.z).normalize())
   else temp.rotation.set(sec*spin,sec*14,sec*spin*.33)
   temp.scale.copy(scale).multiplyScalar(1-smoothstep(u/life,.6,1))
   temp.updateMatrix()
   bits.setMatrixAt(bits.count,temp.matrix)
   bits.setColorAt(bits.count++,c)
  }
  bits.visible=bits.count>0
  if(bits.visible)bits.instanceMatrix.needsUpdate=bits.instanceColor.needsUpdate=true
  let n=0
  for(let i=dust.length-1;i>=0;i--){
   const {at,p,v,color,life}=dust[i],u=now-at
   if(u>=life||u<0){dust.splice(i,1);continue}
   vertices.setXYZ(n,p.x+v.x*u+u*.29,p.y+v.y*u,p.z+v.z*u)
   colors.setXYZW(n++,color.r,color.g,color.b,.185*smoothstep(u,0,.156)*(1-u/life)**2)
  }
  puffs.visible=n>0
  if(n){
   smoke.setDrawRange(0,n)
   vertices.needsUpdate=colors.needsUpdate=true
  }
 }
 return {burst,update}
}

// Search the arc swept by the trunk, rather than just the height at the
// pickup point. A slope or the water surface can stop it before horizontal.
function collision(t,n,log,pivot,height){
 const tip=vec()
 for(let k=1;k<=96;k++){
  const angle=k*.022
  for(let length=height;length>.8;length-=.44){
   const r=sin(angle)*length
   tip.set(n.x+r*log.dx,pivot.y+length*cos(angle),n.z+r*log.dz)
   const ground=t.height(tip.x,tip.z)
   const radius=length>height*.52?.72:.19
   const wet=ground<0&&t.water(tip.x,tip.z)
   if(tip.y-radius<=(wet?0:ground)){
    tip.y=wet?0:ground
    return {angle,tip,wet}
   }
  }
 }
 return {angle:Math.PI*.5,tip:vec(log.x,log.y,log.z),wet:log.y===0}
}

function logRest(t,log,index,radius,gap,half=0){
 const f=index-1
 const side=.193*sin(9*index+log.id+1.75)+gap*f+half*(radius+.056)
 const offset=f*(1.32+gap*.42)+.24
 const x=log.x+log.dx*offset-log.dz*side
 const z=log.z+log.dz*offset+log.dx*side
 const angle=f*(.128+gap*.78)
 const dx=cos(angle)*log.dx-sin(angle)*log.dz,dz=sin(angle)*log.dx+cos(angle)*log.dz
 const length=1.19
 function ground(d){
  const u=x+d*dx,v=z+d*dz
  return t.water(u,v)?-.064:t.height(u,v)
 }
 const slope=T.MathUtils.clamp((ground(length*.5)-ground(-length*.5))/length,-1.22,1.22)
 const step=length/(6*Math.sqrt(1+slope*slope))
 let y=-Infinity
 for(let i=-3;i<=3;i++) y=max(y,ground(i*step)-slope*i*step)
 const pos=vec(x,y+radius*.88,z)
 const axis=vec(dx,slope,dz).normalize()
 const across=vec(-dz,0,dx)
 const frame=new T.Matrix4().makeBasis(across,axis,vec().crossVectors(across,axis))
 const rot=new T.Quaternion().setFromRotationMatrix(frame)
 const scale=vec(radius,length,radius)
 return {pos,rot,scale,wet:t.water(x,z)}
}

function mesh(parent,geometry,material,name){
 const obj=new T.Mesh(geometry,material)
 obj.name=name
 obj.castShadow=obj.receiveShadow=true
 parent.add(obj)
 return obj
}

function eventRoot(scene,name){
 const group=new T.Group()
 group.name=name
 scene.add(group)
 const owned=new Set()
 function own(resource){owned.add(resource);return resource}
 function release(resource){owned.delete(resource);resource.dispose()}
 function dispose(){
  group.removeFromParent()
  group.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
  for(const item of owned)item.dispose()
 }
 return {group,own,release,dispose}
}

// Loose pine tips and snapped branches separate from the crown as it
// lands. Use the same needle or maple spray as the standing tree.
function slash(ctx,parent,record,crown,own,like){
 // The windfall shows the bough this very crown is made of.
 const u=Math.floor(like.getX(0)*4),v=Math.floor(like.getY(0)*2),spray=own(ctx.spray.clone())
 const {uv}=spray.attributes
 for(let i=0;i<uv.count;i++)uv.setXY(i,(u+.01+.98*uv.getX(i))/4,(v+.01+.98*uv.getY(i))/2)
 const rng=seeded(4927+record.id),temp=new T.Object3D()
 const sprays=own(new T.MeshLambertMaterial({map:crown.map,side:T.DoubleSide,alphaTest:.42}))
 const boughs=new T.InstancedMesh(spray,sprays,11)
 const limbs=new T.InstancedMesh(ctx.twig,ctx.bark,11)
 boughs.name='Windfall'
 limbs.name='Broken branches'
 boughs.receiveShadow=limbs.receiveShadow=true
 parent.add(boughs,limbs)
 limbs.count=boughs.count=0
 for(let i=0;i<11;i++){
  const u=1.03+rng()*2.81,v=(i%2?1:-1)*(.21+rng()*.74)
  const x=record.x+record.dx*u-record.dz*v,z=record.z+record.dz*u+record.dx*v
  const a=tau*rng(),width=.22+rng()*.47
  const dx=cos(a)*width,dz=sin(a)*width
  const y0=ctx.t.height(x-dx*.5,z-dz*.5),y1=ctx.t.height(x+dx*.5,z+dz*.5)
  const at=vec(x,ctx.t.height(x,z),z)
  if(at.y<.06||abs(at.y-(y0+y1)*.5)>.16)continue
  temp.position.copy(at)
  temp.position.y+=.018
  temp.scale.set(.02,width,.02)
  temp.quaternion.setFromUnitVectors(up,vec(dx,y1-y0,dz).normalize())
  temp.updateMatrix()
  limbs.setMatrixAt(limbs.count++,temp.matrix)
  temp.rotateY(rng()*.97-.49)
  temp.scale.x=temp.scale.z=temp.scale.y*.79
  temp.updateMatrix()
  boughs.setMatrixAt(boughs.count++,temp.matrix)
 }
 const center=vec(record.x,record.y,record.z)
 let complete=false
 return (sec,collect)=>{
  if(complete&&!collect)return
  const f=smoothstep(sec,.04,.48)
  const size=f*(1-collect)
  for(const patch of [limbs,boughs]){
   patch.visible=patch.count>0&&size>.002
   patch.scale.setScalar(size)
   patch.position.copy(center).multiplyScalar(1-size)
   patch.position.y+=1.12*(1-f)
  }
  complete=size===1
 }
}

// Fallen bark, dry curled slivers and pale axe chips stay at the stump
// after the crew has taken the timber away.
function shavings(ctx,parent,n,away,progress){
 const rng=seeded(431+n.id*17),temp=new T.Object3D(),tone=new T.Color()
 const count=Math.floor(42*progress)
 const chips=new T.InstancedMesh(ctx.flake,ctx.fibre,count)
 chips.name='Axe shavings'
 chips.receiveShadow=true
 chips.count=0
 for(let i=0;i<count;i++){
  const a=rng()*tau,r=(.31+rng()**2*.83)*n.s
  const x=n.x+cos(a)*r-away.x*.26,z=n.z+sin(a)*r-away.z*.26
  const h=ctx.t.height(x,z),normal=slopeNormal(ctx.t,x,z,.083)
  if(h<.05||normal.y<.67)continue
  const w=.028+rng()*.067
  temp.position.set(x,h+.009,z)
  temp.quaternion.setFromUnitVectors(up,normal)
  temp.rotateY(a+rng()*1.7)
  temp.scale.set(w,.009+w*.058,w*(.19+.29*rng()))
  temp.updateMatrix()
  chips.setMatrixAt(chips.count,temp.matrix)
  chips.setColorAt(chips.count++,tone.set(i%5===0?0x693d22:i%3?0xd69a55:0xffcd86))
 }
 if(chips.count)parent.add(chips)
}

// Temporary geometry is confined to trees in use. The rest of the forest
// stays in the original LOD batches. A joining player reconstructs the pose
// directly from the authoritative time and never needs the original event.
function tree(ctx,n,models,matrix,tint,state,viewer,previous,emit){
 const {scene,t,fx,cutWood,logGeo,bark}=ctx
 const {group,own,release,dispose}=eventRoot(scene,'Felling '+n.id)
 const {at,log,damage,down}=state
 const removed=!log&&previous?.log
 const record=log||previous?.log
 const away=record?vec(record.dx,0,record.dz):previous?.away||vec(n.x-viewer.x,0,n.z-viewer.z).normalize()
 const local=away.clone().negate().transformDirection(matrix.clone().invert())
 const level=models[0].mesh
 const height=matrix.elements[5]
 const age=record?at-record.at:0
 const active=!down||record&&age<settleTime
 const progress=down?1:damage/treeStrikes(n)
 const [foot,top]=splitTrunk(level.geometry,local,progress,active)
 own(foot)
 if(top)own(top)
 const base=mesh(group,foot,[ctx.stem,ctx.notch],'Hewn stump')
 base.visible=state.grounded
 if(base.visible)shavings(ctx,group,n,away,progress)
 base.matrixAutoUpdate=false
 base.matrix.copy(matrix)
 const pivot=vec(0,CUT,0).applyMatrix4(matrix)
 // The last fibres are on the far edge of the cut. Rotate about them.
 pivot.addScaledVector(away,.145*n.s)
 const axis=vec(away.z,0,-away.x)
 const hit=record&&active?collision(t,n,record,pivot,(models[1].mesh.name.startsWith('Maple')?6.2:8.4)*height):null
 let hinge,leaf,upper,branchMat,depth,leaves
 const split={value:0}
 if(active){
  hinge=new T.Group()
  hinge.position.copy(pivot)
  group.add(hinge)
  const carrier=new T.Group()
  carrier.matrixAutoUpdate=false
  carrier.matrix.makeTranslation(-pivot.x,-pivot.y,-pivot.z).multiply(matrix)
  hinge.add(carrier)
  // The crown compresses on impact, breaking down into loose boughs.
  branchMat=own(ctx.stem.clone())
  upper=mesh(carrier,top,[branchMat,ctx.notch],'Cut bole')
  if(record){
   // Sever the bole in three successive sections on impact. Use the same
   // cut in the shadow pass so the whole trunk doesn't linger on the ground.
   depth=own(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}))
   upper.customDepthMaterial=depth
   depth.onBeforeCompile=branchMat.onBeforeCompile=shader=>{
    shader.uniforms.splitHeight=split
    shader.vertexShader='varying float altitude;\n'+shader.vertexShader.replace(
     '#include <begin_vertex>', '#include <begin_vertex>\naltitude=position.y;')
    shader.fragmentShader='varying float altitude; uniform float splitHeight;\n'+shader.fragmentShader.replace(
     '#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(altitude<splitHeight)discard;')
   }
  }
  const source=models[1].mesh.material
  leaves=own(new T.MeshLambertMaterial({map:source.map,color:tint,vertexColors:true,side:T.DoubleSide,
   alphaTest:source.alphaTest,transparent:!!record}))
  leaves.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
     '#include <normal_fragment_begin>\nnormal *= faceDirection;')
  }
  leaf=mesh(carrier,models[1].mesh.geometry,leaves,'Falling crown')
 }
 const logs=[]
 const brush=record&&slash(ctx,group,record,models[1].mesh.material,own,models[1].mesh.geometry.attributes.uv)
 if(record){
  for(let i=0;i<3;i++){
   const radius=(.228-.024*i)*n.s
   const resting=logRest(t,record,i,radius,0)
   for(const half of record.hits&&i===0?[1,-1]:[0]){
    const item=half?mesh(group,ctx.billet,[bark,cutWood,cutWood,ctx.grain],'Cleft billet'):
     mesh(group,logGeo,[bark,cutWood,cutWood],'Split timber')
    const struck=logRest(t,record,i,radius,.17,half)
    logs.push({item,resting,struck,i,half})
   }
  }
 }
 const chopping=removed||log?.hits>0
 if(emit){
  const point=chopping?logs[0].resting.pos.clone().addScaledVector(up,.19):pivot.clone().addScaledVector(away,-.37*n.s)
  fx.burst(at,point,'wood',down?32:17,away.clone().negate())
  if(down&&!chopping)fx.burst(at,point,'needles',8)
 }
 let contacted=!!record&&age>=contactTime
 const afloat=logs.some(l=>l.resting.wet)
 let still=false
 const fallingRot=new T.Quaternion(),start=vec()
 function update(now){
  if(still)return
  const u=now-at, elapsed=record?now-record.at:0
  if(hinge){
   const swing=record?min(1,elapsed/contactTime):0
   const wobble=emit?.026*sin(u*24)*Math.exp(-6.3*u):0
   const rebound=max(0,elapsed-contactTime)
   const angle=hit?hit.angle*(.086*swing+.914*swing**2.43)-
     .137*abs(sin(14*rebound))*Math.exp(-5*rebound):0
   hinge.quaternion.setFromAxisAngle(axis,angle+wobble)
   fallingRot.copy(hinge.quaternion)
   if(hit&&!contacted&&elapsed>=contactTime){
    contacted=true
    fx.burst(now,hit.tip,hit.wet?'water':'needles',59)
    fx.burst(now,vec(record.x,record.y+.13,record.z),t.water(record.x,record.z)?'water':'wood',39)
   }
   const shedding=smoothstep(elapsed,contactTime,settleTime-.06)
   if(elapsed>=contactTime){
    // The lower cap separates with the first log. Thin out small needles
    // before larger branches as the crown folds into the ground.
    const sec=elapsed-contactTime
    const pieces=min(3,1+Math.floor(sec/.043))
    const broken=CUT+pieces*1.19/height
    split.value=broken+max(0,9.61-broken)*smoothstep(sec,.12,.52)
    top.groups[1].count=0
    upper.visible=sec<.52
    hinge.position.y=pivot.y-.68*height*shedding
    leaf.scale.x=leaf.scale.z=1-.75*shedding
    leaves.opacity=1-smoothstep(sec,.33,.68)
    leaves.alphaTest=(.31+.55*shedding)*max(.01,leaves.opacity)
   }
   leaf.visible=leaves.opacity>.012
   if(shedding>=1){
    hinge.removeFromParent()
    for(const part of [top,branchMat,depth,leaves])release(part)
    hinge=null
   }
  }
  if(down){
   // Leave just the flared foot after the break. This exposes the cut end
   // of the nearest log even when looking directly along the fall line.
   const drop=record? smoothstep(elapsed,contactTime,settleTime):1
   base.matrix.copy(matrix)
   base.matrix.elements[5]*=1-.49*drop
   base.matrixWorldNeedsUpdate=true
  }
  if(!record){still=down||!emit||u>1.17;return}
  const cut=record.hits?smoothstep(emit&&!removed?u:1,0,.27):0
  const collect=removed?smoothstep(u,0,.42):0
  brush(elapsed-contactTime,collect)
  const kick=chopping&&emit?.16*sin(Math.PI*smoothstep(u,0,.23)):0
  for(const {item,resting,struck,i,half} of logs){
   const sec=elapsed-contactTime-.043*i
   item.visible=sec>=0&&collect<1
   if(!item.visible)continue
   const fraction=smoothstep(sec,0,.42)
   const bounce=.12*abs(sin(sec*12))*Math.exp(-5*sec)*(1-fraction)
   const rest=resting.pos
   item.position.lerpVectors(rest,struck.pos,cut)
   item.quaternion.copy(resting.rot).slerp(struck.rot,cut)
   if(fraction<1){
    start.set(0,.595+1.19*i,0).addScaledVector(away,-.145*n.s).applyQuaternion(fallingRot).add(pivot)
    item.position.lerp(start,1-fraction)
    item.quaternion.slerp(fallingRot,1-fraction)
   }
   item.position.y+=bounce+kick+.18*collect
   if(resting.wet)item.position.y+=.037*sin(now*2.6+i)
   // Across points to the left of the fall line so local Z points up.
   if(half)item.rotateY((half===1?0:Math.PI)+half*(1.04*cut+kick*.87))
   else item.rotateY(i*1.74+.54*(1-fraction)+kick*4)
   item.scale.copy(resting.scale).multiplyScalar(1-collect)
  }
  still=removed?collect>=1:!afloat&&elapsed>=settleTime&&(!emit||u>.3)
 }
 return {group,dispose,update,away,log}
}

// Only split rocks get a crack uniform. Undamaged rocks still share their
// inexpensive instance group. Fragments land individually on the bank.
function ore(ctx,n,models,matrix,state,viewer,emit){
 const {scene,t,fx,stone,shale}=ctx
 const {group,own,dispose}=eventRoot(scene,'Mining '+n.id)
 const {at,down,damage}=state
 const origin=vec(n.x,t.height(n.x,n.z),n.z)
 const towards=vec(viewer.x-n.x,0,viewer.z-n.z).normalize()
 const since=down?down-240:at
 const rng=seeded(287+n.id*17)
 const strength=down?1:damage/rockStrikes(n)
 let main
 if(at-since<.61){
  const mat=own(rockMaterial(t,strength))
  main=new T.InstancedMesh(models[0].mesh.geometry,mat,1)
  main.name='Splitting ironstone'
  main.setMatrixAt(0,matrix)
  main.castShadow=main.receiveShadow=true
  group.add(main)
 }
 if(emit){
  const p=origin.clone().addScaledVector(towards,.49*n.s)
  p.y+=.56*n.s
  fx.burst(at,p,'stone',down?48:16,towards)
 }
 const fragments=[]
 let rubble
 if(down){
  rubble=new T.InstancedMesh(shale,stone,15)
  rubble.name='Spent ore'
  rubble.castShadow=rubble.receiveShadow=true
  rubble.frustumCulled=false
  group.add(rubble)
  for(let i=0;i<rubble.count;i++){
   const a=2.4*i+rng()*.52,r=.13+.72*rng()
   const x=origin.x+r*cos(a),z=origin.z+r*sin(a)
   const size=(.14+.2*rng())*(1-r*.61)
   const target=vec(x,t.height(x,z),z)
   const start=vec(n.x+.43*r*cos(a),origin.y+.16+rng()*.54,n.z+.43*r*sin(a))
   const spin=rng()*5
   fragments.push({size,target,start,spin})
  }
 }
 const temp=new T.Object3D()
 let still=false
 function update(now){
  if(still)return
  const u=now-since
  if(main){
   const jolt=emit?.025*sin(39*u)*Math.exp(-9*u):0
   main.position.copy(origin)
   main.scale.setScalar(1+jolt)
   if(down){
    main.scale.y*=1-.999*smoothstep(u,.028,.46)
    main.scale.x=main.scale.z=1-.76*smoothstep(u,.15,.46)
    main.visible=u<.46
   }
   main.position.sub(temp.position.copy(origin).multiply(main.scale))
  }
  if(rubble){
   for(let i=0;i<fragments.length;i++){
    const {size,target,start,spin}=fragments[i]
    const f=smoothstep(u,0,.49+spin*.031)
    temp.position.lerpVectors(start,target,f)
    temp.position.y+=4*f*(1-f)*(.11+spin*.04)
    temp.rotation.set(1.7*f*spin,spin,f*spin*2.7)
    temp.scale.set(size,size*.62,size*.85).multiplyScalar(.21+.79*smoothstep(u,0,.16))
    temp.updateMatrix()
    rubble.setMatrixAt(i,temp.matrix)
   }
   rubble.instanceMatrix.needsUpdate=true
  }
  still=u>.72
 }
 return {group,update,dispose}
}

export function harvest(scene,t,quality,source){
 const bark=new T.MeshStandardMaterial().copy(source)
 for(const own of ['windDepth','prune'])delete bark.userData[own]
 const stem=bark.clone()
 stem.vertexColors=true
 const fx=debris(scene,t,quality==='low')
 const cutWood=heartwood(),notch=cutWood.clone()
 notch.vertexColors=true
 notch.emissive.set(0x1d0e05)
 const ctx={scene,t,bark,stem,fx,cutWood,notch,logGeo:bole(),billet:bole(true),grain:splitGrain(),
  stone:rockMaterial(t),shale:block(823),
  flake:new T.IcosahedronGeometry(1,0),fibre:new T.MeshLambertMaterial(),
  spray:new T.PlaneGeometry(1,1),twig:new T.CylinderGeometry(.72,1,1,4)}
 const active=new Map()
 let now=0,tick=-1,arrival=0,loaded=false
 function adjust(e){
  for(const event of active.values()){
   const {n}=event
   if(!e||Math.hypot(n.x-e.x,n.z-e.z)<e.r+(n.type==='pine'?12:2))event.dirty=true
  }
 }
 function sync(n,models,matrix,tint,w,p,d){
  const down=w.felled[n.id],damage=w.damage?.[n.id]||0,log=w.logs?.[n.id]
  const previous=active.get(n.id)
  if(!previous&&!down&&!damage&&!log)return false
  const key=[down,damage,log?.at,log?.hits].join('/')
  if(previous?.key===key&&!previous.dirty&&d<44)return true
  if(previous){
   previous.dispose()
   active.delete(n.id)
  }
  const grounded=t.height(n.x,n.z)>n.y-1.1
  if(d>40||down===-1||!down&&!damage&&!log||!grounded&&!log)return false
  const emit=loaded&&d<24&&!previous?.dirty&&
    (previous||damage===1||log&&w.time-log.at<.26||n.type==='rock'&&abs(down-w.time-240)<.26)
  const state={at:now,log,down,damage,grounded}
  const event=n.type==='pine'?tree(ctx,n,models,matrix.clone(),tint,state,p,previous,!!emit):
    ore(ctx,n,models,matrix,state,p,!!emit)
  active.set(n.id,{...event,key,n})
  return true
 }
 function begin(w){
  const stamp=performance.now()
  if(w.time!==tick){tick=w.time;arrival=stamp}
  now=(w.time||0)+Math.min(.099,(stamp-arrival)*.001)
 }
 function update(){
  for(const event of active.values())event.update(now)
  fx.update(now)
  loaded=true
 }
 return {begin,sync,update,fx,adjust}
}

// Three distinct sets of fruit hang from the actual cane tips. Picking
// never removes the leaf mass. The server's regrowth deadline sets the
// blossom, green fruit and ripe fruit phases for late joiners as well.
export function currants(scene,models,capacity,fx){
 const tips=models[0][0].mesh.geometry.userData.tips
 const count=capacity*tips.length
 const berry=new T.IcosahedronGeometry(1,0)
 berry.setAttribute('normal',berry.attributes.position.clone())
 const fruit=new T.InstancedMesh(berry,
  new T.MeshStandardMaterial({roughness:.27}),count*5)
 const blossom=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
  new T.MeshLambertMaterial({color:0xffefd7}),count*5)
 fruit.name='Red currants'
 blossom.name='Currant blossoms'
 for(const m of [fruit,blossom]){
  m.receiveShadow=true;m.frustumCulled=false
  scene.add(m)
 }
 const previous=new Map(), bushes=[]
 const temp=new T.Object3D(), color=new T.Color(), point=vec()
 const pale=new T.Color(0x9eac49), ripe=new T.Color(0xef391e)
 let dirty=true,changing=false,last=-1,cursor=0
 function reset(){cursor=0}
 function add(n,matrix,w){
  const remaining=w.felled[n.id]||0,stage=remaining?3:w.damage?.[n.id]||0
  const old=previous.get(n.id)
  previous.set(n.id,stage)
  if(old!==undefined&&stage>old){
   const q=point.set(0,.63,0).applyMatrix4(matrix)
   fx.burst(w.time,q,'needles',12)
  }
  const cached=bushes[cursor]
  if(cached?.matrix!==matrix||cached.stage!==stage||cached.remaining!==remaining){
   bushes[cursor]={matrix,remaining,stage}
   dirty=true
  }
  cursor++
 }
 function update(now){
  if(cursor!==bushes.length){bushes.length=cursor;dirty=true}
  if(!dirty&&(!changing||now-last<.2))return
  changing=dirty=false;last=now
  fruit.count=blossom.count=0
  for(const {matrix,remaining,stage} of bushes){
   const time=remaining-now
   if(remaining)changing=true
   if(time>=37)continue
   const bloom=remaining?smoothstep(time,8,17)*(1-smoothstep(time,29,37)):0
   const radius=remaining?1-smoothstep(time,1,18):1
   const tint=remaining?1-smoothstep(time,0,8):1
   for(let k=0;k<tips.length;k++){
    if(!remaining&&k%3<stage)continue
    point.copy(tips[k]).applyMatrix4(matrix)
    for(let i=0;i<5;i++){
     const a=i*2.4+k
     const r=.032*(1-.071*i)*radius
     if(r>.003){
      temp.position.set(point.x+.017*cos(a)*radius,point.y+(.009-.028*i)*radius,point.z+.017*sin(a)*radius)
      temp.scale.set(r,r*1.08,r)
      temp.updateMatrix()
      color.copy(pale).lerp(ripe,tint).multiplyScalar(.94+.36*cos(a))
      fruit.setMatrixAt(fruit.count,temp.matrix)
      fruit.setColorAt(fruit.count++,color)
     }
     if(bloom>.03){
      const b=i*tau/5
      temp.position.set(point.x+.033*cos(b)*bloom,point.y+.019*sin(b)*bloom,point.z+.03*sin(b)*bloom)
      temp.scale.set(.032*bloom,.021*bloom,.034*bloom)
      temp.updateMatrix()
      blossom.setMatrixAt(blossom.count++,temp.matrix)
     }
    }
   }
  }
  for(const m of [fruit,blossom]){
   m.visible=m.count>0
   if(m.visible)m.instanceMatrix.needsUpdate=true
  }
  if(fruit.instanceColor)fruit.instanceColor.needsUpdate=true
 }
 return {reset,add,update}
}
