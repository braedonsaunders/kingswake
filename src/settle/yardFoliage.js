// Shared instanced yard foliage for every settlement: irregular cedar, lilac,
// currant, and wild-rose hedges and shrubs, plus seasonal kitchen-garden crops,
// flower borders, and climbing bean vines. Leaves come from the shared plant
// atlases (plate('sprays'), plate('herbs'), plate('garden')), using the exact
// same woodland leaf lighting (KW_LEAF, canopy indirect lift, sunlit backlit
// translucency), wind sway, seasonal autumn turn, deciduous leaf drop leaving
// bare snow-dusted 3D twigs in winter, evergreen cedar snow caps, and two LODs.
import * as T from 'three/webgpu'
import {Fn,vec2,vec3,float,uniform,attribute,varying,uv,mix,smoothstep,normalWorldGeometry,cameraPosition,faceDirection} from 'three/tsl'
import {moving,matrix} from '../webgpu/land.js'
import {sunDir,day} from '../webgpu/lightField.js'
import {plate,bough,herb,bloom,leafy} from '../foliage.js'
import {skin} from '../surfaces.js'
import {exposure,snowOn} from '../seasonView.js'
import {Mason,pigments} from '../portsMason.js'

const {PI,sin,cos,sqrt,min,max,hypot}=Math
const TAU=PI*2

const unit=(x,y,z)=>{
 const l=hypot(x,y,z)||1
 return [x/l,y/l,z/l]
}

const makeRng=seed=>{
 let s=(seed>>>0)||1
 return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
}

// Compact geometry builder for alpha-cutout leaf/flower sprays with per-spray
// seasonal drop threshold (`drop` attribute) and curved outward-normal cards.
class SprayGeo{
 constructor(){
  this.pos=[];this.nrm=[];this.uv=[];this.col=[];this.drop=[];this.idx=[]
 }
 spray(uvFn,kind,from,to,side,normalFn,{bow=-.05,shade=1,color=0xffffff,steps=2,flip=1,drop=.5}={}){
  const c=new T.Color(color)
  let last=null
  for(let i=0;i<=steps;i++){
   const t=i/steps,arc=4*bow*t*(1-t)
   const pair=[]
   for(const e of [-1,1]){
    const px=from[0]+(to[0]-from[0])*t+side[0]*.5*e
    const py=from[1]+(to[1]-from[1])*t+side[1]*.5*e+arc
    const pz=from[2]+(to[2]-from[2])*t+side[2]*.5*e
    const n=typeof normalFn==='function'?normalFn(px,py,pz):normalFn
    const [u,v]=uvFn(kind,.5+.5*e*flip,t)
    const sh=shade*(.68+.32*t)
    const vi=this.pos.length/3
    this.pos.push(px,py,pz)
    this.nrm.push(n[0],n[1],n[2])
    this.uv.push(u,v)
    this.col.push(c.r*sh,c.g*sh,c.b*sh)
    this.drop.push(drop)
    pair.push(vi)
   }
   if(last)this.idx.push(last[0],last[1],pair[1],last[0],pair[1],pair[0])
   last=pair
  }
 }
 finish(){
  if(!this.idx.length)return null
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(this.nrm,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(this.col,3))
  g.setAttribute('drop',new T.Float32BufferAttribute(this.drop,1))
  g.setIndex(this.idx)
  g.computeBoundingSphere()
  g.userData.shared=true
  return g
 }
}

// Helper to add a rolled spray card rooted at `from` pointing along `dir` of length `len`.
function addLeafCard(sg,uvFn,kind,from,dir,len,width,roll,normalFn,opts={}){
 const d=unit(dir[0],dir[1],dir[2])
 const to=[from[0]+d[0]*len,from[1]+d[1]*len,from[2]+d[2]*len]
 let fx=d[2],fy=0,fz=-d[0]
 const fl=hypot(fx,fz)
 if(fl<1e-3){fx=1;fz=0}else{fx/=fl;fz/=fl}
 const gx=d[1]*fz-d[2]*fy,gy=d[2]*fx-d[0]*fz,gz=d[0]*fy-d[1]*fx
 const cr=cos(roll),sr=sin(roll)
 const side=[(fx*cr+gx*sr)*width,(fy*cr+gy*sr)*width,(fz*cr+gz*sr)*width]
 sg.spray(uvFn,kind,from,to,side,normalFn,opts)
}

// Build a woody branching tube into a Mason batch.
function addCane(m,pts,r0,r1,sides=5,col=0x78695a){
 m.tube('bark',col,pts,t=>r0+(r1-r0)*t,sides,p=>.64+.32*min(1,max(0,p[1])))
}

