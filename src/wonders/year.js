import * as T from 'three'
import {instanceIndex,float,uniform,smoothstep,mix,vec3} from 'three/tsl'
import {Mason,sides,iron,brass} from '../portsMason.js'
import {band,norm} from '../timbers.js'
import {inDays,yearOf,gooseFlight,smeltWave,iceChannel,berryFlush,boxAuction,iceSing} from '../../shared/wonders.js'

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
 b.effect('spark',1.23,.24,0,.14,.42)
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

// ── Night Smelt Dip (pike-rapids-mill, days 46-53) ──────────────────────────
// Overhanging cedar lantern davits, warm river light pool, animated willow
// dip-net, and a single-draw InstancedMesh of flashing silver smelt driven by
// smeltWave(time) with WebGL + WebGPU TSL tail wiggle.
let smeltGeo
function smeltShape(){
 if(smeltGeo)return smeltGeo
 const b=new Mason(),n=8
 const back=0x385769,flank=0xdce9f2,belly=0xf4f8fc,fin=0x9eb8c8
 // Nose (-Z) to tail (+Z): sleek 0.27 m silver smelt so each fish flashes clearly from the jetty.
 const rows=[
  [-.14,.003,.005,.006],
  [-.10,.005,.014,.017],
  [-.04,.004,.020,.024],
  [.03,.002,.017,.020],
  [.09,.001,.009,.011],
  [.13,.001,.004,.005]
 ]
 for(let j=1;j<rows.length;j++)band(b,'plain',n,(i,e)=>{
  const [z,h,w,d]=rows[j-1+e],a=i/n*2*PI,sn=sin(a),cs=cos(a)
  const col=cs>.45?back:cs<-.35?belly:flank
  return [[w*sn,h+d*cs,z],norm([sn*d,cs*w,0]),0,0,col,cs>.3?.95:1]
 })
 // Forked silver tail fin + dorsal fin.
 for(const f of sides){
  const tail=[[0,.001,.115],[0,.026,.175],[0,.002,.152],[0,-.024,.175]]
  b.face('plain',fin,...(f>0?[tail[0],tail[1],tail[2],tail[3]]:[tail[0],tail[3],tail[2],tail[1]]))
  const dorsal=[[0,.021,-.03],[0,.042,.015],[0,.017,.045],[0,.017,-.02]]
  b.face('plain',back,...(f>0?dorsal:[dorsal[3],dorsal[2],dorsal[1],dorsal[0]]))
 }
 smeltGeo=b.batches.plain.geometry()
 smeltGeo.userData.shared=true
 return smeltGeo
}

