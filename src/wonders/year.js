import * as T from 'three'
import {instanceIndex,float,uniform,smoothstep,mix,vec3} from 'three/tsl'
import {Mason,sides,iron,brass} from '../portsMason.js'
import {band,norm} from '../timbers.js'
import {inDays,yearOf,gooseFlight} from '../../shared/wonders.js'

const {cos,sin,atan2,PI,max,min,abs}=Math
const black=0x221f1a,tin=0xa7a99f,brick=0x853927

// Maple evaporator arch (built by thr_h2v96stbhv): brick furnace, tin sap pan
// with amber syrup & bubbles, black flue, glowing firebox, brass tap and bucket.
export function evaporator(kit,pr){
 const b=kit.b.at(pr.x,kit.ground(pr.x,pr.z),pr.z,pr.a||0)
 b.box('plain',black,0,-.24,0,2.25,1.03,1.04)
 for(const f of sides){
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
   const c=[brick,0xa14829,0x6a3429,0x92452b][(i+j*3)%4]
   b.box('plain',c,(i-2.5)*.389,j*.165-.05,.504*f,.381,.155,.117)
  }
  b.box('plain',tin,0,.82,f*.548,2.43,.29,.038)
  b.box('plain',tin,1.18*f,.82,0,.049,.29,1.13)
  b.box('plain',iron,0,.974,f*.553,2.46,.041,.055)
 }
 b.box('plain',0xb65b13,0,.88,0,2.31,.036,1.07)
 for(let i=0;i<4;i++)b.box('plain',tin,(i-1.5)*.431,.885,0,.02,.087,.92)
 for(let i=0;i<35;i++){
  const x=.88*sin(i*9),z=.41*cos(i*3.1)
  b.facets('plain',i%2?0xf9d687:0xe9ae51,x,.89,z,.046,.034,.033,6)
 }
 b.box('plain',iron,-.96,.93,0,.45,.27,1.09)
 b.round('plain',black,-.96,1,0,.225,2.47,.178,14)
 for(const y of [1.25,2.31,3.37])b.round('plain',iron,-.96,y,0,.25-.015*y,.068,.25-.015*y,14)
 b.round('plain',black,-.96,3.46,0,.182,.012)
 b.box('plain',iron,1.134,.044,0,.094,.54,.84)
 b.box('fire',0xff6319,1.19,.123,0,.04,.34,.72)
 for(let i=-3;i<4;i++)b.box('plain',black,1.23,.111,i*.098,.052,.372,.048)
 b.box('plain',iron,1.17,.458,0,.107,.101,.84)
 b.tube('plain',brass,[[.78,.81,.53],[.78,.81,.88],[.78,.72,.88]],.043)
 b.box('plain',brick,.78,.92,.71,.24,.035,.047)
 b.round('plain',tin,.78,-.05,.88,.16,.37,.228)
 b.round('plain',0x974108,.78,.322,.88,.192,.012)
 b.effect('smoke',-.96,3.48,0,.34,.03)
 for(const x of [-.43,.27,.77])b.effect('smoke',x,.91,.17*sin(8*x),.26,.02)
 b.effect('ember',1.23,.24,0,.14,.2)
}