// Shared WebGPU TSL materials (compiled once for the whole lake).
let _mats=null
export function yardFoliageMaterials(){
 if(_mats)return _mats
 const {clock}=pigments()
 const frost=uniform(exposure().value)

 const makeSway=(amp,droop=0)=>({position:p})=>Fn(builder=>{
  if(!builder.object.isInstancedMesh)return p
  const root=matrix().element(3).xz
  const h=p.y.max(0),bend=h.mul(h).mul(amp)
  return moving(clock,t=>{
   const gust=t.mul(1.45).add(root.dot(vec2(.37,.23))).sin().mul(.65).add(.45)
   const flutter=t.mul(3.8).add(root.x.mul(.9),p.z.mul(2.4),p.x.mul(1.9)).sin().mul(.35)
   const x=gust.add(flutter).mul(bend)
   const z=t.mul(1.9).add(root.dot(vec2(-.29,.43))).sin().mul(.55,bend)
   const sag=droop?h.mul(frost.z,float(-droop)):float(0)
   return p.add(vec3(x,sag,z))
  })
 })()

 // Forest canopy lighting lift + backlit sunlit translucency (matches woodlandWind.js)
 // so yard hedges and shrubs share the exact light, shade, and dusk balance of the woods.
 const canopyFinish=(broadWeight=.88,rows=4)=>({reflectedLight,at})=>{
  const through=at.sub(cameraPosition).normalize().dot(sunDir).clamp().pow4().pow2()
  const vein=uv().y.mul(rows).fract().mul(.78).add(.24)
  reflectedLight.indirectDiffuse.mulAssign(mix(vec3(1.48,1.55,1.29),vec3(1.16,1.13,1.08),day))
  reflectedLight.directDiffuse.mulAssign(vec3(1.12,.94,.32).mul(through,vein,float(broadWeight),frost.z.oneMinus()).add(1))
 }
 const leafBump=({normal})=>normal.mul(faceDirection)

 // 1. Woody stems & bare winter twigs: scanned bark + gentle wind sway + winter snow cap
 const wood=skin(new T.MeshStandardMaterial({name:'Yard · twigs',vertexColors:true}),'bark',{unit:[2.4,2.4],tone:[.38,.32,.26],own:.34,bump:.9})
 wood.kw={key:'yard wood',place:makeSway(.016,0)}
 snowOn(wood,false,'oak')
 wood.userData.shared=true

 // 2. Evergreen cedar boughs (plate('sprays'), tile 11): stays rich dark winter
 // evergreen with snow resting naturally along the upper crown (matching forest conifers).
 const cedar=leafy(new T.MeshLambertMaterial({name:'Yard · cedar',map:plate('sprays'),vertexColors:true,side:T.DoubleSide,alphaTest:.40}))
 cedar.defines.SPRAYS=1
 cedar.kw={
  key:'yard cedar',
  place:makeSway(.030,.040),
  tint:({colour})=>{
   const luma=colour.dot(vec3(.36,.54,.10))
   // Rich dark winter conifer green on sides/undersides, natural snow cap on top needles
   const winterGreen=mix(colour,vec3(.44,.82,.56).mul(luma.mul(1.15).add(.03)),frost.z.mul(.55))
   const topWeight=varying(attribute('drop','float'))
   const up=normalWorldGeometry.y.clamp(0,1)
   const snowCap=smoothstep(.42,.88,up).mul(topWeight,smoothstep(.08,.70,frost.z))
   const snowCol=vec3(.88,.92,.95).mul(smoothstep(.03,.20,luma).mul(.28).add(.74))
   return mix(winterGreen,snowCol,snowCap.mul(.78))
  },
  finish:canopyFinish(.78,4),
  bump:leafBump
 }
 cedar.userData.shared=true

 // 3. Deciduous broadleaf shrub/hedge leaves (plate('herbs')): warm autumn turn, sheds bare in winter
 const decid=leafy(new T.MeshLambertMaterial({name:'Yard · deciduous',map:plate('herbs'),vertexColors:true,side:T.DoubleSide,alphaTest:.36}))
 decid.kw={
  key:'yard decid',
  place:makeSway(.048,.02),
  cut:({alpha})=>frost.y.greaterThan(varying(attribute('drop','float'))).select(float(0),alpha),
  tint:({colour})=>{
   const luma=colour.dot(vec3(.34,.56,.10))
   const fallCol=vec3(1.36,.92,.36).mul(luma.mul(1.25).add(.05))
   const aut=mix(colour,fallCol,frost.x.mul(.78).add(frost.y.mul(.35)).clamp(0,1))
   const frostDust=smoothstep(.35,.82,normalWorldGeometry.y.clamp(0,1)).mul(frost.z,.55)
   return mix(aut,vec3(.90,.92,.94),frostDust)
  },
  finish:canopyFinish(1.0,8),
  bump:leafBump
 }
 decid.userData.shared=true

 // 4. Seasonal blooms, berry clusters, and garden crops/vines (plate('garden')): dies back in winter
 const bloomMat=leafy(new T.MeshLambertMaterial({name:'Yard · blooms',map:plate('garden'),vertexColors:true,side:T.DoubleSide,alphaTest:.36}))
 bloomMat.kw={
  key:'yard bloom',
  place:makeSway(.052,.015),
  cut:({alpha})=>frost.x.mul(.95).add(frost.y.mul(2.0),frost.z.mul(2.8)).greaterThan(varying(attribute('drop','float'))).select(float(0),alpha),
  tint:({colour})=>{
   const luma=colour.dot(vec3(.34,.56,.10))
   const dry=vec3(1.18,.88,.44).mul(luma.mul(1.15).add(.04))
   return mix(colour,dry,frost.x.mul(.65))
  },
  finish:canopyFinish(1.0,4),
  bump:leafBump
 }
 bloomMat.userData.shared=true

 _mats={wood,cedar,decid,bloom:bloomMat}
 return _mats
}

