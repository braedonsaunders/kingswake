import {weathering,foliage,naked} from './seasonView.js'
import * as T from 'three/webgpu'
import {canopyBuffer,trimTree} from './canopy.js'
import {bedding,leafFall} from './woodlandLitter.js'
import {treeModels,saplings} from './woodlandTrees.js'
import {paint,tau,stroke} from './wildPlants.js'
import {block,weathered,rockMaterial,studs,studStuff,seamTint} from './wildRocks.js'
import {seams,seamAt,richPocket} from '../shared/materials.js'
import {treeStrikes,rockStrikes,settleTime} from '../shared/woods.js'
import {streetRandom} from '../shared/streets.js'
import {axeCuts,kerf} from './axeCut.js'

const {sin,cos,min,max,abs,sqrt}=Math
const Y=new T.Vector3(0,1,0)
const {smoothstep}=T.MathUtils

// Only rewrite the active portion of each instance pool when crossing a
// distance band. Shadow cameras also see these batches behind the player.
export function pool(root,quality){
 const batches=[]
 const color=new T.Color()
 function group(name,geometry,material,capacity,shadows=false){
  const mesh=new T.InstancedMesh(geometry,material,capacity)
  mesh.name=name
  if(material.transparent)mesh.renderOrder=-12
  mesh.visible=false
  mesh.frustumCulled=false
  mesh.matrixAutoUpdate=false
  mesh.castShadow=quality!=='low'&&shadows
  mesh.receiveShadow=quality!=='low'
  if(material.kw?.place)mesh.instanceMatrix=new T.StorageInstancedBufferAttribute(mesh.instanceMatrix.array,16)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.setColorAt(0,color)
  mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  root.add(mesh)
  mesh.count=0
  batches.push(mesh)
  // Some are only here for the shade they throw. They come after the others.
  const unseen=mesh.userData.unseen=[]
  if(mesh.castShadow){
   mesh.onBeforeRender=(_,scene,camera)=>{mesh.count=camera.sunEye?mesh.userData.all:mesh.userData.seen}
   mesh.onAfterRender=()=>{mesh.count=mesh.userData.seen}
  }
  const room=material.userData.prune?canopyBuffer(geometry,capacity):null
  const put=(matrix,r=1,g=r,b=r,prune)=>{
   if(room&&mesh.count<capacity)trimTree(room,mesh.count,prune)
   if(mesh.count>=capacity)return
   mesh.setMatrixAt(mesh.count,matrix)
   mesh.setColorAt(mesh.count,color.setRGB(r,g,b))
   return mesh.count++
  }
  mesh.userData.put=put
  put.shade=mesh.castShadow?(matrix,prune)=>{unseen.push(matrix,prune)}:()=>{}
  return put
 }
 function begin(){for(const m of batches){m.count=0;m.userData.unseen.length=0}}
 function end(){
  for(const m of batches){
   const {unseen}=m.userData,seen=m.userData.seen=m.count
   for(let i=0;i<unseen.length;i+=2)m.userData.put(unseen[i],1,1,1,unseen[i+1])
   m.userData.all=m.count
   m.visible=m.count>0
   if(!m.visible)continue
   for(const a of [m.instanceMatrix,m.instanceColor]){
    a.clearUpdateRanges()
    a.addUpdateRange(0,m.count*a.itemSize)
    a.needsUpdate=true
   }
   m.count=seen
  }
 }
 return {group,begin,end}
}

// Who stands at a tree with an axe: the one who is nearest to it.
function whose(g,n){
 let best=null,d=9
 for(const p of [g.walker,...(g.players||[]).map(p=>p.travel)])if(p){const k=(p.x-n.x)**2+(p.z-n.z)**2;if(k<d)best=p,d=k}
 return best
}

function ringMap(){
 const r=streetRandom(851)
 const map=paint(256,256,c=>{
  c.fillStyle='#5a3624';c.fillRect(0,0,256,256)
  for(let i=27;i>0;i--){
   c.beginPath()
   for(let k=0;k<=80;k++){
    const a=tau*k/80,d=(4.29*i+r()*2.6)*(1+.038*sin(a*6)+.027*cos(3*a))
    c.lineTo(122+cos(a)*d,128+sin(a)*d)
   }
   c.fillStyle=i>24?'#e0bc7d':i%3?'#cc9357':'#bd8143'
   c.fill();c.strokeStyle='#653419a1';c.stroke()
  }
  for(let i=0;i<14;i++){
   const a=r()*tau,l=45+r()*69
   stroke(c,'#462313b8',.5+1.7*r(),128+cos(a)*120,128+sin(a)*120,128+cos(a)*l,128+sin(a)*l)
  }
 })
 return new T.MeshLambertMaterial({map,side:T.DoubleSide})
}

