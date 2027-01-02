import {bellLine,falseLight,netEnds,targetOf} from '../shared/seaPrizes.js'
import {makeBird} from './wildfowl.js'
import {cage,bellFloat,colours} from './prizeRig.js'
import {spars} from '../shared/hullDeck.js'
import {speed} from './webgpu/placesEffects.js'
import * as T from 'three'
import {pad} from './pad.js'
import {hulls,sinkingTime,clamp,liveries,offset,range,specs,windAt,tau} from '../shared/navy.js'
import {band,add,cross,norm} from './timbers.js'
import {Mason,sides,iron} from './portsMason.js'
import {yard,hash,lathe,tether,slab,ringed,dark,oiled,honey,cream} from './shipwright.js'
import {dispose} from './boatwright.js'
import {single} from './props.js'
import {lay} from './cordage.js'
import {FLASH,GLOW,SMOKE,WATER,vapour} from './vapour.js'
import {shotwork} from './shotwork.js'
import {qcReact} from './quebecLife.js'

// What a sea fight throws about: powder smoke that rolls downwind and thins,
// columns of water, flying oak, round shot, and what is left afloat afterwards.
const {sin,cos,abs,min,max,hypot,random,exp,floor}=Math
const rnd=()=>random()-.5

// A torn length of plank, thicker at one end, in its own box of one metre.
function splinter(){
 const b=new Mason(),p=[[-.5,-.05,.12],[.18,-.06,.16],[.5,-.01,.03],[.33,.02,-.07],[-.12,.05,-.1],[-.44,.03,-.14]]
 slab(b,'hull',0xb98a5c,[p[0],p[1],p[3],p[5]].map(([x,,z])=>[x,.03,z]),.055,0x8a5c3a)
 slab(b,'hull',0xd0a271,[p[1],p[2],p[3],p[3]].map(([x,,z],i)=>[i===3?x-.01:x,.03,z]),.04,0x8a5c3a)
 return b.batches.hull.geometry()
}
// The battle can finish before the hull disappears. Use the same pose
// ashore and afloat, even for someone arriving halfway through a loss.
export function sinkingHulls(fleet,eye,now,ships,add){
 for(const q of fleet.foundering||[]){
  if(now-q.lost>=sinkingTime||range(eye,q)>900||ships.some(s=>s.id===q.id))continue
  add({...q,active:true,hp:0,crew:0,speed:0,sway:0,heel:0,turn:0,rudder:0,oars:0,anchor:true,sail:0,warp:1})
 }
}

function brokenYard(b){
 b.tube('oak',oiled,[[-5,0,.1],[-2,.03,0],[2.7,-.02,-.05],[4.7,-.1,-.05]],t=>.225*(1-.28*t),11)
 for(const x of [-4.2,-3,1.4,3.4])b.cord(ringed([x,.02,0],[1,0,0],.224,.022,3),.022,cream,5)
 // The yard still carries the head of a sail. Air caught in two folds
 // lifts the canvas clear of the chop before its ragged foot sinks.
 const point=(i,j)=>{
  const u=i/48,v=j/24,ridge=u*13+v*2+.21*sin(8*v)
  const fold=.243+.216*cos(ridge)+.079*sin(3*ridge-v*3)+.039*cos(5*ridge+v*2)
  const foot=3.91+.19*sin(29*u)+.09*sin(83*u)-.74*exp(-760*(u-.29)**2)
  return [-3.83+7.4*u+.68*v,.109+sin(v*3.05)*fold-.65*v**3,.06+v*foot]
 }
 const edge=(i,j)=>{
  const dx=add(point(i+1,j),point(i-1,j),-1),dz=add(point(i,j+1),point(i,j-1),-1)
  return [point(i,j),norm(cross(dz,dx)),i/8,j/8]
 }
 const rows=Array.from({length:25},(_,j)=>Array.from({length:49},(_,i)=>edge(i,j)))
 for(let j=0;j<24;j++){
  const strip=(from,to)=>band(b,'canvas',to-from,(i,e)=>[...rows[j+e][from+i],j===6||j===7?0x9a4732:cream])
  if(j>11){strip(0,15);strip(16,48)}
  else strip(0,48)
 }
 for(let i=2;i<48;i+=7)b.cord([point(i,3),[point(i,0)[0],.264,0],[point(i,0)[0],.06,-.224]],.023,cream,5)
}
function upturnedBoat(b){
 const point=(e,i,j)=>{
  const t=i/18,w=.03+sin(t*Math.PI)**.63,r=j/3
  return [e*w*(1.06-.94*r*r),-.24+r*.99+.19*(1-w),6.5*(t-.5)]
 }
 for(const e of sides){
  for(let i=0;i<18;i++){
   for(let j=0;j<3;j++){
    const p=[point(e,i,j),point(e,i+1,j),point(e,i+1,j+1),point(e,i,j+1)]
    b.face('oak',[0x9b4735,cream,0xd2ae75][j],...e>0?p.reverse():p)
   }
   const p=[point(e,i,3),point(e,i+1,3),point(0,i+1,3),point(0,i,3)]
   b.face('oak',dark,...e>0?p.reverse():p)
  }
  b.tube('oak',dark,Array.from({length:19},(_,i)=>point(e,i,1)),.054,6)
 }
 b.tube('oak',oiled,Array.from({length:19},(_,i)=>point(0,i,3)),.095,7)
}
function cover(b){
 for(let i=0;i<8;i++)b.box('oak',i%3?honey:oiled,(i-3.5)*.207,-.064,0,.202,.134,2.66)
 for(const e of sides){
  b.box('oak',dark,0,.07,e*.96,1.66,.11,.19)
  b.box('plain',iron,e*.64,.07,0,.077,.027,2.66)
 }
}
function wreckage(root,seed,loose){
 const h=i=>hash(i,seed),palette=yard()
 // Position each piece independently of arrival order and of salvage.
 // The boat and the yard get room to roll without meeting the casks.
 for(let i=0;i<10;i++){
  if(loose&&i!==3&&i!==4)continue
  const b=new Mason(),g=new T.Group(),a=i*2.4+h(7)*tau,r=i===0?7:i===1?9:i<4?3.7:6+6*h(i)
  if(!i)brokenYard(b)
  else if(i===1)upturnedBoat(b)
  else if(i===2||i===5)cover(b)
  else if(i===6){
   lathe(b,'plain',0x372d22,0,0,0,[[.29,0],[.285,.035],[.154,.047],[.144,.184],[.11,.2],[0,.2]],16)
   b.round('plain',0xb05836,0,.066,0,.159,.041,.159,16)
  }else if(i===7){
   for(let j=0;j<4;j++)b.box('oak',j%2?dark:oiled,h(j)*.45,0,j*.19,2.9+h(j),.116,.182)
   b.box('oak',dark,-.1,.1,.3,.133,.078,.92)
  }else{
   const piece=single(i===3?'crate':'barrel')
   piece.rotation.set(i===3?.18:1.41,0,.08)
   piece.position.set(0,i===3?-.27:0,i===3?0:-.43)
   g.add(piece)
  }
  if(!g.children.length)g.add(b.finish(palette))
  g.userData.drift={yard:i===0,phase:i*.1,x:r*cos(a),z:r*sin(a),turn:a+1.3,start:[18,22,13,10,12,24,26,15,22.8,27][i],cargo:i===3||i===4}
  root.add(g)
 }
}

const mud=[.37,.32,.23],froth=[.66,.71,.65]
const {smoothstep}=T.MathUtils
// A hull folds the surface in on itself. A broad ring runs out, the
// dirty water falls back and trapped air keeps coming up in little boils.
function boil(air,q,age,rim){
 const size=clamp(hulls[q.hull].B*.104,.55,1.36),seed=abs(q.id)
 for(let i=0;i<48;i++){
  const a=i*2.4+seed,d=hash(i,seed),f=(age-21.2)*.54-d*.87
  if(f<=0||f>=1)continue
  const level=rim[Math.round(a*4/Math.PI)&7].y
  const r=size*(3+f*7+d*3),x=q.x+cos(a)*r,z=q.z+sin(a)*r
  const y=level+4*f*(1-f)*(.18+size*.49)
  air.add(SMOKE,x,y,z,1.36*size,d,f,.59*(1-f),mud,0,.42)
  air.add(SMOKE,x,y+.13,z,.92*size,d,f,.43*(1-f),froth,0,.55)
 }
}