function makeSmeltMaterial(clock){
 const material=new T.MeshStandardMaterial({name:'Silver smelt',vertexColors:true,roughness:.18,metalness:.65,emissive:0x4b6e87,emissiveIntensity:.38})
 material.onBeforeCompile=shader=>{
  shader.uniforms.swimTime=clock
  shader.vertexShader='uniform float swimTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float seed=fract(sin(float(gl_InstanceID)*19.13+3.7)*43758.5)*6.28318;
   float tail=smoothstep(-.04,.16,position.z);
   transformed.x+=tail*.032*sin(swimTime*15.5+seed-position.z*22.);
  `)
 }
 material.customProgramCacheKey=()=>'silver-smelt'
 const now=uniform(clock.value)
 material.kw={key:'silver-smelt',clock:now,place:({position:p})=>{
  const seed=float(instanceIndex).mul(19.13).add(3.7).sin().mul(43758.5).fract().mul(6.28318)
  const tail=smoothstep(-.04,.16,p.z)
  const wag=tail.mul(.032,now.mul(15.5).add(seed).sub(p.z.mul(22)).sin())
  return p.add(vec3(wag,0,0))
 }}
 return {material,gpuClock:now}
}

const MAX_SMELT=64
export function smeltRun(kit,pr){
 const s=kit.site,days=pr.days||[46,53]
 const jy=s.floors?.find(f=>f._prop?.id==='jetty')?.y??(kit.ground(0,54)-.05)
 const waterY=-s.y
 const b=kit.b.at(pr.x,jy,pr.z,pr.a||0)
 const cedar=0x6b4b32,cedarDark=0x4b3423,willow=0x8d6c47,silver=0xd8e8f2

 // Two overhanging cedar lantern davits clamped along the -X jetty rail.
 for(const zOff of [-1.65,1.65]){
  b.box('oak',cedar,-1.04,-.06,zOff,.11,2.38,.11,.85)
  b.box('plain',iron,-1.04,.12,zOff,.15,.06,.15)
  b.box('plain',iron,-1.04,.64,zOff,.15,.06,.15)
  b.tube('oak',cedar,[[-1.04,2.16,zOff],[-1.72,2.36,zOff],[-2.34,2.34,zOff]],.045,7)
  b.tube('oak',cedarDark,[[-1.04,1.52,zOff],[-1.68,2.24,zOff]],.036,6)
  b.tube('plain',iron,[[-2.32,2.33,zOff],[-2.32,2.12,zOff]],.014,6)
  b.lamp(-2.32,1.98,zOff,.78,{glow:5.5})
  const lp=b.point(-2.25,waterY-jy+1.35,zOff)
  kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb85e,power:13,on:g=>(g.day??1)<.88?1:.55})
 }
 // Forked dip-net crutch on the rail + overflowing cedar smelt pail on the deck.
 b.box('oak',cedarDark,-1.05,0,0,.1,.94,.1,.85)
 b.box('oak',cedarDark,-1.05,.92,-.12,.08,.18,.06,.85)
 b.box('oak',cedarDark,-1.05,.92,.12,.08,.18,.06,.85)
 b.round('oak',cedar,-.76,.02,1.08,.24,.42,.21,12)
 b.round('plain',iron,-.76,.12,1.08,.235,.035,.235,12)
 b.round('plain',iron,-.76,.33,1.08,.25,.035,.25,12)
 for(let i=0;i<9;i++){
  const ang=i*1.9,rad=.06+.11*((i*7)%5)/5
  b.facets('plain',i%2?silver:0xb7cddb,-.76+rad*cos(ang),.43,.08+1+rad*sin(ang),.11,.028,.032,6)
 }

 // Animated long-handled willow dip-net pivoted in the rail crutch.
 const pivot=b.point(-1.05,.94,0)
 const dipNet=(kit.moving||kit.part)(m=>{
  // Peeled ash handle extending from jetty side (+0.65) out over river (-2.15).
  m.tube('oak',willow,[[.65,.04,0],[-.85,0,0],[-2.12,-.04,0]],.026,8)
  // Bent willow hoop (0.72 m diameter) centered at (-2.48, -0.04, 0).
  const ring=[]
  for(let i=0;i<=16;i++){
   const a=i/16*2*PI
   ring.push([-2.48+.36*cos(a),-.04,.36*sin(a)])
  }
  m.tube('oak',willow,ring,.02,6)
  // Woven net basket ribs & bottom mesh bag.
  for(let i=0;i<8;i++){
   const a=i/8*2*PI
   m.tube('plain',0xc7b99b,[[-2.48+.35*cos(a),-.04,.35*sin(a)],[-2.48+.22*cos(a),-.32,.22*sin(a)],[-2.48,-.52,0]],.011,5)
  }
  const midRing=[]
  for(let i=0;i<=12;i++){
   const a=i/12*2*PI
   midRing.push([-2.48+.24*cos(a),-.28,.24*sin(a)])
  }
  m.tube('plain',0xc7b99b,midRing,.01,5)
  // Gleaming silver smelt nestled inside the mesh bottom.
  for(let i=0;i<6;i++){
   const a=i*1.05
   m.facets('plain',i%2?silver:0xaec8d9,-2.48+.1*cos(a),-.43+.02*(i%2),.1*sin(a),.11,.025,.03,6)
  }
 },pivot[0],pivot[1],pivot[2],pr.a||0)

 // Soft feathered golden lantern reflection shimmering on the dark Sturgeon River.
 let poolTex=null
 if(typeof document!=='undefined'){
  const cv=document.createElement('canvas');cv.width=cv.height=64
  const cx=cv.getContext('2d'),gr=cx.createRadialGradient(32,32,2,32,32,32)
  gr.addColorStop(0,'rgba(255,214,128,.62)')
  gr.addColorStop(.45,'rgba(255,186,86,.24)')
  gr.addColorStop(.8,'rgba(255,160,64,.06)')
  gr.addColorStop(1,'rgba(255,150,50,0)')
  cx.fillStyle=gr;cx.fillRect(0,0,64,64)
  poolTex=new T.CanvasTexture(cv)
 }
 const poolGeo=new T.PlaneGeometry(4.4,4.4)
 poolGeo.rotateX(-PI/2)
 const poolMat=new T.MeshBasicMaterial({map:poolTex,color:0xffcf78,transparent:true,opacity:.45,depthWrite:false,blending:T.AdditiveBlending})
 const pool=new T.Mesh(poolGeo,poolMat)
 const poolPos=b.point(-2.22,waterY-jy+.05,0)
 pool.position.set(poolPos[0],poolPos[1],poolPos[2])
 pool.name='Smelt lantern pool'
 kit.root.add(pool)

 // Single-draw InstancedMesh of flashing silver smelt.
 const clock={value:0}
 const {material,gpuClock}=makeSmeltMaterial(clock)
 const mesh=new T.InstancedMesh(smeltShape(),material,MAX_SMELT)
 mesh.name='Silver smelt school'
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.count=0
 mesh.visible=false
 mesh.boundingSphere=new T.Sphere(new T.Vector3(poolPos[0],waterY,poolPos[2]),6)
 kit.root.add(mesh)
 if(import.meta.env?.VITE_DIAG&&kit.g)kit.g.smeltSchool=mesh
 kit.close=()=>{
  mesh.removeFromParent();mesh.dispose();material.dispose()
  pool.removeFromParent();poolGeo.dispose();poolMat.dispose();poolTex?.dispose()
 }

 // Precompute stable per-fish lane offsets for the 64 smelt.
 const fish=Array.from({length:MAX_SMELT},(_,i)=>{
  const h=Math.imul(i+17,2654435761)>>>0
  const r1=((h&1023)/1023)*2-1,r2=(((h>>>10)&1023)/1023)*2-1,r3=((h>>>20)&1023)/1023
  return {lane:r1,phase:r2*PI,speed:.9+r3*.55,depth:-.035+r3*.065,size:.88+r3*.28}
 })
 const dummy=new T.Object3D()
 let localDipAt=-99

 kit.onEvent?.(e=>{
  if(e.mark==='do.dip-smelt')localDipAt=kit.g?.w?.time??localDipAt
 })
 kit.onHide=()=>{
  mesh.visible=false;mesh.count=0;pool.visible=false
 }

 kit.turn=env=>{
  const {g,d,state}=env
  if(!inDays(days,g.w)||d>400){
   mesh.visible=false;mesh.count=0;pool.visible=false
   return
  }
  const t=g.clock,wt=g.w.time||0
  clock.value=t;gpuClock.value=t
  const wave=smeltWave(wt)
  pool.visible=true
  poolMat.opacity=.32+.42*wave.density+.05*sin(t*3.1)
  pool.scale.setScalar(.85+.25*wave.density)

  // Animate willow dip-net plunge -> sweep -> lift over 2.65 s.
  const dipAt=max(state?.state?.[s.id+'.dip-smelt.at']??-99,localDipAt)
  const du=wt-dipAt
  if(du>=0&&du<2.65){
   if(du<.55){
    const p=du/.55,e=p*p*(3-2*p)
    dipNet.rotation.z=.22-e*.86
    dipNet.rotation.y=0
   }else if(du<1.45){
    const p=(du-.55)/.9
    dipNet.rotation.z=-.64+.08*sin(p*PI)
    dipNet.rotation.y=.34*sin(p*PI)
   }else{
    const p=(du-1.45)/1.2,e=p*p*(3-2*p)
    dipNet.rotation.z=-.64+e*1.02
    dipNet.rotation.y=.12*(1-e)
   }
  }else{
   dipNet.rotation.z=.22+.03*sin(t*1.2)
   dipNet.rotation.y=.02*cos(t*.9)
  }

  // Update flashing silver smelt instances in the golden lantern pool.
  const n=Math.max(10,Math.round(10+wave.density*(MAX_SMELT-10)))
  const spreadX=.65+(1-wave.density)*.75
  for(let i=0;i<n;i++){
   const f=fish[i]
   // Continuous upstream dart along Z through the lit zone (-2.8 .. +2.8).
   const zSpan=5.6
   const zOff=(((wt*f.speed+f.phase*.9)%zSpan+zSpan)%zSpan)-zSpan*.5
   const pinch=.65+.35*cos(zOff/zSpan*PI)
   const xOff=-2.22+f.lane*spreadX*pinch+.12*sin(t*2.4+f.phase)
   const yOff=waterY-.004+f.depth*.3+.032*wave.density*abs(sin(t*4.8+f.phase))
   const pt=b.point(xOff,0,zOff)
   dummy.position.set(pt[0],yOff,pt[2])
   // Flash silver flanks by rolling sharply during peak runs.
   const roll=(.22+.65*wave.density)*sin(t*6.2+f.phase*2.3)
   dummy.rotation.set(.05*sin(t*3+f.phase),(pr.a||0)+PI+.14*cos(t*2.4+f.phase),roll,'YXZ')
   dummy.scale.setScalar(f.size*(.82+.18*wave.density))
   dummy.updateMatrix()
   mesh.setMatrixAt(i,dummy.matrix)
  }
  mesh.count=n
  mesh.visible=true
  mesh.instanceMatrix.needsUpdate=true
 }
}

// ── Three-Roof Cider Pressing (mclennan-clearing, days 98-105) ──────────────
// Heavy mortised oak twin-beam cider screw-press with slatted apple-crib,
// animated capstan turn-bar + descending iron screw & platen, golden amber
// juice stream, rising catch-tub level, and a single-draw InstancedMesh of
// buzzing autumn harvest wasps.
let waspGeo
function waspShape(){
 if(waspGeo)return waspGeo
 const b=new Mason()
 const gold=0xf4c430,ink=0x1a1714,wing=0xe8f0f4
 // Tiny crisp banded harvest wasp (scaled cleanly to read as bright amber motes).
 b.facets('plain',ink,0,0,-.024,.014,.013,.014,6)
 b.facets('plain',gold,0,0,-.006,.016,.014,.015,6)
 b.facets('plain',ink,0,0,.010,.017,.015,.012,6)
 b.facets('plain',gold,0,0,.024,.016,.014,.012,6)
 b.facets('plain',ink,0,0,.038,.012,.010,.012,6)
 for(const f of sides)b.box('plain',wing,f*.022,.012,.002,.036,.003,.014)
 waspGeo=b.batches.plain.geometry()
 waspGeo.userData.shared=true
 return waspGeo
}

const MAX_WASPS=18
export function ciderPress(kit,pr){
 const s=kit.site,days=pr.days||[98,105]
 const gy=kit.ground(pr.x,pr.z)
 const b=kit.b.at(pr.x,gy,pr.z,pr.a||0)
 const oak=0x744f32,oakDark=0x533722,oakLight=0x916742,amber=0xc86b18,appleRed=0xb82d22,appleGold=0xd9a838,appleGreen=0x6e8c32

 // Heavy ground sled sills & cross-bearers embedded flush into the yard.
 for(const f of sides){
  b.box('oak',oakDark,0,-.08,f*.52,1.92,.22,.22,.85)
  b.box('oak',oak,f*.68,.1,0,.22,2.04,.22,.85)
  b.box('plain',iron,f*.68,1.96,0,.25,.2,.25)
  b.box('oak',oakDark,f*.52,.14,0,.14,.68,.88,.85)
 }
 // Massive mortised oak cross-head beam at y=1.96 m.
 b.box('oak',oak,0,1.88,0,1.74,.28,.3,.85)
 b.round('plain',iron,0,1.85,0,.14,.34,.14,12)

 // Grooved oak pressing table & protruding front cider spout (+Z).
 b.box('oak',oakLight,0,.74,0,1.24,.12,1.12,.85)
 b.box('oak',oakDark,0,.85,-.52,1.24,.12,.09,.85)
 for(const f of sides)b.box('oak',oakDark,f*.58,.85,0,.09,.12,1.12,.85)
 b.box('oak',oakLight,0,.72,.74,.22,.08,.44,.85)
 b.box('oak',oakDark,-.1,.77,.74,.05,.08,.44,.85)
 b.box('oak',oakDark,.1,.77,.74,.05,.08,.44,.85)

 // Slatted hardwood apple-crib (14 spaced staves bound by 2 iron hoops) heaped with apples.
 for(let i=0;i<14;i++){
  const a=i/14*2*PI
  b.box('oak',i%2?oakLight:oak,.42*cos(a),.82,.42*sin(a),.07,.66,.05,.85)
 }
 b.round('plain',iron,0,.96,0,.46,.045,.46,16)
 b.round('plain',iron,0,1.34,0,.46,.045,.46,16)
 for(let i=0;i<16;i++){
  const a=i*2.39,r=.12+.22*((i*5)%7)/7
  const col=[appleRed,appleGold,appleRed,appleGreen][i%4]
  b.facets('plain',col,r*cos(a),1.38+.04*(i%3),r*sin(a),.09,.08,.09,7)
 }

 // Hooped oak catch tub directly under the front spout (+Z = 0.94).
 b.round('oak',oak,0,-.02,.94,.34,.66,.31,14)
 b.round('plain',iron,0,.12,.94,.345,.04,.345,14)
 b.round('plain',iron,0,.48,.94,.355,.04,.355,14)

 // Overflowing orchard crates of Fameuse apples + tasting stool with tin mug & ladle + extra keg.
 for(const [cx,cz,ca] of [[-1.18,.48,.22],[-1.06,-.38,-.18]]){
  const cr=b.at(cx,0,cz,ca)
  cr.box('oak',oakLight,0,-.02,0,.58,.44,.44,.85)
  for(let i=0;i<9;i++){
   const col=[appleRed,appleGold,appleGreen,appleRed][i%4]
   cr.facets('plain',col,((i%3)-1)*.16,.44+.04*(i%2),(Math.floor(i/3)-1)*.12,.085,.075,.085,7)
  }
 }
 b.box('oak',oakDark,.96,-.02,.72,.44,.52,.44,.85)
 b.round('plain',tin,.92,.5,.68,.065,.13,.06,10)
 b.round('plain',amber,.92,.61,.68,.058,.012,.058,10)
 b.tube('plain',brass,[[1.08,.52,.78],[1.02,.74,.74]],.016,6)
 b.round('oak',oak,1.15,-.02,-.28,.3,.72,.28,14)
 b.round('plain',iron,1.15,.14,-.28,.305,.04,.305,14)
 b.round('plain',iron,1.15,.52,-.28,.305,.04,.305,14)

 // Animated iron screw + heavy oak pressing platen + 2.15 m horizontal capstan turn-bar.
 const topPt=b.point(0,1.52,0)
 const screwRig=(kit.moving||kit.part)(m=>{
  m.round('oak',oakDark,0,-.05,0,.38,.12,.38,14)
  m.round('plain',iron,0,.04,0,.052,1.02,.052,10)
  for(let k=0;k<8;k++)m.round('plain',black,0,.18+k*.09,0,.064,.025,.064,10)
  m.round('plain',iron,0,.74,0,.12,.16,.12,12)
  // Long horizontal oak lever bar (2.15 m span) with iron end-ferrules.
  m.tube('oak',oakLight,[[-1.08,.82,0],[0,.82,0],[1.08,.82,0]],.042,8)
  for(const f of sides)m.round('plain',iron,f*1.04,.82,0,.048,.09,.048,8)
 },topPt[0],topPt[1],topPt[2],pr.a||0)

 // Animated golden cider stream + rising amber juice surface in catch tub.
 const spoutPt=b.point(0,.68,.92)
 const stream=(kit.moving||kit.part)(m=>{
  m.round('plain',0xe28c1d,0,-.34,0,.028,.36,.02,8)
 },spoutPt[0],spoutPt[1],spoutPt[2],pr.a||0)
 const tubPt=b.point(0,.36,.94)
 const tubFill=(kit.moving||kit.part)(m=>{
  m.round('plain',amber,0,0,0,.3,.02,.3,14)
 },tubPt[0],tubPt[1],tubPt[2],pr.a||0)

 // Single-draw InstancedMesh of buzzing golden harvest wasps around the spout & apples.
 const waspMat=new T.MeshStandardMaterial({name:'Harvest wasps',vertexColors:true,roughness:.45})
 const wasps=new T.InstancedMesh(waspShape(),waspMat,MAX_WASPS)
 wasps.name='Cider harvest wasps'
 wasps.instanceMatrix.setUsage(T.DynamicDrawUsage)
 wasps.count=0
 wasps.visible=false
 wasps.boundingSphere=new T.Sphere(new T.Vector3(spoutPt[0],gy+1,spoutPt[2]),3.5)
 kit.root.add(wasps)
 if(import.meta.env?.VITE_DIAG&&kit.g)kit.g.ciderWasps=wasps
 kit.close=()=>{wasps.removeFromParent();wasps.dispose();waspMat.dispose()}

 const swarm=Array.from({length:MAX_WASPS},(_,i)=>({
  rad:.22+.55*((i*7)%11)/11,
  speed:1.9+((i*5)%9)*.22,
  phase:i*1.73,
  yOff:.42+((i*3)%7)*.14,
  center:i<11?[0,.94]:[-1.12,.25]
 }))
 const dummy=new T.Object3D()
 let visAngle=pr.a||0,visDrop=0

 kit.onHide=()=>{wasps.visible=false;wasps.count=0}

 kit.turn=env=>{
  const {g,d,state}=env
  if(!inDays(days,g.w)||d>400){
   wasps.visible=false;wasps.count=0
   return
  }
  const t=g.clock,wt=g.w.time||0
  const rig=state?.state?.[s.id+'.press']
  const step=rig?.step||0,turns=rig?.turns||0,at=rig?.at??-99
  const fresh=max(0,1-(wt-at)/4.5)

  // Smoothly turn capstan bar 90 deg per heave and drive platen downward.
  const wantAngle=(pr.a||0)+step*(PI*.5)
  const wantDrop=turns*.085
  visAngle+=(wantAngle-visAngle)*.12
  visDrop+=(wantDrop-visDrop)*.12
  screwRig.rotation.y=visAngle
  screwRig.position.y=topPt[1]-visDrop

  // Cider stream swells right after a heave or while under tension.
  const flow=max(turns*.28,fresh)
  stream.visible=flow>.04
  const thick=.55+.85*flow
  stream.scale.set(thick,1,thick)
  tubFill.position.y=tubPt[1]+(turns/3)*.22+.03*fresh

  // Buzzing harvest wasps dart faster right after a turn.
  const buzz=1+fresh*1.6
  for(let i=0;i<MAX_WASPS;i++){
   const w=swarm[i]
   const ang=t*w.speed*buzz+w.phase
   const lx=w.center[0]+w.rad*cos(ang)+.08*sin(t*5.1+w.phase)
   const lz=w.center[1]+w.rad*sin(ang)+.08*cos(t*4.7+w.phase)
   const ly=gy+w.yOff+.14*sin(t*3.3*buzz+w.phase)
   const wp=b.point(lx,0,lz)
   dummy.position.set(wp[0],ly,wp[2])
   dummy.rotation.set(0,(pr.a||0)-ang,0)
   dummy.scale.setScalar(1)
   dummy.updateMatrix()
   wasps.setMatrixAt(i,dummy.matrix)
  }
  wasps.count=MAX_WASPS
  wasps.visible=true
  wasps.instanceMatrix.needsUpdate=true
 }
}

// ── First Ice-Harvest Train (portage-landing, days 10-19) ──
// Bevelled crystal ice-cake prism drawn in one InstancedMesh for all floating
// blocks + bobbing slush chips along the freshly sawn Trout Lake ice canal.
let iceBlockGeo
function iceBlockShape(){
 if(iceBlockGeo)return iceBlockGeo
 const b=new Mason(),wh=0xffffff
 b.box('plain',wh,0,-.02,0,.92,.88,.92)
 b.box('plain',wh,0,.06,0,1,.74,1)
 b.box('plain',wh,0,.80,0,.90,.16,.90)
 iceBlockGeo=b.batches.plain.geometry()
 iceBlockGeo.userData.shared=true
 return iceBlockGeo
}

function makeIceMaterial(clock){
 const material=new T.MeshStandardMaterial({name:'Trout Lake ice cakes',vertexColors:true,roughness:.16,metalness:.12,transparent:true,opacity:.90})
 // WebGL vertex shader (kept cleanly separate from WebGPU TSL below)
 material.onBeforeCompile=shader=>{
  shader.uniforms.iceTime=clock
  shader.vertexShader='uniform float iceTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float seed=fract(sin(float(gl_InstanceID)*17.31+2.1)*43758.5)*6.28318;
   float bob=sin(iceTime*2.15+seed)*.024;
   float rock=cos(iceTime*1.65+seed)*.035;
   transformed.y+=bob+position.x*rock;
  `)
 }
 material.customProgramCacheKey=()=>'ice-cakes'
 // WebGPU TSL vertex shader
 const now=uniform(clock.value)
 material.kw={key:'ice-cakes',clock:now,place:({position:p})=>{
  const seed=float(instanceIndex).mul(17.31).add(2.1).sin().mul(43758.5).fract().mul(6.28318)
  const bob=now.mul(2.15).add(seed).sin().mul(.024)
  const rock=now.mul(1.65).add(seed).cos().mul(.035)
  return p.add(vec3(0,bob.add(p.x.mul(rock)),0))
 }}
 return {material,gpuClock:now}
}