// Shared sculpted template geometries (built once, reused across all settlements).
// Unit hedge module: 1.0 m along Z [-0.5, +0.5], ~0.80 m across X, ~1.12 m tall (solid >= 0.95 m).
// Unit small shrub (currant/rose/cedar): radius ~0.70 m, top < 0.95 m (slows & rustles).
// Unit tall lilac bush: radius ~0.75 m, top ~1.15-1.30 m (dense bush >= 0.95 m).
let _tpls=null

function buildCedarHedge(seed,far=false){
 const rnd=makeRng(seed),m=new Mason(),sg=new SprayGeo()
 const H=1.12
 // Crooked multi-stem cedar wood base & internal interwoven ribs (visible through gaps)
 const stems=far?2:4
 for(let i=0;i<stems;i++){
  const sz=-.40+i*(.80/max(1,stems-1))+(rnd()-.5)*.14
  const sx=(rnd()-.5)*.16,sh=H*(.68+rnd()*.22)
  const pts=[
   [sx,-.18,sz],
   [sx+(rnd()-.5)*.12,sh*.34,sz+(rnd()-.5)*.12],
   [sx+(rnd()-.5)*.16,sh*.72,sz+(rnd()-.5)*.14],
   [sx+(rnd()-.5)*.18,sh,sz+(rnd()-.5)*.16]
  ]
  addCane(m,pts,.025,.007,far?4:5,i%2?0x66584a:0x594c40)
  if(!far){
   for(let j=0;j<2;j++){
    const side=j?1:-1,base=pts[1+j]
    const tip=[base[0]+side*(.16+rnd()*.16),base[1]+.14+rnd()*.18,base[2]+(rnd()-.5)*.30]
    addCane(m,[base,[(base[0]+tip[0])*.5,base[1]+.05,(base[2]+tip[2])*.5],tip],.012,.0045,4,0x6a5c4d)
   }
  }
 }
 // Dense feathery Eastern White-Cedar boughs from plate('sprays') tile 11.
 // `drop` on cedar carries the crown-snow weight (0 near ground skirt, 1 on top crown).
 const n=far?9:36
 const nrm=(x,y,z)=>unit(x*1.7,(y-.48)*1.15+.26,z*.35)
 for(let i=0;i<n;i++){
  const z=-.50+((i+.5)/n)*1.00+(rnd()-.5)*.20
  const layer=i%4
  const y=layer===0?.04+rnd()*.20:layer===1?.26+rnd()*.26:layer===2?.52+rnd()*.28:.76+rnd()*.28
  const sideSign=i%2?1:-1
  const rx=sideSign*(.03+rnd()*.16)
  // Lower boughs spread wider and flatter so the hedge hugs the ground naturally
  const outX=sideSign*(layer===0?.85+rnd()*.45:.52+rnd()*.55)
  const outY=layer===0?.05+rnd()*.32:layer===3?.55+rnd()*.55:.24+rnd()*.48
  const outZ=(rnd()-.5)*.75
  const len=(far?.68:.34+rnd()*.22)*(layer===0?1.12:layer===3?.96:1.05)
  const width=len*(far?1.18:.86+rnd()*.26)
  const inner=layer===0?.68:layer===1?.78:layer===2?.88:.98
  const col=rnd()<.45?0xc6d6be:rnd()<.8?0xb8cab0:0xd4e0ca
  const crownSnow=layer===3?.95:layer===2?.45:layer===1?.14:0
  addLeafCard(sg,bough,11,[rx,y,z],[outX,outY,outZ],len,width,(rnd()-.5)*1.6,nrm,{
   bow:-.06,shade:inner*(.86+.24*rnd()),color:col,steps:far?1:2,flip:rnd()<.5?1:-1,drop:crownSnow
  })
 }
 // Shaggy crowning leaders poking irregularly above the trimmed cedar line
 if(!far){
  for(let i=0;i<6;i++){
   const z=-.44+i*.175+(rnd()-.5)*.12,x=(rnd()-.5)*.22,y=H*(.74+rnd()*.16)
   addLeafCard(sg,bough,11,[x,y,z],[(rnd()-.5)*.6,1,(rnd()-.5)*.55],.28+rnd()*.16,.28+rnd()*.12,(rnd()-.5)*2.0,nrm,{
    bow:-.04,shade:.94+.16*rnd(),color:0xd2dfc8,steps:1,flip:i%2?1:-1,drop:1.0
   })
  }
 }
 const woodGeo=m.batches.bark.geometry()
 woodGeo.computeBoundingSphere()
 woodGeo.userData.shared=true
 return {wood:woodGeo,cedar:sg.finish()}
}

