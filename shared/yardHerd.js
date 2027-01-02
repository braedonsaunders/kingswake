import {partOf} from './holds.js'
import {seeded} from './rules.js'

const {sin,cos,hypot,min,max,abs,PI,atan2,sqrt}=Math
const turn=a=>atan2(sin(a),cos(a))
const clamp=(x,lo,hi)=>x<lo?lo:x>hi?hi:x

// Anyone visibly carrying grain in hand or hauling farm hay/wheat counts as holding feed.
export const holdingFeed=p=>!!p&&(p.tool==='grain'&&!(p.goods&&!(p.goods.grain>0))||p.farm?.carry==='hay'||p.farm?.carry==='wheat')

const speciesInfo={
 byre:{r:.56,walk:.88,trot:1.48},cow:{r:.56,walk:.88,trot:1.48},ox:{r:.6,walk:.82,trot:1.36},
 horse:{r:.58,walk:1.25,trot:2.2},
 pigsty:{r:.36,walk:.72,trot:1.32},pig:{r:.36,walk:.72,trot:1.32},
 sheepfold:{r:.4,walk:.82,trot:1.44},sheep:{r:.4,walk:.82,trot:1.44},
 goat:{r:.36,walk:.88,trot:1.56},
 henHouse:{r:.22,walk:.66,trot:1.22},hen:{r:.22,walk:.66,trot:1.22},
 goose:{r:.26,walk:.7,trot:1.28}
}

export const stockRadius=kind=>speciesInfo[kind].r

// Local pen geometry matching src/holdWorks.js rails(), troughs, shed and pond.
function penLayout(kind,extra){
 const hen=kind==='henHouse',pond=kind==='goose'
 const minX=extra?.minX??-5.87,maxX=extra?.maxX??5.87,minZ=extra?.minZ??-4.8,maxZ=extra?.maxZ??4.8
 const fences=extra?.fences?extra.fences.map(f=>({...f})):[]
 const boxes=extra?.boxes?extra.boxes.map(b=>({...b})):[
  {x:-3.67,z:4.06,hx:1.22,hz:.42},
  {x:3.67,z:4.06,hx:1.22,hz:.42}
 ]
 const circles=extra?.circles?extra.circles.map(c=>({...c})):[{x:-1.64,z:4.16,r:.26}]
 if(!extra?.boxes){
  if(hen){
   boxes.push({x:-2.63,z:-3.37,hx:1.4,hz:1.18})
  }else{
   const hw=2.4
   for(const sx of [-1,1])for(const sz of [-1,1])circles.push({x:-2.63+sx*hw,z:-3.37+sz*1.12,r:.16})
  }
  if(pond)circles.push({x:3,z:-2.34,r:2.05})
 }
 // Add box faces as segment descriptors once so line-of-sight checks allocate nothing.
 const boxSegs=[]
 for(const b of boxes){
  const x0=b.x-b.hx,x1=b.x+b.hx,z0=b.z-b.hz,z1=b.z+b.hz
  boxSegs.push({ax:x0,az:z0,bx:x1,bz:z0},{ax:x1,az:z0,bx:x1,bz:z1},{ax:x1,az:z1,bx:x0,bz:z1},{ax:x0,az:z1,bx:x0,bz:z0})
 }
 return {kind,minX,maxX,minZ,maxZ,fences,boxes,circles,boxSegs,hen,
  shelter:extra?.shelter||{x:-2.63,z:hen?-1.5:-3.35,minX:minX+.7,maxX:maxX-.7,minZ:minZ+.65,maxZ:minZ+3.2}}
}

// Closest point on segment AB to P, written into out={x,z,t,d2}.
function closestOnSeg(px,pz,ax,az,bx,bz,out){
 const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz
 let t=l2>1e-9?((px-ax)*dx+(pz-az)*dz)/l2:0
 if(t<0)t=0;else if(t>1)t=1
 const cx=ax+dx*t,cz=az+dz*t,ex=px-cx,ez=pz-cz
 out.x=cx;out.z=cz;out.t=t;out.d2=ex*ex+ez*ez
 return out
}

