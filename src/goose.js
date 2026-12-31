// Real feathered goose / gander built on the scanned props.bin goose mesh,
// aligned to canonical -Z forward, with silhouette-breaking feather tufts,
// breed plumage shading (toulouse / canada / white), vertex-shader stride,
// neck lunge, wing flare, and shotBones markers for the shared animal base.
import * as T from 'three'
import {Fn,If,uniform,vec3,smoothstep,mix,positionGeometry,varying} from 'three/tsl'
import {single,whenReady} from './props.js'
import {markers} from './animalPose.js'

const {sin,cos,abs,min,max,asin,PI}=Math
const ANGLE=2.02,CA=cos(ANGLE),SA=sin(ANGLE),CX=-.011,CZ=.043
const page=typeof document!=='undefined'

let cachedClose=null,cachedFar=null,baseMaterial=null

// Compact the shared prop-library geometry down to just the goose's vertices,
// rotate it so the bill points along canonical -Z, and center it over the feet.
function compactGoose(base,withTufts){
 const idx=base.index.array,srcPos=base.attributes.position,srcNorm=base.attributes.normal
 const srcUv=base.attributes.uv,srcTrait=base.attributes.goodsTrait
 const map=new Map(),order=[]
 for(let i=0;i<idx.length;i++){
  const old=idx[i]
  if(!map.has(old)){map.set(old,order.length);order.push(old)}
 }
 const n=order.length
 const pos=new Float32Array(n*3),norm=new Float32Array(n*3)
 const uv=new Float32Array(n*2),trait=new Float32Array(n*4)
 for(let i=0;i<n;i++){
  const old=order[i]
  const rx=srcPos.getX(old),ry=srcPos.getY(old),rz=srcPos.getZ(old)
  pos[i*3]=rx*CA+rz*SA-CX
  pos[i*3+1]=ry
  pos[i*3+2]=-rx*SA+rz*CA-CZ
  const nx=srcNorm.getX(old),ny=srcNorm.getY(old),nz=srcNorm.getZ(old)
  const nl=Math.hypot(nx,ny,nz)||1
  const rnx=nx/nl,rny=ny/nl,rnz=nz/nl
  norm[i*3]=rnx*CA+rnz*SA
  norm[i*3+1]=rny
  norm[i*3+2]=-rnx*SA+rnz*CA
  uv[i*2]=srcUv.getX(old);uv[i*2+1]=srcUv.getY(old)
  if(srcTrait){
   trait[i*4]=srcTrait.getX(old);trait[i*4+1]=srcTrait.getY(old)
   trait[i*4+2]=srcTrait.getZ(old);trait[i*4+3]=srcTrait.getW(old)
  }
 }
 const corners=new Uint16Array(idx.length)
 for(let i=0;i<idx.length;i++)corners[i]=map.get(idx[i])

 // Add short swept-back feather barbs along wing coverts, mantle, tail and neck ruff
 // to break up the silhouette cleanly without protruding shards.
 const tuftIds=[],tuftRoots=[],tuftTips=[]
 if(withTufts){
  for(let i=0;i<corners.length&&tuftIds.length<420;i+=6){
   const a=corners[i],b=corners[i+1],c=corners[i+2]
   const cx=pos[c*3],cy=pos[c*3+1],cz=pos[c*3+2]
   if(cy<.15||cy>.51)continue
   const dx=pos[a*3]-pos[b*3],dy=pos[a*3+1]-pos[b*3+1],dz=pos[a*3+2]-pos[b*3+2]
   if(dx*dx+dy*dy+dz*dz>.0014)continue
   const tailBoost=cz>.11?1.35:abs(cx+.028)>.075?1.15:.82
   const len=(.0065+.005*abs(sin(c*37.13)))*tailBoost
   tuftIds.push(c);tuftRoots.push(i)
   tuftTips.push(
    cx+len*(norm[c*3]*.64+(cx>-.028?.18:-.18)),
    cy+len*(norm[c*3+1]*.45-.22),
    cz+len*(norm[c*3+2]*.42+.78)
   )
  }
 }
 const totalV=n+tuftIds.length
 const outPos=new Float32Array(totalV*3),outNorm=new Float32Array(totalV*3)
 const outUv=new Float32Array(totalV*2),outTrait=new Float32Array(totalV*4)
 outPos.set(pos);outPos.set(tuftTips,n*3)
 outNorm.set(norm);outUv.set(uv);outTrait.set(trait)
 for(let j=0;j<tuftIds.length;j++){
  const src=tuftIds[j],dst=n+j
  outNorm[dst*3]=norm[src*3];outNorm[dst*3+1]=norm[src*3+1];outNorm[dst*3+2]=norm[src*3+2]
  outUv[dst*2]=uv[src*2];outUv[dst*2+1]=uv[src*2+1]
  outTrait[dst*4]=trait[src*4];outTrait[dst*4+1]=trait[src*4+1]
  outTrait[dst*4+2]=trait[src*4+2];outTrait[dst*4+3]=trait[src*4+3]
 }
 // Double-wind feather barb triangles so barbs catch light from both angles without DoubleSide shadows.
 const outIdx=new Uint16Array(corners.length+tuftIds.length*6)
 outIdx.set(corners)
 for(let j=0;j<tuftIds.length;j++){
  const i=tuftRoots[j],k=corners.length+j*6,tip=n+j
  outIdx[k]=corners[i];outIdx[k+1]=corners[i+1];outIdx[k+2]=tip
  outIdx[k+3]=corners[i+1];outIdx[k+4]=corners[i];outIdx[k+5]=tip
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(outPos,3))
 geo.setAttribute('normal',new T.BufferAttribute(outNorm,3))
 geo.setAttribute('uv',new T.BufferAttribute(outUv,2))
 geo.setAttribute('goodsTrait',new T.BufferAttribute(outTrait,4))
 geo.setIndex(new T.BufferAttribute(outIdx,1))
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,.34,0),.65)
 geo.userData.shared=true
 return geo
}