const MAX_CAKES=28
export function iceHarvest(kit,pr){
 const days=pr.days||[10,19]
 const gy=kit.ground(pr.x,pr.z)
 const b=kit.b.at(pr.x,gy,pr.z,pr.a||0)
 const spruce=0x6f4f33,spruceDark=0x4b3523,snow=0xeaf1f6,iceEdge=0x87c6df,sawdust=0xd3b176,rope=0xa68a5c,cakeBlue=0x66c2e4

 // Thick frosted cut-ice banks flanking the 17 m open-water saw-canal (-8.6..+8.6 Z).
 for(const f of sides){
  // Inner glacier-blue cut ice wall (20 inches thick) + crisp snow cap.
  b.box('plain',iceEdge,f*1.46,.01,0,.38,.24,17.4)
  b.box('plain',snow,f*1.58,.23,0,.78,.08,17.6)
 }
 for(const f of sides){
  b.box('plain',iceEdge,0,.01,f*8.78,3.2,.24,.42)
  b.box('plain',snow,0,.23,f*8.92,3.8,.08,.68)
 }
 // Wet pine sawdust apron along the working jetty (+X) bank.
 b.box('plain',sawdust,1.56,.275,-.6,.62,.03,8.4)
 b.box('plain',sawdust,1.68,.275,-2.6,.82,.035,4.2)

 // Heavy spruce-timber grapple gantry straddling the canal at z = 0.
 for(const px of [-1.86,1.72]){
  b.box('oak',spruce,px,0,-.18,.22,3.28,.22,.85)
  b.box('oak',spruce,px,0,.18,.22,3.28,.22,.85)
  b.box('plain',iron,px,.35,0,.28,.08,.62)
  b.box('plain',iron,px,2.92,0,.28,.08,.62)
  // Diagonal A-frame props bracing each bent.
  b.tube('oak',spruceDark,[[px,.18,-.92],[px,2.28,-.18]],.065,6)
  b.tube('oak',spruceDark,[[px,.18,.92],[px,2.28,.18]],.065,6)
 }
 // Overhead hoist cross-beam, knee braces & iron sheave centered over canal (0, 2.96, 0).
 b.box('oak',spruceDark,-.07,3.16,0,4.15,.22,.28,.85)
 b.tube('oak',spruce,[[-1.82,2.25,0],[-.92,3.14,0]],.065,6)
 b.tube('oak',spruce,[[1.68,2.25,0],[.88,3.14,0]],.065,6)
 b.round('plain',iron,0,2.96,0,.19,.09,.19,12)
 b.box('plain',iron,0,2.92,0,.08,.36,.12)
 // Hanging iron work-lantern on the jetty-side gantry post.
 b.tube('plain',iron,[[1.64,2.45,.22],[1.32,2.45,.38],[1.32,2.26,.38]],.018,6)
 b.lamp(1.32,2.14,.38,.82,{glow:5.0})
 const lp=b.point(1.32,2.14,.38)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb866,power:12,on:g=>(g.day??1)<.9?1:.55})

 // Cedar ice-hauling sled parked beside the jetty edge with lashed harvested cakes.
 const sx=1.68,sz=-2.65
 for(const f of sides){
  b.box('oak',spruceDark,sx+f*.46,.28,sz,.08,.12,2.25,.85)
  b.box('plain',iron,sx+f*.46,.26,sz,.09,.03,2.3)
  b.tube('oak',spruceDark,[[sx+f*.46,.32,sz+1.1],[sx+f*.46,.46,sz+1.34],[sx+f*.46,.62,sz+1.44]],.042,6)
 }
 for(const dz of [-.75,0,.75])b.box('oak',spruce,sx,.40,sz+dz,1.04,.07,.16,.85)
 b.box('oak',spruce,sx,.47,sz,1.02,.05,1.88,.85)
 b.box('plain',cakeBlue,sx-.02,.52,sz-.42,.82,.38,.78)
 b.box('plain',0x8ed0e8,sx+.04,.52,sz+.44,.76,.36,.74)
 b.box('plain',rope,sx,.91,sz-.42,.86,.035,.04)
 // Leaning iron-tipped pike-poles & coiled haul line.
 b.tube('oak',spruce,[[1.55,.26,1.15],[1.84,2.55,.78]],.026,6)
 b.tube('oak',spruce,[[1.64,.26,1.35],[1.90,2.52,.98]],.026,6)
 b.round('plain',rope,1.62,.31,-.75,.28,.09,.22,12)

 // Far saw-pit guide frame at z = +7.4.
 for(const px of [-1.62,1.62])b.box('oak',spruce,px,.18,7.4,.14,1.12,.14,.85)
 b.box('oak',spruceDark,0,1.16,7.4,3.44,.12,.14,.85)

 // Dark open-water canal plane (inside seasonal root so hidden off-season).
 const waterGeo=new T.PlaneGeometry(2.64,17.2)
 waterGeo.rotateX(-PI/2)
 const waterMat=new T.MeshStandardMaterial({name:'Ice canal water',color:0x0c2436,roughness:.12,metalness:.28})
 const water=new T.Mesh(waterGeo,waterMat)
 const wPos=b.point(0,.06,0)
 water.position.set(wPos[0],wPos[1],wPos[2])
 water.rotation.y=pr.a||0
 water.name='Portage ice canal'
 kit.root.add(water)

 // Animated reciprocating crosscut ice-saw at the outer saw-pit (z = +7.4).
 const sawPt=b.point(0,1.18,7.4)
 const sawRig=(kit.moving||kit.part)(m=>{
  // Vertical toothed steel ice-saw blade + wooden cross T-handle.
  m.box('plain',0x8e99a4,0,-1.28,0,.028,1.52,.18)
  for(let i=0;i<7;i++)m.box('plain',0xbcc7d1,0,-1.24+i*.18,.10,.022,.07,.06)
  m.box('oak',spruce,0,.22,0,.07,.16,.07,.85)
  m.round('oak',0xa67c52,0,.34,0,.042,.56,.042,8)
  m.box('oak',0xa67c52,0,.38,0,.58,.065,.065,.85)
 },sawPt[0],sawPt[1],sawPt[2],pr.a||0)

 // Animated iron grapple tongs suspended from the overhead sheave (0, 2.94, 0).
 const tongPt=b.point(0,2.94,0)
 const tongs=(kit.moving||kit.part)(m=>{
  // Drop chain + clevis + twin curved wrought-iron grapple jaws.
  m.tube('plain',iron,[[0,0,0],[0,-1.52,0]],.018,6)
  m.round('plain',iron,0,-1.54,0,.065,.12,.065,8)
  for(const f of sides){
   m.tube('plain',iron,[[0,-1.56,0],[f*.28,-1.76,0],[f*.48,-2.08,0],[f*.36,-2.32,0]],.026,6)
   m.box('plain',0x7e8790,f*.31,-2.31,0,.11,.045,.045)
  }
 },tongPt[0],tongPt[1],tongPt[2],pr.a||0)

 // Hoisted gleaming glacier-blue ice cake shown inside the tongs during a catch.
 const hoisted=(kit.moving||kit.part)(m=>{
  m.box('plain',0x55bde6,0,-.22,0,.88,.42,.82)
 },tongPt[0],tongPt[1]-2.1,tongPt[2],pr.a||0)
 hoisted.visible=false

 // Single-draw InstancedMesh for all floating ice cakes & slush chips.
 const clock={value:0}
 const {material,gpuClock}=makeIceMaterial(clock)
 const cakes=new T.InstancedMesh(iceBlockShape(),material,MAX_CAKES)
 cakes.name='Floating ice cakes'
 cakes.instanceMatrix.setUsage(T.DynamicDrawUsage)
 cakes.count=0
 cakes.visible=false
 cakes.boundingSphere=new T.Sphere(new T.Vector3(wPos[0],wPos[1]+.2,wPos[2]),12)
 kit.root.add(cakes)
 if(import.meta.env?.VITE_DIAG&&kit.g)kit.g.iceBlocks=cakes

 kit.close=()=>{
  cakes.removeFromParent();cakes.dispose();material.dispose()
  water.removeFromParent();waterGeo.dispose();waterMat.dispose()
 }

 // Static decorative slush chips scattered near the saw kerf & canal banks.
 const chips=Array.from({length:14},(_,i)=>{
  const h=Math.imul(i+31,2654435761)>>>0
  const r1=((h&1023)/1023)*2-1,r2=(((h>>>10)&1023)/1023)*2-1,r3=((h>>>20)&1023)/1023
  return {x:r1*.95,z:r2*7.6,s:.11+r3*.14,h:.05+r3*.05,phase:r3*6.283}
 })
 const cPrime=new T.Color(0x4cb8e6),cClear=new T.Color(0x9bd4eb),cSlush=new T.Color(0xdbe5ec),cChip=new T.Color(0xcde3ee)
 const dummy=new T.Object3D()
 let localPull={at:-99,lb:0,grade:''}

 kit.onEvent?.(e=>{
  if(e.mark==='do.haul-ice')localPull={at:kit.g?.w?.time??0,lb:e.lb||0,grade:e.grade||''}
 })
 kit.onHide=()=>{
  cakes.visible=false;cakes.count=0;water.visible=false;hoisted.visible=false
 }

 kit.turn=env=>{
  const {g,d,state}=env
  if(!inDays(days,g.w)||d>400){
   cakes.visible=false;cakes.count=0;water.visible=false;hoisted.visible=false
   return
  }
  const t=g.clock,wt=g.w.time||0
  clock.value=t;gpuClock.value=t
  water.visible=true

  // Reciprocating crosscut ice-saw stroke at the outer kerf.
  sawRig.position.y=sawPt[1]+.24*sin(t*3.6)
  sawRig.rotation.x=.06*cos(t*3.6)

  // Tongs animation: steady gentle sway at rest; plunge & hoist onto sled on pull.
  const srv=state?.state?.['portage-landing.icePull']
  const pull=(srv&&srv.at>=localPull.at)?srv:localPull
  const age=wt-(pull.at??-99)
  let caughtK=null
  if(age>=0&&age<2.4){
   const u=age/2.4
   if((pull.lb||0)>0){
    // Plunge (0..0.25), hoist up (0.25..0.62), swing toward loading sled (0.62..0.85), return.
    const drop=u<.25?sin(u/.25*PI)*.55:0
    const lift=u>=.25&&u<.85?sin((u-.25)/.60*PI)*.95:0
    const swing=u>=.35&&u<.90?sin((u-.35)/.55*PI)*.52:0
    tongs.position.set(tongPt[0],tongPt[1]-drop+lift*.45,tongPt[2])
    tongs.rotation.z=-swing
    const showCake=u>=.22&&u<.82
    hoisted.visible=showCake
    if(showCake){
     const armLen=2.12-lift*.42
     hoisted.position.set(tongPt[0]+sin(swing)*armLen,tongPt[1]-drop+lift*.45-cos(swing)*armLen,tongPt[2])
     hoisted.rotation.z=-swing
    }
    caughtK=Math.round((pull.at||0)/3.8)
   }else{
    // Empty splash dip.
    const drop=sin(min(1,u*1.8)*PI)*.68
    tongs.position.set(tongPt[0],tongPt[1]-drop,tongPt[2])
    tongs.rotation.z=.12*sin(u*PI*3)
    hoisted.visible=false
   }
  }else{
   tongs.position.set(tongPt[0],tongPt[1],tongPt[2])
   tongs.rotation.z=.045*sin(t*1.4)
   hoisted.visible=false
  }

  // Populate single-draw InstancedMesh with deterministic floating ice cakes + chips.
  const list=iceChannel(wt)
  let n=0
  for(const blk of list){
   if(n>=MAX_CAKES)break
   if(caughtK!==null&&blk.k===caughtK&&age>=.22&&age<2.4)continue
   const wp=b.point(blk.xOff,.03,blk.z)
   dummy.position.set(wp[0],wp[1],wp[2])
   dummy.rotation.set(0,(pr.a||0)+.08*sin(blk.phase),0)
   dummy.scale.set(blk.w,blk.th,blk.d)
   dummy.updateMatrix()
   cakes.setMatrixAt(n,dummy.matrix)
   cakes.setColorAt(n,blk.kind==='prime'?cPrime:blk.kind==='clear'?cClear:cSlush)
   n++
  }
  for(const ch of chips){
   if(n>=MAX_CAKES)break
   const wp=b.point(ch.x,.05,ch.z+.22*sin(t*.45+ch.phase))
   dummy.position.set(wp[0],wp[1],wp[2])
   dummy.rotation.set(0,(pr.a||0)+ch.phase+t*.12,0)
   dummy.scale.set(ch.s,ch.h,ch.s)
   dummy.updateMatrix()
   cakes.setMatrixAt(n,dummy.matrix)
   cakes.setColorAt(n,cChip)
   n++
  }
  cakes.count=n
  cakes.visible=n>0
  cakes.instanceMatrix.needsUpdate=true
  if(cakes.instanceColor)cakes.instanceColor.needsUpdate=true
 }
}