const cross2=(ax,az,bx,bz,cx,cz)=>(bx-ax)*(cz-az)-(bz-az)*(cx-ax)

// True if segments AB and CD cross strictly.
export function segsCross(ax,az,bx,bz,cx,cz,dx,dz){
 const d1=cross2(cx,cz,dx,dz,ax,az),d2=cross2(cx,cz,dx,dz,bx,bz)
 const d3=cross2(ax,az,bx,bz,cx,cz),d4=cross2(ax,az,bx,bz,dx,dz)
 return ((d1>0&&d2<0)||(d1<0&&d2>0))&&((d3>0&&d4<0)||(d3<0&&d4>0))
}

const _cp={x:0,z:0,t:0,d2:0}
// Distance squared between two segments AB and CD (0 if intersecting).
function segSegDist2(ax,az,bx,bz,cx,cz,dx,dz){
 if(segsCross(ax,az,bx,bz,cx,cz,dx,dz))return 0
 let best=closestOnSeg(ax,az,cx,cz,dx,dz,_cp).d2
 let d=closestOnSeg(bx,bz,cx,cz,dx,dz,_cp).d2;if(d<best)best=d
 d=closestOnSeg(cx,cz,ax,az,bx,bz,_cp).d2;if(d<best)best=d
 d=closestOnSeg(dx,dz,ax,az,bx,bz,_cp).d2;if(d<best)best=d
 return best
}

// Push (pt.x, pt.z) clear of all fences, boxes, circles and outer rails.
function resolvePoint(layout,pt,r,prevX,prevZ,hasPrev){
 const padF=r+.12,padF2=padF*padF
 const {minX,maxX,minZ,maxZ,fences,boxes,circles}=layout
 const rim=r+.18
 for(let pass=0;pass<2;pass++){
  for(let i=0;i<fences.length;i++){
   const f=fences[i]
   if(hasPrev&&segsCross(prevX,prevZ,pt.x,pt.z,f.ax,f.az,f.bx,f.bz)){
    closestOnSeg(prevX,prevZ,f.ax,f.az,f.bx,f.bz,_cp)
    let nx=prevX-_cp.x,nz=prevZ-_cp.z,len=hypot(nx,nz)
    if(len<1e-6){nx=-(f.bz-f.az);nz=f.bx-f.ax;len=hypot(nx,nz)||1}
    nx/=len;nz/=len
    closestOnSeg(pt.x,pt.z,f.ax,f.az,f.bx,f.bz,_cp)
    pt.x=_cp.x+nx*(padF+.02);pt.z=_cp.z+nz*(padF+.02)
   }else{
    closestOnSeg(pt.x,pt.z,f.ax,f.az,f.bx,f.bz,_cp)
    if(_cp.d2<padF2){
     let nx=pt.x-_cp.x,nz=pt.z-_cp.z,len=sqrt(_cp.d2)
     if(len<1e-6){
      nx=-(f.bz-f.az);nz=f.bx-f.ax;len=hypot(nx,nz)||1
      if(hasPrev&&((prevX-_cp.x)*nx+(prevZ-_cp.z)*nz)<0){nx=-nx;nz=-nz}
     }
     const push=(padF-len)/len
     pt.x+=nx*push;pt.z+=nz*push
    }
   }
  }
  for(let i=0;i<boxes.length;i++){
   const b=boxes[i],hx=b.hx+r+.06,hz=b.hz+r+.06
   const dx=pt.x-b.x,dz=pt.z-b.z
   if(abs(dx)<hx&&abs(dz)<hz){
    const ox=hx-abs(dx),oz=hz-abs(dz)
    if(ox<oz)pt.x=b.x+(dx>=0?hx:-hx)
    else pt.z=b.z+(dz>=0?hz:-hz)
   }
  }
  for(let i=0;i<circles.length;i++){
   const c=circles[i],rr=c.r+r+.06,dx=pt.x-c.x,dz=pt.z-c.z,d2=dx*dx+dz*dz
   if(d2<rr*rr){
    const d=sqrt(d2)||1e-5
    pt.x=c.x+dx/d*rr;pt.z=c.z+dz/d*rr
   }
  }
  pt.x=clamp(pt.x,minX+rim,maxX-rim)
  pt.z=clamp(pt.z,minZ+rim,maxZ-rim)
 }
}