// A full lake probe costs three passes over the wave train. Stagger
// the probes, sharing one height per sector of the ring of bubbles.
function afloat(point,wave,x,z,t){
 const phase=t*6+point.phase,step=floor(phase),f=phase-step
 if(point.step!==step){
  point.from=point.step===step-1?point.next:wave(x,z,t)
  point.next=wave(x,z,t+(1-f)/6)
  point.step=step
 }
 return point.from+(point.next-point.from)*f
}

// Both the helm and the shore see the same floating timber. Keep this
// separate from the gun smoke so looking out from a pier needs no guns.
export function wreckField(scene,wave,shipAt,wash){
 const pieces=new Map(),from=new T.Vector3(),to=new T.Vector3()
 let air
 return (fleet,eye,now,t)=>{
  const falling=fleet?.foundering||[],loot=fleet?.wrecks||[]
  if(!falling.length&&!loot.length&&!fleet?.hauls&&!pieces.size&&!air)return
  let foam=false
  for(const w of pieces.values())w.visible=false
  function draw(p,age){
   if(range(eye,p)>510)return
   const id=p.id+':'+p.x+':'+p.z
   let w=pieces.get(id)
   if(!w){
    w=new T.Group();scene.add(w);pieces.set(id,w)
    w.position.set(p.x,0,p.z)
   }
   w.visible=true
   if(p.hull&&age<40)wash?.(p,age,hulls[p.hull])
   if(p.hull&&age>=21&&age<27){
    if(!air){air=vapour(420);scene.add(air.mesh)}
    if(!foam){air.begin();foam=true}
    const rim=w.userData.rim??=Array.from({length:8},(_,i)=>{
     const a=i*Math.PI/4,r=hulls[p.hull].B*.74
     return {phase:(i+.5)/8,x:p.x+r*cos(a),z:p.z+r*sin(a)}
    })
    for(const a of rim)a.y=afloat(a,wave,a.x,a.z,t)
    boil(air,p,age,rim)
   }
   if(age<9&&!p.hook)return
   if(!w.children.length)wreckage(w,abs(p.id)+p.x*.01,!p.hull)
   const spread=(p.hull||p.sunk!=null)?.54+.46*smoothstep(age,14,58):.26
   const ship=p.hook&&now-p.hook.at<2&&shipAt(p.hook.ship)
   const target=ship?.active&&range(ship,p)<95?ship:p.hook
   for(const c of w.children){
    if(!c.userData.drift){c.visible=!!p.hook&&now-p.hook.at<2;continue}
    const d=c.userData.drift,hook=d.cargo&&p.hook
    const up=age-d.start,pull=hook?smoothstep(now-hook.at,0,2):0
    c.visible=pull<1&&(d.cargo||age<76)&&(up>0||!!hook)
    if(!c.visible)continue
    const r=hook?0:1-smoothstep(up,0,1.1)
    let x=d.x*spread,z=d.z*spread
    if(hook){x+=(target.x-p.x-x)*pull;z+=(target.z-p.z-z)*pull}
    const pop=hook||up>6?0:sin(up*4.3)*exp(-up*1.27)
    const sink=d.cargo?0:smoothstep(age,65+d.start*.2,76)
    let y=afloat(d,wave,p.x+x,p.z+z,t)+.092+.079*sin(now*1.5+d.x)+pop*.92-1.1*r-2*sink
    if(hook){
     // Heave both slings clear of the floating sail and over the rail.
     y+=smoothstep(pull,.09,.91)*(hook.y+1.52)
     if(!d.rope){
      const b=new Mason()
      b.tube('brass',0xdea452,ringed([0,.39,0],[0,0,1],.092,.026,1),.026,6)
      for(const e of sides)b.cord([[0,.32,0],[e*.28,.25,0],[e*.32,-.14,0],[0,-.32,0]],.034,cream,5)
      c.add(b.finish(yard()))
      d.rope=tether(w,.049)
     }
    }
    c.position.set(x,y,z)
    c.rotation.set(.095*sin(now*1.2+d.x)+pop*.36,d.turn+sin(now*.18+d.x)*.21,.096*sin(now*1.6+d.z))
    if(d.yard)c.rotateX(.15*smoothstep(up,1,47))
    if(hook)d.rope(from.set(0,.46,0).applyEuler(c.rotation).add(c.position),to.set(target.x-p.x,hook.y+2.38,target.z-p.z))
   }
  }
  if(fleet){
   for(const p of falling)draw(p,now-p.lost)
   for(const p of fleet.hauls||[])draw(p,76)
   for(const p of loot)if(!falling.some(q=>q.id===p.id&&q.x===p.x&&q.z===p.z))draw(p,now-(p.sunk??now-76))
  }
  if(foam)air.end()
  else if(air){air.mesh.removeFromParent();air.dispose();air=null}
  for(const [id,w] of pieces)if(!w.visible){dispose(w);pieces.delete(id)}
 }
}

