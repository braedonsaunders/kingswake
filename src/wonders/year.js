import * as T from 'three'
import {instanceIndex,float,uniform,smoothstep,mix,vec3} from 'three/tsl'
import {Mason,sides,iron,brass} from '../portsMason.js'
import {band,norm} from '../timbers.js'
import {inDays,yearOf,gooseFlight,smeltWave,iceChannel,berryFlush,boxAuction,iceSing} from '../../shared/wonders.js'
import {weathered,rockMaterial} from '../wildRocks.js'
import {skin} from '../surfaces.js'
import {
 cutIceMaps,cutIceBlockGeo,cutIceBankGeo,makeStaticCutIceMaterial,
 lowbushBlueberryGeo,roundBerryClusterGeo,
 makeDullBrassMaterial,makeTinBerryPail,makeSteelyardRig,makeFoldedPicnicBlanket,
 makeWovenHamper,frostedIceLanternMaps,frostedIceLanternGeo,iceLanternCoreGeo
} from './yearArt.js'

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
// Real cut lake ice: nearly colourless grey-blue, darker and greener inside,
// white trapped air-bubble layers, crisp vertical saw marks, snow cap, chipped
// edges, wet dark waterline base; shared by canal walls, sled blocks, and all
// floating cakes in a single InstancedMesh draw call.
function makeIceMaterial(clock){
 const maps=cutIceMaps()
 const material=new T.MeshStandardMaterial({
  name:'Trout Lake ice cakes',
  vertexColors:true,
  map:maps.map,
  bumpMap:maps.bumpMap,
  bumpScale:.018,
  roughnessMap:maps.roughnessMap,
  roughness:.85,
  metalness:.06,
  transparent:true,
  opacity:.93
 })
 // WebGL vertex shader (kept cleanly separate from WebGPU TSL below)
 material.onBeforeCompile=shader=>{
  shader.uniforms.iceTime=clock
  shader.vertexShader='uniform float iceTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float seed=fract(sin(float(gl_InstanceID)*17.31+2.1)*43758.5)*6.28318;
   float bob=sin(iceTime*2.15+seed)*.020;
   float rock=cos(iceTime*1.65+seed)*.028;
   transformed.y+=bob+position.x*rock;
  `)
 }
 material.customProgramCacheKey=()=>'ice-cakes-real'
 // WebGPU TSL vertex shader (kept cleanly separate from WebGL onBeforeCompile above)
 const now=uniform(clock.value)
 material.kw={key:'ice-cakes-real',clock:now,place:({position:p})=>{
  const seed=float(instanceIndex).mul(17.31).add(2.1).sin().mul(43758.5).fract().mul(6.28318)
  const bob=now.mul(2.15).add(seed).sin().mul(.020)
  const rock=now.mul(1.65).add(seed).cos().mul(.028)
  return p.add(vec3(0,bob.add(p.x.mul(rock)),0))
 }}
 return {material,gpuClock:now}
}

const MAX_CAKES=28
export function iceHarvest(kit,pr){
 const days=pr.days||[10,19]
 const gy=kit.ground(pr.x,pr.z)
 const b=kit.b.at(pr.x,gy,pr.z,pr.a||0)
 const spruce=0x6f4f33,spruceDark=0x4b3523,sawdust=0xc8a76e,rope=0x9e845a
 const disposables=[]

 // Real cut lake-ice canal banks & end-walls (vertical saw marks, bubble layers, wet dark base, drifted snow cap).
 const bankMat=makeStaticCutIceMaterial()
 disposables.push(bankMat)
 const canalGroup=new T.Group()
 canalGroup.name='Portage cut-ice canal banks'
 canalGroup.position.set(pr.x,gy,pr.z)
 canalGroup.rotation.y=pr.a||0
 for(const f of sides){
  const sideGeo=cutIceBankGeo(.62,.36,17.5,{segsZ:32,seed:f>0?3:7})
  disposables.push(sideGeo)
  const sideMesh=new T.Mesh(sideGeo,bankMat)
  sideMesh.position.set(f*1.58,-.04,0)
  canalGroup.add(sideMesh)
 }
 for(const f of sides){
  const endGeo=cutIceBankGeo(3.6,.36,.64,{segsZ:6,seed:f>0?11:17})
  disposables.push(endGeo)
  const endMesh=new T.Mesh(endGeo,bankMat)
  endMesh.position.set(0,-.04,f*8.92)
  canalGroup.add(endMesh)
 }
 // Harvested real cut lake-ice cakes lashed onto the cedar hauling sled.
 const sx=1.68,sz=-2.65
 for(const [dx,dz,w,h,d,ry] of [[-.02,-.42,.82,.42,.78,.04],[.04,.44,.76,.40,.74,-.06]]){
  const sledCake=new T.Mesh(cutIceBlockGeo(),bankMat)
  sledCake.position.set(sx+dx,.50,sz+dz)
  sledCake.scale.set(w,h,d)
  sledCake.rotation.y=ry
  canalGroup.add(sledCake)
 }
 canalGroup.visible=false
 kit.root.add(canalGroup)

 // Scattered wet pine sawdust dusted beside the sled & jetty apron.
 b.round('plain',sawdust,1.88,.32,-2.6,.56,.035,.48,10)
 b.round('plain',sawdust,1.76,.32,-1.6,.34,.028,.32,8)

 // Heavy spruce-timber grapple gantry straddling the canal at z = 0.
 // Keep the jetty-side (+X) bent slim with its brace angled toward -Z (sled side)
 // so the player standing on the jetty at +Z sees the tongs & incoming cakes cleanly.
 for(const px of [-1.86,1.72]){
  b.box('oak',spruce,px,0,-.14,.20,3.28,.20,.85)
  b.box('oak',spruce,px,0,.14,.20,3.28,.20,.85)
  b.box('plain',iron,px,.35,0,.26,.08,.54)
  b.box('plain',iron,px,2.92,0,.26,.08,.54)
  // Brace angled back toward -Z (always clear of the +Z viewing sightline from the jetty).
  b.tube('oak',spruceDark,[[px,.18,-1.05],[px,2.28,-.14]],.06,6)
  if(px<0)b.tube('oak',spruceDark,[[px,.18,.92],[px,2.28,.14]],.06,6)
 }
 // Overhead hoist cross-beam, knee braces & iron sheave centered over canal (0, 2.96, 0).
 b.box('oak',spruceDark,-.07,3.16,0,4.15,.22,.28,.85)
 b.tube('oak',spruce,[[-1.82,2.25,0],[-.92,3.14,0]],.065,6)
 b.tube('oak',spruce,[[1.68,2.25,0],[.88,3.14,0]],.065,6)
 b.round('plain',iron,0,2.96,0,.19,.09,.19,12)
 b.box('plain',iron,0,2.92,0,.08,.36,.12)
 // Hanging iron work-lantern on the jetty-side gantry post.
 b.tube('plain',iron,[[1.64,2.45,.20],[1.32,2.45,.34],[1.32,2.26,.34]],.018,6)
 b.lamp(1.32,2.14,.34,.82,{glow:5.0})
 const lp=b.point(1.32,2.14,.34)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb866,power:12,on:g=>(g.day??1)<.9?1:.55})

 // Cedar ice-hauling sled parked beside the jetty edge (cakes placed via canalGroup above).
 for(const f of sides){
  b.box('oak',spruceDark,sx+f*.46,.28,sz,.08,.12,2.25,.85)
  b.box('plain',iron,sx+f*.46,.26,sz,.09,.03,2.3)
  b.tube('oak',spruceDark,[[sx+f*.46,.32,sz+1.1],[sx+f*.46,.46,sz+1.34],[sx+f*.46,.62,sz+1.44]],.042,6)
 }
 for(const dz of [-.75,0,.75])b.box('oak',spruce,sx,.40,sz+dz,1.04,.07,.16,.85)
 b.box('oak',spruce,sx,.47,sz,1.02,.05,1.88,.85)
 b.tube('plain',rope,[[sx-.45,.47,sz-.42],[sx-.44,.94,sz-.42],[sx,.965,sz-.42],[sx+.44,.94,sz-.42],[sx+.45,.47,sz-.42]],.015,6)
 b.tube('plain',rope,[[sx-.43,.47,sz+.44],[sx-.41,.92,sz+.44],[sx,.945,sz+.44],[sx+.42,.92,sz+.44],[sx+.44,.47,sz+.44]],.015,6)
 // Leaning iron-tipped pike-poles & coiled haul line.
 b.tube('oak',spruce,[[1.55,.26,1.15],[1.84,2.55,.78]],.026,6)
 b.tube('oak',spruce,[[1.64,.26,1.35],[1.90,2.52,.98]],.026,6)
 b.round('plain',rope,1.62,.31,-.75,.28,.09,.22,12)

 // Far saw-pit guide frame at z = +7.4.
 for(const px of [-1.62,1.62])b.box('oak',spruce,px,.18,7.4,.14,1.12,.14,.85)
 b.box('oak',spruceDark,0,1.16,7.4,3.44,.12,.14,.85)

 // Dark cold pine-green-slate open-water canal plane.
 const waterGeo=new T.PlaneGeometry(2.68,17.2)
 waterGeo.rotateX(-PI/2)
 const waterMat=new T.MeshStandardMaterial({name:'Ice canal water',color:0x0c1c22,roughness:.10,metalness:.30})
 const water=new T.Mesh(waterGeo,waterMat)
 const wPos=b.point(0,.05,0)
 water.position.set(wPos[0],wPos[1],wPos[2])
 water.rotation.y=pr.a||0
 water.name='Portage ice canal'
 water.visible=false
 kit.root.add(water)

 // Animated reciprocating crosscut ice-saw at the outer saw-pit (z = +7.4).
 const sawPt=b.point(0,1.18,7.4)
 const sawRig=(kit.moving||kit.part)(m=>{
  m.box('plain',0x8e99a4,0,-1.28,0,.028,1.52,.18)
  for(let i=0;i<7;i++)m.box('plain',0xbcc7d1,0,-1.24+i*.18,.10,.022,.07,.06)
  m.box('oak',spruce,0,.22,0,.07,.16,.07,.85)
  m.round('oak',0xa67c52,0,.34,0,.042,.56,.042,8)
  m.box('oak',0xa67c52,0,.38,0,.58,.065,.065,.85)
 },sawPt[0],sawPt[1],sawPt[2],pr.a||0)

 // Animated iron grapple tongs suspended from the overhead sheave (0, 2.94, 0).
 const tongPt=b.point(0,2.94,0)
 const tongs=(kit.moving||kit.part)(m=>{
  m.tube('plain',iron,[[0,0,0],[0,-1.52,0]],.018,6)
  m.round('plain',iron,0,-1.54,0,.065,.12,.065,8)
  for(const f of sides){
   m.tube('plain',iron,[[0,-1.56,0],[f*.28,-1.76,0],[f*.48,-2.08,0],[f*.36,-2.32,0]],.026,6)
   m.box('plain',0x7e8790,f*.31,-2.31,0,.11,.045,.045)
  }
 },tongPt[0],tongPt[1],tongPt[2],pr.a||0)

 // Hoisted real cut lake-ice cake shown inside the tongs during a catch.
 const hoisted=new T.Mesh(cutIceBlockGeo(),bankMat)
 hoisted.scale.set(.86,.44,.80)
 hoisted.position.set(tongPt[0],tongPt[1]-2.32,tongPt[2])
 hoisted.rotation.y=pr.a||0
 hoisted.visible=false
 kit.root.add(hoisted)

 // Single-draw InstancedMesh for all floating ice cakes & slush chips.
 const clock={value:0}
 const {material,gpuClock}=makeIceMaterial(clock)
 const cakes=new T.InstancedMesh(cutIceBlockGeo(),material,MAX_CAKES)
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
  hoisted.removeFromParent();canalGroup.removeFromParent()
  for(const d of disposables)d.dispose()
 }

 // Static decorative chipped ice fragments near the saw kerf & canal banks.
 const chips=Array.from({length:14},(_,i)=>{
  const h=Math.imul(i+31,2654435761)>>>0
  const r1=((h&1023)/1023)*2-1,r2=(((h>>>10)&1023)/1023)*2-1,r3=((h>>>20)&1023)/1023
  return {x:r1*.95,z:r2*7.6,s:.11+r3*.14,h:.06+r3*.06,phase:r3*6.283}
 })
 // Natural near-colourless lake-ice shades (NEVER bright cyan plastic!).
 const cPrime=new T.Color(0xd2e1e4),cClear=new T.Color(0xdde6e8),cSlush=new T.Color(0xe6ebee),cChip=new T.Color(0xd8e2e6)
 const dummy=new T.Object3D()
 let localPull={at:-99,lb:0,grade:''}

 kit.onEvent?.(e=>{
  if(e.mark==='do.haul-ice')localPull={at:kit.g?.w?.time??0,lb:e.lb||0,grade:e.grade||''}
 })
 kit.onHide=()=>{
  cakes.visible=false;cakes.count=0;water.visible=false;hoisted.visible=false;canalGroup.visible=false
 }

 kit.turn=env=>{
  const {g,d,state}=env
  if(!inDays(days,g.w)||d>400){
   cakes.visible=false;cakes.count=0;water.visible=false;hoisted.visible=false;canalGroup.visible=false
   return
  }
  const t=g.clock,wt=g.w.time||0
  clock.value=t;gpuClock.value=t
  water.visible=true
  canalGroup.visible=true

  sawRig.position.y=sawPt[1]+.24*sin(t*3.6)
  sawRig.rotation.x=.06*cos(t*3.6)

  const srv=state?.state?.['portage-landing.icePull']
  const pull=(srv&&srv.at>=localPull.at)?srv:localPull
  const age=wt-(pull.at??-99)
  let caughtK=null
  if(age>=0&&age<2.4){
   const u=age/2.4
   if((pull.lb||0)>0){
    const drop=u<.25?sin(u/.25*PI)*.55:0
    const lift=u>=.25&&u<.85?sin((u-.25)/.60*PI)*.95:0
    const swing=u>=.35&&u<.90?sin((u-.35)/.55*PI)*.52:0
    tongs.position.set(tongPt[0],tongPt[1]-drop+lift*.45,tongPt[2])
    tongs.rotation.z=-swing
    const showCake=u>=.22&&u<.82
    hoisted.visible=showCake
    if(showCake){
     const armLen=2.34-lift*.42
     hoisted.position.set(tongPt[0]+sin(swing)*armLen,tongPt[1]-drop+lift*.45-cos(swing)*armLen,tongPt[2])
     hoisted.rotation.z=-swing
    }
    caughtK=Math.round((pull.at||0)/3.8)
   }else{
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

  const list=iceChannel(wt)
  let n=0
  for(const blk of list){
   if(n>=MAX_CAKES)break
   if(caughtK!==null&&blk.k===caughtK&&age>=.22&&age<2.4)continue
   const wp=b.point(blk.xOff,.01,blk.z)
   dummy.position.set(wp[0],wp[1],wp[2])
   dummy.rotation.set(0,(pr.a||0)+.08*sin(blk.phase),0)
   dummy.scale.set(blk.w,blk.th*1.12,blk.d)
   dummy.updateMatrix()
   cakes.setMatrixAt(n,dummy.matrix)
   cakes.setColorAt(n,blk.kind==='prime'?cPrime:blk.kind==='clear'?cClear:cSlush)
   n++
  }
  for(const ch of chips){
   if(n>=MAX_CAKES)break
   const wp=b.point(ch.x,.04,ch.z+.22*sin(t*.45+ch.phase))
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
// Lake-native pink-grey Shield granite ledges with lichen (wildRocks.js),
// real 15-25 cm branching lowbush blueberry bushes growing from rock cracks,
// small round hanging berry clusters, slim dull-brass notched steelyard with
// sliding weight, galvanized tin pails heaped with round berries, and a folded
// woven-wool tartan blanket with lifted corner & bent grass.
function makeBerryMaterial(clock){
 const material=new T.MeshStandardMaterial({name:'Lowbush blueberries',vertexColors:true,roughness:.52,metalness:.04})
 // WebGL vertex shader (kept cleanly separate from WebGPU TSL below)
 material.onBeforeCompile=shader=>{
  shader.uniforms.berryTime=clock
  shader.vertexShader='uniform float berryTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float seed=fract(sin(float(gl_InstanceID)*29.17+5.3)*43758.5)*6.28318;
   float sway=sin(berryTime*2.4+seed)*.012;
   transformed.x+=sway;
   transformed.z+=cos(berryTime*2.1+seed)*.009;
  `)
 }
 material.customProgramCacheKey=()=>'summit-berries-round'
 // WebGPU TSL vertex shader (kept cleanly separate from WebGL onBeforeCompile above)
 const now=uniform(clock.value)
 material.kw={key:'summit-berries-round',clock:now,place:({position:p})=>{
  const seed=float(instanceIndex).mul(29.17).add(5.3).sin().mul(43758.5).fract().mul(6.28318)
  const sx=now.mul(2.4).add(seed).sin().mul(.012)
  const sz=now.mul(2.1).add(seed).cos().mul(.009)
  return p.add(vec3(sx,0,sz))
 }}
 return {material,gpuClock:now}
}