function pointClear(layout,x,z,r){
 const rim=r+.18
 if(x<layout.minX+rim||x>layout.maxX-rim||z<layout.minZ+rim||z>layout.maxZ-rim)return false
 const pad2=(r+.1)*(r+.1)
 for(let i=0;i<layout.fences.length;i++){
  const f=layout.fences[i]
  if(closestOnSeg(x,z,f.ax,f.az,f.bx,f.bz,_cp).d2<pad2)return false
 }
 for(let i=0;i<layout.boxes.length;i++){
  const b=layout.boxes[i]
  if(abs(x-b.x)<b.hx+r+.04&&abs(z-b.z)<b.hz+r+.04)return false
 }
 for(let i=0;i<layout.circles.length;i++){
  const c=layout.circles[i],rr=c.r+r+.04
  if((x-c.x)*(x-c.x)+(z-c.z)*(z-c.z)<rr*rr)return false
 }
 return true
}

const _pt={x:0,z:0}
function pickSpot(layout,rnd,r,x0,x1,z0,z1){
 for(let tries=0;tries<24;tries++){
  const x=x0+rnd()*(x1-x0),z=z0+rnd()*(z1-z0)
  if(pointClear(layout,x,z,r)){_pt.x=x;_pt.z=z;return _pt}
 }
 _pt.x=(x0+x1)*.5;_pt.z=(z0+z1)*.5
 resolvePoint(layout,_pt,r,0,0,false)
 return _pt
}

function assignBeds(herd){
 const {layout,animals}=herd,n=animals.length
 if(!n)return
 const sh=layout.shelter,r=animals[0].r
 // Pack sleeping spots neatly under the shed first, spilling along the sheltered back wall for large herds.
 const step=max(r*2.25,.62)
 const cols=max(1,Math.floor((sh.maxX-sh.minX)/step))
 let placed=0
 for(let row=0;row<12&&placed<n;row++){
  const z=sh.minZ+r+.22+row*step
  if(z>layout.maxZ-r-.6)break
  for(let col=0;col<cols&&placed<n;col++){
   const x=sh.minX+r+.18+((col+.5)/cols)*(sh.maxX-sh.minX-r*2-.36)
   if(!pointClear(layout,x,z,r))continue
   const a=animals[placed++]
   a.bedX=x;a.bedZ=z;a.bedYaw=(a.seed-.5)*1.2
  }
 }
 const rnd=seeded(herd.seed+913)
 while(placed<n){
  const a=animals[placed++],p=pickSpot(layout,rnd,a.r,layout.minX+.6,layout.maxX-.6,layout.minZ+.6,layout.maxZ-.6)
  a.bedX=p.x;a.bedZ=p.z;a.bedYaw=(a.seed-.5)*PI
 }
}

export function createYardHerd(kind,n=0,seed=1,extra){
 const layout=penLayout(kind,extra)
 const info=speciesInfo[kind]||speciesInfo.sheep
 const herd={kind,seed:Math.round(seed)||1,layout,info,animals:[],rnd:seeded(Math.round(seed)||1),
  sync(count){
   while(herd.animals.length>count)herd.animals.pop()
   const added=herd.animals.length<count
   while(herd.animals.length<count){
    const i=herd.animals.length,s=herd.rnd()
    const p=pickSpot(layout,herd.rnd,info.r,layout.minX+.6,layout.maxX-.6,layout.minZ+.6,layout.maxZ-.6)
    const g=pickSpot(layout,herd.rnd,info.r,layout.minX+.6,layout.maxX-.6,layout.minZ+.6,layout.maxZ-.6)
    herd.animals.push({
     i,seed:s,x:p.x,z:p.z,vx:0,vz:0,yaw:s*PI*2-PI,speed:0,
     goalX:g.x,goalZ:g.z,bedX:p.x,bedZ:p.z,bedYaw:0,
     timer:2+s*11,mode:'roam',sit:0,sleep:0,graze:0,look:0,up:0,
     detourSide:0,nightWait:0,r:info.r,walk:info.walk,trot:info.trot
    })
   }
   if(added)assignBeds(herd)
  }
 }
 herd.sync(n)
 return herd
}