// ── Blueberry Fire-Tower Picnic (stop-granite-lookout, days 85-92) ──
// Clustered lowbush blueberry geometry drawn in one InstancedMesh across all
// four granite summit ledges, scaling & brightening as each ledge flushes ripe.
let berryClusterGeo
function berryClusterShape(){
 if(berryClusterGeo)return berryClusterGeo
 const b=new Mason(),wh=0xffffff
 const pts=[[0,.032,0],[.034,.014,.02],[-.032,.016,.024],[.014,.01,-.034],[-.028,.008,-.022]]
 for(const [x,y,z] of pts)b.facets('plain',wh,x,y,z,.024,.023,.024,6)
 berryClusterGeo=b.batches.plain.geometry()
 berryClusterGeo.userData.shared=true
 return berryClusterGeo
}

function makeBerryMaterial(clock){
 const material=new T.MeshStandardMaterial({name:'Lowbush blueberries',vertexColors:true,roughness:.64,metalness:.02})
 // WebGL vertex shader (kept cleanly separate from WebGPU TSL below)
 material.onBeforeCompile=shader=>{
  shader.uniforms.berryTime=clock
  shader.vertexShader='uniform float berryTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float seed=fract(sin(float(gl_InstanceID)*29.17+5.3)*43758.5)*6.28318;
   float sway=sin(berryTime*2.4+seed)*.016;
   transformed.x+=sway;
   transformed.z+=cos(berryTime*2.1+seed)*.012;
  `)
 }
 material.customProgramCacheKey=()=>'summit-berries'
 // WebGPU TSL vertex shader
 const now=uniform(clock.value)
 material.kw={key:'summit-berries',clock:now,place:({position:p})=>{
  const seed=float(instanceIndex).mul(29.17).add(5.3).sin().mul(43758.5).fract().mul(6.28318)
  const sx=now.mul(2.4).add(seed).sin().mul(.016)
  const sz=now.mul(2.1).add(seed).cos().mul(.012)
  return p.add(vec3(sx,0,sz))
 }}
 return {material,gpuClock:now}
}

const BERRY_SPOTS=[[0,-6.5],[6.8,-.5],[-.8,6.2],[-6.8,.5]]
const BERRIES_PER_LEDGE=56,MAX_BERRIES=BERRY_SPOTS.length*BERRIES_PER_LEDGE
export function berryPicnic(kit,pr){
 const days=pr.days||[85,92]
 const gy=kit.ground(pr.x,pr.z)
 const b=kit.b.at(pr.x,gy,pr.z,pr.a||0)
 const woolRed=0xa8362a,woolCream=0xebe0c6,woolBlue=0x2a3f5c,cedar=0x6f4d32,copper=0x9d532b,moss=0x465b35,leaf=0x3a5930,leafDark=0x2b4524,stone=0x787670

 // Checked tartan picnic blanket spread on the sunlit granite (centered 0.2, -3.2).
 const bx=.2,bz=-3.2
 b.box('plain',woolRed,bx,.015,bz,2.8,.03,2.2)
 for(let i=-2;i<=2;i++)b.box('plain',woolCream,bx+i*.52,.032,bz,.11,.015,2.18)
 for(let j=-1;j<=1;j++)b.box('plain',woolCream,bx,.033,bz+j*.62,2.78,.015,.11)
 for(const dx of [-.78,.78])b.box('plain',woolBlue,bx+dx,.035,bz,.06,.012,2.18)
 // Corner granite cobbles holding the blanket against summit breezes.
 for(const fx of sides)for(const fz of sides)b.facets('plain',stone,bx+fx*1.24,.06,bz+fz*.96,.12,.07,.10,6)
 // Enamel tin plates, pie tin & brimming tin lard pails on the blanket.
 for(const [px,pz] of [[-.55,-3.45],[.62,-2.85],[.12,-3.62]]){
  b.round('plain',0xeae6da,px,.045,pz,.15,.022,.14,10)
  b.round('plain',0x374c9c,px,.065,pz,.08,.02,.07,8)
 }
 for(const [px,pz] of [[.95,-3.52],[-.92,-2.82]]){
  b.round('plain',tin,px,.04,pz,.15,.27,.14,12)
  b.round('plain',0x2f4696,px,.29,pz,.13,.04,.12,10)
  b.tube('plain',iron,[[px-.15,.28,pz],[px,.44,pz],[px+.15,.28,pz]],.009,6)
 }

 // Tripod-hung blackened copper blueberry jam-kettle over picnic-fire (-2.4, -2.6).
 const kx=-2.4,kz=-2.6
 for(let i=0;i<3;i++){
  const ang=i*2*PI/3+.35
  b.tube('oak',cedar,[[kx+1.05*cos(ang),-.05,kz+1.05*sin(ang)],[kx,1.62,kz]],.038,6)
 }
 b.tube('plain',iron,[[kx,1.56,kz],[kx,.92,kz]],.016,6)
 b.round('plain',0x2b2420,kx,.46,kz,.34,.42,.29,12)
 b.round('plain',copper,kx,.64,kz,.36,.14,.35,12)
 b.effect('smoke',kx,.96,kz,.28,.025)

 // Animated purple blueberry compote surface inside the copper kettle.
 const ketPt=b.point(kx,.70,kz)
 const compote=(kit.moving||kit.part)(m=>{
  m.round('plain',0x3d2466,0,0,0,.31,.04,.31,12)
  m.round('plain',0x58348c,.08,.025,-.05,.09,.02,.09,8)
 },ketPt[0],ketPt[1],ketPt[2],pr.a||0)

 // Rangers' brass steelyard post beside the blanket (1.4, -2.4).
 const sx=1.4,sz=-2.4
 b.box('oak',cedar,sx,-.08,sz,.14,1.88,.14,.85)
 b.box('oak',cedar,sx-.22,1.74,sz,.62,.10,.10,.85)
 b.tube('oak',cedar,[[sx,1.28,sz],[sx-.38,1.74,sz]],.04,6)
 b.tube('plain',iron,[[sx-.46,1.72,sz],[sx-.46,1.48,sz]],.014,6)
 // Animated pivoted brass steelyard beam + poise weight + hanging lard pail.
 const beamPt=b.point(sx-.46,1.48,sz)
 const steelyard=(kit.moving||kit.part)(m=>{
  m.box('brass',brass,.18,0,0,.92,.042,.042)
  m.round('brass',0xd8a84a,.48,-.08,0,.065,.11,.055,8)
  m.tube('plain',iron,[[-.22,0,0],[-.22,-.26,0]],.011,6)
  m.round('plain',tin,-.22,-.52,0,.125,.24,.115,12)
  m.round('plain',0x2a3b72,-.22,-.29,0,.11,.03,.105,10)
 },beamPt[0],beamPt[1],beamPt[2],pr.a||0)

 // Four sunlit lowbush blueberry granite ledges around the summit knob.
 const clusterData=[]
 BERRY_SPOTS.forEach(([lx,lz],li)=>{
  // Mossy rock-crack cushion + 7 low branching bronze-green blueberry shrubs.
  b.facets('plain',moss,lx,.02,lz,1.45,.12,1.25,8)
  for(let k=0;k<7;k++){
   const ang=k*2*PI/7+li*.6,rad=k===0?0:.52+.36*((k*5+li)%3)/2
   const sx0=lx+rad*cos(ang),sz0=lz+rad*sin(ang),sh=.24+.14*((k+li)%3)/2
   b.facets('plain',k%2?leaf:leafDark,sx0,sh*.65,sz0,.44,.24,.40,7)
   b.facets('plain',0x496637,sx0+.08,sh*.95,sz0-.06,.28,.16,.28,6)
  }
  // Precompute 40 berry cluster anchor positions on top of this ledge's shrubs.
  for(let j=0;j<BERRIES_PER_LEDGE;j++){
   const h=Math.imul(li*97+j*131+17,2654435761)>>>0
   const a=((h&1023)/1023)*2*PI
   const r=.12+Math.sqrt(((h>>>10)&1023)/1023)*1.12
   const yOff=.19+(((h>>>20)&1023)/1023)*.21
   const sBase=.76+(((h>>>14)&63)/63)*.40
   clusterData.push({ledge:li,x:lx+r*cos(a),z:lz+r*sin(a),yOff,sBase,yaw:a})
  }
 })

 // Single-draw InstancedMesh of all 160 lowbush blueberry clusters across the 4 ledges.
 const clock={value:0}
 const {material,gpuClock}=makeBerryMaterial(clock)
 const berries=new T.InstancedMesh(berryClusterShape(),material,MAX_BERRIES)
 berries.name='Summit blueberry clusters'
 berries.instanceMatrix.setUsage(T.DynamicDrawUsage)
 berries.count=0
 berries.visible=false
 const centerPos=b.point(0,.3,0)
 berries.boundingSphere=new T.Sphere(new T.Vector3(centerPos[0],centerPos[1],centerPos[2]),12)
 kit.root.add(berries)
 if(import.meta.env?.VITE_DIAG&&kit.g)kit.g.berryClusters=berries

 kit.close=()=>{
  berries.removeFromParent();berries.dispose();material.dispose()
 }

 const cRipe=new T.Color(0x27386e),cRipeHi=new T.Color(0x3a508e),cMid=new T.Color(0x566284),cGreen=new T.Color(0x637e4d),cTmp=new T.Color()
 const dummy=new T.Object3D()
 const pickedAt=[-99,-99,-99,-99]
 let localWeighAt=-99

 kit.onEvent?.(e=>{
  const wt=kit.g?.w?.time??0
  if(e.mark?.startsWith('do.pick-')&&Number.isInteger(e.patch))pickedAt[e.patch]=wt
  if(e.mark==='do.weigh-pail')localWeighAt=wt
 })
 kit.onHide=()=>{
  berries.visible=false;berries.count=0
 }

 kit.turn=env=>{
  const {g,d,state}=env
  if(!inDays(days,g.w)||d>400){
   berries.visible=false;berries.count=0
   return
  }
  const t=g.clock,wt=g.w.time||0
  clock.value=t;gpuClock.value=t

  // Sync server pick/weigh events so nearby players see bushes thin & steelyard bob.
  const lp=state?.state?.['stop-granite-lookout.lastPick']
  if(lp&&Number.isInteger(lp.patch)&&lp.at>pickedAt[lp.patch])pickedAt[lp.patch]=lp.at
  const kt=state?.state?.['stop-granite-lookout.kettle']
  const weighAt=max(localWeighAt,kt?.at??-99)
  const wAge=wt-weighAt
  const dip=wAge>=0&&wAge<4.0?Math.exp(-wAge*.9)*(.32*cos(wAge*6.2)-.22):0
  steelyard.rotation.z=dip+.028*sin(t*1.6)
  const totalQt=kt?.totalQt||0
  compote.position.y=ketPt[1]+min(.14,totalQt*.006)+.008*sin(t*3.2)

  // Compute live ripeness for each of the 4 granite ledges.
  const flushes=BERRY_SPOTS.map((_,li)=>{
   const f=berryFlush(wt,li)
   const pAge=wt-pickedAt[li]
   const thin=pAge>=0&&pAge<6.5?1-pAge/6.5:0
   return {r:max(0,f.ripeness*(1-thin*.75))}
  })

  for(let i=0;i<MAX_BERRIES;i++){
   const c=clusterData[i],r=flushes[c.ledge].r
   const wp=b.point(c.x,c.yOff,c.z)
   const sc=c.sBase*(.30+.78*r)
   dummy.position.set(wp[0],wp[1],wp[2])
   dummy.rotation.set(0,(pr.a||0)+c.yaw,0)
   dummy.scale.setScalar(sc)
   dummy.updateMatrix()
   berries.setMatrixAt(i,dummy.matrix)
   if(r>=.68)cTmp.copy(i%2?cRipeHi:cRipe)
   else if(r>=.36)cTmp.copy(cMid).lerp(cRipe,(r-.36)/.32)
   else cTmp.copy(cGreen).lerp(cMid,r/.36)
   berries.setColorAt(i,cTmp)
  }
  berries.count=MAX_BERRIES
  berries.visible=true
  berries.instanceMatrix.needsUpdate=true
  if(berries.instanceColor)berries.instanceColor.needsUpdate=true
 }
}


// ── Parish Box Social (st-rochs-folly, days 62-69) ──
// Single-draw fluttering bunting pennants and ribbon streamers across the chapel
// forecourt, sawhorse supper table with four ribbon-tied hampers, and a live
// brass spring-balance gallows that visibly sags under each lot's true weight.
let pennantGeo
function pennantShape(){
 if(pennantGeo)return pennantGeo
 const g=new T.BufferGeometry()
 // Double-sided triangular bunting pennant pinned at y=0, tip down to y=-.34.
 const pos=new Float32Array([
  -.11,0,0,  .11,0,0,  0,-.34,0,
   .11,0,0, -.11,0,0,  0,-.34,0
 ])
 const nrm=new Float32Array([
  0,0,1, 0,0,1, 0,0,1,
  0,0,-1, 0,0,-1, 0,0,-1
 ])
 const col=new Float32Array([
  1,1,1, 1,1,1, .86,.86,.86,
  1,1,1, 1,1,1, .86,.86,.86
 ])
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setAttribute('normal',new T.BufferAttribute(nrm,3))
 g.setAttribute('color',new T.BufferAttribute(col,3))
 g.userData.shared=true
 pennantGeo=g
 return g
}

function makePennantMaterial(clock){
 const material=new T.MeshStandardMaterial({name:'Box social bunting',vertexColors:true,roughness:.72,metalness:.02,side:T.DoubleSide})
 // WebGL vertex shader (kept cleanly separate from WebGPU TSL below)
 material.onBeforeCompile=shader=>{
  shader.uniforms.buntTime=clock
  shader.vertexShader='uniform float buntTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float seed=fract(sin(float(gl_InstanceID)*41.7+3.1)*43758.5)*6.28318;
   float hang=clamp(-position.y*3.0,0.0,1.0);
   transformed.z+=sin(buntTime*4.4+seed)*0.085*hang;
   transformed.x+=cos(buntTime*3.1+seed*1.3)*0.032*hang;
  `)
 }
 material.customProgramCacheKey=()=>'box-social-bunting'
 // WebGPU TSL vertex shader (kept cleanly separate from WebGL onBeforeCompile above)
 const now=uniform(clock.value)
 material.kw={key:'box-social-bunting',clock:now,place:({position:p})=>{
  const seed=float(instanceIndex).mul(41.7).add(3.1).sin().mul(43758.5).fract().mul(6.28318)
  const hang=p.y.negate().mul(3.0).clamp(0,1)
  const dz=now.mul(4.4).add(seed).sin().mul(.085).mul(hang)
  const dx=now.mul(3.1).add(seed.mul(1.3)).cos().mul(.032).mul(hang)
  return p.add(vec3(dx,0,dz))
 }}
 return {material,gpuClock:now}
}