function makeBushMaterial(clock){
 const material=new T.MeshStandardMaterial({name:'Lowbush blueberry twigs',vertexColors:true,roughness:.76,metalness:.02,side:T.DoubleSide})
 // WebGL vertex shader (kept cleanly separate from WebGPU TSL below)
 material.onBeforeCompile=shader=>{
  shader.uniforms.bushTime=clock
  shader.vertexShader='uniform float bushTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float seed=fract(sin(float(gl_InstanceID)*19.73+1.9)*43758.5)*6.28318;
   float lift=clamp(position.y*4.5,0.0,1.0);
   transformed.x+=sin(bushTime*2.3+seed)*.014*lift;
   transformed.z+=cos(bushTime*2.0+seed)*.010*lift;
  `)
 }
 material.customProgramCacheKey=()=>'summit-berry-bushes'
 // WebGPU TSL vertex shader (kept cleanly separate from WebGL onBeforeCompile above)
 const now=uniform(clock.value)
 material.kw={key:'summit-berry-bushes',clock:now,place:({position:p})=>{
  const seed=float(instanceIndex).mul(19.73).add(1.9).sin().mul(43758.5).fract().mul(6.28318)
  const lift=p.y.mul(4.5).clamp(0,1)
  const sx=now.mul(2.3).add(seed).sin().mul(.014).mul(lift)
  const sz=now.mul(2.0).add(seed).cos().mul(.010).mul(lift)
  return p.add(vec3(sx,0,sz))
 }}
 return {material,gpuClock:now}
}

const BERRY_SPOTS=[[0,-6.5],[6.8,-.5],[-.8,6.2],[-6.8,.5]]
const BUSHES_PER_LEDGE=28
const BERRIES_PER_LEDGE=56,MAX_BERRIES=BERRY_SPOTS.length*BERRIES_PER_LEDGE
export function berryPicnic(kit,pr){
 const days=pr.days||[85,92]
 const gy=kit.ground(pr.x,pr.z)
 const b=kit.b.at(pr.x,gy,pr.z,pr.a||0)
 const cedar=0x6f4d32,copper=0x9d532b,stone=0x7c7670
 const disposables=[]

 // Custom picnic prop group (folded blanket, heaped tin pails, granite cobbles) hidden cleanly off-season.
 const picnicGroup=new T.Group()
 picnicGroup.name='Blueberry picnic spread'
 const bx=.2,bz=-3.2
 const blanketWorld=b.point(bx,0,bz)
 const blanket=makeFoldedPicnicBlanket((x,z)=>kit.ground(x,z),blanketWorld[0],blanketWorld[2],2.55,2.05)
 blanket.group.rotation.y=0
 picnicGroup.add(blanket.group)

 // Two galvanized tin lard pails brimming with heaped round blueberries resting on the blanket.
 const pails=[]
 for(const [idx,[px,pz,sc]] of [[.92,-3.46,1.0],[-.86,-2.78,.94]].entries()){
  const wp=b.point(px,0,pz)
  const py=kit.ground(wp[0],wp[2])+.032
  const pail=makeTinBerryPail({scale:sc,seed:11+idx*17,hanging:false})
  pail.group.position.set(wp[0],py,wp[2])
  pail.group.rotation.y=(pr.a||0)+idx*1.1+.3
  picnicGroup.add(pail.group)
  pails.push(pail)
 }
 picnicGroup.visible=false
 kit.root.add(picnicGroup)

 // Three granite cobbles pinning the non-lifted corners of the blanket + enamel tin plates.
 for(const [fx,fz] of [[-1,-1],[-1,1],[1,-1]]){
  b.facets('stone',stone,bx+fx*1.16,.04,bz+fz*.90,.11,.06,.09,7)
 }
 for(const [px,pz] of [[-.52,-3.42],[.48,-2.88],[.08,-3.56]]){
  b.round('plain',0xe5e0d4,px,.045,pz,.14,.018,.13,12)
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

 // Rangers' cedar steelyard post beside the blanket (1.4, -2.4).
 const sx=1.4,sz=-2.4
 b.box('oak',cedar,sx,-.08,sz,.13,1.88,.13,.85)
 b.box('oak',cedar,sx-.22,1.74,sz,.60,.09,.09,.85)
 b.tube('oak',cedar,[[sx,1.28,sz],[sx-.38,1.74,sz]],.036,6)
 b.tube('plain',iron,[[sx-.46,1.72,sz],[sx-.46,1.50,sz]],.012,6)

 // Slim dull yellow-brown brass steelyard beam (3.0 cm tall, filed notches, sliding poise weight, heaped tin pail).
 const beamPt=b.point(sx-.46,1.48,sz)
 const steelyardRig=makeSteelyardRig()
 steelyardRig.group.position.set(beamPt[0],beamPt[1],beamPt[2])
 steelyardRig.group.rotation.y=pr.a||0
 steelyardRig.group.visible=false
 kit.root.add(steelyardRig.group)

 // Four grey-pink Shield granite ledges with lichen using the lake's OWN wildRocks.js granite!
 // 3 overlapping flat-topped glaciated slabs per ledge -> 12 instances in 1 InstancedMesh draw.
 const rockGeo=weathered(419,true,5)
 const rockMat=rockMaterial()
 const graniteLedges=new T.InstancedMesh(rockGeo,rockMat,BERRY_SPOTS.length*3)
 graniteLedges.name='Summit granite ledges'
 graniteLedges.frustumCulled=false
 const dummy=new T.Object3D()
 const bushAnchors=[],clusterData=[]
 let rockIdx=0

 BERRY_SPOTS.forEach(([lx,lz],li)=>{
  // 3 stepped Shield granite slabs framing natural rock cracks where lowbush blueberries root.
  const slabs=[
   [0,0,1.42,.34,1.22,li*1.1+.2,-.06],
   [.72,.38,1.02,.29,.88,li*1.1+1.5,-.08],
   [-.68,-.34,.96,.27,.84,li*1.1+2.7,-.08]
  ]
  for(const [dx,dz,rx,ry,rz,yaw,sink] of slabs){
   const wp=b.point(lx+dx,0,lz+dz)
   const wy=kit.ground(wp[0],wp[2])+sink
   dummy.position.set(wp[0],wy,wp[2])
   dummy.rotation.set(0,(pr.a||0)+yaw,0)
   dummy.scale.set(rx,ry,rz)
   dummy.updateMatrix()
   graniteLedges.setMatrixAt(rockIdx++,dummy.matrix)
  }

  // Place 28 lowbush blueberry bushes (15-25 cm tall) rooted along the granite cracks & shoulders.
  for(let k=0;k<BUSHES_PER_LEDGE;k++){
   const h=Math.imul(li*197+k*83+29,2654435761)>>>0
   // Bias bushes into the crevice seams between the 3 granite slabs & around the ledge shoulders.
   const u=((h&1023)/1023)*2-1,v=(((h>>>10)&1023)/1023)*2-1
   const crevice=k<14
   const ox=crevice?u*1.15:u*1.45
   const oz=crevice?(u*.48+(v*.32)):v*1.18
   const wp=b.point(lx+ox,0,lz+oz)
   const distFromCenter=Math.hypot(ox,oz)
   const rockRise=max(0,.20*(1-min(1,distFromCenter/1.45)))
   const wy=kit.ground(wp[0],wp[2])+rockRise
   const sc=.82+(((h>>>20)&63)/63)*.34
   const yaw=(((h>>>14)&63)/63)*PI*2
   bushAnchors.push({x:wp[0],y:wy,z:wp[2],sc,yaw})
  }

  // Place 56 small round berry clusters hanging right among those 15-25 cm bushes.
  for(let j=0;j<BERRIES_PER_LEDGE;j++){
   const host=bushAnchors[li*BUSHES_PER_LEDGE+(j%BUSHES_PER_LEDGE)]
   const h=Math.imul(li*97+j*131+17,2654435761)>>>0
   const a=((h&1023)/1023)*2*PI
   const r=.04+(((h>>>10)&1023)/1023)*.16
   const yOff=(.11+(((h>>>20)&1023)/1023)*.11)*host.sc
   const sBase=.82+(((h>>>14)&63)/63)*.36
   clusterData.push({ledge:li,x:host.x+r*cos(a),y:host.y+yOff,z:host.z+r*sin(a),sBase,yaw:a})
  }
 })
 graniteLedges.instanceMatrix.needsUpdate=true
 graniteLedges.count=0
 graniteLedges.visible=false
 kit.root.add(graniteLedges)

 // Single-draw InstancedMesh of all 112 lowbush blueberry bushes (15-25 cm leafy twigs).
 const clock={value:0}
 const {material:bushMat,gpuClock:bushGpuClock}=makeBushMaterial(clock)
 const bushes=new T.InstancedMesh(lowbushBlueberryGeo(),bushMat,bushAnchors.length)
 bushes.name='Summit blueberry bushes'
 bushes.frustumCulled=false
 for(let i=0;i<bushAnchors.length;i++){
  const ba=bushAnchors[i]
  dummy.position.set(ba.x,ba.y,ba.z)
  dummy.rotation.set(0,ba.yaw,0)
  dummy.scale.setScalar(ba.sc)
  dummy.updateMatrix()
  bushes.setMatrixAt(i,dummy.matrix)
 }
 bushes.instanceMatrix.needsUpdate=true
 bushes.count=0
 bushes.visible=false
 kit.root.add(bushes)

 // Single-draw InstancedMesh of all 224 small round blueberry clusters (NO pointed cones!).
 const {material,gpuClock}=makeBerryMaterial(clock)
 const berries=new T.InstancedMesh(roundBerryClusterGeo(),material,MAX_BERRIES)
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
  bushes.removeFromParent();bushes.dispose();bushMat.dispose()
  graniteLedges.removeFromParent();graniteLedges.dispose();rockGeo.dispose();rockMat.dispose()
  steelyardRig.group.removeFromParent();steelyardRig.dispose()
  picnicGroup.removeFromParent();blanket.dispose()
  for(const pl of pails)pl.dispose()
  for(const d of disposables)d.dispose()
 }

 const cRipe=new T.Color(0x283a6c),cRipeHi=new T.Color(0x3f568c),cMid=new T.Color(0x5d6887),cGreen=new T.Color(0x698250),cTmp=new T.Color()
 const pickedAt=[-99,-99,-99,-99]
 let localWeighAt=-99

 kit.onEvent?.(e=>{
  const wt=kit.g?.w?.time??0
  if(e.mark?.startsWith('do.pick-')&&Number.isInteger(e.patch))pickedAt[e.patch]=wt
  if(e.mark==='do.weigh-pail')localWeighAt=wt
 })
 kit.onHide=()=>{
  berries.visible=false;berries.count=0
  bushes.visible=false;bushes.count=0
  graniteLedges.visible=false;graniteLedges.count=0
  steelyardRig.group.visible=false;picnicGroup.visible=false
 }

 kit.turn=env=>{
  const {g,d,state}=env
  if(!inDays(days,g.w)||d>400){
   berries.visible=false;berries.count=0
   bushes.visible=false;bushes.count=0
   graniteLedges.visible=false;graniteLedges.count=0
   steelyardRig.group.visible=false;picnicGroup.visible=false
   return
  }
  const t=g.clock,wt=g.w.time||0
  clock.value=t;gpuClock.value=t;bushGpuClock.value=t
  graniteLedges.count=BERRY_SPOTS.length*3;graniteLedges.visible=true
  bushes.count=bushAnchors.length;bushes.visible=true
  steelyardRig.group.visible=true;picnicGroup.visible=true

  const lp=state?.state?.['stop-granite-lookout.lastPick']
  if(lp&&Number.isInteger(lp.patch)&&lp.at>pickedAt[lp.patch])pickedAt[lp.patch]=lp.at
  const kt=state?.state?.['stop-granite-lookout.kettle']
  const weighAt=max(localWeighAt,kt?.at??-99)
  const wAge=wt-weighAt
  const dip=wAge>=0&&wAge<4.0?Math.exp(-wAge*.9)*(.24*cos(wAge*6.0)-.16):0
  steelyardRig.group.rotation.z=dip+.022*sin(t*1.6)
  const totalQt=kt?.totalQt||0
  // Slide the brass poise weight along the notched bar in response to recent weigh-ins.
  steelyardRig.poise.position.x=.32+min(.24,(totalQt%9)*.026)+(wAge>=0&&wAge<4?.04*sin(wAge*4):0)
  compote.position.y=ketPt[1]+min(.14,totalQt*.006)+.008*sin(t*3.2)

  const flushes=BERRY_SPOTS.map((_,li)=>{
   const f=berryFlush(wt,li)
   const pAge=wt-pickedAt[li]
   const thin=pAge>=0&&pAge<6.5?1-pAge/6.5:0
   return {r:max(0,f.ripeness*(1-thin*.75))}
  })

  for(let i=0;i<MAX_BERRIES;i++){
   const c=clusterData[i],r=flushes[c.ledge].r
   const sc=c.sBase*(.34+.74*r)
   dummy.position.set(c.x,c.y,c.z)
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
// Single-draw woven-cloth fluttering bunting pennants across the chapel forecourt,
// sawhorse linen supper table with four real woven-willow hampers (wicker.js) tied
// in satin ribbon, and a dull-brass spring-balance auction gallows that visibly sags
// under each lot's true weight.
let pennantGeo
function pennantShape(){
 if(pennantGeo)return pennantGeo
 const g=new T.BufferGeometry()
 const pos=new Float32Array([
  -.11,0,0,  .11,0,0,  0,-.34,0,
   .11,0,0, -.11,0,0,  0,-.34,0
 ])
 const nrm=new Float32Array([
  0,0,1, 0,0,1, 0,0,1,
  0,0,-1, 0,0,-1, 0,0,-1
 ])
 const uv=new Float32Array([
  0,1, 1,1, .5,0,
  1,1, 0,1, .5,0
 ])
 const col=new Float32Array([
  1,1,1, 1,1,1, .84,.84,.84,
  1,1,1, 1,1,1, .84,.84,.84
 ])
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setAttribute('normal',new T.BufferAttribute(nrm,3))
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 g.setAttribute('color',new T.BufferAttribute(col,3))
 g.userData.shared=true
 pennantGeo=g
 return g
}

function makePennantMaterial(clock){
 const material=new T.MeshStandardMaterial({name:'Box social bunting',vertexColors:true,roughness:.84,metalness:0,side:T.DoubleSide})
 skin(material,'hessian',{unit:.6,tone:[.92,.90,.86],own:.1,bump:.55,rough:.88})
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
 const white=0xe6dfd0,cedar=0x7c5534,oak=0x5f4027,hemp=0x8d7655,spruce=0x2c5636
 const disposables=[]

 // Whitewashed bunting arch posts spanning the chapel forecourt lane.
 const posts=[[-3.7,0,3.25],[3.7,0,3.25],[-4.1,-3.2,2.55],[4.1,-3.2,2.55]]
 for(const [px,pz,ph] of posts){
  const py=kit.ground(pr.x+px,pr.z+pz)-y0
  b.box('lime',white,px,py-.22,pz,.15,ph+.22,.15)
  b.round('oak',0x8a7545,px,py+ph+.04,pz,.10,.12,.10,10)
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

 // Sawhorse parish supper table on the west side with real linen-skinned tablecloth.
 const tx=-2.55,tz=-1.65,ty=kit.ground(pr.x+tx,pr.z+tz)-y0
 for(const sz of [-1.05,1.05]){
  b.box('oak',oak,tx-.32,ty-.04,tz+sz,.08,.76,.08,.85)
  b.box('oak',oak,tx+.32,ty-.04,tz+sz,.08,.76,.08,.85)
  b.box('oak',cedar,tx,ty+.66,tz+sz,.84,.08,.10,.85)
 }
 b.box('oak',cedar,tx,ty+.74,tz,.96,.055,2.78,.85)
 // Woven linen tablecloth with soft overhanging drape skirts.
 b.box('canvas',0xf0e9dc,tx,ty+.795,tz,1.02,.03,2.84)
 b.box('canvas',0xe8e0d2,tx-.51,ty+.56,tz,.025,.25,2.84)
 b.box('canvas',0xe8e0d2,tx+.51,ty+.56,tz,.025,.25,2.84)
 b.box('canvas',0xe8e0d2,tx,ty+.56,tz-1.42,1.02,.25,.025)
 b.box('canvas',0xe8e0d2,tx,ty+.56,tz+1.42,1.02,.25,.025)
 // Glazed pie tin and stoneware shrub jug at the north end of the supper table.
 b.round('plain',0xb8763c,tx+.24,ty+.82,tz-1.22,.14,.042,.12,12)
 b.round('stone',0xb4997a,tx-.22,ty+.82,tz-1.22,.085,.24,.055,10)

 // Four real woven-willow hampers (wicker.js) tied with satin ribbon & bows along the tablecloth.
 const socialGroup=new T.Group()
 socialGroup.name='Box social woven hampers'
 const ribCols=[0x9c2c28,0x2a4e82,0xb3822c,0x2c6844]
 const tableHampers=[]
 for(let i=0;i<4;i++){
  const hz=tz-.95+i*.63,hx=tx+(i%2?.05:-.05)
  const wp=b.point(hx,ty+.81,hz)
  const hamp=makeWovenHamper(ribCols[i],{scale:1.0})
  hamp.group.position.set(wp[0],wp[1],wp[2])
  hamp.group.rotation.y=(pr.a||0)+(i%2?.22:-.18)+PI/2
  socialGroup.add(hamp.group)
  tableHampers.push(hamp)
 }
 socialGroup.visible=false
 kit.root.add(socialGroup)

 // Auction gallows & whitewashed auctioneer podium on the east side.
 const gx=2.15,gz=-1.65,gy=kit.ground(pr.x+gx,pr.z+gz)-y0
 b.box('oak',oak,gx,gy-.18,gz,.16,2.52,.16,.85)
 b.box('oak',oak,gx-.42,gy+2.26,gz,.98,.11,.11,.85)
 b.box('plain',iron,gx-.82,gy+2.14,gz,.07,.16,.07)
 b.box('lime',white,gx+.48,gy-.04,gz,.56,1.02,.52)
 b.box('oak',cedar,gx+.48,gy+.98,gz,.62,.06,.58,.85)

 // Animated hanging woven-willow hamper + dull yellow-brown brass spring-balance scale!
 const hookPt=b.point(gx-.82,gy+2.14,gz)
 const hanger=new T.Group()
 hanger.position.set(hookPt[0],hookPt[1],hookPt[2])
 hanger.rotation.y=pr.a||0
 const scaleBrassMat=makeDullBrassMaterial('Spring-balance dull brass')
 const scaleIronMat=new T.MeshStandardMaterial({name:'Spring-balance iron',color:0x393c40,roughness:.46,metalness:.78})
 const cylGeo=new T.CylinderGeometry(.032,.032,.26,12)
 cylGeo.translate(0,-.15,0)
 const slotGeo=new T.BoxGeometry(.012,.18,.012)
 slotGeo.translate(0,-.15,.030)
 const rodGeo=new T.CylinderGeometry(.006,.006,.24,8)
 rodGeo.translate(0,-.36,0)
 const hookRing=new T.TorusGeometry(.024,.005,6,12)
 hookRing.translate(0,-.48,0)
 disposables.push(scaleBrassMat,scaleIronMat,cylGeo,slotGeo,rodGeo,hookRing)
 hanger.add(
  new T.Mesh(cylGeo,scaleBrassMat),
  new T.Mesh(slotGeo,scaleIronMat),
  new T.Mesh(rodGeo,scaleIronMat),
  new T.Mesh(hookRing,scaleIronMat)
 )
 // Real woven willow hamper suspended cleanly from the scale hook (hoop top at y = 0.43 * 1.15 = 0.495).
 const hangHamper=makeWovenHamper(0x9c2c28,{scale:1.15})
 hangHamper.group.position.set(0,-.975,0)
 hanger.add(hangHamper.group)
 hanger.visible=false
 kit.root.add(hanger)

 // Animated auctioneer wooden gavel on the podium.
 const gavPt=b.point(gx+.32,gy+1.06,gz)
 const gavel=part(m=>{
  m.box('oak',oak,0,0,0,.032,.032,.26,.85)
  m.round('oak',0x462a16,0,0,.13,.046,.14,.046,10)
 },gavPt[0],gavPt[1],gavPt[2])

 // Single-draw InstancedMesh of all 64 fluttering woven-cloth bunting pennants.
 const clock={value:0}
 const {material:pMat,gpuClock}=makePennantMaterial(clock)
 const pennants=new T.InstancedMesh(pennantShape(),pMat,pennantSpots.length)
 pennants.name='Box social bunting pennants'
 pennants.frustumCulled=false
 const pal=[new T.Color(0xa6342e),new T.Color(0x2e5388),new T.Color(0xc29032),new T.Color(0x316c47),new T.Color(0xeae0c8)]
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

 kit.close=()=>{
  pennants.removeFromParent();pennants.dispose();pMat.dispose()
  socialGroup.removeFromParent();hanger.removeFromParent()
  for(const th of tableHampers)th.dispose()
  hangHamper.dispose()
  for(const d of disposables)d.dispose()
 }

 let localBidAt=-99
 kit.onEvent?.(e=>{
  const wt=kit.g?.w?.time??0
  if(e.mark==='do.bid-basket')localBidAt=wt
 })
 kit.onHide=()=>{
  pennants.visible=false;pennants.count=0;socialGroup.visible=false;hanger.visible=false
 }

 kit.turn=env=>{
  const {g,d,state}=env
  if(!inDays(days,g.w)||d>400){
   pennants.visible=false;pennants.count=0;socialGroup.visible=false;hanger.visible=false
   return
  }
  const t=g.clock,wt=g.w.time||0
  clock.value=t;gpuClock.value=t
  pennants.count=pennantSpots.length
  pennants.visible=true
  socialGroup.visible=true
  hanger.visible=true

  const auct=boxAuction(wt)
  hangHamper.ribbonMat.color.setHex(auct.ribbon.hex)

  const weightBob=auct.tier==='heavy'?.016*sin(t*1.5):.028*sin(t*3.1)
  hanger.position.set(hookPt[0],hookPt[1]-auct.sag+weightBob,hookPt[2])
  const swayRate=auct.tier==='heavy'?1.2:auct.tier==='fair'?1.8:2.6
  const swayAmp=auct.tier==='heavy'?.045:.09
  hanger.rotation.z=swayAmp*sin(t*swayRate)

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
// Hand-frozen hollow bucket lake-ice lanterns (pale grey-blue frosted walls with
// air-bubble streaks, uneven melted rim, glossy frozen drips, and a real warm
// flickering candle flame burning INSIDE the translucent shell) flanking the
// boardwalk approach, cove crescent, featured stations, and black-ice rim.
function makeIceLanternMaterial(clock){
 const maps=frostedIceLanternMaps()
 const material=new T.MeshStandardMaterial({
  name:"Frozen cove ice-lanterns",
  vertexColors:true,
  map:maps.map,
  emissiveMap:maps.emissiveMap,
  bumpMap:maps.bumpMap,
  bumpScale:.008,
  roughness:.24,
  roughnessMap:maps.roughnessMap,
  metalness:.04,
  emissive:new T.Color(0xff9d32),
  emissiveIntensity:1.10,
  transparent:true,
  opacity:.64,
  depthWrite:false,
  side:T.DoubleSide
 })
 // WebGL vertex shader (kept cleanly separate from WebGPU TSL below)
 material.onBeforeCompile=shader=>{
  shader.uniforms.lanTime=clock
  shader.vertexShader="uniform float lanTime;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
   vec3 transformed=position;
   float seed=fract(sin(float(gl_InstanceID)*37.3+7.1)*43758.5)*6.28318;
   float tip=smoothstep(0.12,0.40,position.y);
   transformed.y+=sin(lanTime*3.2+seed)*0.004*tip;
  `)
 }
 material.customProgramCacheKey=()=>"cove-ice-lanterns-frosted-v2"
 // WebGPU TSL vertex shader (kept cleanly separate from WebGL onBeforeCompile above)
 const now=uniform(clock.value)
 material.kw={key:"cove-ice-lanterns-frosted-v2",clock:now,place:({position:p})=>{
  const seed=float(instanceIndex).mul(37.3).add(7.1).sin().mul(43758.5).fract().mul(6.28318)
  const tip=smoothstep(float(.12),float(.40),p.y)
  const dy=now.mul(3.2).add(seed).sin().mul(.004).mul(tip)
  return p.add(vec3(0,dy,0))
 }}
 return {material,gpuClock:now}
}