function buildDecidHedge(seed,species,far=false){
 const rnd=makeRng(seed),m=new Mason(),sg=new SprayGeo(),bg=far?null:new SprayGeo()
 const H=species==='lilac'?1.18:species==='rose'?1.02:1.08
 // Tangled multi-stem arching canes + interwoven cross-twigs (authentic bare winter hedge)
 const stems=far?2:6
 const barkCol=species==='lilac'?0x72685e:species==='rose'?0x5e4d3c:0x68594a
 for(let i=0;i<stems;i++){
  const sz=-.46+i*(.92/max(1,stems-1))+(rnd()-.5)*.18
  const sx=(rnd()-.5)*.18,arch=(i%2?1:-1)*(.14+rnd()*.20),zLean=(rnd()-.5)*.34,sh=H*(.70+rnd()*.28)
  const p0=[sx,-.16,sz]
  const p1=[sx+arch*.35,sh*.36,sz+zLean*.35]
  const p2=[sx+arch*.82,sh*.74,sz+zLean*.78]
  const p3=[sx+arch*1.12,sh,sz+zLean]
  addCane(m,[p0,p1,p2,p3],.021,.005,far?4:5,barkCol)
  if(!far){
   for(let j=0;j<3;j++){
    const base=j===0?p1:p2
    const sgn=j===1?1:-1
    // Include horizontal/diagonal intertwining twigs running along Z so winter hedge knits together
    const dz=j===2?(i%2?.32:-.32)+(rnd()-.5)*.14:(rnd()-.5)*.28
    const tip=[base[0]+sgn*(.15+rnd()*.18),base[1]+.10+rnd()*.22,base[2]+dz]
    addCane(m,[base,[(base[0]+tip[0])*.5,base[1]+.08,(base[2]+tip[2])*.5],tip],.010,.0038,4,barkCol)
   }
  }
 }
 // Summer-green broadleaf sprays from plate('herbs'): dogwood(29), honeysuckle(9), blueberry(22).
 const kinds=species==='lilac'?[29,9]:species==='currant'?[22,9]:[9,29]
 const n=far?8:30
 const nrm=(x,y,z)=>unit(x*1.5,(y-.40)*1.1+.45,z*.35)
 for(let i=0;i<n;i++){
  const z=-.48+((i+.5)/n)*.96+(rnd()-.5)*.20
  const layer=i%3
  const y=layer===0?.12+rnd()*.26:layer===1?.38+rnd()*.32:.68+rnd()*.34
  const sideSign=i%2?1:-1
  const rx=sideSign*(.04+rnd()*.16)
  const dir=[sideSign*(.55+rnd()*.55),(layer===0?.16:.34)+rnd()*.55+(layer===2?.22:0),(rnd()-.5)*.65]
  const len=far?.66:.36+rnd()*.22
  const width=len*(far?1.12:.88+rnd()*.26)
  const shade=(layer===0?.72:layer===1?.84:.96)*(.86+.24*rnd())
  const col=species==='lilac'?0xd8e4cc:species==='currant'?0xd0dec2:0xdce5cc
  addLeafCard(sg,herb,kinds[i%kinds.length],[rx,y,z],dir,len,width,(rnd()-.5)*1.5,nrm,{
   bow:-.05,shade,color:col,steps:far?1:2,flip:rnd()<.5?1:-1,drop:.10+rnd()*.84
  })
 }
 // Delicate seasonal blossom / berry sprays from plate('garden')
 if(!far&&bg){
  const bKind=species==='lilac'?13:species==='rose'?8:15
  const bCount=species==='lilac'?6:species==='rose'?7:6
  const bCol=species==='lilac'?0xd0b7ec:species==='rose'?0xffe0ea:0xe85a50
  for(let i=0;i<bCount;i++){
   const z=-.40+((i+.5)/bCount)*.80+(rnd()-.5)*.16
   const sideSign=i%2?1:-1
   const y=H*(.56+rnd()*.32),rx=sideSign*(.16+rnd()*.15)
   const len=species==='lilac'?.23+rnd()*.09:.20+rnd()*.08
   addLeafCard(bg,bloom,bKind,[rx,y,z],[sideSign*.65,.62+rnd()*.45,(rnd()-.5)*.5],len,len*1.0,(rnd()-.5)*1.6,nrm,{
    bow:-.03,shade:.90+.16*rnd(),color:bCol,steps:1,flip:i%2?1:-1,drop:.12+rnd()*.75
   })
  }
 }
 const woodGeo=m.batches.bark.geometry()
 woodGeo.computeBoundingSphere()
 woodGeo.userData.shared=true
 return {wood:woodGeo,decid:sg.finish(),bloom:bg?.finish()||null}
}