// The falling tree rotates about the saw kerf. At impact the lower
// sawlog remains where the server put it, aligned with the last stroke.
function timber(group,models,chart,wood){
 const ends=group('Heartwood',new T.CircleGeometry(1,18).rotateX(-Math.PI/2),wood,512)
 const shell=new T.CylinderGeometry(.97,1.075,1,18,1,true)
 shell.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(shell.attributes.position.count*3).fill(1),3))
 const pine=group('Split logs',shell,models.pine,256,true)
 const birch=group('Birch logs',shell,models.birch,256,true)
 const cut=group('Fresh axe cuts',new T.CylinderGeometry(1.01,1.01,1,13,1,true),wood,256)
 const fragment=group('Wood splinters',new T.TetrahedronGeometry(),new T.MeshLambertMaterial({color:0xe9b773}),960)
 const p=new T.Object3D(),v=new T.Vector3(),axis=new T.Vector3(),q=new T.Quaternion()
 function barrel(batch,x,y,z,r,h,tilt=0){
  p.position.set(x,y,z)
  if(tilt)p.quaternion.copy(tilt)
  else p.quaternion.identity()
  p.scale.set(r,h,r);p.updateMatrix();batch(p.matrix)
 }
 function chips(n,count,age=99,settled=0){
  n.chipGround??=[]
  const r=streetRandom(n.form+537)
  for(let j=0;j<count;j++){
   // Most of them fly back at whoever swings.
   const a=n.cut==null?tau*r():Math.PI/2-n.cut+(r()-.5)*2.7,dist=n.radius+.09+r()*.64
   const t=min(1,(j<settled?99:age)*(1.15+.65*r()))
   const ground=n.chipGround[j]??=chart.height(n.x+dist*cos(a),n.z+dist*sin(a))
   p.position.set(n.x+t*dist*cos(a),ground+.018+(n.y-ground+kerf*n.s)*(1-t)+1.87*t*(1-t),n.z+t*dist*sin(a))
   p.rotation.set(.26*r(),a+2*t,.48*r())
   p.scale.set(.071+.098*r(),.014+.033*r(),.019+.027*r())
   p.updateMatrix()
   fragment(p.matrix,.71+.45*r())
  }
 }
 return function show(n,log,hits,g,distance){
  const {x,y,z,s,radius}=n
  const r=radius*1.025
  const material=n.form%4===1?birch:pine
  const split=y+kerf*s
  if(hits){
   const age=(g.clock-n.struck)*1.76
   chips(n,hits*3,age,(hits-1)*3)
   return age<1
  }
  let t=1
  if(log){
   // Interpolate the 10 Hz world clock between snapshots. Bound local
   // prediction so reconnecting never restarts a settled log.
   const age=max(0,g.w.time-log.at)
   if(n.logAt!==log.at||n.logRevision!==chart.version){
    n.logAt=log.at;n.logRevision=chart.version
    n.start=g.clock-age
    const rise=chart.height(log.x+log.dx*1.89,log.z+log.dz*1.89)-chart.height(log.x-log.dx*1.89,log.z-log.dz*1.89)
    n.slope=max(-.59,min(.59,rise/3.78))
   }
   t=max(age,min(age+.14,g.clock-n.start))/settleTime
  }
  if(distance<23**2){
   p.position.set(x,y,z)
   p.rotation.set(0,n.angle,0);p.scale.setScalar(s);p.updateMatrix()
   models.sections[n.form].base(p.matrix,n.tone)
   barrel(ends,x,split,z,r,1)
   chips(n,15,t*1.6)
  }else if(distance<50**2){
   barrel(material,x,split-.72,z,r,1.44)
   barrel(ends,x,split,z,r,1)
  }
  if(!log)return false
  const {dx,dz}=log,slope=n.slope
  const length=4.25*sqrt(1+slope*slope)
  const recoil=t>=1?0:max(0,sin((t-.676)*37))*(1-smoothstep(t,.76,1))
  const height=log.y+r*.83+.092*abs(sin((t-.676)*37))*(1-smoothstep(t,.676,1))
  if(!log.hits&&distance<50**2){
   const u=min(t/.676,1),contact=smoothstep(t,.57,.676)
   const angle=(Math.PI/2-Math.atan(slope))*(u*u*.82+.18*u)-.056*recoil
   axis.set(dz,0,-dx)
   p.quaternion.setFromAxisAngle(axis,angle).multiply(q.setFromAxisAngle(Y,n.angle))
   const baseY=split+contact*(height-2.125*slope-split)
   const offset=contact*.225
   p.position.set(x+offset*dx,baseY,z+offset*dz).add(v.set(0,-.74*s,0).applyQuaternion(p.quaternion))
   p.scale.setScalar(s)
   p.updateMatrix()
   models.sections[n.form].top(p.matrix,n.tone)
   models.levels[0][n.form][1](p.matrix,n.tone);models.levels[1][n.form][1].shade(p.matrix.clone())
   barrel(ends,x+offset*dx,baseY,z+offset*dz,r,1,p.quaternion)
   return t<1
  }
  axis.set(dx,slope,dz).normalize()
  q.setFromUnitVectors(Y,axis)
  barrel(material,log.x,height,log.z,r,length,q)
  for(const sign of [-.5,.5]){
   v.set(log.x,height,log.z).addScaledVector(axis,length*sign)
   barrel(ends,v.x,v.y,v.z,r*(sign>0?.974:1.08),1,q)
  }
  if(log.hits)barrel(cut,log.x,height,log.z,r*1.045,.14,q)
  return t<1
 }
}