function makeIceLanternCoreMaterial(clock){
 const material=new T.MeshBasicMaterial({
  name:"Ice lantern inner candles & flames",
  vertexColors:true
 })
 // WebGL vertex shader: gentle live flicker ONLY on the flame tip (y > 0.172), wax stays still.
 material.onBeforeCompile=shader=>{
  shader.uniforms.flameTime=clock
  shader.vertexShader="uniform float flameTime;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
   vec3 transformed=position;
   float seed=fract(sin(float(gl_InstanceID)*53.7+2.3)*43758.5)*6.28318;
   float f=smoothstep(0.174,0.280,position.y);
   transformed.x+=sin(flameTime*7.4+seed)*0.006*f;
   transformed.z+=cos(flameTime*6.1+seed*1.4)*0.005*f;
   transformed.y+=sin(flameTime*9.2+seed*2.1)*0.012*f;
  `)
 }
 material.customProgramCacheKey=()=>"cove-ice-lantern-flames"
 // WebGPU TSL vertex shader (kept cleanly separate from WebGL onBeforeCompile above)
 const now=uniform(clock.value)
 material.kw={key:"cove-ice-lantern-flames",clock:now,place:({position:p})=>{
  const seed=float(instanceIndex).mul(53.7).add(2.3).sin().mul(43758.5).fract().mul(6.28318)
  const f=smoothstep(float(.174),float(.280),p.y)
  const dx=now.mul(7.4).add(seed).sin().mul(.006).mul(f)
  const dz=now.mul(6.1).add(seed.mul(1.4)).cos().mul(.005).mul(f)
  const dy=now.mul(9.2).add(seed.mul(2.1)).sin().mul(.012).mul(f)
  return p.add(vec3(dx,dy,dz))
 }}
 return {material,gpuClock:now}
}

const LANTERN_STOPS=[[-11.5,4.5],[-6.5,-3.5],[0,-5.5],[6.5,-3.5],[11.5,4.5]]
const MAX_LANTERNS=44

export function icePromenade(kit,pr){
 const days=pr.days||[134,141]
 const y0=kit.ground(pr.x,pr.z)
 const b=kit.b.at(pr.x,y0,pr.z,pr.a||0)
 const spruceA=0x21442d,spruceB=0x2d583b,cedar=0x6b472b
 const disposables=[]

 // Welcoming cedar-and-spruce lantern arch straddling the cove end of the boardwalk.
 const archZ=.6,archY=kit.ground(pr.x,pr.z+archZ)-y0
 for(const side of [-1,1]){
  const ax=side*1.52,ay=kit.ground(pr.x+ax,pr.z+archZ)-y0
  b.box("oak",cedar,ax,ay-.18,archZ,.13,3.08,.13,.85)
  b.round("plain",spruceA,ax,ay+2.58,archZ,.24,.30,.22,8)
  b.round("plain",spruceB,ax,ay+2.36,archZ,.20,.22,.20,8)
 }
 b.box("oak",cedar,0,archY+2.86,archZ,3.34,.12,.14,.85)
 for(let k=-4;k<=4;k++){
  b.round("plain",k%2?spruceA:spruceB,k*.36,archY+2.94,archZ,.22,.14,.18,7)
 }
 for(const lx of [-.92,0,.92]){
  const drop=lx===0?.46:.34
  b.box("plain",iron,lx,archY+2.86-drop,archZ,.025,drop,.025)
  b.round("plain",iron,lx,archY+2.84-drop,archZ,.14,.05,.08,8)
  b.round("lit",0xffc75c,lx,archY+2.56-drop,archZ,.11,.26,.10,8)
  b.round("plain",iron,lx,archY+2.52-drop,archZ,.12,.04,.11,8)
 }
 if(kit.lights){
  const ap=b.point(0,archY+2.35,archZ)
  kit.lights.push({x:ap[0],y:ap[1],z:ap[2],colour:0xffb44c,power:16,on:g=>{
   if(!inDays(days,g.w))return 0
   const s=iceSing(g.w.time||0)
   return s.state==="singing"?1.25:s.state==="booming"?.45:.92
  }})
 }

 // Rough bark-clad cedar stump pedestals capped with packed snow flanking the boardwalk approach.
 const jettyLanterns=[]
 for(const jz of [13.5,10.8,8.1,5.4,2.7]){
  for(const side of [-1,1]){
   const jx=side*1.58,jy=kit.ground(pr.x+jx,pr.z+jz)-y0
   b.round("bark",0x6e5642,jx,jy-.06,jz,.17,.58,.16,12)
   b.round("plain",0xe2eaf0,jx,jy+.50,jz,.185,.048,.175,12)
   jettyLanterns.push({x:jx,y:jy+.54,z:jz,s:1.06,phase:jz*.6+side})
  }
 }

 // Dark shimmering black-ice mirror apron out along the cove rim (z local -10..-16.5).
 const iceLevel=-kit.site.y+.04-y0
 b.box("plain",0x142430,0,iceLevel,-13.0,24,.04,7.5)
 for(const fx of [-9,-3.5,2.5,8.5]){
  b.box("plain",0x49687a,fx,iceLevel+.025,-12.8+sin(fx)*.8,.05,.012,4.8)
 }

 // Five featured iron-hooded station lantern posts along the walkable crescent,
 // using the exact same translucent hand-frozen lake-ice shells + inner glowing candles!
 const stationGroup=new T.Group()
 stationGroup.name="Harrow Cove station ice shells"
 const stMaps=frostedIceLanternMaps()
 const stIceMat=new T.MeshStandardMaterial({
  name:"Station frozen ice shell",
  vertexColors:true,
  map:stMaps.map,
  emissiveMap:stMaps.emissiveMap,
  bumpMap:stMaps.bumpMap,
  bumpScale:.008,
  roughness:.22,
  roughnessMap:stMaps.roughnessMap,
  metalness:.04,
  emissive:new T.Color(0xff9d32),
  emissiveIntensity:1.05,
  transparent:true,
  opacity:.64,
  depthWrite:false,
  side:T.DoubleSide
 })
 const stCoreMat=new T.MeshBasicMaterial({name:"Station inner candle flame",vertexColors:true})
 disposables.push(stIceMat,stCoreMat)
 const flameGroups=[]
 for(let si=0;si<LANTERN_STOPS.length;si++){
  const [sx,sz]=LANTERN_STOPS[si]
  const sy=kit.ground(pr.x+sx,pr.z+sz)-y0
  b.round("plain",0xdde6ed,sx,sy+.01,sz,.56,.07,.52,12)
  b.box("oak",cedar,sx+.38,sy-.12,sz,.09,1.38,.09,.85)
  b.box("oak",cedar,sx+.16,sy+1.18,sz,.52,.07,.07,.85)
  b.round("plain",iron,sx,sy+.96,sz,.24,.08,.09,8)

  const sp=b.point(sx,sy+.06,sz)
  const core=new T.Mesh(iceLanternCoreGeo(),stCoreMat)
  core.position.set(sp[0],sp[1],sp[2])
  core.scale.setScalar(1.22)
  core.renderOrder=1
  stationGroup.add(core)
  flameGroups.push({mesh:core,baseScale:1.22})

  const shell=new T.Mesh(frostedIceLanternGeo(),stIceMat)
  shell.position.set(sp[0],sp[1],sp[2])
  shell.scale.setScalar(1.22)
  shell.renderOrder=2
  stationGroup.add(shell)

  if((si===1||si===2||si===3)&&kit.lights){
   const lp=b.point(sx,sy+.72,sz)
   kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb854,power:14,on:g=>{
    if(!inDays(days,g.w))return 0
    const s=iceSing(g.w.time||0)
    return s.state==="singing"?1.25:s.state==="booming"?.35:.85
   }})
  }
 }
 stationGroup.visible=false
 kit.root.add(stationGroup)

 // Paired InstancedMeshes for all 44 promenade lanterns:
 // 1) opaque inner tallow candles & bright flames (renderOrder = 1)
 // 2) translucent cold frosted lake-ice shells with uneven rim & drips (renderOrder = 2)
 const lanternSpots=[...jettyLanterns]
 for(let i=0;i<20;i++){
  const u=i/19,ang=-PI*.72+u*PI*1.44
  const rx=10.8*sin(ang),rz=-.2-6.6*cos(ang)
  const ry=kit.ground(pr.x+rx,pr.z+rz)-y0
  b.round("plain",0xdde6ed,rx,ry-.02,rz,.30,.22,.24,10)
  lanternSpots.push({x:rx,y:ry+.18,z:rz,s:.96+.20*abs(sin(i*1.9)),phase:i*.73})
 }
 const outerN=MAX_LANTERNS-lanternSpots.length
 for(let i=0;i<outerN;i++){
  const u=(i+.5)/outerN,x=-10.5+u*21.0,z=-10.2-3.4*sin(u*PI)
  lanternSpots.push({x,y:iceLevel+.04,z,s:1.06+.18*cos(i*2.3),phase:i*1.1+2.0})
 }

 const clock={value:0}
 const {material:coreMat,gpuClock:coreGpuClock}=makeIceLanternCoreMaterial(clock)
 const cores=new T.InstancedMesh(iceLanternCoreGeo(),coreMat,lanternSpots.length)
 cores.name="Harrow Cove lantern candles & flames"
 cores.frustumCulled=false
 cores.renderOrder=1

 const {material:lMat,gpuClock}=makeIceLanternMaterial(clock)
 const lanterns=new T.InstancedMesh(frostedIceLanternGeo(),lMat,lanternSpots.length)
 lanterns.name="Harrow Cove frozen ice-lanterns"
 lanterns.frustumCulled=false
 lanterns.renderOrder=2

 const dummy=new T.Object3D()
 const cGold=new T.Color(0xfff4e0),cCalm=new T.Color(0xeef4f8),cBoom=new T.Color(0xbcd0de),cTmp=new T.Color()
 for(let i=0;i<lanternSpots.length;i++){
  const sp=lanternSpots[i],wp=b.point(sp.x,sp.y,sp.z)
  dummy.position.set(wp[0],wp[1],wp[2])
  dummy.rotation.set(0,(pr.a||0)+sp.phase,0)
  dummy.scale.setScalar(sp.s)
  dummy.updateMatrix()
  cores.setMatrixAt(i,dummy.matrix)
  lanterns.setMatrixAt(i,dummy.matrix)
  lanterns.setColorAt(i,cCalm)
 }
 cores.instanceMatrix.needsUpdate=true
 cores.count=0
 cores.visible=false
 kit.root.add(cores)

 lanterns.instanceMatrix.needsUpdate=true
 if(lanterns.instanceColor)lanterns.instanceColor.needsUpdate=true
 lanterns.count=0
 lanterns.visible=false
 kit.root.add(lanterns)

 kit.close=()=>{
  cores.removeFromParent();cores.dispose();coreMat.dispose()
  lanterns.removeFromParent();lanterns.dispose();lMat.dispose()
  stationGroup.removeFromParent()
  for(const d of disposables)d.dispose()
 }

 kit.onHide=()=>{
  cores.visible=false;cores.count=0
  lanterns.visible=false;lanterns.count=0
  stationGroup.visible=false
 }

 kit.turn=env=>{
  const {g,d}=env
  if(!inDays(days,g.w)||d>400){
   cores.visible=false;cores.count=0
   lanterns.visible=false;lanterns.count=0
   stationGroup.visible=false
   return
  }
  const t=g.clock,wt=g.w.time||0
  clock.value=t;gpuClock.value=t;coreGpuClock.value=t
  cores.count=lanternSpots.length
  cores.visible=true
  lanterns.count=lanternSpots.length
  lanterns.visible=true
  stationGroup.visible=true

  const sing=iceSing(wt)
  const flameH=sing.state==="singing"?1.08+.18*sing.intensity:sing.state==="calm"?1.0+.04*sin(t*2.4):.72-.10*sing.intensity
  const glow=sing.state==="singing"?1.35+.45*sing.intensity:sing.state==="calm"?1.05:.48
  lMat.emissiveIntensity=glow
  stIceMat.emissiveIntensity=glow*.95
  cTmp.copy(sing.state==="singing"?cGold:sing.state==="calm"?cCalm:cBoom)
  for(let i=0;i<lanternSpots.length;i++)lanterns.setColorAt(i,cTmp)
  if(lanterns.instanceColor)lanterns.instanceColor.needsUpdate=true

  for(let i=0;i<flameGroups.length;i++){
   const fg=flameGroups[i]
   const flick=1+.04*sin(t*5.4+i*1.7)
   fg.mesh.scale.set(fg.baseScale,fg.baseScale*flameH*flick,fg.baseScale)
  }
 }
}