// The same guns are visible from the beach and the deck. Share the
// particles and the last event heard, so boarding never fires a gun twice.
const battles=new WeakMap()
export function lakeBattle(scene,g){
 let fx=battles.get(scene)
 if(!fx){
  fx=battleEffects(scene,g,new Map())
  battles.set(scene,fx)
 }
 return fx
}
export function fromShore(scene,g,eye,dt,camera){
 let fx=battles.get(scene)
 const f=g.w.fleet,near=o=>range(o,eye)<500
 if(!fx?.busy&&!f.shots.some(near)&&!f.events.some(near)){
  if(fx)fx.group.visible=false
  return
 }
 fx??=lakeBattle(scene,g)
 fx.group.visible=true
 fx.update(dt,camera,eye,g.clock,[])
}
function battleEffects(scene,g,marks){
 const group=new T.Group(),most=760,splinters=340,rags=150
 scene.add(group)
 const air=vapour(most+60);group.add(air.mesh)
 const matrix=new T.Object3D(),hue=new T.Color(),frame=new T.Matrix4(),unitX=new T.Vector3(),unitY=new T.Vector3(),unitZ=new T.Vector3(),scale3=new T.Vector3(),pivot=new T.Vector3(),unit=new T.Vector3(0,1,0),palette=yard()
 const chipsMesh=new T.InstancedMesh(splinter(),palette.hull,splinters)
 chipsMesh.userData.approach=true
 chipsMesh.setColorAt(0,new T.Color(1,1,1));chipsMesh.instanceColor.setUsage(T.DynamicDrawUsage)
 // Rags of sail and ends of line, which come down slower than oak does.
 const torn=[[-.5,-.12],[-.31,-.33],[-.16,-.2],[.04,-.38],[.2,-.17],[.47,-.3],[.4,-.02],[.55,.16],[.26,.2],[.17,.39],[-.02,.19],[-.24,.36],[-.3,.1],[-.46,.17]]
 const rag=new T.ShapeGeometry(new T.Shape(torn.map(([x,y])=>new T.Vector2(x,y)))),bent=rag.attributes.position;for(let i=0;i<bent.count;i++)bent.setZ(i,.17*sin(bent.getX(i)*6+bent.getY(i)*3));rag.computeVertexNormals()
 const cloth=new T.InstancedMesh(rag,new T.MeshStandardMaterial({name:'Rags of sail',color:0xe6d9b8,roughness:.95,side:T.DoubleSide}),rags)
 const flying=shotwork(group)
 const strand=new T.CylinderGeometry(.03,.03,1,7,1,true),uv=strand.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*Math.round(1.2/(lay*.03)))
 strand.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(uv.count*3).fill(.9),3))
 const cable=new T.InstancedMesh(strand,palette.hemp,132)
 chipsMesh.castShadow=cable.castShadow=true;chipsMesh.receiveShadow=cable.receiveShadow=true
 for(const m of [chipsMesh,cloth,cable]){m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(m)}
 const light={position:new T.Vector3(),intensity:0}
 // Wind made visible: long pale threads that only show when she is really moving.
 const threads=44,gust=new T.InstancedMesh(new T.PlaneGeometry(1,1,6,1).translate(0,0,0),speed(),threads)
 gust.frustumCulled=false;gust.count=0;gust.renderOrder=930;gust.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(gust)
 const lanes=Array.from({length:threads},(_,i)=>({x:rnd()*46,y:.6+random()**1.5*17,z:random()*90,l:3+random()*7,v:.7+random()*.6}))
 const floats=[]
 let lanternFrame,staff,pan,scout,pontoon,valve,block
 let bell
 let rushed=0
 function rush(dt,s,camera){
  const v=max(0,s.speed||0),want=clamp((v-13)/17,0,1)
  rushed+=(want-rushed)*(1-exp(-dt*3));gust.count=rushed>.02?threads:0
  if(!gust.count)return
  gust.material.uniforms.k.value=rushed*.34;gust.material.uniforms.day.value=g.day??1
  const e=camera.matrixWorldInverse.elements,yaw=s.yaw
  for(const [i,q] of lanes.entries()){
   q.z+=v*(q.v+.35)*dt;if(q.z>52){q.z-=96;q.x=rnd()*46;q.y=.6+random()**1.5*17}
   const p=offset(s,q.x,q.z);pivot.set(p.x-camera.position.x,q.y-camera.position.y,p.z-camera.position.z)
   // Flat to the eye, along the way she goes.
   matrix.position.set(p.x,q.y,p.z);matrix.rotation.set(0,0,0);const ax=sin(yaw),az=-cos(yaw)
   unitX.set(ax,0,az);unitZ.copy(pivot).normalize().negate();unitY.crossVectors(unitZ,unitX).normalize();unitZ.crossVectors(unitX,unitY)
   frame.makeBasis(unitX,unitY,unitZ).scale(scale3.set(q.l*(.5+v*.045),.045+.0009*pivot.length(),1)).setPosition(p.x,q.y,p.z);gust.setMatrixAt(i,frame)
  }
  gust.instanceMatrix.needsUpdate=true
 }
 const kegs=[]
 let seen=0,dust=[],chips=[],scraps=[],labels=[],shake=0,narrow=1,last=0,lastSfx=0,snapshot,lag=0,trail=0
 const white=[1,.98,.94],powder=[.93,.89,.82],charcoal=[.225,.215,.205],soot=[.13,.12,.115],grey=[.5,.48,.45],spray=[1,1,1],ember=[2.6,.8,.12]
 const puff=(kind,x,y,z,vx,vy,vz,color,size,time,{alpha=1,heat=0,grow=1.6,drag=2.1,tall=1,fall=0,lift=0}={})=>
  dust.push({kind,x,y,z,vx,vy,vz,color,size,time,age:0,seed:random(),alpha,heat,grow,drag,tall,fall,lift})
 const debris=(x,y,z,n,force=1)=>{
  for(let i=0;i<n;i++)chips.push({x:x+rnd(),y:y+rnd()*.6,z:z+rnd(),vx:rnd()*13*force,vy:(1.5+random()*8)*force,vz:rnd()*13*force,a:random()*6,b:random()*6,c:random()*6,sa:rnd()*15,sb:rnd()*15,
   size:.16+.75*random()**2.4,age:0,float:3+random()*5})
 }
 // Oak coming off a ship: out of the hole, the way the ball came in, and up.
 // (ox,oz) points away from her. Big pieces turn slowly and fall in the lake.
 const shatter=(x,y,z,ox,oz,n,force,tint,big=0)=>{
  for(let i=0;i<n;i++){
   const large=i<big,v=(2+11*random()**1.6)*force*(large?.6:1),side=rnd()*11*force,paint=tint&&random()<.45
   chips.push({x:x+rnd()*.5,y:y+rnd()*.5,z:z+rnd()*.5,vx:ox*v-oz*side,vy:(1.4+8*random()**1.3)*force,vz:oz*v+ox*side,a:random()*6,b:random()*6,c:random()*6,sa:rnd()*(large?7:21),sb:rnd()*(large?6:19),
    size:large?1.15+.95*random():.2+.75*random()**1.8,age:0,float:large?9+random()*6:2.5+random()*5,tint:paint?tint:null,raw:!paint})
  }
 }
 const tatters=(x,y,z,ox,oz,n,force=1)=>{for(let i=0;i<n;i++)scraps.push({x:x+rnd()*2.6,y:y+rnd()*2.2,z:z+rnd()*2.6,vx:ox*3*random()+rnd()*7*force,vy:1+3.5*random(),vz:oz*3*random()+rnd()*7*force,a:random()*6,b:random()*6,c:random()*6,sa:rnd()*9,sb:rnd()*7,size:.16+.62*random()**2,long:random()<.3?.12:1,seed:random()*6,age:0,life:4+random()*4})}
 // The tip touches first. Water spreads across the spar on both
 // sides and the last of the froth settles in the hollow it leaves.
 function fallenSpar(m,h,mark){
  // A foundering hull gets a mast fall time even if she only carries oars.
  const mast=spars(m.hull)[0]
  if(!mast)return
  if(mark.crash!==m.mastAt){mark.crash=m.mastAt;mark.wet=0}
  const age=g.w.time-m.mastAt,side=m.mastSide||(m.id%2?1:-1)
  const {z,height}=mast,c=cos(m.yaw),s=sin(m.yaw)
  const n=clamp(Math.ceil(height*.5),6,20)
  while(mark.wet<n){
   const i=mark.wet,u=1-(i+.5)/n
   if(age<1.95+.57*(1-u)**2)break
   mark.wet++
   const seed=m.id+i*37,k=(.64+.51*u)*(.7+.6*hash(seed))
   const p=offset(m,side*(h.B*.56+height*(.12+.74*u)),z+rnd()*.8)
   puff(SMOKE,p.x,.27,p.z,0,.16,0,i%3?froth:mud,1.35*k,2+random(),{alpha:.6,grow:1.2,tall:.32})
   for(const way of sides){
    const v=way*(1.6+random()*2.7)*k-m.speed*.27,x=c*side-s*v,y=s*side+c*v
    puff(WATER,p.x,.04,p.z,x,.7+1.3*random()*k,y,spray,.76*k,.78+random()*.32,{grow:1,tall:.28+.28*random(),alpha:.64,fall:5,drag:1.4})
    puff(SMOKE,p.x,.25,p.z,x,1.7*k,y,white,.9*k,1.28,{grow:1.5,tall:.62,alpha:.48,fall:1.8,drag:1.4})
    puff(WATER,p.x,.14,p.z,x*1.4,2+random()*3*k,y*1.4,spray,.09+.13*random(),.95,{grow:.5,tall:.8,alpha:.78,fall:10,drag:.6})
   }
  }
 }
 // Shot in the lake: a column, a crown at its foot, and mist drifting off.
 const fountain=(x,z,k=1)=>{
  puff(WATER,x,.1,z,0,2.2*k,0,spray,1.05*k,1.15,{grow:1.5,tall:2.9,alpha:.96,fall:3,drag:1})
  puff(WATER,x+rnd()*.3,.1,z+rnd()*.3,rnd(),1.4*k,rnd(),spray,.75*k,1.35,{grow:1.8,tall:3.6,alpha:.8,fall:3,drag:1})
  for(let i=0;i<5;i++){const a=i*1.26+random();puff(WATER,x+cos(a)*.6*k,.05,z+sin(a)*.6*k,cos(a)*2.6*k,.8,sin(a)*2.6*k,spray,.62*k,.7+.3*random(),{grow:1.9,tall:1.15,alpha:.75,fall:2,drag:2.4})}
  for(let i=0;i<4;i++)puff(SMOKE,x+rnd()*1.4,.8+random()*1.6*k,z+rnd()*1.4,rnd()*1.2,.9,rnd()*1.2,white,.9*k,1.5+random(),{alpha:.22,grow:2.4})
 }
 // What came down in the water, by what it was.
 function plunge(x,z,kind){
  if(kind==='grape'){for(let i=0;i<11;i++){const a=random()*tau,r=5.6*Math.sqrt(random());puff(WATER,x+cos(a)*r,.05,z+sin(a)*r,rnd()*.4,1.1,rnd()*.4,spray,.24+.16*random(),.55+.3*random(),{grow:1.4,tall:2.7,alpha:.95,fall:3.4,drag:1})}return}
  if(kind==='chain'){for(const e of [-1,1])fountain(x+e*.9,z+e*.5*rnd(),.62+.2*random());return}
  if(kind==='bolt'){fountain(x,z,.32);return}
  fountain(x,z,1.05+random()*.35)
  puff(WATER,x,.1,z,0,4.6,0,spray,.6,1.5,{grow:1.3,tall:5.2,alpha:.95,fall:5,drag:.6})
  // Iron out of the oven. The lake boils where it goes in.
  if(kind==='hot')for(let i=0;i<9;i++)puff(SMOKE,x+rnd()*1.6,.4+random(),z+rnd()*1.6,rnd()*1.6,1.6+random()*2.2,rnd()*1.6,white,.8+random()*.5,2.2+random()*1.6,{alpha:.75,grow:3,lift:1.5})
 }
 // The shot that did it: how high it was, which way it went, and what it was.
 const flown=new Map()
 function which(e,mine){
  let best=null,d=26
  for(const [n,q] of flown){if(q.done||(mine?q.id!==e.id:q.id===e.id))continue;const r=hypot(q.x-e.x,q.z-e.z);if(r<d){d=r;best=q}}
  if(best)best.done=true
  return best
 }
 const told={grape:'grape-hit',chain:'sail-tear',bolt:'arrow-wood'}
 // Iron through oak. Every kind of shot does its own damage, and looks it.
 function strike(e,mark,near,d){
  const q=mark?.q,b=e.kindOf==='rock'||e.kindOf==='ram'?null:which(e,false),kind=e.kindOf||b?.kind||'round',h=q?specs(q):{B:5,H:1.6,L:18},yaw=q?.yaw??0
  const dx=q?e.x-q.x:0,dz=q?e.z-q.z:0,across=q?dx*cos(yaw)+dz*sin(yaw):1,along=clamp(q?-dx*sin(yaw)+dz*cos(yaw):0,-h.L*.44,h.L*.44),side=across<0?-1:1
  const ox=side*cos(yaw),oz=side*sin(yaw),tint=q?liveries[q.fit?.paint]?.[1]:null
  const low=.25+h.H*(.15+.95*random()),y=kind==='chain'?h.H+4+random()*Math.max(3,h.L*.28):clamp(e.y??b?.y??low,.15,h.H+1.2)
  const p=q&&kind!=='ram'?offset(q,side*h.B*(kind==='chain'?.1:.5),along):e,{x,z}=p,home=mark&&mark===marks.get(g.p?.ship?.id)
  const weight=kind==='bolt'?.12:kind==='grape'?.4:kind==='chain'?.55:kind==='ram'||kind==='rock'?clamp(e.damage/35,.15,1.4):clamp((e.damage||20)/20,.6,1.7)
  shake=max(shake,(home?.3:.12)*weight*near**4)
  mark?.model.struck?.(side,weight)
  if(kind==='rock'||kind==='ram'){
   // Water shears away low along the planks, without powder flash or smoke.
   shatter(x,.52,z,ox,oz,15,.52,tint)
   // A thin, broken line of froth spreading from the contact along the hull.
   for(let i=-15;i<=15;i++){
    const a=i*.17,k=1-Math.abs(i)/20,v=k*(1.2+random()*1.8)
    puff(WATER,x-oz*a,.045,z+ox*a,ox*v,.05,oz*v,spray,.16+.18*k,.65+.6*k,{grow:1.3,tall:.18,alpha:.48*k,drag:1.6})
   }
   for(let i=0;i<33;i++){
    const k=random(),v=1.6+random()*3
    puff(WATER,x+rnd()*.7,.14,z+rnd()*.7,ox*v+rnd()*2,1+4*k,oz*v+rnd()*2,spray,.035+.11*k,.38+.37*k,{fall:10,grow:.52,tall:2.6,alpha:.68})
   }
   return kind
  }
  if(kind==='chain'){
   tatters(x,y,z,ox,oz,17);tatters(x,y-2,z,ox,oz,7,.6);shatter(x,y,z,ox,oz,11,.7,null,1)
   for(let i=0;i<6;i++)puff(SMOKE,x+rnd()*2,y+rnd()*2,z+rnd()*2,rnd()*4,rnd()*2,rnd()*4,[.86,.8,.68],.6+random()*.5,1.4+random()*.6,{alpha:.45,grow:2.6});return kind
  }
  if(kind==='grape'){
   for(let i=0;i<13;i++){
    const w=clamp(along+rnd()*h.L*.55,-h.L*.46,h.L*.46),u=q?offset(q,side*h.B*(.5-.5*random()**2),w):{x:x+rnd()*6,z:z+rnd()*6},v=h.H*(.35+random())+.5*random()
    puff(SMOKE,u.x,v,u.z,ox*(2+3*random())+rnd(),.6+random(),oz*(2+3*random())+rnd(),[.62,.5,.36],.2+.2*random(),.7+.5*random(),{grow:2.6,alpha:.7});shatter(u.x,v,u.z,ox,oz,3,.55,tint)
    if(i%2)puff(GLOW,u.x,v,u.z,ox*4+rnd()*8,2+random()*4,oz*4+rnd()*8,ember,.055,.3+.2*random(),{fall:12,grow:.3,drag:1,alpha:3})
   }
   return kind
  }
  if(kind==='bolt'){shatter(x,y,z,ox,oz,5,.5,tint);puff(SMOKE,x,y,z,ox*2,.6,oz*2,[.62,.5,.36],.25,.8,{grow:2.4,alpha:.6});return kind}
  const hot=kind==='hot'||kind==='pot',k=weight**.5
  puff(FLASH,x+ox*.3,y,z+oz*.3,ox*3,0,oz*3,ember,1.15*k,.09,{grow:1.6});puff(GLOW,x+ox*.4,y,z+oz*.4,0,0,0,ember,(hot?6:3.4)*k,hot?.34:.15,{grow:1})
  shatter(x+ox*.2,y,z+oz*.2,ox,oz,Math.round(34*k),1.05*k,tint,3)
  // Some of it comes out over the deck on the other side.
  shatter(q?q.x+dx*.2:x,h.H+1,q?q.z+dz*.2:z,-ox*.6,-oz*.6,11,.75,null,1)
  for(let i=0;i<9;i++){const v=(3+i*1.5)*k;puff(SMOKE,x+ox*.3,y+rnd()*.4,z+oz*.3,ox*v+rnd()*3.4,.4+random()*2.4,oz*v+rnd()*3.4,hot&&i%2?soot:i<5?[.47,.36,.25]:grey,.42+random()*.4,1.5+random()*1.5,{heat:hot?1.1-.1*i:i<2?.4:0,grow:3.4,drag:3,alpha:.85,lift:hot?1.1:.2})}
  for(let i=0;i<4;i++)puff(SMOKE,x+rnd()*1.6,y+random(),z+rnd()*1.6,rnd()*1.4,.7+random(),rnd()*1.4,hot?soot:[.4,.35,.29],.8+random()*.5,2+random()*1.2,{heat:hot?.4:0,grow:2.2,alpha:hot?.6:.34,lift:.8})
  for(let i=0;i<(hot?26:7);i++)puff(GLOW,x+ox*.3,y,z+oz*.3,ox*(4+9*random())+rnd()*9,1+random()*8,oz*(4+9*random())+rnd()*9,ember,hot?.12:.06,.5+random()*(hot?1:.4),{fall:11,grow:.4,drag:.9,alpha:3})
  if(d<90&&(hot||home)){light.position.set(x+ox*1.5,y+.6,z+oz*1.5);light.intensity=max(light.intensity,(hot?420:210)*(1-d/100))}
  // Down her side goes a sheet of water when it was near the line.
  if(y<h.H*.7)for(let i=0;i<4;i++)puff(WATER,x+ox*.7+rnd()*2,-.05,z+oz*.7+rnd()*2,ox*2+rnd(),1.1+random()*.6,oz*2+rnd(),spray,.28+.2*random(),.6+.3*random(),{grow:1.8,tall:1.1,alpha:.7,fall:3.4,drag:1.4})
  return kind
 }
 function event(e,s,t){
  const d=range(e,s),near=clamp(1-d/420,.045,1),pan=clamp(((e.x-s.x)*cos(s.yaw)+(e.z-s.z)*sin(s.yaw))/24,-1,1)
  const play=(k,gain=1)=>g.sound?.sea?g.sound.sea(k,e,gain):g.sound?.play(k,near*gain,pan,min(.32,d/340))
  const {x,z,id,kind,yaw}=e
  if(kind==='impact'){
   const k=clamp(e.hard/16,0,1),own=id===g.p.ship?.id,volume=.4+.8*k
   const sound={ice:'iceboom',rock:'rockfall',sand:'run-aground',pier:'split',boom:'split',raft:'groan',wreck:'groan',rowboat:'snap',skiff:'snap',canoe:'snap'}[e.material]
   if(own)pad.rumble(.12+.8*k,.08+.7*k,65+220*k)
   shake=max(shake,(own?.25:.08)*(.1+k)*near**3)
   play(k<.2?'groan':k<.48?'ride-bump':'hull-smash',volume)
   if(sound&&k>.08)play(sound,volume)
   if(k>.1)for(const side of [-1,1])fountain(x+side*cos(s.yaw)*3*k,z+side*sin(s.yaw)*3*k,.25+k)
   if(k>.22&&!['sand','ice'].includes(e.material))shatter(x,.65,z,cos(s.yaw),sin(s.yaw),Math.ceil(18*k),.3+.4*k,null)
   if(['pier','boom','sand','rock'].includes(e.material)||e.hard>2.5)qcReact(g,'dock',{x,y:e.y||0,z})
  }else if(kind==='smoke'){
   // Let the dense billows lift clear of the surface. A ragged fringe of
   // smaller wisps drifts out below them instead of a wall cut by the water.
   for(let i=0;i<34;i++){
    const low=i%3===0,a=random()*tau,v=low?6:3,r=random()*v,k=low?.8+random():2.8+random()*2.6
    puff(SMOKE,x+r*cos(a),k*(.74+random()*.48),z+r*sin(a),v*cos(a),low?.35:1+random()*1.8,v*sin(a),low?powder:i%2?grey:charcoal,k,low?4+random()*3:8+random()*2,{alpha:low?.32:1,grow:1.9,lift:low?.36:1.5})
   }
  }else if(kind==='claw'){
   play('grapple')
   for(let i=0;i<6;i++)puff(SMOKE,e.ex+rnd()*5,1.8,e.ez+rnd()*4,rnd()*3,1,rnd()*3,grey,.7,1.1,{alpha:.4})
   debris(e.ex,1.7,e.ez,4,.5)
  }else if(kind==='gun'){
   const bolt=e.weapon==='bolt'||e.weapon==='pot',dx=sin(yaw),dz=-cos(yaw)
   const {x,y,z}=marks.get(id)?.model.kick(e.bank,e.i,yaw)||e
   play(bolt?'cast':'cannon',e.bank==='deck'?1:.77)
   if(bolt)return
   if(e.weapon==='chain'&&e.i===0)play('chain-fly',.7)
   if(d<60){light.position.set(x+dx*1.6,y+.4,z+dz*1.6);light.intensity=max(light.intensity,420*(1-d/75))}
   shake=max(shake,.105*near**3)
   // Your own flash is at your elbow: brought close, it would be all there is to see.
   const at=id===s.id?clamp((narrow-.42)/.58,0,1)*.6+.12:1
   puff(FLASH,x+dx*.9,y,z+dz*.9,dx*5,0,dz*5,ember,1.75,.1,{grow:1.5,alpha:at});puff(GLOW,x+dx,y,z+dz,0,0,0,ember,5.5*(.4+.6*at),.16,{grow:1,alpha:at})
   // The jet out of the barrel, still burning, then the bank it leaves behind.
   for(let i=0;i<7;i++){
    const power=5+i*3.6
    puff(SMOKE,x+dx*i*.22,y+rnd()*.15,z+dz*i*.22,power*dx+rnd()*1.7,.25+rnd()*1.1,power*dz+rnd()*1.7,i%2?grey:powder,.76+i*.14,3+random()*2.4,{heat:(.95-i*.09)*(.3+.7*at),grow:3.1,drag:2.5,alpha:.95*(.35+.65*at),lift:.35})
   }
   for(let i=0;i<5;i++)puff(SMOKE,x+dx*(1+i*.5)+rnd()*.7,y+rnd()*.5,z+dz*(1+i*.5)+rnd()*.7,dx*3+rnd()*2.2,.5+random()*.7,dz*3+rnd()*2.2,i%2?charcoal:grey,1.4+random()*.75,6+random()*4,{grow:2.7,alpha:.94*(.42+.58*at),lift:.64})
   for(let i=0;i<5;i++)puff(GLOW,x+dx,y,z+dz,dx*(12+random()*14)+rnd()*7,random()*4,dz*(12+random()*14)+rnd()*7,ember,.13,.5+random()*.5,{fall:9,grow:.4,drag:1.4,alpha:3})
  }else if(kind==='hit'||kind==='burst'||kind==='sink'){
   const blast=kind!=='hit',wreck=marks.get(e.id)
   if(e.damage){
    const salvo=labels.find(l=>l.id===id&&l.age<.86)
    if(salvo){
     salvo.damage+=e.damage;salvo.hits++
     salvo.x+=(e.x-salvo.x)/salvo.hits;salvo.z+=(e.z-salvo.z)/salvo.hits
     salvo.age=min(.47,salvo.age)
    }else labels.push({...e,hits:1,age:0})
   }
   if(blast){
    play('cannon');play('hull-smash',.8)
    shake=max(shake,.24*near**4);debris(x,1.6,z,30,1.35)
    if(d<120){light.position.set(x,3,z);light.intensity=max(light.intensity,520*(1-d/140))}
    puff(GLOW,x,2,z,0,1,0,ember,9,.34)
    for(let i=0;i<14;i++){const a=random()*tau,v=3+random()*6;puff(SMOKE,x+rnd()*2,1.2+random(),z+rnd()*2,cos(a)*v,2.4+random()*5,sin(a)*v,i%3?soot:grey,1.3+random(),2.6+random()*2.6,{heat:1.25-.03*i,grow:2.6,alpha:.96,lift:1.4})}
    for(let i=0;i<14;i++)puff(GLOW,x,1.6,z,rnd()*17,4+random()*9,rnd()*17,ember,.15,.7+random()*.8,{fall:11,grow:.4,drag:.8,alpha:3})
    if(kind!=='sink')fountain(x+rnd()*2,z+rnd()*2,1.5)
    qcReact(g,'shot',{x,y:e.y||0,z})
   }else{
    const hit=strike(e,wreck,near,d)
    if(hit!=='rock'&&hit!=='ram')play(told[hit]||'hull-smash')
   }
  }else if(kind==='splash'){
   if(e.proof)play('splash')
   else if(d<45&&t-lastSfx>.24){play(e.id<0?'whistle':'splash');lastSfx=t}
   const kind=e.kindOf||which(e,true)?.kind
   if(e.land){debris(x,.6,z,3,.5);for(let i=0;i<6;i++)puff(SMOKE,x+rnd(),e.y??.8,z+rnd(),rnd()*4,2+random()*3,rnd()*4,[.42,.36,.27],.5+random()*.4,1.4+random(),{grow:2.6,alpha:.8,fall:2})}
   else{plunge(x,z,kind);if(kind==='hot')play('hot-quench')}
  }else if(kind==='grapple')play('grapple')
 }
 function update(dt,camera,s,time,ships,close=1){
  narrow=close
  const f=g.w.fleet
  if(snapshot!==g.w){snapshot=g.w;lag=0}
  else lag=min(.1,lag+dt)
  const wind=windAt(g.w.time),wx=sin(wind.yaw),wz=-cos(wind.yaw)
  let ropes=0
  function throwLine(a,b,shift,amount,end){
   const u=offset(a,0,shift),v=offset(b,0,-shift*.4)
   const length=range(u,v),from=specs(a).H+.95,to=end??specs(b).H+.85
   const height=t=>from+(to-from)*t-sin(t*Math.PI)*amount
   for(let i=0;i<14&&ropes<132;i++){
    const t=(i+.5)/14,delta=height(t+1/28)-height(t-1/28)
    matrix.position.set(u.x+(v.x-u.x)*t,height(t),u.z+(v.z-u.z)*t)
    matrix.quaternion.setFromUnitVectors(unit,pivot.set((v.x-u.x)/14,delta,(v.z-u.z)/14).normalize())
    matrix.scale.set(1,hypot(length/14,delta)+.02,1);matrix.updateMatrix()
    cable.setMatrixAt(ropes++,matrix.matrix)
   }
  }
  let used=0
  function lantern(q,lit=false){
   let lamp=floats[used]
   if(!lamp){
    // Share the copperwork. A batched Goods mesh needs its placement
    // list at construction and cannot be cloned with an Object3D.
    if(!lanternFrame){
     const m=new Mason()
     cage(m);lanternFrame=m.finish(palette)
    }
    lamp=lanternFrame.clone()
    const keg=single('keg')
    keg.position.y=-.46;keg.scale.setScalar(1.16);lamp.add(keg)
    floats.push(lamp);group.add(lamp)
   }
   const u=q.from?clamp((q.arm-g.w.time)/1.2,0,1):0
   const x=u?q.x+(q.from.x-q.x)*u:q.x,z=u?q.z+(q.from.z-q.z)*u:q.z
   const y=.48+.13*sin(time*2+used)+u*(6+18*(1-u))
   lamp.visible=true;lamp.position.set(x,y,z);lamp.rotation.z=.12*cos(time*3+used)+u*6
   g.lamps?.move(x,y+.4,z,lit?6:3,1)
   if(lit&&range(s,q)<360){
    const k=u?.6:1
    puff(GLOW,x+rnd()*k,y+.45,z+rnd()*k,rnd()*2,2.6+random(),rnd()*2,ember,.7*k,.47,{grow:.8,alpha:1.6,drag:2})
    if(random()<.42)puff(SMOKE,x,y+.74,z,rnd()+wx,1.8,rnd()+wz,soot,.86*k,1.9,{grow:2.2,heat:.95,lift:1.9,alpha:.74})
   }
   used++
  }
  for(const o of ships){
   if(o.pale&&o.hp>0&&range(s,o)<365){
    const d=offset(o,0,14.65)
    if(random()<dt*11){
     puff(SMOKE,o.x+rnd()*4,.41,o.z+rnd()*6,wx,.18,wz,[.49,.64,.72],3.7,3.2,{grow:3.4,alpha:.26,tall:.25})
     puff(GLOW,d.x,4.99,d.z,0,0,0,[.39,.79,1],3.2,.42,{alpha:.17})
    }
    g.lamps?.move(d.x,3.1,d.z,7,.7)
   }
   if(o.spindle?.until>g.w.time)throwLine(o,{...o,...o.spindle},0,.4,.3)
   if(o.winch?.until>g.w.time){
    const foe=ships.find(a=>a.id===o.winch.id)
    if(foe)throwLine(o,foe,0,.4)
   }
  }
  if(scout)scout.group.visible=false
  function circle(at,y,r){
   if(!scout){
    scout=makeBird('eagle',{scale:2})
    scout.pose.air=true;group.add(scout.group)
   }
   const a=time*1.37
   scout.group.visible=true
   scout.group.position.set(at.x+r*sin(a),y+1.4*sin(2*a),at.z+r*cos(a))
   scout.group.rotation.set(.08,Math.PI*.5-a,-.46,'YXZ')
   scout.pose.power=.4+.37*cos(a);scout.draw(dt,range(s,at))
  }
  if(s.birdUntil>g.w.time)circle(s,19,27)
  if(bell)bell.visible=false
  if(staff)staff.visible=false
  if(pan)pan.visible=false
  if(pontoon)pontoon.visible=false
  if(valve)valve.visible=false
  if(block)block.visible=false
  for(const e of ships)if(e.ruse&&!e.post&&!e.ruse.broken){
   const now=g.w.time,q=e.ruse
   if(e.hunt==='warden'&&q.stage<2){
    const [a,b]=netEnds(f,e)
    if(!q.stage&&a!==e)throwLine(e,a,3,1.18)
    if(b!==e){
     const buoy=q.float&&q.openUntil>now&&{...e,...q.float}
     if(buoy){throwLine(e,buoy,-2,.7,.35);throwLine(b,buoy,0,1,.35)}
     else throwLine(e,b,-3,1.18)
    }
   }
   if(e.hunt==='ox'&&e.unlit){
    puff(SMOKE,e.x,.25,e.z,wx,3,wz,white,2.1,2.2,{grow:4,alpha:.78})
    if(e.aimAt>now)for(const a of q.bubbles||[]){
     for(let i=0;i<3;i++)puff(WATER,a.x+rnd()*6,.34,a.z+rnd()*6,0,4+random()*4,0,white,1.12,.88,{fall:9,alpha:.86})
    }
   }
   if(e.hunt==='match')for(const fire of q.fires)lantern(fire,true)
   if(e.hunt==='bellows'&&q.stage<2){
    const fall=q.falls?.find(o=>o.id===s.id)
    circle(e.aimAt&&fall?fall:e,e.aimAt?10:22,9)
    const {x,y,z}=scout.group.position
    throwLine(e,{...e,x,z},0,2,y)
   }
   if(q.stage===1&&q.slack){
    const end=e.hunt==='queen'&&e.aimAt&&q.left?q.chain:q.slack
    const hot=e.hunt==='queen'&&e.aimAt&&q.left
    if(e.hunt==='needle'){
     if(!pontoon){
      const m=new Mason()
      for(const side of [-1,1]){
       m.beam('oak',0x432820,[side*1.05,-.29,-2.76],[side*1.05,-.29,2.76],.76)
       m.beam('oak',0x5d3524,[side*1.05,.12,0],[side*1.05,1.07,0],.28)
       m.box('brass',0xe1a844,side*1.05,1.04,0,.32,.12,.32)
      }
      for(let j=-5;j<=5;j++)m.box('oak',j%2?0xa76932:0x905628,0,.14,j*.44,3.3,.17,.42)
      pontoon=m.finish(palette);group.add(pontoon)
     }
     pontoon.position.set(end.x,.12*sin(time*2),end.z);pontoon.visible=true
    }
    lantern(end,hot)
    throwLine(e,{...e,...end},0,hot?.18:1.44,.69)
    if(hot)for(let j=1;j<11;j++){
     const x=e.x+(end.x-e.x)*j/11,z=e.z+(end.z-e.z)*j/11
     puff(GLOW,x,.69+specs(e).H*(1-j/11),z,wx,2,wz,ember,.68,.48,{alpha:1.8})
    }
   }
   if(e.hunt==='assize'&&q.signal&&e.aimAt>now){
    const hand=netEnds(f,e)[q.signal-1]
    const flare=offset(hand,0,specs(hand).L*.5)
    puff(GLOW,flare.x,14,flare.z,0,2,0,ember,1.7,.4,{alpha:2})
   }
   if(q.float&&e.hunt!=='night'&&q.openUntil>now){
    const flag=e.hunt==='raid'
    if(flag&&!staff){
     const m=new Mason()
     colours(m,5.2,0xb33826)
     staff=m.finish(palette);group.add(staff)
    }
    if(e.hunt==='ox'&&!valve){
     const m=new Mason()
     lathe(m,'brass',0x433c38,0,0,0,[[1.1,-.2],[1.36,.2],[.67,1],[.68,1.4],[.9,1.43],[.89,1.61],[.53,1.61],[.49,.2]],16)
     for(const sign of [-1,1])m.beam('brass',0xc33f21,[sign*1.2,.39,0],[sign*1.2,2.4,0],.25)
     valve=m.finish(palette);group.add(valve)
    }
    if(e.hunt==='warden'&&!block){
     const m=new Mason()
     lathe(m,'oak',0x996844,0,0,0,[[1.1,0],[1.35,.12],[1.3,.46],[.56,.54],[.63,1.42],[1.2,1.47],[1.25,1.8],[0,1.83]],18)
     for(let i=0;i<5;i++)lathe(m,'brass',0xdab166,0,.57+i*.17,0,[[.72,0],[.85,.08],[.72,.15]],16)
     block=m.finish(palette);group.add(block)
    }
    if(e.hunt==='assize'&&!pan){
     const m=new Mason()
     lathe(m,'brass',0xe7ad4d,0,0,0,[[.1,-.42],[1.6,0],[2.3,.42],[2.36,.67],[.1,.23]],24)
     pan=m.finish(palette);group.add(pan)
    }
    const part=flag?staff:e.hunt==='ox'?valve:e.hunt==='warden'?block:pan
    part.visible=true;part.position.set(q.float.x,.14*sin(time*3),q.float.z)
    if(e.hunt==='ox')puff(SMOKE,q.float.x,1.68,q.float.z,wx,3,wz,white,.71,.9,{grow:2,alpha:.61})
    else lantern(q.float)
   }
   if(e.hunt==='night'){
    const a=bellLine(e)
    for(let i=0;i<3;i++)lantern(falseLight(e,now,i))
    for(const p of q.fires)lantern(p,true)
    if(q.float)lantern(q.float,true)
    if(q.stage===0){
     if(!bell){
      const buoy=new Mason()
      bellFloat(buoy)
      bell=buoy.finish(palette);group.add(bell)
     }
     bell.visible=true;bell.position.set(a.x,.12+.085*sin(time*2.6),a.z)
     bell.rotation.z=.17*cos(time*3)
     throwLine(e,{...e,...a},0,.42,.31)
    }
   }else if(e.hunt==='tongs'&&!(q.cut>now)){
    const [a,b]=netEnds(f,e)
    if(a!==b){
     const slack=targetOf(f,e,now).open?4:.42
     for(const z of [-1.7,0,1.7])throwLine(a,b,z,slack+z*.17)
     // Lash the two edges and centre rope together. Keep the ends on
     // the gunwales as Anvil and Pincer turn in opposite directions.
     const rail=specs(a).H+.95
     const node=(d,z)=>{
      const u=offset(a,0,z),v=offset(b,0,-z*.4)
      return [u.x+(v.x-u.x)*d,rail-.1*d-sin(d*Math.PI)*(slack+z*.17),u.z+(v.z-u.z)*d]
     }
     for(let i=0;i<14&&ropes<130;i++)for(const side of [-1,1]){
      const [x,y,z]=node(i/14,side*1.7),[X,Y,Z]=node((i+1)/14,-side*1.7)
      matrix.position.set((x+X)/2,(y+Y)/2,(z+Z)/2)
      matrix.quaternion.setFromUnitVectors(unit,pivot.set(X-x,Y-y,Z-z).normalize())
      matrix.scale.set(.76,hypot(X-x,Y-y,Z-z),.76);matrix.updateMatrix()
      cable.setMatrixAt(ropes++,matrix.matrix)
     }
    }
    for(const jaw of [a,b])if(jaw.ruse?.hold>now){
     const boat=ships.find(o=>o.id===jaw.ruse.hook)
     if(boat)throwLine(jaw,boat,0,.26)
    }
   }
  }
  for(let i=used;i<floats.length;i++)floats[i].visible=false
  for(const own of ships)if(own.board){
   const foe=ships.find(q=>q.id===own.board.enemy)
   if(foe)for(const p of [-1,0,1])throwLine(own,foe,p*specs(own).L*.22,.55+.21*sin(time*3+p))
  }
  for(const e of f.events)if(e.n>seen){
   seen=e.n
   if(range(s,e)<500)event(e,s,time)
  }
  if(time-last>.065){
   for(const m of ships){
    const h=specs(m),mark=marks.get(m.id),lost=m.hp<=0&&m.lost&&mark?.gone
    if(mark&&m.mastAt!=null&&g.w.time-m.mastAt>=1.95&&g.w.time-m.mastAt<2.9)fallenSpar(m,h,mark)
    if(lost){
     if(lost>=21.2&&mark.plunge!==m.lost){
      mark.plunge=m.lost
      if(lost<21.5){
       shake=max(shake,.08*clamp(1-range(s,m)/120,0,1))
       debris(m.x,.18,m.z,16,.48)
      }
     }
     if(lost>sinkingTime*.36)continue
    }
    // She smokes from the first bad wound, and the worse it is the more.
    const ill=1-m.hp/h.hp;if(m.fire>0||m.hp>0&&ill>.58&&random()<(ill-.5)*2.1){
     // Your own smoke goes up from the waist and off to leeward: you still have to see to steer.
     const own=m===ships[0],p=offset(m,rnd()*h.B*(own?.35:.5),own?-h.L*(.08+.3*random()):rnd()*h.L*.5),y=h.H+1.1
     if(!own||random()<.5)puff(SMOKE,p.x,y,p.z,rnd(),2.6+random()+(own?1.4:0),rnd(),soot,own?.5+random()*.3:.8+random()*.5,own?2.2+random():3.6+random()*1.6,{heat:m.fire>0?.85:0,grow:own?2.3:3.2,alpha:own?.42:.85,lift:own?1.9:1.1,drag:.7})
     if(m.fire>0&&random()<.6)puff(GLOW,p.x,y,p.z,rnd()*2,3+random()*3,rnd()*2,ember,.1,1.1+random(),{grow:.5,alpha:3,drag:.5})
    }
    if(m.fouled>0)puff(SMOKE,m.x+rnd()*2,1,m.z+rnd()*2,rnd()*3,1,rnd()*3,grey,.7,1.2,{alpha:.5})
    // Spray thrown off the shoulders of a ship running hard.
    if(m.speed>5.5&&random()<(m.speed-4)/9){
     const own=m===ships[0],hard=clamp((m.speed-17)/11,0,1)
     for(const e of sides){
      const q=offset(m,e*h.B*(.3+.2*hard),-h.L*(.44-.12*hard*random())),w=2.4+hard*5,f=m.speed*.45,c=cos(m.yaw),n=sin(m.yaw)
      puff(WATER,q.x,-.1,q.z,c*e*w+n*f,.7+hard*.9,n*e*w-c*f,spray,.4+m.speed*.014,.5+hard*.15,{grow:2.1,tall:.62,alpha:.5+hard*.3,fall:2.5+hard*2,drag:1.5})
      if(own&&hard>.05){
       // Beads and rags of it fly wide of the bow and fall back.
       for(let i=0;i<1+hard*6;i++){
        const u=random(),k=offset(m,e*(h.B*.44+u*1.5),-h.L*(.42-.34*u)),out=3+6*random(),up=1.2+hard*2.6*random()
        puff(WATER,k.x,.1,k.z,c*e*out+n*f*.9,up,n*e*out-c*f*.9,spray,.1+.2*random(),.4+.4*random(),{grow:1.5,tall:.75,alpha:.95,fall:8,drag:.8})
       }
       if(random()<hard)puff(SMOKE,q.x+c*e*2,.9,q.z+n*e*2,c*e*3+n*f*.3,1.2,n*e*3-c*f*.3,white,1.3+random(),.9+random()*.5,{alpha:.07*hard,grow:2.4,drag:1.2})
       const t=offset(m,rnd()*h.B*.8,h.L*.5);puff(WATER,t.x,-.05,t.z,rnd()*2.4+n*f*.5,.8+hard*1.4,rnd()*2.4-c*f*.5,spray,.24+.2*random(),.5+.2*random(),{grow:1.7,tall:.6,alpha:.4+.3*hard,fall:4,drag:1.4})
      }
     }
    }
   }
   last=time
  }
  rush(dt,s,camera)
  shake*=exp(-dt*9);light.intensity*=exp(-dt*13)
  if(light.intensity>.1){const {x,y,z}=light.position;g.lamps?.move(x,y,z,light.intensity,1)}
  labels=labels.filter(l=>(l.age+=dt)<1.36)
  dust=dust.filter(p=>(p.age+=dt)<p.time)
  // The previous frame is sorted farthest first. Cutting off its front
  // would clear the enemy’s smoke as soon as our own guns answered.
  if(dust.length>most){
   let excess=dust.length-most
   dust=dust.filter(p=>{
    if(!excess||p.kind===FLASH||p.kind===SMOKE&&p.time>=6)return true
    excess--
    return false
   }).slice(-most)
  }
  const eye=camera.position
  for(const p of dust){
   const u=p.age/p.time,k=exp(-dt*p.drag),blow=p.kind===SMOKE?min(1,p.age*.8)*wind.speed*.2:0
   p.vx*=k;p.vz*=k;p.vy=(p.vy-p.lift)*k+p.lift-p.fall*dt
   p.x+=(p.vx+wx*blow)*dt;p.y+=p.vy*dt;p.z+=(p.vz+wz*blow)*dt
   p.far=(p.x-eye.x)**2+(p.y-eye.y)**2+(p.z-eye.z)**2
  }
  dust.sort((a,b)=>b.far-a.far)
  air.begin()
  for(const p of dust){
   const u=p.age/p.time,swell=1-(1-u)**2.6,size=p.size*(1+p.grow*(p.kind===GLOW?u-.5*u:swell))
   const fade=p.kind===GLOW?1-u:p.kind===WATER?1-u**3:min(1,p.age*14)*(1-u**4)
   air.add(p.kind,p.x,p.kind===WATER?p.y+size*p.tall*.86:p.y,p.z,size,p.seed,u,p.alpha*fade,p.color,p.heat,p.tall)
  }
  let k=0
  const bit=(p,size)=>{
   if(k>=splinters)return
   chipsMesh.setColorAt(k,p.tint?hue.set(p.tint).multiplyScalar(1.7):p.raw?hue.setRGB(1.75,1.6,1.35):hue.setRGB(1,1,1))
   matrix.position.set(p.x,p.y,p.z);matrix.rotation.set(p.a,p.b,p.c);matrix.scale.set(size,size*.9,size*(.45+.3*sin(p.sa)));matrix.updateMatrix();chipsMesh.setMatrixAt(k++,matrix.matrix)
  }
  chips=chips.filter(p=>p.age<p.float).slice(-splinters)
  for(const p of chips){
   p.age+=dt
   if(p.y>.03||p.vy>0){p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.vy-=13*dt;p.a+=p.sa*dt;p.b+=p.sb*dt;p.vx*=1-dt*.4;p.vz*=1-dt*.4
    if(p.y<=.03&&p.vy<0){p.vy=0;p.y=.03;p.a=rnd()*.2;p.c=rnd()*.2;if(p.size>.4&&range(p,s)<70){
     // Wood touching down makes ripples and individual droplets.
     puff(WATER,p.x,.035,p.z,0,0,0,spray,.075,.57,{grow:4,tall:.21,alpha:.48})
     for(let j=0;j<6;j++)puff(WATER,p.x,.04,p.z,rnd()*2,1+random()*1.6,rnd()*2,spray,.023,.42,{grow:.2,tall:1.8,alpha:.78,fall:10,drag:.35})
    }}
   }else{p.y=.03+.05*sin(time*2+p.b*9);p.x+=wx*.3*dt;p.z+=wz*.3*dt}
   const distance=hypot(eye.x-p.x,eye.y-p.y,eye.z-p.z)
   if(distance>.9)bit(p,max(p.size,.0035*distance)*min(1,(p.float-p.age)*2))
  }
  let c=0
  scraps=scraps.filter(p=>p.age<p.life).slice(-rags)
  for(const p of scraps){
   p.age+=dt;const k=exp(-dt*1.9)
   if(p.y>.05){
    // It slides about on the air on its way down, and the wind has it.
    p.vx=p.vx*k+(wx*wind.speed*.32+2.2*sin(p.age*3.1+p.seed))*(1-k);p.vz=p.vz*k+(wz*wind.speed*.32+2.2*cos(p.age*2.7+p.seed))*(1-k);p.vy=p.vy*k-(p.long<1?4.4:1.75)*(1-k)
    p.x+=p.vx*dt;p.y=max(.05,p.y+p.vy*dt);p.z+=p.vz*dt;p.a+=p.sa*dt*.6;p.b+=p.sb*dt*.6
   }else{p.a=Math.PI/2+.1*sin(time*1.7+p.seed);p.b*=.9;p.x+=wx*.3*dt;p.z+=wz*.3*dt}
   matrix.position.set(p.x,p.y,p.z);matrix.rotation.set(p.a,p.b,p.c);const o=p.size*min(1,(p.life-p.age)*2);matrix.scale.set(o*(p.long<1?1.7:1),o*p.long,o);matrix.updateMatrix();cloth.setMatrixAt(c++,matrix.matrix)
  }
  const smoky=(trail+=dt)>.028
  if(smoky)trail=0
  flying.begin();for(const [n,q] of flown)if(time-q.at>.9)flown.delete(n)
  for(const b of f.shots){
   if(b.age<0)continue
   const flight=b.life-.06,t=min(1,(b.age+lag)/flight),advance=max(0,flight*t-b.age)*b.v
   const x=b.x+sin(b.yaw)*advance,z=b.z-cos(b.yaw)*advance,y=(b.y+4*b.arc*t)*(1-t)+(b.rise||0)*t,hot=b.kind==='hot'||b.kind==='pot',rise=(4*b.arc*(1-2*t)+(b.rise||0)-b.y)/flight
   const dist=hypot(eye.x-x,eye.y-y,eye.z-z)
   flying.draw(b,x,y,z,sin(b.yaw)*b.v,rise,-cos(b.yaw)*b.v,t,eye,g.day??1)
   const past=flown.get(b.n);if(past)Object.assign(past,{x,y,z,at:time});else flown.set(b.n,{id:b.id,kind:b.kind,yaw:b.yaw,x,y,z,at:time})
   if(!hot)continue
   air.add(GLOW,x,y,z,(b.kind==='pot'?1.5:.75)+dist*.011,.5,0,1.3,ember)
   if(smoky&&dust.length<most-60){
    puff(SMOKE,x,y,z,rnd()*.5,.3,rnd()*.5,soot,b.kind==='pot'?.36:.2,1.5+random()*.6,{alpha:.7,heat:.9,grow:3,lift:.4})
    puff(GLOW,x,y,z,rnd()*3+sin(b.yaw)*b.v*.2,rnd()*3,rnd()*3-cos(b.yaw)*b.v*.2,ember,.07,.35+random()*.4,{fall:7,grow:.3,drag:1.5,alpha:3})
   }
  }
  // Use the real empty batches for the hidden sailing pass. A flying
  // plank has an instance tint that a whole hull does not have.
  const warm=g.view?.renderer?.late?.all
  flying.end(warm)
  // Powder casks adrift, each with a slow match smouldering on its lid.
  let n=0
  for(const q of f.mines||[]){
   if(n>=42||range(q,s)>480)continue
   const keg=kegs[n]??=single('barrel');if(!keg.parent)group.add(keg)
   keg.visible=true;keg.scale.setScalar(.95)
   keg.position.set(q.x,-.3+.08*sin(time*1.7+q.x),q.z);keg.rotation.set(.16*sin(time*1.3+q.z),q.x,.16+.06*sin(time*1.1))
   air.add(GLOW,q.x,.66+.08*sin(time*1.7+q.x),q.z,.3+.07*sin(time*17+q.x),.5,0,1.5,ember)
   if(random()<dt*5)puff(SMOKE,q.x,.7,q.z,rnd()*.2,.6,rnd()*.2,grey,.1,1.6,{alpha:.4,grow:3,lift:.4});n++
  }
  for(;n<kegs.length;n++)kegs[n].visible=false
  air.end()
  for(const [obj,n] of [[chipsMesh,k],[cloth,c],[cable,ropes]]){obj.count=n;obj.visible=n>0||!!warm&&obj===chipsMesh;obj.instanceMatrix.needsUpdate=true}
  if(k)chipsMesh.instanceColor.needsUpdate=true
  return {labels,shake}
 }
 return {update,group,marks,
  // Water thrown up, for whatever else breaks the lake hard.
  splash:fountain,
  get busy(){return dust.length||chips.length||scraps.length||rushed>.01},dispose(){
  battles.delete(scene)
  if(lanternFrame)dispose(lanternFrame)
  if(bell)dispose(bell)
  if(staff)dispose(staff)
  for(const piece of [pan,pontoon,valve,block])if(piece)dispose(piece)
  scout?.dispose()
  flying.dispose();cloth.material.dispose()
  for(const mesh of [chipsMesh,cloth,cable]){mesh.geometry.dispose();mesh.dispose()}
  air.dispose();group.removeFromParent()
 }}
}