// Keep the fracture pattern across strokes and throw fresh flakes from
// the surface. A remote miner can also break the outcrop in front of us.
function quarry(group,chart,stone){
 const fragments=group('Granite flakes',block(738,false,4),stone,320)
 const o=new T.Object3D()
 return function strike(n,stage,now){
  if(n.stage!==stage){
   n.strike=n.stage==null?-Infinity:now
   n.stage=stage
  }
  const age=now-n.strike,broken=stage<0
  if(!stage||age>1.16)return false
  const count=broken?26:9,r=streetRandom(384+Math.floor(n.angle*541)+stage)
  if(!n.flakes||n.flakesVersion!==chart.version){
   n.flakes=[];n.flakesVersion=chart.version
  }
  for(let j=0;j<count;j++){
   const a=j*2.399+n.angle,c=cos(a),s=sin(a)
   const radius=(broken?.63:1.08)*n.s+.36+1.04*abs(sin(57*a))
   const t=min(1,age/(.42+r()*.45))
   const path=radius*t+(broken?.21:.72)*n.s*(1-t)
   const ground=n.flakes[(broken?10:0)+j]??=chart.height(n.x+radius*c,n.z+radius*s)
   const y=(n.y+n.height*(.48+r()*.47))*(1-t)+ground*t+(1.34+r()*1.74)*t*(1-t)
   const size=(.042+.078*r())*(1-smoothstep(age,.84,1.16))*(broken?1.75:1)
   o.position.set(n.x+c*path,y,n.z+s*path)
   o.rotation.set(j+t*7,a,2.24*t)
   o.scale.set(size,size*.55,size*1.47)
   o.updateMatrix()
   const col=.72+r()*.66
   fragments(o.matrix,col,col*1.02,col*1.07)
  }
  return true
 }
}