function buildShrub(seed,species,far=false){
 const rnd=makeRng(seed),m=new Mason(),sg=new SprayGeo(),bg=(far||species==='cedar')?null:new SprayGeo()
 const isTall=species==='lilac'
 // Tall lilac bushes rise above 1.05 m (dense bush); small currant/rose/cedar shrubs stay
 // under 0.90 m with stems under 0.58 m so they slow and rustle rather than walling you off.
 const H=isTall?1.08:species==='cedar'?.62:species==='currant'?.66:.68
 const R=.66
 const barkCol=isTall?0x73695f:species==='cedar'?0x615243:species==='rose'?0x5d4b3a:0x675849
 const canes=far?3:species==='cedar'?5:8
 const stemCap=isTall?H*.96:.54
 for(let i=0;i<canes;i++){
  const a=i*(TAU/canes)+(rnd()-.5)*.45
  const lean=species==='cedar'?.26+rnd()*.22:.36+rnd()*.34
  const ch=min(stemCap,H*(.64+rnd()*.24))
  const p0=[sin(a)*.06,-.15,cos(a)*.06]
  const p1=[sin(a)*R*lean*.44,ch*.42,cos(a)*R*lean*.44]
  const p2=[sin(a)*R*lean*.88,ch*.76,cos(a)*R*lean*.88]
  const p3=[sin(a)*R*lean*1.12,min(stemCap,ch*(species==='rose'?.88:.96)),cos(a)*R*lean*1.12]
  addCane(m,[p0,p1,p2,p3],isTall?.019:.015,.0045,far?4:5,barkCol)
  if(!far){
   for(let j=0;j<2;j++){
    const base=j?p2:p1,qa=a+(j?.68:-.68)+(rnd()-.5)*.4
    const ty=min(stemCap,base[1]+(isTall?.14+rnd()*.16:.08+rnd()*.10))
    const tip=[base[0]+sin(qa)*(.18+rnd()*.16),ty,base[2]+cos(qa)*(.18+rnd()*.16)]
    addCane(m,[base,[(base[0]+tip[0])*.5,min(stemCap,base[1]+.05),(base[2]+tip[2])*.5],tip],.0085,.0032,4,barkCol)
   }
  }
 }
 const isCedar=species==='cedar'
 const nrm=(x,y,z)=>unit(x*1.25,(y-H*.38)+(isCedar?.28:.44),z*1.25)
 const kinds=isCedar?[11]:isTall?[29,9]:species==='currant'?[22,9]:[9,29]
 const uvFn=isCedar?bough:herb
 const n=far?6:26
 for(let i=0;i<n;i++){
  const a=i*2.39996+(rnd()-.5)*.35
  const u=(i+.5)/n
  const ring=.16+.68*sqrt(u)
  const y=.04+H*(.06+.64*(1-u*.66)+(rnd()-.5)*.14)
  const from=[sin(a)*R*ring*.52,y,cos(a)*R*ring*.52]
  const dir=[sin(a)*(.68+rnd()*.45),(y<H*.32?.12:.28)+rnd()*(isTall?.48:.34),cos(a)*(.68+rnd()*.45)]
  const len=far?(isTall?.56:.44):(isTall?.32+rnd()*.19:.26+rnd()*.15)
  const width=len*(far?1.15:.88+rnd()*.26)
  const shade=(.70+.32*min(1,y/H))*(.86+.24*rnd())
  const col=isCedar?0xc4d4bc:isTall?0xd8e4cc:species==='currant'?0xd0dec2:0xdce5cc
  const dropVal=isCedar?max(0,min(1,(y/H-.40)/.50)):.10+rnd()*.84
  addLeafCard(sg,uvFn,kinds[i%kinds.length],from,dir,len,width,(rnd()-.5)*1.5,nrm,{
   bow:-.05,shade,color:col,steps:far?1:2,flip:rnd()<.5?1:-1,drop:dropVal
  })
 }
 if(!far&&bg){
  const bKind=isTall?13:species==='rose'?8:15
  const bCount=isTall?8:species==='rose'?8:7
  const bCol=isTall?0xd0b7ec:species==='rose'?0xffe0ea:0xe85a50
  for(let i=0;i<bCount;i++){
   const a=i*2.39996+.4+(rnd()-.5)*.3
   const rad=R*(.34+rnd()*.42),y=H*(.46+rnd()*.34)
   const len=isTall?.23+rnd()*.09:.17+rnd()*.06
   addLeafCard(bg,bloom,bKind,[sin(a)*rad,y,cos(a)*rad],[sin(a)*.74,.45+rnd()*.36,cos(a)*.74],len,len*1.0,(rnd()-.5)*1.4,nrm,{
    bow:-.03,shade:.92+.15*rnd(),color:bCol,steps:1,flip:i%2?1:-1,drop:.12+rnd()*.75
   })
  }
 }
 const woodGeo=m.batches.bark.geometry()
 woodGeo.computeBoundingSphere()
 woodGeo.userData.shared=true
 return isCedar?{wood:woodGeo,cedar:sg.finish()}:{wood:woodGeo,decid:sg.finish(),bloom:bg?.finish()||null}
}