// Real-size Canada goose (1.60 m wingspan, ~1.06 m bill-to-tail). One modelled
// bird drawn in a single InstancedMesh for the whole skein, with out-of-step
// flapping in the vertex shader on both WebGL (onBeforeCompile) and WebGPU (kw).
let gooseGeo
function gooseShape(){
 if(gooseGeo)return gooseGeo
 const b=new Mason(),n=10
 const back=0x4f4033,belly=0xa79884,white=0xf4efe2,coal=0x161412,wingTop=0x46392d,wingUnder=0x493d32
 // Bill to tail along -Z -> +Z: [z, y, half-width, half-depth].
 // Long outstretched black neck, plump torso, bright white undertail, black tail.
 const rows=[
  [-.68,.062,.011,.01],
  [-.60,.07,.022,.02],
  [-.55,.074,.044,.045],
  [-.49,.072,.042,.044],
  [-.44,.064,.029,.031],
  [-.32,.052,.031,.033],
  [-.21,.034,.05,.048],
  [-.11,.008,.112,.096],
  [.02,-.005,.124,.106],
  [.14,.006,.098,.082],
  [.23,.022,.06,.05],
  [.30,.032,.026,.02]
 ]
 for(let j=1;j<rows.length;j++)band(b,'plain',n,(i,e)=>{
  const [z,h,w,d]=rows[j-1+e],a=i/n*2*PI,s=sin(a),c=cos(a)
  const [, ,w0]=rows[max(0,j-2+e)],[, ,w1]=rows[min(rows.length-1,j+e)]
  const [z0]=rows[max(0,j-2+e)],[z1]=rows[min(rows.length-1,j+e)]
  let col=c>.2?back:belly
  if(z<-.20)col=coal
  // White chinstrap / cheek patches on the black head.
  if(z>-.555&&z<-.475&&abs(s)>.45&&c<.25)col=white
  // White rump & undertail band, crisp from below.
  if(z>.14&&z<.27&&(c<-.1||z>.19))col=white
  if(z>=.27)col=coal
  return [[w*s,h+d*c,z],norm([s*d,c*w,-(w1-w0)/max(.01,z1-z0)*.05]),0,0,col,c<-.3?.92:1]
 })
 // Tail fan (black feathers with crisp white upper covert band).
 for(const f of sides)for(let k=0;k<3;k++){
  const p=k/3*.135,q=(k+1)/3*.135
  for(const up of [1,-1]){
   const v=[[f*p*.35,.032,.25],[f*q*.35,.032,.25],[f*q,.03-.015*q,.41-.3*q*q*3],[f*p,.03-.015*p,.41-.3*p*p*3]]
   b.face('plain',coal,...((up>0)===(f>0)?[v[0],v[3],v[2],v[1]]:v),up>0?1:.88)
  }
 }
 // Broad Canada goose wings: span x = 0.06..0.67 m plus 0.14 m primary feathers = 0.80 m half-span (1.60 m total).
 const wing=[
  [.06,.042,-.16,.175,.026],
  [.19,.064,-.18,.185,.023],
  [.34,.082,-.175,.175,.019],
  [.48,.084,-.138,.165,.015],
  [.59,.072,-.085,.158,.011],
  [.68,.056,-.02,.16,.007]
 ]
 for(const f of sides)for(const up of [1,-1])for(let k=0;k<3;k++)band(b,'plain',wing.length-1,(i,e)=>{
  const [x,h,a,c,t]=wing[i],u=[0,.2,.62,1][k+e],edge=u===0||u===1?0:t
  const col=up>0?(i>4||u>.72?coal:wingTop):(u>.62||i>4?coal:wingUnder)
  return [[f*x,h+up*edge*(1-u*.45)-.01*u,a+(c-a)*u],norm([-f*.1,up,u===0?-.75:.15]),0,0,col,up>0?1:.9]
 })
 // Five spread primary feathers at each wingtip (reaching ±0.80 m).
 for(const f of sides)for(let q=0;q<5;q++){
  const u=q/4,z=-.015+.145*u,x=.67-.012*q,l=.165-.026*q,a=.42+.28*u,w=.018
  const p=[[x,.055,z-w],[x,.055,z+w],[x+l*cos(a)*.96,.045,z+l*sin(a)*.85+w*.55],[x+l*cos(a),.043,z+l*sin(a)*.85-w*.2]].map(([X,Y,Z])=>[f*X,Y,Z])
  for(const up of [1,-1])b.face('plain',up>0?coal:0x2b2622,...((up>0)===(f>0)?p:[p[3],p[2],p[1],p[0]]))
 }
 gooseGeo=b.batches.plain.geometry()
 gooseGeo.userData.shared=true
 return gooseGeo
}