export function boxSocial(kit,pr){
 const days=pr.days||[62,69]
 const y0=kit.ground(pr.x,pr.z)
 const b=kit.b.at(pr.x,y0,pr.z,pr.a||0)
 const part=kit.moving||kit.part
 const white=0xebe3d0,cedar=0x7c5534,oak=0x5f4027,wicker=0xbe9052,linen=0xf4ede0,gold=0xd9a038,hemp=0x8d7655,spruce=0x2c5636

 // Whitewashed bunting arch posts spanning the chapel forecourt lane.
 const posts=[[-3.7,0,3.25],[3.7,0,3.25],[-4.1,-3.2,2.55],[4.1,-3.2,2.55]]
 for(const [px,pz,ph] of posts){
  const py=kit.ground(pr.x+px,pr.z+pz)-y0
  b.box('plain',white,px,py-.22,pz,.15,ph+.22,.15)
  b.round('plain',gold,px,py+ph+.04,pz,.11,.13,.11,10)
  b.round('plain',spruce,px,py+ph-.28,pz,.19,.16,.19,8)
 }

 // Catenary bunting cords strung overhead and along the sides.
 const spans=[
  [[-3.7,3.05,0],[3.7,3.05,0],.46,24],
  [[-3.7,2.85,0],[-4.1,2.38,-3.2],.22,12],
  [[3.7,2.85,0],[4.1,2.38,-3.2],.22,12],
  [[-4.1,2.38,-3.2],[4.1,2.38,-3.2],.48,16]
 ]
 const pennantSpots=[]
 for(const [p0,p1,dip,count] of spans){
  const pts=[]
  for(let i=0;i<=12;i++){
   const u=i/12
   pts.push([p0[0]+(p1[0]-p0[0])*u,p0[1]+(p1[1]-p0[1])*u-4*dip*u*(1-u),p0[2]+(p1[2]-p0[2])*u])
  }
  b.tube('plain',hemp,pts,.014,6)
  const yaw=atan2(p1[2]-p0[2],p1[0]-p0[0])
  for(let i=0;i<count;i++){
   const u=(i+.5)/count
   const x=p0[0]+(p1[0]-p0[0])*u
   const y=p0[1]+(p1[1]-p0[1])*u-4*dip*u*(1-u)
   const z=p0[2]+(p1[2]-p0[2])*u
   pennantSpots.push({x,y,z,yaw,ci:(pennantSpots.length)%5})
  }
 }

 // Sawhorse parish supper table tucked on the west side of the green (clear of centre road).
 const tx=-2.55,tz=-1.65,ty=kit.ground(pr.x+tx,pr.z+tz)-y0
 for(const sz of [-1.05,1.05]){
  b.box('plain',oak,tx-.32,ty-.04,tz+sz,.08,.76,.08)
  b.box('plain',oak,tx+.32,ty-.04,tz+sz,.08,.76,.08)
  b.box('plain',cedar,tx,ty+.66,tz+sz,.84,.08,.10)
 }
 b.box('plain',cedar,tx,ty+.74,tz,.96,.055,2.78)
 // Crisp white linen supper tablecloth with overhanging skirts.
 b.box('plain',linen,tx,ty+.795,tz,1.02,.03,2.84)
 b.box('plain',linen,tx-.51,ty+.56,tz,.025,.25,2.84)
 b.box('plain',linen,tx+.51,ty+.56,tz,.025,.25,2.84)
 b.box('plain',linen,tx,ty+.56,tz-1.42,1.02,.25,.025)
 b.box('plain',linen,tx,ty+.56,tz+1.42,1.02,.25,.025)

 // Four waiting ribbon-tied wicker supper hampers along the tablecloth.
 const ribCols=[0xb82e2a,0x2a5496,0xc88a24,0x2e7548]
 for(let i=0;i<4;i++){
  const hz=tz-.95+i*.63,hx=tx+(i%2?.05:-.05),rc=ribCols[i]
  b.box('plain',wicker,hx,ty+.82,hz,.36,.24,.28)
  b.box('plain',0xcfa66a,hx,ty+1.06,hz,.39,.05,.31)
  b.box('plain',rc,hx,ty+.94,hz,.38,.055,.30)
  b.box('plain',rc,hx,ty+1.11,hz,.14,.065,.07)
  b.tube('plain',wicker,[[hx-.15,ty+1.08,hz],[hx-.09,ty+1.26,hz],[hx+.09,ty+1.26,hz],[hx+.15,ty+1.08,hz]],.016,6)
 }
 // Glazed pie tin and stoneware shrub jug at the north end of the supper table.
 b.round('plain',0xc87a38,tx+.24,ty+.82,tz-1.22,.14,.045,.12,12)
 b.round('plain',0xb4997a,tx-.22,ty+.82,tz-1.22,.09,.24,.06,10)

 // Brass spring-balance auction gallows & auctioneer podium on the east side.
 const gx=2.15,gz=-1.65,gy=kit.ground(pr.x+gx,pr.z+gz)-y0
 b.box('plain',oak,gx,gy-.18,gz,.16,2.52,.16)
 b.box('plain',oak,gx-.42,gy+2.26,gz,.98,.11,.11)
 b.box('plain',iron,gx-.82,gy+2.14,gz,.07,.16,.07)
 // Whitewashed auctioneer podium right beside the gallows.
 b.box('plain',white,gx+.48,gy-.04,gz,.56,1.02,.52)
 b.box('plain',cedar,gx+.48,gy+.98,gz,.62,.06,.58)

 // Animated hanging basket + stretching brass spring-balance (sags visibly under real lot weight).
 const hookPt=b.point(gx-.82,gy+2.14,gz)
 const hanger=part(m=>{
  // Brass cylindrical spring housing + hanging rod + wicker supper hamper.
  m.round('brass',brass,0,-.18,0,.048,.28,.048,10)
  m.box('plain',iron,0,-.42,0,.024,.30,.024)
  m.tube('plain',wicker,[[-.19,-.54,0],[-.12,-.36,0],[.12,-.36,0],[.19,-.54,0]],.018,6)
  m.box('plain',wicker,0,-.82,0,.44,.28,.34)
  m.box('plain',0xd2a86b,0,-.54,0,.47,.055,.37)
  m.box('plain',linen,0,-.58,0,.46,.045,.36)
 },hookPt[0],hookPt[1],hookPt[2])

 // Separate ribbon band on the hanging hamper so its colour matches live boxAuction(wt) ribbon.
 const ribBandGeo=new T.BoxGeometry(.48,.07,.38)
 const ribBandMat=new T.MeshStandardMaterial({name:'Auction hamper ribbon',color:0xb82e2a,roughness:.58,metalness:.05})
 const ribBand=new T.Mesh(ribBandGeo,ribBandMat)
 ribBand.position.set(0,-.70,0)
 hanger.add(ribBand)

 // Animated auctioneer wooden gavel on the podium.
 const gavPt=b.point(gx+.32,gy+1.06,gz)
 const gavel=part(m=>{
  m.box('plain',oak,0,0,0,.032,.032,.26)
  m.round('plain',0x462a16,0,0,.13,.046,.14,.046,10)
 },gavPt[0],gavPt[1],gavPt[2])

 // Single-draw InstancedMesh of all 64 fluttering bunting pennants.
 const clock={value:0}
 const {material:pMat,gpuClock}=makePennantMaterial(clock)
 const pennants=new T.InstancedMesh(pennantShape(),pMat,pennantSpots.length)
 pennants.name='Box social bunting pennants'
 pennants.frustumCulled=false
 const pal=[new T.Color(0xc4312c),new T.Color(0x2e5ca4),new T.Color(0xd99b26),new T.Color(0x2e7a4b),new T.Color(0xf2e7ce)]
 const dummy=new T.Object3D()
 for(let i=0;i<pennantSpots.length;i++){
  const sp=pennantSpots[i],wp=b.point(sp.x,sp.y,sp.z)
  dummy.position.set(wp[0],wp[1],wp[2])
  dummy.rotation.set(0,(pr.a||0)-sp.yaw,0)
  dummy.scale.setScalar(1)
  dummy.updateMatrix()
  pennants.setMatrixAt(i,dummy.matrix)
  pennants.setColorAt(i,pal[sp.ci])
 }
 pennants.instanceMatrix.needsUpdate=true
 if(pennants.instanceColor)pennants.instanceColor.needsUpdate=true
 pennants.count=0
 pennants.visible=false
 kit.root.add(pennants)

 let localBidAt=-99
 kit.onEvent?.(e=>{
  const wt=kit.g?.w?.time??0
  if(e.mark==='do.bid-basket')localBidAt=wt
 })
 kit.onHide=()=>{
  pennants.visible=false;pennants.count=0
 }

 kit.turn=env=>{
  const {g,d,state}=env
  if(!inDays(days,g.w)||d>400){
   pennants.visible=false;pennants.count=0
   return
  }
  const t=g.clock,wt=g.w.time||0
  clock.value=t;gpuClock.value=t
  pennants.count=pennantSpots.length
  pennants.visible=true

  const auct=boxAuction(wt)
  ribBandMat.color.setHex(auct.ribbon.hex)

  // Heavy hampers visibly drag the brass spring down and sway slowly; light decoys ride high and bob quickly.
  const weightBob=auct.tier==='heavy'?.016*sin(t*1.5):.028*sin(t*3.1)
  hanger.position.set(hookPt[0],hookPt[1]-auct.sag+weightBob,hookPt[2])
  const swayRate=auct.tier==='heavy'?1.2:auct.tier==='fair'?1.8:2.6
  const swayAmp=auct.tier==='heavy'?.045:.09
  hanger.rotation.z=swayAmp*sin(t*swayRate)

  // Gavel cadence follows going-once / going-twice / last-call / recent winning bid.
  const lastBid=max(localBidAt,state?.state?.['st-rochs-folly.socialLast']?.at??-99)
  const bAge=wt-lastBid
  if(bAge>=0&&bAge<1.6){
   gavel.rotation.x=-.65*abs(sin(bAge*PI*2.5))
  }else if(auct.stage==='last'){
   gavel.rotation.x=-.55*abs(sin(t*6.0))
  }else if(auct.stage==='twice'){
   gavel.rotation.x=-.35*abs(sin(t*2.6))
  }else if(auct.stage==='sold'){
   gavel.rotation.x=0
  }else{
   gavel.rotation.x=-.12-.06*sin(t*1.4)
  }
 }
}