const _wp={x:0,z:0}
// Choose a detour waypoint if a fence segment, trough/coop box or circle blocks (x,z)->(gx,gz).
function routeAround(layout,a,gx,gz,out){
 out.x=gx;out.z=gz
 const r=a.r,clear=r+.48,blockR=r+.16,blockR2=blockR*blockR
 const {fences,boxes,circles,minX,maxX,minZ,maxZ}=layout
 const rim=r+.22

 // 1. Interior fence segments — walk round the closer reachable end with side hysteresis.
 let hitF=null,bestD=1e9
 for(let i=0;i<fences.length;i++){
  const f=fences[i]
  if(segSegDist2(a.x,a.z,gx,gz,f.ax,f.az,f.bx,f.bz)<blockR2){
   const d=closestOnSeg(a.x,a.z,f.ax,f.az,f.bx,f.bz,_cp).d2
   if(d<bestD){bestD=d;hitF=f}
  }
 }
 if(hitF){
  const dx=hitF.bx-hitF.ax,dz=hitF.bz-hitF.az,len=hypot(dx,dz)||1
  const ux=dx/len,uz=dz/len
  // Normal pointing toward the goal side of the fence (stable as the animal crosses the line).
  let nx=-uz,nz=ux
  if((gx-hitF.ax)*nx+(gz-hitF.az)*nz<0){nx=-nx;nz=-nz}
  const exA=hitF.ax-ux*clear,ezA=hitF.az-uz*clear
  const exB=hitF.bx+ux*clear,ezB=hitF.bz+uz*clear
  const okA=exA>minX+rim&&exA<maxX-rim&&ezA>minZ+rim&&ezA<maxZ-rim&&pointClear(layout,exA,ezA,r*.85)
  const okB=exB>minX+rim&&exB<maxX-rim&&ezB>minZ+rim&&ezB<maxZ-rim&&pointClear(layout,exB,ezB,r*.85)
  let scoreA=okA?hypot(a.x-exA,a.z-ezA)+hypot(gx-exA,gz-ezA):1e9
  let scoreB=okB?hypot(a.x-exB,a.z-ezB)+hypot(gx-exB,gz-ezB):1e9
  if(a.detourSide<0)scoreA-=.65
  else if(a.detourSide>0)scoreB-=.65
  if(scoreA<1e8||scoreB<1e8){
   const useA=scoreA<=scoreB
   a.detourSide=useA?-1:1
   const tx=useA?exA:exB,tz=useA?ezA:ezB
   // Once past the rail end, swing onto the goal side so rounding a fence never stalls.
   const past=useA?(a.x-hitF.ax)*ux+(a.z-hitF.az)*uz<-.05:(a.x-hitF.bx)*ux+(a.z-hitF.bz)*uz>.05
   const bias=past?clear*.85:-r*.35
   out.x=clamp(tx+nx*bias,minX+rim,maxX-rim)
   out.z=clamp(tz+nz*bias,minZ+rim,maxZ-rim)
   return true
  }
 }

 // 2. Box obstacles (troughs, hen coop) — walk monotonically around the shorter perimeter side.
 const hitsBox=(px,pz,qx,qz,cx,cz,hx,hz)=>{
  const x0=cx-hx,x1=cx+hx,z0=cz-hz,z1=cz+hz
  return segsCross(px,pz,qx,qz,x0,z0,x1,z0)||segsCross(px,pz,qx,qz,x1,z0,x1,z1)||
   segsCross(px,pz,qx,qz,x1,z1,x0,z1)||segsCross(px,pz,qx,qz,x0,z1,x0,z0)
 }
 for(let i=0;i<boxes.length;i++){
  const b=boxes[i],hx=b.hx+r+.04,hz=b.hz+r+.04
  if(!hitsBox(a.x,a.z,gx,gz,b.x,b.z,hx,hz))continue
  const cx=b.hx+r+.34,cz=b.hz+r+.34
  // Four corners in cyclic order: 0=(-,-), 1=(+,-), 2=(+,+), 3=(-,+)
  const cX0=b.x-cx,cZ0=b.z-cz,cX1=b.x+cx,cZ1=b.z-cz,cX2=b.x+cx,cZ2=b.z+cz,cX3=b.x-cx,cZ3=b.z+cz
  const xAt=k=>k===0||k===3?cX0:cX1,zAt=k=>k===0||k===1?cZ0:cZ2
  let best=1e9,bx=gx,bz=gz
  for(let k=0;k<4;k++){
   const wx=xAt(k),wz=zAt(k)
   if(wx<minX+rim||wx>maxX-rim||wz<minZ+rim||wz>maxZ-rim)continue
   if(hitsBox(a.x,a.z,wx,wz,b.x,b.z,b.hx+r+.02,b.hz+r+.02))continue
   const da=hypot(a.x-wx,a.z-wz)
   if(!hitsBox(wx,wz,gx,gz,b.x,b.z,b.hx+r+.02,b.hz+r+.02)){
    const sc=da+hypot(gx-wx,gz-wz)
    if(sc<best){best=sc;bx=wx;bz=wz}
   }else{
    // Need to step to an adjacent corner to clear the far side of the box.
    for(let dir=-1;dir<=1;dir+=2){
     const k2=(k+dir+4)&3,w2x=xAt(k2),w2z=zAt(k2)
     if(w2x<minX+rim||w2x>maxX-rim||w2z<minZ+rim||w2z>maxZ-rim)continue
     const sc=da+hypot(w2x-wx,w2z-wz)+hypot(gx-w2x,gz-w2z)
     if(sc<best){
      best=sc
      // Already at corner k? Advance immediately to corner k2 so we never stall at k.
      if(da<r+.35){bx=w2x;bz=w2z}else{bx=wx;bz=wz}
     }
    }
   }
  }
  if(best<1e8){out.x=bx;out.z=bz;return true}
 }

 // 3. Circle obstacles (pond, shed posts) — tangent pass on the nearer side.
 for(let i=0;i<circles.length;i++){
  const c=circles[i],rr=c.r+r+.15
  closestOnSeg(c.x,c.z,a.x,a.z,gx,gz,_cp)
  if(_cp.t>0&&_cp.t<1&&_cp.d2<rr*rr){
   const dx=gx-a.x,dz=gz-a.z,len=hypot(dx,dz)||1
   const side=cross2(a.x,a.z,gx,gz,c.x,c.z)>=0?-1:1
   const nx=-dz/len*side,nz=dx/len*side
   out.x=clamp(c.x+nx*(c.r+clear),minX+rim,maxX-rim)
   out.z=clamp(c.z+nz*(c.r+clear),minZ+rim,maxZ-rim)
   return true
  }
 }
 a.detourSide=0
 return false
}

