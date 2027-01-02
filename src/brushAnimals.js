import * as T from 'three'
import {markers} from './animalPose.js'

// Small residents of the logs and shallows. Rings are in millimetres.
// A single draw per animal, including feet, fur, whiskers and catchlights.
// Two relative poses extend the legs and breathe or turn the brush.
const {sin,cos,PI,min,max,hypot}=Math
const cache=new Map(),paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.79})
const ink=0x100f0d,cream=0xffe8bb,black=0x2d1d16
function carve(kind,near){
 const positions=[],colors=[],index=[],bound=[],rest=[],tones=new Map()
 const frog=kind==='frog',chip=kind==='chipmunk'
 const sides=near?16:8
 let seed=118
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function point(x,y,z,tint,part){
  positions.push(x*.001,y*.001,z*.001)
  let c=tones.get(tint)
  if(!c){c=new T.Color(tint);tones.set(tint,c)}
  const l=.84+.28*rand()
  colors.push(c.r*l,c.g*l,c.b*l)
  let dx=0,dy=0,dz=0,rx=0,ry=0,rz=0
  if(part==='hind'){
   const a=max(0,1-y/(frog?81:96))
   dz=a*(frog?139:54);dy=a*(frog?16:13)
  }else if(part==='fore'){
   const a=max(0,1-y/93)
   dz=-a*(frog?38:44);dy=a*14
  }else if(part==='brush'){
   const a=min(1,max(0,(y-89)/239))
   dz=a*(chip?36:105);dy=-a*58
   rx=a*42;rz=a*23
  }else if(part==='throat'){
   ry=-(85-y)*.24;rz=-13;rx=x*.24
  }else if(part==='head'){
   const a=min(1,max(0,(-z-54)/98))
   ry=a*5;rx=a*6
  }
  bound.push(dx*.001,dy*.001,dz*.001)
  rest.push(rx*.001,ry*.001,rz*.001)
 }
 // Increasing angle goes from crown towards the right cheek.
 function rings(n,rows,sample){
  const start=positions.length/3
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
   const a=i*2*PI/n
   sample(j,sin(a),cos(a),i)
   if(!j)continue
   const u=start+(j-1)*n+i,v=start+(j-1)*n+(i+1)%n
   index.push(u,u+n,v,v,u+n,v+n)
  }
 }
 function body(rows,tone,part,n=sides){
  rings(n,rows.length,(j,s,c,i)=>{
   const [z,y,w,h]=rows[j]
   point(w*s,y+h*c,z,typeof tone==='function'?tone(j,s,c,i):tone,part)
  })
 }
 function bulb(tone,x,y,z,w,h,l,part,angle=0,n=sides){
  const rows=n/2+1
  rings(n,rows,(j,s,c)=>{
   const a=j*PI/(rows-1),u=h*sin(a)*c,v=-l*cos(a)
   point(x+w*sin(a)*s,y+u*cos(angle)-v*sin(angle),z+u*sin(angle)+v*cos(angle),
    typeof tone==='function'?tone(c,s,j):tone,part)
  })
 }
 // A taper with a local frame, for the toes, ear rims and guard hairs.
 function strand(line,r0,r1,tone,part,n=5){
  const last=line.length-1
  rings(n,line.length,(j,s,c)=>{
   const [x,y,z]=line[j],a=line[max(0,j-1)],b=line[min(j+1,last)]
   const d=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1
   const u=(b[0]-a[0])/d,v=(b[1]-a[1])/d,w=(b[2]-a[2])/d
   const l=hypot(u,w),p=l?w/l:1,q=l?-u/l:0
   const r=r0+(r1-r0)*j/last
   point(x+r*(p*s+v*q*c),y+r*(w*p-u*q)*c,z+r*(q*s-v*p*c),tone,part)
  })
 }
 if(frog){
  // Green frog: squared snout, a pale jaw line, folds that end before
  // the hip and a large bronze tympanum behind each horizontal pupil.
  const back=0x53663a,lip=0xcfc782,bodyGreen=0x719239
  const rows=[[-191,93,1,1],[-186,94,31,14],[-166,98,58,24],[-148,100,73,36],[-120,99,84,39],[-93,94,85,44],[-48,84,83,54],[-16,77,84,55],[19,73,85,53],[60,68,75,47],[105,66,53,38],[136,71,27,24],[152,73,2,3]]
  body(rows,(j,s,c)=>c<-.46?lip:c<-.28&&j<6?0xffeda8:c<-.16&&j<6?0x302b17:
   j<6?(c>.3?bodyGreen:0x8cac3b):rand()<.29?0x374928:back,'',near?40:16)
  bulb(0xe9c747,0,63,-116,66,38,60,'throat')
  for(const f of [-1,1]){
   const spot=(col,x,y,z,w,h,l,part,angle,n)=>bulb(col,x*f,y,z,w,h,l,part,angle,n)
   spot(0x759236,57,129,-134,29,32,36)
   spot(0x3b3020,78,101,-81,11,24,25)
   spot(0xb0934b,82,102,-81,8,20,21)
   spot(0x776038,85,102,-81,6,16,17)
   spot(0xac8d47,86,104,-84,6,5,5)
   spot(0x262313,68,139,-150,23,22,24)
   spot(0xd5ae47,73,140,-155,20,19,21)
   spot(ink,78,141,-160,17,7,18)
   spot(0xfffde7,86,149,-168,3,3,3)
   spot(0x22240f,33,115,-172,4,3,5)
   strand([[f*61,146,-117],[f*55,133,-78],[f*57,123,-36],[f*57,113,14],[f*51,108,51],[f*44,98,82]],5,1.6,0xb1ad56)
   spot(back,83,56,58,42,43,87,'hind',.29)
   spot(0x87964b,102,32,98,28,24,83,'hind',-.22)
   spot(0x697744,104,15,85,22,14,77,'hind')
   spot(0x879d42,82,59,-63,24,24,47,'fore',.49)
   strand([[f*87,51,-40],[f*97,38,-51],[f*102,25,-68],[f*98,11,-92]],16,9,0xa4a953,'fore',9)
   if(!near)continue
   for(let i=0;i<4;i++){
    const x=f*(102+15*(i-1.5)),z=-136+8*Math.abs(i-1)
    strand([[98*f,11,-92],[x,6,-111],[x+f*(i-2)*6,4,z]],4,1.5,lip,'fore')
    strand([[102*f,12,38],[x,7,23],[x+f*(i-2)*7,4,-21+i*8]],5,2,0x939748,'hind')
   }
   for(let j=0;j<16;j++){
    const a=.35+rand(),i=5+Math.floor(rand()*5),[z,y,w,h]=rows[i]
    spot(j%2?0x293b1f:0xb2ae55,w*sin(a),y+h*cos(a),z,4,2.6,3+rand()*6,'',0,6)
   }
   for(let j=0;j<4;j++)spot(0x384421,112,74-j*5,j*33+8,12,16,7,'hind',.65,8)
  }
 }else{
  const rust=chip?0x996743:0xb95325,gold=chip?0xd49153:0xe5883f
  const belly=chip?0xffe3b5:0xffead0,walnut=chip?0x573621:0x753516
  // Continuous stripes wrap the spine, narrowing together at the rump.
  const rows=[[-128,124,1,1],[-114,120,32,43],[-81,116,51,61],[-44,109,59,68],[-7,105,62,71],[34,104,65,73],[71,101,67,79],[106,99,59,72],[137,103,42,49],[152,106,8,13],[155,106,1,2]]
  function coat(c){
   if(c<-.28)return belly
   if(c<-.22)return walnut
   if(chip){
    const u=Math.acos(c)
    if(u<.11||Math.abs(u-.49)<.1||Math.abs(u-1.03)<.115)return black
    if(Math.abs(u-.75)<.16)return cream
    return gold
   }
   return c>.55?rust:gold
  }
  body(rows,(j,s,c)=>coat(c),'',near?64:32)
  body([[-215,140,1,2],[-209,140,18,13],[-195,144,29,24],[-181,149,39,33],[-163,159,51,43],[-140,164,55,47],[-117,164,51,49],[-96,158,41,43],[-76,147,26,28],[-68,144,1,1]],
   (j,s,c)=>c<-.47?belly:chip&&j>2&&c<-.17?black:chip&&j>2&&c<.02?cream:c<.5?gold:rust,'head',near?32:16)
  bulb(0x442323,0,147,-210,13,9,8,'head')
  bulb(0xd3907f,-4,151,-215,5,2,2,'head')
  for(const f of [-1,1]){
   const spot=(col,x,y,z,w,h,l,part='head',angle,n)=>bulb(col,x*f,y,z,w,h,l,part,angle,n)
   spot(gold,32,144,-161,chip?31:22,26,36)
   spot(cream,24,137,-189,13,14,21)
   spot(walnut,45,210,-111,14,chip?23:31,19,'head',.41)
   spot(0xbc795c,50,214,-118,11,chip?17:23,14,'head',.41)
   spot(0x5b3526,51,208,-125,9,13,9,'head',.41)
   if(chip)strand([[f*28,169,-191],[f*44,187,-166],[f*47,193,-138],[f*43,194,-118]],4,4,cream,'head',7)
   spot(chip?black:cream,46,171,-165,12,15,16)
   spot(chip?0xf8cb88:walnut,48,171,-168,12,13,15)
   spot(ink,51,171,-172,12,12,13)
   spot(0xfffee7,59,176,-180,2.5,2.5,2.5)
   spot(0xffd698,62,168,-176,1,1,1)
   if(near)for(let i=0;i<8;i++){
    const x=(32-i)*f,y=144-i*.96
    strand([[x,y,-191],[f*61,y+(i-3)*2,-199],[f*(87+rand()*21),y+(i-3)*6,-194+7*(i-3)]],.86,.18,i%2?cream:walnut,'head',3)
   }
   spot(rust,50,72,69,34,57,61,'hind',.41)
   spot(gold,60,43,99,18,41,21,'hind',-.27)
   spot(rust,47,80,-58,22,44,28,'fore',.39)
   strand([[f*50,70,-42],[f*52,53,-51],[f*54,42,-61],[f*51,10,-87]],18,10,rust,'fore',9)
   for(const hind of [true,false]){
    const x=hind?63:51,z=hind?42:-107,part=hind?'hind':'fore'
    spot(walnut,x,10,z+8,15,10,hind?47:27,part)
    if(near)for(let i=-2;i<=2;i++){
     const a=f*(x+i*6),b=z-(hind?42:26)+Math.abs(i)*4
     strand([[f*x,12,z],[a,7,b+7],[a,6,b],[a,2,b-4]],5,.8,0xa76c4a,part)
    }
   }
  }
  // The chipmunk carries a narrow plume. The squirrel's brush curls
  // over its back. Follow the curve with dark guard hairs and pale tips.
  const path=(t,a,r)=>{
   const u=t*(chip?1.83:3.28)-.21,h=chip?86:112
   const w=r*(chip?23:52)*(.32+.75*sin(t*PI)**.67)*(1-t**12)
   return [w*sin(a),111+h*(1-cos(u))+w*cos(u)*cos(a),125+h*sin(u)-w*sin(u)*cos(a)]
  }
  const count=near?32:16
  rings(count,25,(j,s,c,i)=>{
   const p=path(j/24,i*PI*2/count,1)
   point(...p,j>21?cream:c>.54?walnut:chip?black:rust,'brush')
  })
  if(near){
   for(let j=0;j<(chip?420:890);j++){
    const a=rand()*2*PI,t=rand()*.95,r=.94+.18*rand()
    const p=path(t,a,r*.85),q=path(min(1,t+.06+rand()*.08),a+.06,r+.26)
    const col=rand()<.13?cream:rand()<.38?gold:rand()<.47?walnut:rust
    const i=positions.length/3
    point(p[0]+2.2*cos(a),p[1],p[2]+2.2*sin(a),col,'brush')
    point(p[0]-2.2*cos(a),p[1],p[2]-2.2*sin(a),col,'brush')
    point(...q,col,'brush')
    index.push(i,i+1,i+2)
   }
   for(let k=0;k<1250;k++){
    const j=1+Math.floor(rand()*7),u=rand(),a=(rand()-.5)*3.8
    const [z,y,w,h]=rows[j].map((v,i)=>v*(1-u)+rows[j+1][i]*u)
    const x=w*sin(a),b=y+h*cos(a),i=positions.length/3,tone=coat(cos(a))
    point(x+1,b,z,tone);point(x-1,b,z,tone)
    point(x*1.05,b+4*cos(a),z+7+rand()*5,rand()<.05?walnut:tone)
    index.push(i,i+1,i+2)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(index);geo.computeVertexNormals()
 geo.morphTargetsRelative=true
 geo.morphAttributes.position=[bound,rest].map(p=>new T.Float32BufferAttribute(p,3))
 geo.computeBoundingSphere()
 return geo
}
function level(kind,near){
 const key=kind+near
 if(!cache.has(key))cache.set(key,carve(kind,near))
 return cache.get(key)
}
export function brushAnimal(kind,scale,detail=true){
 const frog=kind==='frog',chip=kind==='chipmunk'
 const group=new T.Group(),mesh=new T.Mesh(level(kind,false),paint)
 group.add(mesh);group.name=kind
 group.scale.setScalar(scale*(frog?.34:chip?.74:.96))
 const bones=markers(group,.16,frog?.108:.155,.06,frog?.08:.11)
 mesh.castShadow=true
 let phase=0,fine=false
 return {group,mesh,bones,dispose(){},update(t,dt,speed=0,want={},d=0){
  const close=detail&&d<(frog?5:10)
  if(close!==fine){mesh.geometry=level(kind,close);fine=close}
  const moving=min(1,speed/(frog?.48:1.15)),alive=1-(want.fall||0)
  phase+=dt*(frog?10:15)*(.68+moving*.5)
  const leap=max(0,sin(phase))*moving*alive
  const sniff=(.5+.5*sin(t*(frog?9:5.3)))*alive
  mesh.morphTargetInfluences[0]=leap
  mesh.morphTargetInfluences[1]=sniff*(frog?.5+.5*sin(t*2):1)
  mesh.position.y=leap*(frog?.145:.046)
  mesh.rotation.x=moving*alive*(frog?.21:.095)*cos(phase)*leap
  mesh.rotation.z=(want.fall||0)*1.38
  bones.head.position.y=mesh.position.y+(frog?.108:.155)+sniff*.004
 }}
}