// Kitchen garden templates: hosta/greens clump, marigold/herb border tuft, climbing bean vines.
function buildGardenCrop(seed){
 const rnd=makeRng(seed),sg=new SprayGeo()
 const nrm=(x,y,z)=>unit(x*1.1,.85+y*.5,z*1.1)
 for(let i=0;i<6;i++){
  const a=i*(TAU/6)+(rnd()-.5)*.35
  const kind=i%3===1?11:10
  const len=.36+rnd()*.14
  addLeafCard(sg,bloom,kind,[sin(a)*.06,-.02,cos(a)*.06],[sin(a)*.72,.78+rnd()*.35,cos(a)*.72],len,len*1.15,(rnd()-.5)*.8,nrm,{
   bow:-.05,shade:.86+.22*rnd(),color:i%2?0xe2ecd6:0xd6e4c6,steps:1,flip:i%2?1:-1,drop:.12+rnd()*.76
  })
 }
 return {bloom:sg.finish()}
}

function buildGardenBorder(seed){
 const rnd=makeRng(seed),sg=new SprayGeo()
 const nrm=(x,y,z)=>unit(x,.9+y*.4,z)
 const kinds=[2,2,11,4]
 for(let i=0;i<4;i++){
  const a=i*(TAU/4)+(rnd()-.5)*.4
  const len=.24+rnd()*.08
  addLeafCard(sg,bloom,kinds[i],[sin(a)*.04,-.01,cos(a)*.04],[sin(a)*.55,.88+rnd()*.25,cos(a)*.55],len,len*1.25,(rnd()-.5)*.7,nrm,{
   bow:-.03,shade:.92+.18*rnd(),color:0xffffff,steps:1,flip:i%2?1:-1,drop:.10+rnd()*.78
  })
 }
 return {bloom:sg.finish()}
}

function buildBeanVine(seed){
 const rnd=makeRng(seed),sg=new SprayGeo()
 const nrm=(x,y,z)=>unit(x*1.3,.45+y*.25,z*1.3)
 for(let i=0;i<11;i++){
  const t=.10+(i/10)*.82
  const a=t*PI*4.4+(rnd()-.5)*.5
  const r=.22*(1-t*.78)+.04
  const y=.14+t*1.34
  const kind=i%2?6:7
  const len=.30+rnd()*.14
  addLeafCard(sg,bloom,kind,[sin(a)*r,y,cos(a)*r],[sin(a+.6)*.65,.42+rnd()*.45,cos(a+.6)*.65],len,len*1.05,(rnd()-.5)*1.2,nrm,{
   bow:-.04,shade:.84+.24*rnd(),color:i%2?0xe0ebd2:0xd4e2c4,steps:1,flip:i%2?1:-1,drop:.12+rnd()*.76
  })
 }
 return {bloom:sg.finish()}
}