// Compute a feed-gathering target spot for animal i given local feeder (fx, fz).
function feedSpot(layout,a,i,n,fx,fz,out){
 const rim=a.r+.28,minX=layout.minX+rim,maxX=layout.maxX-rim,minZ=layout.minZ+rim,maxZ=layout.maxZ-rim
 const outside=fx<minX||fx>maxX||fz<minZ||fz>maxZ
 if(outside){
  const cx=clamp(fx,minX,maxX),cz=clamp(fz,minZ,maxZ)
  const onZ=abs(fz-cz)>=abs(fx-cx)
  const span=onZ?maxX-minX:maxZ-minZ
  const step=max(a.r*2.2,.6)
  const perRow=max(1,Math.floor(span/step))
  const row=Math.floor(i/perRow),col=i%perRow
  const inRow=min(perRow,n-row*perRow)
  const slot=(col-(inRow-1)*.5)*min(step,span/max(inRow,1))
  if(onZ){
   out.x=clamp(cx+slot,minX,maxX)
   out.z=clamp(cz+(fz>cz?-1:1)*row*a.r*1.9,minZ,maxZ)
  }else{
   out.x=clamp(cx+(fx>cx?-1:1)*row*a.r*1.9,minX,maxX)
   out.z=clamp(cz+slot,minZ,maxZ)
  }
 }else{
  const ring=Math.floor(i/8),ang=(i%8)*PI/4+(ring*.4)+(a.seed-.5)*.2
  const rad=1.35+a.r+ring*(a.r*2.2)
  out.x=clamp(fx+cos(ang)*rad,minX,maxX)
  out.z=clamp(fz+sin(ang)*rad,minZ,maxZ)
 }
 resolvePoint(layout,out,a.r,0,0,false)
}