export function nearTrees(root,chart,map,clock,quality,reach){
 const {group,begin,end}=pool(root,quality),wide=pool(root,quality)
 const soil=bedding(group,chart)
 const leaves=leafFall(pool(root,quality),clock,quality)
 const high=quality==='high',low=quality==='low'
 // The fine model close by, the plainer one across the clearing. Each turns into the
 // next before it is swapped for it, so none of these edges can be seen.
 const close=low?15:high?32:25,clearing=low?34:high?60:50,copse=low?11:high?20:16
 const models=treeModels(map,clock,group,reach,wide.group,{close,clearing}),young=saplings(map,clock,group,{out:copse,close:high?11:8})
 const rings=ringMap(),showLog=timber(group,models,chart,rings),cuts=axeCuts(root,models.sections,rings.map,quality!=='low')
 const stone=rockMaterial()
 const flakes=quarry(group,chart,stone)
 // Six stones, each as fine as it is near.
 const stones=d=>[0,1,2,3,4,5].map(i=>weathered(112+i,i%3===2,d)),slabs=stones(quality==='low'?8:14)
 const rock=slabs.map(g=>group('Lichen granite',g,stone,80,true)),middling=stones(quality==='low'?3:5).map(g=>group('Lichen granite, further off',g,stone,300,true))
 const cracked=[.23,.55,.92].map(damage=>{
  const broken=rockMaterial(damage)
  return slabs.map(g=>group('Fractured granite',g,broken,24,true))
 })
 const bank=low?63:high?114:97
 const ores={};for(const k in seams){const m=new T.MeshStandardMaterial({name:'Seam · '+k,vertexColors:true,...studStuff[k]});ores[k]=[0,1,2,3,4,5].map(i=>{let put;return (...a)=>(put??=group('Seam · '+k,studs(k,112+i,i%3===2),m,24,true))(...a)})}
 const distant=stones(1).map(g=>group('Erratics',g,stone,400))
 const temp=new T.Object3D()
 let cx=Infinity,cz=Infinity,last='',previous='',moving=false
 let fx=0,fz=0
 const look=new T.Vector3()
 // The trees across the clearing. Which of them are out there is settled here, and
 // the finer pool draws whatever is left. It only needs doing now and then.
 let ox=Infinity,oz=Infinity,hx=0,hz=0,seenAt='',stamp=0
 const pose=n=>{if(!n.pose){temp.position.set(n.x,n.y,n.z);temp.rotation.set(0,n.angle,0);temp.scale.setScalar(n.s);temp.updateMatrix();n.pose=temp.matrix.clone();n.poseY=n.y}else if(n.poseY!==n.y)n.pose.elements[13]=n.poseY=n.y;return n.pose}
 // Whatever is young and green in the brush and is close enough to be looked at.
 function copsed(x,z,...rings){
  for(const ring of rings)for(const t of ring.cache.values()){
   if(!t.mesh||abs(t.x-x)>t.span*.5+copse||abs(t.z-z)>t.span*.5+copse)continue
   const {stem,spray}=t.mesh.geometry.attributes
   if(!t.young){t.young=[];for(let i=0;i<spray.count;i++){const k=spray.getZ(i);if(k===14||k===15)t.young.push({i,kind:k-14,angle:tau*((spray.getX(i)*7.31+i*.37)%1),tone:spray.getW(i)})}}
   for(const o of t.young){
    const h=stem.getW(o.i),X=stem.getX(o.i),Z=stem.getZ(o.i),d=(X-x)**2+(Z-z)**2;if(h<=0||d>(copse+1.2)**2)continue
    if(!o.pose){const s=h/14.2;temp.position.set(X,stem.getY(o.i)-.04,Z);temp.rotation.set(0,o.angle,0);temp.scale.setScalar(s);temp.updateMatrix();o.pose=temp.matrix.clone()}
    const near=d<(high?11:8)**2,[bole,crown]=young[near?0:1][o.kind]
    const k=o.tone;bole(o.pose,k);crown(o.pose,k*(o.kind?1.7:2.05),k*(o.kind?1.68:2.2),k*(o.kind?1.2:1.3))
    if(near){young[1][o.kind][0].shade(o.pose);young[1][o.kind][1].shade(o.pose)}
   }
  }
 }
 function across(x,z,stands,excluded,revision,felled){
  const key=revision+'/'+stands.revision+'/'+weathering.revision,l=Math.hypot(look.x,look.z)||1,ax=look.x/l,az=look.z/l
  if(key===seenAt&&(x-ox)**2+(z-oz)**2<20&&ax*hx+az*hz>.93)return
  seenAt=key;ox=x;oz=z;hx=ax;hz=az;stamp++
  wide.begin()
  const steep=abs(look.y)>.8
  for(const tile of stands.cache.values()){
   if(!tile.nodes||abs(tile.x-x)>tile.span*.5+reach||abs(tile.z-z)>tile.span*.5+reach)continue
   for(const n of tile.nodes){
    if(n.type!=='tree')continue
    const dx=n.x-x,dz=n.z-z,d=dx*dx+dz*dz
    if(d<clearing*clearing||d>reach*reach||n.buried||felled[n.id]||excluded(n))continue
    n.out=stamp
    if(!steep&&dx*ax+dz*az<.02*sqrt(d))continue
    pose(n)
    const [bole,crown]=models.beyond[n.form],amber=n.amber??=sin(n.angle*4)
    bole(n.pose,n.tone,n.tone,n.tone,n.prune)
    // No shadow falls this far out, so the leaves carry their own.
    const k=n.tone*.8
    foliage(crown,n,k,amber)
   }
  }
  wide.end()
 }
 function update(camera,g,stands,excluded,revision,brush,ground){
  const {x,z}=camera.position
  look.set(0,0,-1).applyQuaternion(camera.quaternion)
  const {damage={},logs={},felled={}}=g.w?.province??{}
  across(x,z,stands,excluded,revision,felled)
  const state=stamp+'|'+brush.revision+'/'+ground.revision+'|'+revision+'|'+JSON.stringify(damage)+'|'+Object.values(logs).map(o=>o.id+o.hits).join('/')
  if(!moving&&(look.x-fx)**2+(look.z-fz)**2<.035&&state===last&&previous===stands.revision&&(x-cx)**2+(z-cz)**2<1.21){
   leaves.frame(g)
   return
  }
  fx=look.x;fz=look.z
  last=state;previous=stands.revision;cx=x;cz=z
  moving=false
  leaves.twigs.length=0
  begin();cuts.begin()
  for(const tile of stands.cache.values()){
   if(!tile.nodes||abs(tile.x-x)>tile.span*.5+bank||abs(tile.z-z)>tile.span*.5+bank)continue
   for(const n of tile.nodes){
    const distance=(n.x-x)**2+(n.z-z)**2
    if(distance>bank*bank||n.buried||excluded(n))continue
    const rear=(n.x-x)*fx+(n.z-z)*fz < -3-.16*sqrt(distance)
    const removed=felled[n.id],hits=damage[n.id]
    if(!removed||removed!==-1&&n.type==='tree')soil(n,distance)
    if(n.type==='rock'){
     if(distance<22**2&&removed!==-1&&flakes(n,removed?-1:hits||0,g.clock))moving=true
     if(removed||rear&&distance>39**2)continue
     const limit=bank*(.55+.45*min(n.s,1))
     if(distance>limit*limit)continue
     const fade=1-smoothstep(distance,(limit-16)**2,limit*limit)
     temp.position.set(n.x,n.y-n.height*(1-fade),n.z)
     temp.rotation.set(.09*sin(n.angle),n.angle,.14*cos(n.angle))
     temp.scale.set(n.s,n.height,n.s*.82)
     temp.updateMatrix()
     const kind=n.form+(sin(n.angle*97)>0?3:0),seam=seamAt(g.w.province,n,g.w.time),light=richPocket(n,seam)?1.38:.79+.17*cos(n.angle),[tr,tg,tb]=seamTint[seam]||[1,1,1]
     // The rock keeps its mineral colour at range. Only draw individual
     // crystals up close, even where a whole hillside carries ore.
     if(seam&&distance<(low?16:high?32:24)**2)ores[seam][kind](temp.matrix)
     if(hits){
      const frac=hits/rockStrikes(n)
      cracked[min(2,Math.floor(3*frac))][kind](temp.matrix,light*(1-.27*frac)*tr,light*(1-.27*frac)*tg,light*(1-.27*frac)*tb)
     }
     else{const moss=n.stand==='boulder_field';(distance>39**2?distant:distance>13**2?middling:rock)[kind](temp.matrix,light*(moss?.84:1.12)*tr,light*(moss?1.18:1.05)*tg,light*(moss?.74:1)*tb)}
     continue
    }
    if(removed){
     if(removed!==-1&&showLog(n,logs[n.id],0,g,distance))moving=true
     if(distance<21**2&&logs[n.id]&&g.clock-n.start<3.1)leaves.twigs.push(n)
     continue
    }
    if(distance<14**2&&(n.form%4===1||n.form%4===2))leaves.twigs.push(n)
    if(n.out===stamp||distance>(clearing+7)**2)continue
    if(hits&&n.cut==null){const by=whose(g,n);n.cut=by?Math.atan2(by.x-n.x,by.z-n.z):n.angle}
    if(n.hits!==hits){n.struck=n.hits==null&&distance>7**2?-99:g.clock;n.hits=hits}
    if(hits&&showLog(n,null,hits,g,distance))moving=true
    pose(n)
    // What is behind one's back only throws its shade, and so does the plain
    // model of a tree that is looked at in the fine one.
    const fine=distance<close*close,plain=models.levels[1][n.form]
    if(rear||fine){plain[0].shade(n.pose,n.prune);if(!naked(n))plain[1].shade(n.pose,n.prune);if(rear)continue}
    const [bole,crown]=fine?models.levels[0][n.form]:plain
    if(hits&&fine)cuts.show(n,hits);else bole(n.pose,n.tone,n.tone,n.tone,n.prune)
    const amber=n.amber??=sin(n.angle*4)
    foliage(crown,n,n.tone,amber)
   }
  }
  copsed(x,z,brush,ground)
  end();cuts.end()
  leaves.frame(g)
 }
 return {update,stone,copse}
}