function templates(){
 if(_tpls)return _tpls
 _tpls={
  cedarHedge:buildCedarHedge(101,false),
  cedarHedgeFar:buildCedarHedge(303,true),
  lilacHedge:buildDecidHedge(401,'lilac',false),
  currantHedge:buildDecidHedge(501,'currant',false),
  roseHedge:buildDecidHedge(601,'rose',false),
  decidHedgeFar:buildDecidHedge(701,'lilac',true),
  lilacShrub:buildShrub(801,'lilac',false),
  currantShrub:buildShrub(901,'currant',false),
  roseShrub:buildShrub(1001,'rose',false),
  cedarShrub:buildShrub(1101,'cedar',false),
  decidShrubFar:buildShrub(1201,'lilac',true),
  cedarShrubFar:buildShrub(1301,'cedar',true),
  gardenCrop:buildGardenCrop(1401),
  gardenBorder:buildGardenBorder(1501),
  beanVine:buildBeanVine(1601)
 }
 return _tpls
}

// Per-site collector & InstancedMesh emitter with 2-level LOD.
const TINTS_CEDAR=[0xd4e2cc,0xc8d8be,0xdfe8d6,0xc2d4b8]
const TINTS_LILAC=[0xdde8d0,0xd4e0c6,0xe6eedb,0xcfdcc0]
const TINTS_CURRANT=[0xd5e3c6,0xcbdab8,0xdfe8cf,0xc6d6b5]
const TINTS_ROSE=[0xe0e8cf,0xd6e0c4,0xe8eed8,0xd0dabf]

const speciesTints=sp=>sp==='cedar'?TINTS_CEDAR:sp==='lilac'?TINTS_LILAC:sp==='currant'?TINTS_CURRANT:TINTS_ROSE

const TPL_META={
 cedarHedge:{kind:'hedge',species:'cedar'},
 lilacHedge:{kind:'hedge',species:'lilac'},
 currantHedge:{kind:'hedge',species:'currant'},
 roseHedge:{kind:'hedge',species:'rose'},
 cedarShrub:{kind:'shrub',species:'cedar'},
 lilacShrub:{kind:'shrub',species:'lilac'},
 currantShrub:{kind:'shrub',species:'currant'},
 roseShrub:{kind:'shrub',species:'rose'},
 gardenCrop:{kind:'garden',species:null},
 gardenBorder:{kind:'garden',species:null},
 beanVine:{kind:'garden',species:null}
}

export function startYardFoliage(kit){
 const bag={near:new Map(),far:new Map()}
 kit._yardFoliage=bag
 kit.yardFoliage=[]
 return bag
}

function pushInst(map,key,mat4,hex){
 let list=map.get(key)
 if(!list){list=[];map.set(key,list)}
 list.push({m:mat4,hex})
}

const _pos=new T.Vector3(),_quat=new T.Quaternion(),_scl=new T.Vector3(),_up=new T.Vector3(0,1,0)

function makeMat(x,y,z,ry,sx,sy,sz){
 return new T.Matrix4().compose(_pos.set(x,y,z),_quat.setFromAxisAngle(_up,ry),_scl.set(sx,sy,sz))
}

export function addYardHedgeSegment(kit,{x,y,z,ang,len,wScale,hScale,species='cedar',seed=0,atGate=false}){
 const bag=kit._yardFoliage||startYardFoliage(kit)
 const rnd=makeRng(seed*7919+17)
 const tints=speciesTints(species)
 const hex=tints[Math.floor(rnd()*tints.length)]
 const flip=rnd()<.5?0:PI
 const yaw=ang+flip+(rnd()-.5)*(atGate?.06:.16)
 const ox=atGate?0:(rnd()-.5)*.08,oz=atGate?0:(rnd()-.5)*.08
 const sx=wScale*(.90+rnd()*.20),sy=hScale*(.88+rnd()*.24),sz=len*(atGate?.94:1.02+rnd()*.14)
 const m=makeMat(x+ox,y,z+oz,yaw,sx,sy,sz)
 const nearKey=species==='cedar'?'cedarHedge':species==='lilac'?'lilacHedge':species==='currant'?'currantHedge':'roseHedge'
 const farKey=species==='cedar'?'cedarHedgeFar':'decidHedgeFar'
 pushInst(bag.near,nearKey,m,hex)
 pushInst(bag.far,farKey,m,hex)
}