const _goal={x:0,z:0}
// The same personal space applies on either side of a gate.
export function separation(a,o,scale=1){
 const dx=a.x-o.x,dz=a.z-o.z,space=(a.r+o.r+.14)*scale,d2=dx*dx+dz*dz
 if(d2>=space*space||d2<=1e-8)return 0
 const d=sqrt(d2)
 return (space-d)/(space*d)
}
// Step every animal in the yard by dt seconds. Zero heap allocations per frame.
export function stepYardHerd(herd,dt,t,opts={}){
 const {animals,layout,rnd}=herd,n=animals.length
 if(!n||!(dt>0))return
 const step=min(dt,.15)
 const isNight=opts.night!==undefined?!!opts.night:partOf(t)==='night'
 const feeder=!isNight&&opts.feeder?opts.feeder:null
 const watch=opts.watch||null
 const {fences,circles,minX,maxX,minZ,maxZ}=layout
 const easeSit=1-Math.exp(-step*2.6),easeLook=1-Math.exp(-step*5),easeVel=1-Math.exp(-step*6.5)

 for(let i=0;i<n;i++){
  const a=animals[i],r=a.r
  let wantSpeed=0,gx=a.x,gz=a.z,wantSit=0,wantSleep=0,wantGraze=0,wantLook=0,wantUp=0

  if(isNight||opts.shelter){
   // On a frozen day they stand in the lee. A keeper or a handful
   // of grain still draws them forward, and at night they sleep.
   a.mode='sleep'
   gx=a.bedX;gz=a.bedZ
   const db=hypot(gx-a.x,gz-a.z)
   const settled=db<=.48||a.sleep>.5||(db<2.2&&a.nightWait>2.2)||a.nightWait>12
   if(!settled){
    wantSpeed=a.walk*.92
    a.nightWait+=a.speed<a.walk*.45?step:step*.45
   }else{
    wantSit=isNight||opts.chilly?1:0;wantSleep=isNight?1:0
    if(!isNight&&!opts.chilly)wantGraze=.45+.3*sin(t+a.seed*5)
    a.yaw=turn(a.yaw+turn(a.bedYaw-a.yaw)*easeSit)
   }
  }else if(feeder){
   a.nightWait=0
   a.mode='feed'
   feedSpot(layout,a,i,n,feeder.x,feeder.z,_goal)
   gx=_goal.x;gz=_goal.z
   const df=hypot(gx-a.x,gz-a.z)
   if(df>.42){
    wantSpeed=df>1.6?a.trot:a.walk*(.55+.45*df/1.6)
   }
   const ang=atan2(feeder.x-a.x,a.z-feeder.z)
   if(df<=.42)a.yaw=turn(a.yaw+turn(ang-a.yaw)*easeLook)
   wantLook=clamp(turn(ang-a.yaw),-1,1)
   if(opts.peck&&df<=.42)wantGraze=1
   else wantUp=.36
  }else{
   a.nightWait=0
   if(a.mode==='sleep'||a.mode==='feed'){a.mode='roam';a.timer=.5+a.seed*3}
   a.timer-=step
   const dg=hypot(a.goalX-a.x,a.goalZ-a.z)
   if(a.mode==='roam'){
    if(dg<.42||a.timer<=0){
     a.mode=rnd()<.22?'rest':'graze'
     a.timer=5+rnd()*9
    }else{
     gx=a.goalX;gz=a.goalZ;wantSpeed=a.walk
    }
   }else{
    if(a.timer<=0){
     const p=pickSpot(layout,rnd,r,minX+.55,maxX-.55,minZ+.55,maxZ-.55)
     a.goalX=p.x;a.goalZ=p.z;a.mode='roam';a.timer=7+rnd()*10
    }else if(a.mode==='rest'){
     wantSit=1
    }else{
     wantGraze=.85+.15*sin(t*1.52+a.seed*9)
    }
   }
   if(watch){
    const wd=hypot(watch.x-a.x,watch.z-a.z)
    if(wd<5.8){
     const ang=atan2(watch.x-a.x,a.z-watch.z),diff=turn(ang-a.yaw)
     if(abs(diff)<1.8){wantLook=clamp(diff,-1,1);wantUp=.22;wantGraze=0}
    }
   }
  }

  if(opts.chilly)wantSpeed*=.72
  let desVx=0,desVz=0
  if(wantSpeed>0){
   routeAround(layout,a,gx,gz,_wp)
   const dx=_wp.x-a.x,dz=_wp.z-a.z,dist=hypot(dx,dz)
   if(dist>1e-4){desVx=dx/dist*wantSpeed;desVz=dz/dist*wantSpeed}
   // Gentle repulsion from nearby fences and posts so turns round corners feel fluid.
   const nearF=r+.42,nearF2=nearF*nearF
   for(let j=0;j<fences.length;j++){
    const f=fences[j]
    closestOnSeg(a.x,a.z,f.ax,f.az,f.bx,f.bz,_cp)
    if(_cp.d2<nearF2&&_cp.d2>1e-8){
     const d=sqrt(_cp.d2),push=(1-d/nearF)*wantSpeed*.9
     desVx+=(a.x-_cp.x)/d*push;desVz+=(a.z-_cp.z)/d*push
    }
   }
   for(let j=0;j<circles.length;j++){
    const c=circles[j],rr=c.r+r+.35,cx=a.x-c.x,cz=a.z-c.z,d2=cx*cx+cz*cz
    if(d2<rr*rr&&d2>1e-8){
     const d=sqrt(d2),push=(1-d/rr)*wantSpeed*.85
     desVx+=cx/d*push;desVz+=cz/d*push
    }
   }
  }

  // Pairwise animal separation — keeps a 30-animal yard lively without stacking.
  const sepScale=wantSleep>.5?.55:1
  for(let j=0;j<n;j++){
   if(j===i)continue
   const o=animals[j],push=separation(a,o,sepScale)*(wantSleep>.5?.35:1.15)
   desVx+=(a.x-o.x)*push;desVz+=(a.z-o.z)*push
  }

  // Clamp velocity, integrate and enforce hard fence/obstacle non-penetration.
  const maxV=max(wantSpeed,a.trot)
  const dv=hypot(desVx,desVz)
  if(dv>maxV&&dv>1e-5){desVx=desVx/dv*maxV;desVz=desVz/dv*maxV}
  if(wantSleep>.5&&wantSpeed===0){a.vx*=1-easeVel;a.vz*=1-easeVel}
  else{a.vx+=(desVx-a.vx)*easeVel;a.vz+=(desVz-a.vz)*easeVel}

  const prevX=a.x,prevZ=a.z
  a.x+=a.vx*step;a.z+=a.vz*step
  _pt.x=a.x;_pt.z=a.z
  resolvePoint(layout,_pt,r,prevX,prevZ,true)
  a.x=_pt.x;a.z=_pt.z

  const moved=hypot(a.x-prevX,a.z-prevZ)
  a.speed=step>1e-5?moved/step:0
  if(a.speed>.08){
   const moveYaw=atan2(a.x-prevX,prevZ-a.z)
   a.yaw=turn(a.yaw+turn(moveYaw-a.yaw)*min(1,step*6.5))
  }
  a.sit+=(wantSit-a.sit)*easeSit
  a.sleep+=(wantSleep-a.sleep)*easeSit
  a.graze+=(wantGraze-a.graze)*easeSit
  a.look+=(wantLook-a.look)*easeLook
  a.up+=(wantUp-a.up)*easeLook
 }
}