function ensureGeos(){
 if(cachedClose)return
 const hi=single('goose',{close:true}).children[0]
 const lo=single('goose',{close:false}).children[0]
 if(!hi)return
 baseMaterial=hi.material
 cachedClose=compactGoose(hi.geometry,true)
 cachedFar=lo?compactGoose(lo.geometry,false):cachedClose
}

function gooseMaterial(coatName,poseA,poseB){
 const mat=baseMaterial.clone()
 mat.defines={...baseMaterial.defines}
 const baseKw=baseMaterial.kw
 const mode=uniform(coatName==='canada'?2:coatName==='toulouse'?1:0)
 mat.kw={
  ...baseKw,
  key:'goose-plumage',
  rough:ctx=>baseKw.rough(ctx).max(.85),
  place:({position:p})=>{
   const x=p.x,y=p.y,z=p.z
   // Striding feet: left/right centered around feet centerline x = +0.053
   const foot=smoothstep(.065,.20,y).oneMinus().mul(poseA.y)
   const side=x.sub(.053).sign()
   const strideZ=poseA.x.mul(side,foot,-.07)
   const liftY=poseA.z.mul(side).max(0).mul(.038,foot)
   // Wing coverts puff and beat cleanly without tearing the closed torso mesh
   const bx=x.add(.028)
   const wing=smoothstep(.045,.115,bx.abs()).mul(smoothstep(.16,.24,y),smoothstep(.42,.30,y),smoothstep(-.14,-.02,z))
   const flap=poseB.x.clamp(0,1),beat=poseB.w
   const spreadX=bx.sign().mul(wing,flap,.05)
   const liftWing=wing.mul(flap,beat.mul(.032).add(.038))
   const sweepZ=wing.mul(flap,.024)
   // Neck & head: graze dip, forward bayonet reach (paired with body pitch), and side look
   const neck=smoothstep(.36,.56,y),head=smoothstep(.52,.62,y)
   const dip=neck.mul(poseA.w),lunge=neck.mul(poseB.y)
   const lookX=head.mul(poseB.z,.065)
   return p.add(vec3(
    spreadX.add(lookX),
    liftY.add(liftWing).sub(dip.mul(.16)).sub(lunge.mul(.028)),
    strideZ.add(sweepZ).sub(dip.mul(.095)).sub(lunge.mul(.058))
   ))
  },
  colour:ctx=>{
   const scan=baseKw.colour(ctx)
   const p=varying(positionGeometry)
   const lum=scan.dot(vec3(.299,.587,.114))
   const shade=lum.div(.42).clamp(.42,1.32)
   // Layered micro-feather barb & scalloped covert lacing so feathers read clearly up close
   const barb=p.z.mul(165).add(p.y.mul(108),p.x.mul(72).sin().mul(1.8)).sin().mul(p.y.mul(195).add(p.z.mul(48)).cos()).mul(.095)
   const row=p.z.mul(96).add(p.x.add(.028).abs().mul(52),p.y.mul(44).sin().mul(1.2)).sin().mul(.5).add(.5)
   const edge=smoothstep(.72,.96,row)
   const bill=smoothstep(.59,.615,p.y).mul(smoothstep(-.154,-.176,p.z))
   const feet=smoothstep(.135,.09,p.y)
   const headNeck=smoothstep(.37,.465,p.y).mul(bill.oneMinus())
   const upper=smoothstep(.18,.30,p.y).mul(smoothstep(.50,.37,p.y)).mul(smoothstep(-.17,-.04,p.z))
   const belly=smoothstep(.255,.15,p.y).mul(feet.oneMinus())
   const rump=smoothstep(.11,.20,p.z).mul(smoothstep(.28,.17,p.y))
   const hx=p.x.add(.122).abs()
   const cheek=smoothstep(.595,.615,p.y).mul(smoothstep(.662,.644,p.y),smoothstep(-.156,-.136,p.z),smoothstep(-.085,-.106,p.z),smoothstep(.012,.026,hx).max(smoothstep(.622,.605,p.y)))
   const eye=smoothstep(.632,.644,p.y).mul(smoothstep(.664,.654,p.y),smoothstep(-.162,-.148,p.z),smoothstep(-.125,-.138,p.z),smoothstep(.018,.028,hx))
   const grain=barb.add(1)

   return Fn(()=>{
    const out=scan.mul(grain).toVar()
    If(mode.greaterThan(.5).and(mode.lessThan(1.5)),()=>{
     // Toulouse gander: slate-grey laced mantle & wings with pale covert edges, smoky neck, cream belly/rump, carrot-orange bill & feet
     const mantle=mix(vec3(.24,.26,.28),vec3(.52,.53,.54),row.mul(.42).add(edge.mul(.38))).mul(shade,grain)
     const neckCol=mix(vec3(.16,.18,.20),vec3(.29,.31,.33),row.mul(.4)).mul(shade,grain)
     const cream=vec3(.82,.79,.72).mul(shade,grain)
     const orange=vec3(.84,.31,.04).mul(shade.max(.75))
     let c=mix(mantle,cream,belly.max(rump).clamp(0,1))
     c=mix(c,neckCol,headNeck)
     c=mix(c,mantle,upper.mul(.65))
     c=mix(c,orange,bill.max(feet).clamp(0,1))
     c=mix(c,vec3(.018,.018,.022),eye.mul(.92))
     out.assign(c)
    }).ElseIf(mode.greaterThan(1.5),()=>{
     // Canada goose: warm grey-brown scalloped mantle/wings, jet-black neck & head, crisp white chinstrap & rump, dark bill/feet
     const back=mix(vec3(.23,.18,.13),vec3(.47,.40,.31),row.mul(.42).add(edge.mul(.38))).mul(shade,grain)
     const chest=vec3(.58,.53,.45).mul(shade,grain)
     const ink=vec3(.032,.034,.04).mul(shade.max(.68),grain)
     const white=vec3(.90,.88,.82).mul(shade.max(.78),grain)
     let c=mix(chest,back,upper)
     c=mix(c,white,rump.mul(.94))
     c=mix(c,ink,headNeck.max(bill).max(feet).clamp(0,1))
     c=mix(c,white,cheek.mul(.95))
     c=mix(c,vec3(.01,.01,.012),eye.mul(.9))
     out.assign(c)
    })
    return out
   })()
  }
 }
 return mat
}