export function addYardShrubInstance(kit,{x,y,z,ang,r=.75,species='lilac',seed=0}){
 const bag=kit._yardFoliage||startYardFoliage(kit)
 const rnd=makeRng(seed*4999+31)
 const tints=speciesTints(species)
 const hex=tints[Math.floor(rnd()*tints.length)]
 const sc=(r/.75)*(.90+rnd()*.22)
 const sy=species==='lilac'?(.96+rnd()*.20)*(.90+.10*(r/.75)):(.88+rnd()*.14)
 const m=makeMat(x,y,z,ang+rnd()*TAU,sc,sy,sc*(.92+rnd()*.16))
 const nearKey=species==='cedar'?'cedarShrub':species==='lilac'?'lilacShrub':species==='currant'?'currantShrub':'roseShrub'
 const farKey=species==='cedar'?'cedarShrubFar':'decidShrubFar'
 pushInst(bag.near,nearKey,m,hex)
 pushInst(bag.far,farKey,m,hex)
}

export function addYardGardenProp(kit,kind,{x,y,z,ang,sx=1,sy=1,sz=1,hex=0xffffff}){
 const bag=kit._yardFoliage||startYardFoliage(kit)
 const m=makeMat(x,y,z,ang,sx,sy,sz)
 pushInst(bag.near,kind,m,hex)
}

function buildGroup(map,name,castShadow){
 const tpls=templates(),mats=yardFoliageMaterials()
 const grp=new T.Group()
 grp.name=name
 const col=new T.Color()
 for(const [tplKey,entries] of map.entries()){
  const tpl=tpls[tplKey]
  if(!tpl||!entries.length)continue
  const n=entries.length
  const isGarden=tplKey==='gardenCrop'||tplKey==='gardenBorder'||tplKey==='beanVine'
  for(const part of ['wood','cedar','decid','bloom']){
   const geo=tpl[part]
   if(!geo)continue
   const mesh=new T.InstancedMesh(geo,mats[part],n)
   mesh.instanceMatrix=new T.StorageInstancedBufferAttribute(mesh.instanceMatrix.array,16)
   mesh.name=name+' · '+tplKey+' · '+part
   mesh.castShadow=castShadow&&part!=='bloom'
   mesh.receiveShadow=true
   for(let i=0;i<n;i++){
    mesh.setMatrixAt(i,entries[i].m)
    if(part!=='wood')mesh.setColorAt(i,col.setHex(part==='bloom'&&!isGarden?0xffffff:entries[i].hex))
   }
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   mesh.computeBoundingSphere()
   mesh.matrixAutoUpdate=false
   mesh.updateMatrix()
   grp.add(mesh)
  }
 }
 return grp
}

// Keep deterministic near-LOD foliage geometry and instance transforms on
// `kit.yardFoliage` so collision bakers (tools/solidBake.mjs) slice the exact
// same shapes that are drawn. Leaves (and bendy shrub twigs) report batch 'bough';
// hedge woody cores report batch 'bark'.
export function finishYardFoliage(kit){
 const bag=kit._yardFoliage
 kit._yardFoliage=null
 if(!bag||!bag.near.size)return
 const tpls=templates()
 const baked=[]
 for(const [tplKey,entries] of bag.near.entries()){
  const tpl=tpls[tplKey]
  if(!tpl||!entries.length)continue
  const meta=TPL_META[tplKey]||{kind:'garden',species:null}
  const matrices=entries.map(e=>e.m)
  for(const part of ['wood','cedar','decid','bloom']){
   const geometry=tpl[part]
   if(!geometry)continue
   const batch=part==='wood'&&meta.kind==='hedge'?'bark':'bough'
   baked.push({key:tplKey,kind:meta.kind,species:meta.species,part,batch,geometry,matrices})
  }
 }
 kit.yardFoliage=baked
 if(!kit.root)return
 const low=kit.quality==='low'
 const nearGrp=buildGroup(bag.near,'Yard foliage · near',!low)
 const farGrp=buildGroup(bag.far,'Yard foliage · far',false)
 farGrp.visible=false
 kit.root.add(nearGrp,farGrp)
 const lodDist=(kit.site?.r||45)+(low?14:28)
 let isFar=false
 const prevTurn=kit.turn
 kit.turn=env=>{
  prevTurn?.(env)
  const wantFar=(env?.d??0)>lodDist
  if(wantFar!==isFar){
   isFar=wantFar
   nearGrp.visible=!isFar
   farGrp.visible=isFar
  }
 }
}
