import * as T from 'three'
import {instanceIndex,float,uniform,smoothstep,mix,vec3} from 'three/tsl'
import {Mason,sides,iron,brass} from '../portsMason.js'
import {band,norm} from '../timbers.js'
import {inDays,yearOf,gooseFlight,smeltWave} from '../../shared/wonders.js'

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