export function makeGoose({kind='gander',coat='toulouse',scale=1,seed=0,close=true}={}){
 const group=new T.Group()
 group.name=kind
 group.scale.setScalar(scale)
 const pivot=new T.Group()
 group.add(pivot)
 const bones=markers(group,.21,.62,.18,.28,-1)
 const poseA=uniform(new T.Vector4(0,0,0,0))
 const poseB=uniform(new T.Vector4(0,0,0,0))
 let mesh=null,mat=null,dead=false,step=seed*12,beatPhase=seed*9
 const mood={graze:0,sit:0,flap:0,lunge:0,look:0}

 if(page){
  whenReady(()=>{
   if(dead)return
   ensureGeos()
   if(!cachedClose||!baseMaterial)return
   mat=gooseMaterial(coat,poseA,poseB)
   mesh=new T.Mesh(close?cachedClose:cachedFar,mat)
   mesh.castShadow=mesh.receiveShadow=true
   mesh.isGoods=true
   pivot.add(mesh)
  })
 }else{
  mesh=new T.Mesh(new T.BoxGeometry(.34,.66,.46).translate(0,.33,0),new T.MeshStandardMaterial({roughness:.9}))
  pivot.add(mesh)
 }

 return {
  group,
  get mesh(){return mesh||pivot},
  bones,
  kind,
  way:{walk:.9,run:4.4,swing:.45,roll:.06,heavy:.2},
  dispose(){
   dead=true
   if(mat)mat.dispose()
  },
  update(t,dt,speed=0,want={},d=0){
   if(mesh&&cachedClose&&cachedFar)mesh.geometry=(close&&d<24)?cachedClose:cachedFar
   const e=1-Math.exp(-dt*7)
   mood.graze+=((want.graze||0)-mood.graze)*e
   mood.sit+=((want.sit||0)-mood.sit)*e
   const wantFlap=min(1,max(want.flap||0,want.beat||0,speed>2.1?min(1,(speed-1.8)/2):0))
   mood.flap+=(wantFlap-mood.flap)*(1-Math.exp(-dt*11))
   mood.lunge+=((want.lunge||0)-mood.lunge)*(1-Math.exp(-dt*10))
   mood.look+=((want.look||0)-mood.look)*e

   const stride=min(1,speed*1.6)
   if(stride>0)step+=speed*dt*PI/(.15*max(.4,stride)*scale)
   const travel=2/PI*asin(sin(step))
   if(mood.flap>.02)beatPhase+=dt*(14+mood.flap*8)
   const beat=sin(beatPhase)
   const grazeVal=mood.graze*(.65+.35*sin(t*6+seed*5))

   poseA.value.set(travel,stride,cos(step),grazeVal)
   poseB.value.set(mood.flap,mood.lunge,mood.look,beat)

   const flinch=want.flinch||0,fall=want.fall||0,side=want.side||1
   const waddle=(want.waddle??(cos(step)*min(1,speed)*.12))*(1-fall)
   pivot.position.set(0,abs(cos(step))*.008*min(2,speed)-.11*mood.sit+.04*fall,0)
   pivot.rotation.set(
    -mood.graze*.18-mood.sit*.12-mood.lunge*.24-flinch*.22,
    0,
    waddle+flinch*.25*side+fall*1.48*side,
    'YXZ'
   )
   bones.head.position.set(
    mood.look*.06,
    max(.15,.62-.20*grazeVal-.09*mood.lunge-.11*mood.sit)*(1-.55*fall),
    -(.21+.10*grazeVal+.11*mood.lunge)
   )
   return true
  }
 }
}