function makeGeeseMaterial(clock){
 const material=new T.MeshStandardMaterial({name:'Canada goose',vertexColors:true,roughness:.82})
 // WebGL vertex shader: out-of-step rhythmic Canada goose wingbeat (~3.6 Hz)
 // with shoulder/wrist lag, upstroke fold and brief glides.
 material.onBeforeCompile=shader=>{
  shader.uniforms.wingTime=clock
  shader.vertexShader='uniform float wingTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float seed=fract(sin(float(gl_InstanceID)*12.9898+7.13)*43758.5)*6.28318;
   float glide=smoothstep(-.65,-.05,sin(wingTime*(.34+.04*sin(seed))+seed*1.9));
   float phase=wingTime*(21.5+2.1*sin(seed*2.7))+seed*3.1;
   float reach=max(abs(position.x)-.06,0.),hand=max(abs(position.x)-.40,0.);
   float arm=mix(.06,.56*sin(phase)+.06,glide);
   float tip=mix(-.12+.02*sin(wingTime*1.8+seed),.72*sin(phase-.95)-.08,glide);
   transformed.y+=reach*arm+hand*tip;
   transformed.x-=sign(position.x)*(reach*arm*arm*.44+hand*glide*max(0.,cos(phase))*.26);
   transformed.z+=hand*glide*max(0.,cos(phase))*.28;
   if(abs(position.x)<.09&&position.z<.36)transformed.y-=.032*glide*sin(phase);
  `)
 }
 material.customProgramCacheKey=()=>'canada-goose'
 // WebGPU TSL node hook: matching vertex deformation on the WebGPU renderer.
 const now=uniform(clock.value)
 material.kw={key:'canada-goose',clock:now,place:({position:p})=>{
  const seed=float(instanceIndex).mul(12.9898).add(7.13).sin().mul(43758.5).fract().mul(6.28318)
  const reach=p.x.abs().sub(.06).max(0),hand=p.x.abs().sub(.40).max(0)
  const glide=smoothstep(-.65,-.05,now.mul(seed.sin().mul(.04).add(.34)).add(seed.mul(1.9)).sin())
  const phase=now.mul(seed.mul(2.7).sin().mul(2.1).add(21.5)).add(seed.mul(3.1))
  const arm=mix(.06,phase.sin().mul(.56).add(.06),glide)
  const tip=mix(now.mul(1.8).add(seed).sin().mul(.02).sub(.12),phase.sub(.95).sin().mul(.72).sub(.08),glide)
  const fold=hand.mul(glide,phase.cos().max(0))
  const dip=p.x.abs().lessThan(.09).and(p.z.lessThan(.36)).select(glide.mul(.032,phase.sin()),0)
  return p.add(vec3(p.x.sign().negate().mul(reach.mul(arm,arm,.44).add(fold.mul(.26))),reach.mul(arm).add(hand.mul(tip)).sub(dip),fold.mul(.28)))
 }}
 return {material,gpuClock:now}
}

// Compute each bird's offset in a true, slightly asymmetric V-skein of `count` geese.
// Returns [{side, back, lift, size, phase}] in skein frame (leader at 0,0,0, +back trails north).
function vOffsets(count,wingBias){
 const out=[{side:0,back:0,lift:0,size:1.04,phase:0}]
 let left=0,right=0
 for(let i=1;i<count;i++){
  // Slightly favour one arm (~58/42) so the V looks natural, never mechanical.
  const goRight=(i%5===0)?(wingBias>0):(i%2===1)===(wingBias>0)
  const rank=goRight?++right:++left
  const s=goRight?1:-1
  const spread=2.35+.14*sin(rank*1.7+s),trail=2.75+.16*cos(rank*1.3)
  out.push({
   side:s*(rank*spread+.28*sin(i*2.3)),
   back:rank*trail+.35*cos(i*1.9),
   lift:.32*sin(i*2.9)+rank*.04,
   size:.94+.12*abs(sin(i*4.1)),
   phase:i*1.37
  })
 }
 return out
}

const MAX_BIRDS=40
const HALF_RUN=210 // Visible from 210 m north of wharf to 210 m south (420 m total leg)

export function skein(kit,pr){
 const s=kit.site,days=pr.days||[112,119]
 const clock={value:0}
 const {material,gpuClock}=makeGeeseMaterial(clock)
 const mesh=new T.InstancedMesh(gooseShape(),material,MAX_BIRDS)
 mesh.name='Canada goose skein'
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.count=0
 mesh.visible=false
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,48,26),260)
 mesh.release=()=>{mesh.dispose();material.dispose()}
 kit.root.add(mesh)
 if(import.meta.env?.VITE_DIAG&&kit.g)kit.g.gooseSkein=mesh
 kit.close=()=>{mesh.removeFromParent();mesh.release()}

 // World North (0,-1) -> World South (0,+1) expressed in site-local axes.
 const c=cos(s.yaw||0),n=sin(s.yaw||0)
 const southX=-n,southZ=c // unit vector pointing due world South in local space
 const eastX=c,eastZ=n    // unit vector pointing due world East in local space
 const heading=atan2(-southX,-southZ) // bill points along -Z, so this faces due South
 const anchorX=pr.x||0,anchorZ=pr.z??26

 const dummy=new T.Object3D()
 let cachedYear=null,flight=null,forms=null
 let watchStart=null,announced=-1,lastHonk=-99

 function loadYear(yr){
  if(cachedYear===yr&&flight)return
  cachedYear=yr
  flight=gooseFlight(yr)
  forms=flight.skeins.map(k=>vOffsets(k.count,k.wingBias))
 }

 kit.onEvent?.(e=>{
  if(e.id!==kit.g?.p?.id||e.mark!=='do.count-geese')return
  if(!inDays(days,kit.g?.w))return
  loadYear(yearOf(kit.g.w))
  watchStart=kit.g.clock
  announced=-1
  lastHonk=-99
 })

 kit.onHide=()=>{
  mesh.visible=false
  mesh.count=0
  watchStart=null
  announced=-1
 }

 kit.turn=env=>{
  const {g,d}=env
  if(!inDays(days,g.w)||d>400){
   mesh.visible=false
   mesh.count=0
   return
  }
  loadYear(yearOf(g.w))
  const t=g.clock
  clock.value=t
  gpuClock.value=t

  let u
  const watching=watchStart!=null
  if(watching){
   u=t-watchStart
   if(u>=flight.duration){
    watchStart=null
    announced=-1
    g.places?.say(s.name,'Fifth skein gone south. Tobias throws up his pencil at forty-seven and starts arguing with Petrus. Chalk your total on the wharf board.',{time:6,now:true})
    mesh.visible=false
    mesh.count=0
    return
   }
  }else{
   const wt=g.w.time||0
   u=((wt%flight.duration)+flight.duration)%flight.duration
  }

  // Find active skein currently crossing the 420 m north-to-south corridor.
  let active=-1,along=0
  for(let i=0;i<flight.skeins.length;i++){
   const k=flight.skeins[i],dt=u-k.start
   if(dt>=0&&dt<=k.leg){
    active=i
    along=-HALF_RUN+dt*k.speed
    break
   }
  }
  if(active<0){
   mesh.visible=false
   mesh.count=0
   return
  }

  if(watching&&announced!==active){
   announced=active
   if(active>0)g.places?.say(s.name,'Skein '+(active+1)+' of '+flight.skeins.length+' coming down from the north.',{time:3.5,now:true})
  }

  const sk=flight.skeins[active],v=forms[active]
  const cx=anchorX+eastX*sk.lateral+southX*along
  const cz=anchorZ+eastZ*sk.lateral+southZ*along
  const cy=sk.altitude-s.y

  for(let i=0;i<v.length;i++){
   const o=v[i]
   const sway=.34*sin(t*.65+o.phase),bob=.28*sin(t*.9+o.phase*1.3)
   const lx=cx+eastX*(o.side+sway)-southX*o.back
   const lz=cz+eastZ*(o.side+sway)-southZ*o.back
   const ly=cy+o.lift+bob
   dummy.position.set(lx,ly,lz)
   dummy.rotation.set(.02*cos(t*.9+o.phase),heading,.045*sin(t*.65+o.phase),'YXZ')
   dummy.scale.setScalar(o.size)
   dummy.updateMatrix()
   mesh.setMatrixAt(i,dummy.matrix)
  }
  mesh.count=v.length
  mesh.visible=true
  mesh.instanceMatrix.needsUpdate=true
  mesh.boundingSphere.center.set(cx,cy,cz)
  mesh.boundingSphere.radius=max(32,v.length*2.2)

  // Distant honking that swells as the skein crosses overhead and fades south.
  const prox=max(0,1-abs(along)/HALF_RUN)
  const swell=prox*prox*(3-2*prox)
  const cadence=1.5+1.6*(1-swell)
  if(prox>.08&&t-lastHonk>=cadence){
   lastHonk=t
   const wp=kit.toWorld(cx,cz)
   const rate=.88+.24*((sin(t*13.7+active*5.1)+1)*.5)
   g.sound?.emit('goose',{at:{x:wp.x,y:sk.altitude,z:wp.z},v:.08+.44*swell,rate,r:300})
  }
 }
}