// ── First-Ice Lantern Promenade (harrow-cove, days 134-141) ──
// Hand-frozen bucket ice-lantern shells with glowing tallow-candle cores drawn
// in one InstancedMesh flanking the jetty approach, cove crescent, and outer
// singing black-ice sheet, pulsing in exact sync with the ice resonance wave.
let iceLanternGeo
function iceLanternShape(){
 if(iceLanternGeo)return iceLanternGeo
 const b=new Mason()
 // Evergreen pine-bough nest pad, warm glowing frozen ice cylinder, frosted snow lip & tallow flame.
 b.round('plain',0x21442d,0,0,0,.30,.045,.28,8)
 b.round('plain',0xf0be74,0,.04,0,.20,.38,.18,10)
 b.round('plain',0xdcf0ff,0,.39,0,.19,.04,.17,10)
 b.round('plain',0xffe896,0,.38,0,.08,.11,.03,8)
 iceLanternGeo=b.batches.plain.geometry()
 iceLanternGeo.userData.shared=true
 return iceLanternGeo
}

function makeIceLanternMaterial(clock){
 const material=new T.MeshStandardMaterial({
  name:'Frozen cove ice-lanterns',
  vertexColors:true,
  roughness:.28,
  metalness:.05,
  emissive:new T.Color(0xd87a1c),
  emissiveIntensity:1.05
 })
 // WebGL vertex shader (kept cleanly separate from WebGPU TSL below)
 material.onBeforeCompile=shader=>{
  shader.uniforms.lanTime=clock
  shader.vertexShader='uniform float lanTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float seed=fract(sin(float(gl_InstanceID)*37.3+7.1)*43758.5)*6.28318;
   float tip=smoothstep(0.08,0.44,position.y);
   transformed.y+=sin(lanTime*3.6+seed)*0.010*tip;
  `)
 }
 material.customProgramCacheKey=()=>'cove-ice-lanterns'
 // WebGPU TSL vertex shader (kept cleanly separate from WebGL onBeforeCompile above)
 const now=uniform(clock.value)
 material.kw={key:'cove-ice-lanterns',clock:now,place:({position:p})=>{
  const seed=float(instanceIndex).mul(37.3).add(7.1).sin().mul(43758.5).fract().mul(6.28318)
  const tip=smoothstep(float(.08),float(.44),p.y)
  const dy=now.mul(3.6).add(seed).sin().mul(.010).mul(tip)
  return p.add(vec3(0,dy,0))
 }}
 return {material,gpuClock:now}
}

const LANTERN_STOPS=[[-11.5,4.5],[-6.5,-3.5],[0,-5.5],[6.5,-3.5],[11.5,4.5]]
const MAX_LANTERNS=44

export function icePromenade(kit,pr){
 const days=pr.days||[134,141]
 const y0=kit.ground(pr.x,pr.z)
 const b=kit.b.at(pr.x,y0,pr.z,pr.a||0)
 const part=kit.moving||kit.part
 const spruceA=0x21442d,spruceB=0x2d583b,cedar=0x6b472b,iceWall=0xc8e6fb

 // Welcoming cedar-and-spruce lantern arch straddling the cove end of the boardwalk (clear width 2.9 m, headroom 2.55 m).
 const archZ=.6,archY=kit.ground(pr.x,pr.z+archZ)-y0
 for(const side of [-1,1]){
  const ax=side*1.52,ay=kit.ground(pr.x+ax,pr.z+archZ)-y0
  b.box('plain',cedar,ax,ay-.18,archZ,.13,3.08,.13)
  // Evergreen spruce bough swags lashed at post shoulders.
  b.round('plain',spruceA,ax,ay+2.58,archZ,.24,.30,.22,8)
  b.round('plain',spruceB,ax,ay+2.36,archZ,.20,.22,.20,8)
 }
 // Overhead cedar lintel wrapped in evergreen boughs + three glowing amber archway lanterns.
 b.box('plain',cedar,0,archY+2.86,archZ,3.34,.12,.14)
 for(let k=-4;k<=4;k++){
  b.round('plain',k%2?spruceA:spruceB,k*.36,archY+2.94,archZ,.22,.14,.18,7)
 }
 for(const lx of [-.92,0,.92]){
  const drop=lx===0?.46:.34
  b.box('plain',iron,lx,archY+2.86-drop,archZ,.025,drop,.025)
  b.round('plain',iron,lx,archY+2.84-drop,archZ,.14,.05,.08,8)
  b.round('lit',0xffc75c,lx,archY+2.56-drop,archZ,.11,.26,.10,8)
  b.round('plain',iron,lx,archY+2.52-drop,archZ,.12,.04,.11,8)
 }
 if(kit.lights){
  const ap=b.point(0,archY+2.35,archZ)
  kit.lights.push({x:ap[0],y:ap[1],z:ap[2],colour:0xffb44c,power:16,on:g=>{
   if(!inDays(days,g.w))return 0
   const s=iceSing(g.w.time||0)
   return s.state==='singing'?1.25:s.state==='booming'?.45:.92
  }})
 }

 // Snow-packed cedar lantern stools flanking the boardwalk approach (z local +13.5 down to +2.5).
 const jettyLanterns=[]
 for(const jz of [13.5,10.8,8.1,5.4,2.7]){
  for(const side of [-1,1]){
   const jx=side*1.58,jy=kit.ground(pr.x+jx,pr.z+jz)-y0
   // Low cedar plinth + evergreen bough collar so the ice-lantern sits visibly above the snow & jetty rail.
   b.round('plain',cedar,jx,jy-.06,jz,.16,.58,.15,8)
   b.round('plain',spruceA,jx,jy+.50,jz,.26,.07,.24,8)
   jettyLanterns.push({x:jx,y:jy+.54,z:jz,s:1.06,phase:jz*.6+side})
  }
 }

 // Dark shimmering black-ice mirror apron out along the cove rim (z local -10..-16.5).
 const iceLevel=-kit.site.y+.04-y0
 b.box('plain',0x16293a,0,iceLevel,-13.0,24,.04,7.5)
 for(const fx of [-9,-3.5,2.5,8.5]){
  b.box('plain',0x4c728d,fx,iceLevel+.025,-12.8+sin(fx)*.8,.06,.012,4.8)
 }

 // Five featured iron-hooded station lantern posts along the walkable crescent.
 const flameGroups=[]
 for(let si=0;si<LANTERN_STOPS.length;si++){
  const [sx,sz]=LANTERN_STOPS[si]
  const sy=kit.ground(pr.x+sx,pr.z+sz)-y0
  // Layered evergreen spruce-bough nest + cedar wind-post + iron snow-hood + thick frozen lantern shell.
  b.round('plain',spruceA,sx,sy+.01,sz,.68,.07,.62,10)
  for(let k=0;k<5;k++){
   const ka=k*1.25+si*.4
   b.at(sx+.45*cos(ka),sy+.03,sz+.45*sin(ka),ka).box('plain',k%2?spruceA:spruceB,0,0,0,.16,.05,.46)
  }
  b.box('plain',cedar,sx+.38,sy-.12,sz,.09,1.38,.09)
  b.box('plain',cedar,sx+.16,sy+1.18,sz,.52,.07,.07)
  b.round('plain',iron,sx,sy+.96,sz,.24,.08,.09,8)
  b.round('plain',iceWall,sx,sy+.06,sz,.25,.48,.23,12)

  // Moving glowing flame spire inside each station lantern (surges golden during 'singing', ducks blue during 'booming').
  const fp=b.point(sx,sy+.26,sz)
  const flame=part(m=>{
   m.round('lit',0xffd168,0,0,0,.105,.30,.028,8)
  },fp[0],fp[1],fp[2])
  flameGroups.push({mesh:flame,pt:fp})

  if((si===1||si===2||si===3)&&kit.lights){
   const lp=b.point(sx,sy+.72,sz)
   kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb854,power:14,on:g=>{
    if(!inDays(days,g.w))return 0
    const s=iceSing(g.w.time||0)
    return s.state==='singing'?1.25:s.state==='booming'?.35:.85
   }})
  }
 }

 // Single-draw InstancedMesh of 44 hand-frozen cove ice-lanterns:
 // 10 flanking the jetty avenue + 20 along the cove crescent + 14 on the singing black ice.
 const lanternSpots=[...jettyLanterns]
 for(let i=0;i<20;i++){
  const u=i/19,ang=-PI*.72+u*PI*1.44
  const rx=10.8*sin(ang),rz=-.2-6.6*cos(ang)
  const ry=kit.ground(pr.x+rx,pr.z+rz)-y0
  // Lift shore-crescent lanterns on low snow mounds so they shine clearly above winter grass.
  b.round('plain',0xe2ebf2,rx,ry-.02,rz,.30,.24,.24,8)
  lanternSpots.push({x:rx,y:ry+.20,z:rz,s:.96+.20*abs(sin(i*1.9)),phase:i*.73})
 }
 // Outer glowing ice-lantern arc resting directly on the singing black-ice cove sheet.
 const outerN=MAX_LANTERNS-lanternSpots.length
 for(let i=0;i<outerN;i++){
  const u=(i+.5)/outerN,x=-10.5+u*21.0,z=-10.2-3.4*sin(u*PI)
  lanternSpots.push({x,y:iceLevel+.04,z,s:1.08+.18*cos(i*2.3),phase:i*1.1+2.0})
 }

 const clock={value:0}
 const {material:lMat,gpuClock}=makeIceLanternMaterial(clock)
 const lanterns=new T.InstancedMesh(iceLanternShape(),lMat,lanternSpots.length)
 lanterns.name='Harrow Cove frozen ice-lanterns'
 lanterns.frustumCulled=false
 const dummy=new T.Object3D()
 const cGold=new T.Color(0xffe6a6),cCalm=new T.Color(0xf0d2a2),cBoom=new T.Color(0x88b8de),cTmp=new T.Color()
 for(let i=0;i<lanternSpots.length;i++){
  const sp=lanternSpots[i],wp=b.point(sp.x,sp.y,sp.z)
  dummy.position.set(wp[0],wp[1],wp[2])
  dummy.rotation.set(0,(pr.a||0)+sp.phase,0)
  dummy.scale.setScalar(sp.s)
  dummy.updateMatrix()
  lanterns.setMatrixAt(i,dummy.matrix)
  lanterns.setColorAt(i,cCalm)
 }
 lanterns.instanceMatrix.needsUpdate=true
 if(lanterns.instanceColor)lanterns.instanceColor.needsUpdate=true
 lanterns.count=0
 lanterns.visible=false
 kit.root.add(lanterns)

 kit.onHide=()=>{
  lanterns.visible=false;lanterns.count=0
 }

 kit.turn=env=>{
  const {g,d}=env
  if(!inDays(days,g.w)||d>400){
   lanterns.visible=false;lanterns.count=0
   return
  }
  const t=g.clock,wt=g.w.time||0
  clock.value=t;gpuClock.value=t
  lanterns.count=lanternSpots.length
  lanterns.visible=true

  const sing=iceSing(wt)
  // Visual resonance: bright warm gold in 'singing', steady warm amber in 'calm', ducked pale blue in 'booming'.
  const flameH=sing.state==='singing'?1.18+.48*sing.intensity:sing.state==='calm'?.95+.08*sin(t*2.4):.42-.14*sing.intensity
  lMat.emissiveIntensity=sing.state==='singing'?1.25+.55*sing.intensity:sing.state==='calm'?1.0:.28
  cTmp.copy(sing.state==='singing'?cGold:sing.state==='calm'?cCalm:cBoom)
  for(let i=0;i<lanternSpots.length;i++)lanterns.setColorAt(i,cTmp)
  if(lanterns.instanceColor)lanterns.instanceColor.needsUpdate=true

  for(let i=0;i<flameGroups.length;i++){
   const fg=flameGroups[i]
   const flick=1+.08*sin(t*5.4+i*1.7)
   fg.mesh.scale.set(flick,flameH*flick,flick)
  }
 }
}
