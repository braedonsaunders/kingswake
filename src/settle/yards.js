// Automatic house yards: terrain-hugging split-rail/paling fences or real
// instanced foliage hedges (cedar, lilac, currant, wild rose), stacked split
// woodpile with skids and chopping block, board-and-batten privy, raised
// kitchen garden with seasonal crops and climbing bean vines, fluttering
// laundry line, real multi-stem shrubs, stepping stones, and yard tools.
import {from} from '../../shared/plan.js'
import {sides} from '../portsMason.js'
import {hash} from '../timbers.js'
import {log,peeled,grey} from '../backwoods.js'
import {has} from '../props.js'
import {addYardHedgeSegment,addYardShrubInstance,addYardGardenProp} from './yardFoliage.js'

const {PI,min,max,abs,hypot,atan2,round,floor,sin,cos}=Math
const PALE_COLS=[0xe4dccb,0xd8ceba,0xe9e2d2,0xd0c4ae]
const WOOD_PALES=[0x948470,0x877864,0x9e8e78,0x7d705d]
const FIREWOOD_BARK=[0x6a5c4c,0x5d5043,0x756654,0x635547]
const FIREWOOD_SPLIT=[0xc2a57c,0xb89a72,0xcab088,0xae9068]
const FIREWOOD_ENDS=[0xd9bc8e,0xcfae80,0xe0c69a,0xc5a375]
const WASH_COLS=[0xf0e8d6,0x7c97a6,0xd9bfa0,0xb35d4c,0xebe3d0]

const yardSeed=b=>Array.from(String(b.id||b.type)).reduce((n,c)=>(n*31+c.charCodeAt(0))%65521,b.seed||13)

function drawFenceRun(kit,o,x0,z0,x1,z1,style,paleCols,seed,baseY,gateEnd=null,hedgeSpecies='cedar'){
 const {b,ground,site}=kit
 const p0=from(o,x0,z0),p1=from(o,x1,z1)
 const dx=p1.x-p0.x,dz=p1.z-p0.z,L=hypot(dx,dz)
 if(L<.85)return
 const ang=atan2(dx,dz)
 const sampleY=u=>{
  const wx=p0.x+dx*u,wz=p0.z+dz*u,gy=ground(wx,wz)
  if(gy+site.y<.35||abs(gy-baseY)>3.4)return null
  return gy
 }
 if(style==='hedge'){
  const segs=max(1,round(L/1.05)),step=L/segs
  for(let i=0;i<segs;i++){
   const um=(i+.5)/segs,gy=sampleY(um)
   if(gy===null)continue
   const wx=p0.x+dx*um,wz=p0.z+dz*um
   const atGate=(gateEnd==='start'&&i===0)||(gateEnd==='end'&&i===segs-1)
   addYardHedgeSegment(kit,{
    x:wx,y:gy,z:wz,ang,len:step,
    wScale:.94+hash(seed+i,11)*.20,
    hScale:.90+hash(seed+i,7)*.22,
    species:hedgeSpecies||'cedar',
    seed:seed*13+i,
    atGate
   })
  }
  return
 }
 const f=b.at(p0.x,0,p0.z,ang)
 const spanLen=style==='pale'?2.15:2.45
 const spans=max(1,round(L/spanLen)),step=L/spans
 const ys=[]
 for(let i=0;i<=spans;i++)ys.push(sampleY(i/spans))
 for(let i=0;i<=spans;i++){
  const gy=ys[i]
  if(gy===null)continue
  const sz=i*step,isGate=(gateEnd==='start'&&i===0)||(gateEnd==='end'&&i===spans)
  if(style==='pale'){
   const ph=isGate?1.18:1.0
   const col=paleCols[i%paleCols.length]
   f.box('oak',col,0,gy-.22,sz,isGate?.12:.09,ph+.22,isGate?.12:.09,.82)
   if(isGate){
    f.box('oak',paleCols[0],0,gy+ph,sz,.17,.045,.17,.92)
    f.box('oak',paleCols[2],0,gy+ph+.045,sz,.11,.035,.11,.96)
   }
  }else{
   const ph=(isGate?1.24:1.06)+(hash(seed+i,5)-.5)*.08
   log(f,[0,gy-.2,sz],[0,gy+ph,sz],isGate?.064:.052,{tint:grey[(seed+i)%4],sides:5})
  }
 }
 for(let i=0;i<spans;i++){
  const y0=ys[i],y1=ys[i+1]
  if(y0===null||y1===null)continue
  const zA=i*step,zB=(i+1)*step
  if(style==='pale'){
   for(const ry of [.26,.76])f.beam('oak',paleCols[1],[0,y0+ry,zA],[0,y1+ry,zB],.052,.038)
   const count=max(3,round(step/.22))
   for(let k=1;k<count;k++){
    const u=k/count,pz=zA+step*u+(hash(seed+i*19+k,7)-.5)*.014
    const py=y0+(y1-y0)*u
    const ph=.84+hash(seed+i*17+k,3)*.11
    const col=paleCols[(i+k)%paleCols.length]
    const pw=.098+(hash(seed+i*23+k,5)-.5)*.012
    f.box('oak',col,.04,py+.08,pz,.024,ph,pw,.85)
    // Pointed picket tip so palings read as hand-sawn boards rather than flat blocks
    f.box('oak',col,.04,py+.08+ph,pz,.022,.055,pw*.52,.92)
   }
  }else{
   // Hand-split cedar rails with natural post overhang and slight vertical irregularity
   for(const [ri,ry] of [.34,.70,1.02].entries()){
    const j0=(hash(seed+i*11+ri,3)-.5)*.05,j1=(hash(seed+i*13+ri,9)-.5)*.05
    const ovA=i===0?-.05:-.09,ovB=i===spans-1?.05:.09
    log(f,[0,y0+ry+j0,zA+ovA],[0,y1+ry+j1,zB+ovB],.034+hash(seed+i*7+ri,2)*.008,{tint:grey[(seed+i+ri)%4],sides:5})
   }
  }
 }
}

function drawWoodpile(kit,o,wp,seed,baseY){
 const {b,ground,site}=kit
 const p=from(o,wp.x,wp.z),gy=ground(p.x,p.z)
 if(gy+site.y<.35||abs(gy-baseY)>3.2)return
 const m=b.at(p.x,gy,p.z,o.a+PI/2)
 const L=1.88,rows=5
 // Ground sleepers keep bottom cordwood out of damp earth
 for(const gz of [-.20,.20])log(m,[-L/2-.04,.02,gz],[L/2+.04,.02,gz],.042,{tint:grey[1],sides:5})
 // End crib stakes with slight outward splay
 for(const f of sides)for(const g of [-.22,.22]){
  log(m,[f*(L/2+.05),-.14,g],[f*(L/2+.09),.98,g],.038,{tint:grey[(seed+round(g*5+5))%4],sides:5})
 }
 // Irregular courses of mixed bark-on rounds and split billets
 for(let j=0;j<rows;j++){
  const ry=.09+j*.145,cols=6-(j%2)
  for(let i=0;i<cols;i++){
   const k=seed+j*17+i*7
   const jitter=(hash(k,3)-.5)*.05
   const lx=-L/2+.16+i*(L-.32)/max(1,cols-1)+(j%2?.07:0)+jitter
   const r=.054+hash(k,5)*.024
   const halfLen=.27+hash(k,11)*.06
   const zOff=(hash(k,13)-.5)*.05
   const split=hash(k,17)<.42
   const bodyCol=split?FIREWOOD_SPLIT[k%4]:FIREWOOD_BARK[k%4]
   const endCol=FIREWOOD_ENDS[(k+1)%4]
   log(m,[lx,ry+(hash(k,19)-.5)*.018,-halfLen+zOff],[lx,ry+(hash(k,23)-.5)*.018,halfLen+zOff],r,{tint:bodyCol,end:endCol,sides:split?4:6})
  }
 }
 // Stray split billets beside the chopping block
 log(m,[L/2+.36,.04,-.24],[L/2+.74,.05,.04],.048,{tint:FIREWOOD_SPLIT[seed%4],end:FIREWOOD_ENDS[0],sides:4})
 log(m,[L/2+.28,.04,.38],[L/2+.66,.04,.22],.044,{tint:FIREWOOD_BARK[(seed+1)%4],end:FIREWOOD_ENDS[2],sides:5})
 if(has('stump'))m.put('stump',L/2+.58,0,.18,.3,.78)
 else log(m,[L/2+.58,-.08,.18],[L/2+.58,.46,.18],.20,{tint:FIREWOOD_BARK[0],end:FIREWOOD_ENDS[0],sides:8})
 const blade=has('hatchet')?'hatchet':has('axe')?'axe':null
 if(blade)m.put(blade,L/2+.58,.46,.18,.5,.9,null,.32)
}

function drawPrivy(kit,o,pr,seed,baseY){
 const {b,ground,site}=kit
 const p=from(o,pr.x,pr.z),gy=ground(p.x,p.z)
 if(gy+site.y<.35||abs(gy-baseY)>3.2)return
 const m=b.at(p.x,gy,p.z,o.a+(pr.a||0))
 const W=1.14,D=1.14,H=2.12,X=W/2,Z=D/2
 const wallCol=grey[seed%4],trimCol=grey[(seed+2)%4],roofCol=0x5e544a
 // Footing skirt down -0.35m so nothing floats on yard slopes
 m.box('rock',0x8a8275,0,-.35,0,W+.12,.45,D+.12,.82)
 // Board-and-batten shell
 m.box('oak',wallCol,0,.08,0,W,H-.08,D,.85)
 for(const fx of [-.38,0,.38]){
  m.box('oak',trimCol,fx,.08,-Z-.015,.045,H-.14,.02,.76)
 }
 for(const fz of [-.36,0,.36]){
  for(const s of sides)m.box('oak',trimCol,s*(X+.015),.08,fz,.02,H-.14,.045,.76)
 }
 // Recessed front door, latch bar & carved vent diamond
 m.box('oak',0x584431,0,.12,Z+.015,.72,1.76,.04,.82)
 m.box('oak',trimCol,-.38,.12,Z+.03,.06,1.82,.04,.88)
 m.box('oak',trimCol,.38,.12,Z+.03,.06,1.82,.04,.88)
 m.box('oak',trimCol,0,1.88,Z+.03,.82,.06,.04,.88)
 m.box('oak',0x3c2e22,0,1.56,Z+.04,.15,.15,.02,.6)
 m.box('oak',0x423d38,.25,.98,Z+.045,.12,.03,.03,.7)
 // Sloped shed roof (slate -> catches snow)
 const oh=.2
 m.face('slate',roofCol,[-X-oh,H+.26,Z+oh],[X+oh,H+.26,Z+oh],[X+oh,H-.04,-Z-oh],[-X-oh,H-.04,-Z-oh],.88)
 m.box('oak',trimCol,0,H+.18,Z+oh-.04,W+oh*2,.08,.06,.86)
}

function drawGarden(kit,o,gd,seed,baseY){
 const {b,ground,site}=kit
 const p=from(o,gd.x,gd.z),gy=ground(p.x,p.z)
 if(gy+site.y<.35||abs(gy-baseY)>3.2)return
 const m=b.at(p.x,gy,p.z,o.a)
 const W=gd.w,D=gd.d
 // Raised weathered timber edging + dark tilled soil with furrowed rows (catches snow in winter)
 for(const [x,z,w,d] of [[0,D/2,W,.14],[0,-D/2,W,.14],[W/2,0,.14,D],[-W/2,0,.14,D]]){
  m.box('oak',grey[(seed+1)%4],x,-.22,z,w,.46,d,.84)
 }
 m.box('rock',0x3d2e22,0,-.12,0,W-.14,.30,D-.14,.72)
 const rows=D>2.1?3:2,cols=max(2,min(5,floor(W/.62)))
 for(let r=0;r<rows;r++){
  const rz=-D*.30+(rows>1?r/(rows-1)*D*.56:0)
  // Low tilled earth ridge along each row (visible in winter when summer greens die back)
  m.box('rock',0x35271c,0,.15,rz,W-.32,.07,.24,.76)
  for(let c=0;c<cols;c++){
   const gx=-W*.34+(cols>1?c/(cols-1)*W*.68:0)+(hash(seed+r*11+c,3)-.5)*.08
   const gp=from({x:p.x,z:p.z,a:o.a},gx,rz)
   const sc=.86+hash(seed+r*7+c,5)*.32
   addYardGardenProp(kit,'gardenCrop',{
    x:gp.x,y:gy+.20,z:gp.z,ang:o.a+hash(seed+r*13+c,7)*PI*2,
    sx:sc,sy:sc*(.90+hash(seed+r*5+c,9)*.25),sz:sc,
    hex:(r+c)%2?0xebf2df:0xdfead0
   })
  }
 }
 // Real alpha-cutout marigold, nasturtium & daisy border along front rim (seasonal)
 for(let i=0;i<cols;i++){
  const fx=-W*.34+(cols>1?i/(cols-1)*W*.68:0)+(hash(seed+i,11)-.5)*.06
  const fp=from({x:p.x,z:p.z,a:o.a},fx,D*.36)
  const sc=.88+hash(seed+i,13)*.26
  addYardGardenProp(kit,'gardenBorder',{
   x:fp.x,y:gy+.19,z:fp.z,ang:o.a+hash(seed+i,17)*PI*2,
   sx:sc,sy:sc,sz:sc,hex:0xffffff
  })
 }
 // Bean poles along back edge with real spiraling seasonal climbing vines (zero green cubes)
 for(let i=0;i<2;i++){
  const bx=-W*.24+i*W*.48,bz=-D*.30
  log(m,[bx-.20,.10,bz-.14],[bx,1.58,bz],.026,{tint:peeled[1],sides:5})
  log(m,[bx+.20,.10,bz-.14],[bx,1.58,bz],.026,{tint:peeled[2],sides:5})
  log(m,[bx,.10,bz+.18],[bx,1.58,bz],.026,{tint:peeled[0],sides:5})
  const vp=from({x:p.x,z:p.z,a:o.a},bx,bz)
  addYardGardenProp(kit,'beanVine',{
   x:vp.x,y:gy+.06,z:vp.z,ang:o.a+i*2.1+hash(seed+i,19),
   sx:1,sy:.96+hash(seed+i,21)*.12,sz:1,hex:0xeaf2de
  })
 }
 if(has('cabbage'))m.put('cabbage',-W*.28,.2,D*.26,.3,1.05)
 if(has('pumpkin')&&seed%2===0)m.put('pumpkin',W*.28,.2,D*.24,.7,.95)
 else if(has('herbs'))m.put('herbs',W*.26,.2,D*.26,.5,1.05)
 if(has('spade'))m.put('spade',W/2+.22,0,D*.2,.4,.95,null,.18)
}

function drawShrub(kit,o,sh,seed,baseY){
 const {ground,site}=kit
 const p=from(o,sh.x,sh.z),gy=ground(p.x,p.z)
 if(gy+site.y<.35||abs(gy-baseY)>3.2)return
 addYardShrubInstance(kit,{
  x:p.x,y:gy,z:p.z,ang:o.a,
  r:sh.r||.75,
  species:sh.species||'lilac',
  seed
 })
}

function drawSteppingWalk(kit,o,zStart,zEnd,seed,baseY){
 const {b,ground,site}=kit
 const L=zEnd-zStart
 if(L<.9)return
 const count=min(6,max(2,round(L/.78)))
 for(let i=0;i<count;i++){
  const lz=zStart+(i+.5)*L/count,lx=(hash(seed+i,9)-.5)*.18
  const p=from(o,lx,lz),gy=ground(p.x,p.z)
  if(gy+site.y<.35||abs(gy-baseY)>3.0)continue
  b.at(p.x,gy,p.z,o.a+(hash(seed+i,11)-.5)*.35).box('rock',i%2?0x9c9486:0x8e8679,0,-.04,0,.78+hash(seed+i,3)*.18,.08,.48+hash(seed+i,5)*.1,.88)
 }
}

function drawWashing(kit,o,w,seed,baseY){
 const {b,ground,site}=kit
 const p0=from(o,w.x0,w.z0),p1=from(o,w.x1,w.z1)
 const y0=ground(p0.x,p0.z),y1=ground(p1.x,p1.z)
 if(y0+site.y<.35||y1+site.y<.35||abs(y0-baseY)>3.2||abs(y1-baseY)>3.2)return
 const dx=p1.x-p0.x,dz=p1.z-p0.z,L=hypot(dx,dz)
 if(L<1.8)return
 const ang=atan2(dx,dz),H=2.05
 const f=b.at(p0.x,0,p0.z,ang)
 log(f,[0,y0-.16,0],[0,y0+H,0],.048,{tint:grey[1],sides:5})
 log(f,[0,y1-.16,L],[0,y1+H,L],.048,{tint:grey[2],sides:5})
 const pts=[]
 for(let i=0;i<=6;i++){
  const u=i/6,ly=y0+(y1-y0)*u+H-.24*4*u*(1-u)
  pts.push([0,ly,u*L])
 }
 f.cord(pts,.011,0x7a684e,4)
 const pieces=min(4,max(3,floor(L/.75)))
 for(let i=0;i<pieces;i++){
  const u=(i+.5)/pieces,z=u*L,top=y0+(y1-y0)*u+H-.24*4*u*(1-u)-.02
  const pw=.46+.1*(i%2),ph=.68+.16*((i+1)%2),col=WASH_COLS[(seed+i)%WASH_COLS.length]
  f.face('washing',col,[0,top-ph,z-pw/2],[0,top-ph,z+pw/2],[0,top,z+pw/2],[0,top,z-pw/2],.95,[0,1,1,1,1,0,0,0])
  f.face('washing',col,[0,top-ph,z+pw/2],[0,top-ph,z-pw/2],[0,top,z-pw/2],[0,top,z+pw/2],.82,[1,1,0,1,0,0,1,0])
 }
}

// Draw one building's automatic yard into kit.b and kit._yardFoliage.
export function drawYard(kit,bldg,y){
 const yard=bldg._yard
 if(!yard)return
 const {b,ground,site}=kit,a=bldg.a||0,o={x:bldg.x,z:bldg.z,a},seed=yardSeed(bldg)
 const paleCols=(bldg.type==='house'||bldg.type==='inn'||bldg.type==='store'||bldg.type==='school')&&seed%3!==0?PALE_COLS:WOOD_PALES
 const {x0,x1,z0,z1,sides:sd,style,gateW,hedgeSpecies}=yard
 if(sd.back)drawFenceRun(kit,o,x0,z0,x1,z0,style,paleCols,seed+1,y,null,hedgeSpecies)
 if(sd.left)drawFenceRun(kit,o,x0,z0,x0,z1,style,paleCols,seed+2,y,null,hedgeSpecies)
 if(sd.right)drawFenceRun(kit,o,x1,z0,x1,z1,style,paleCols,seed+3,y,null,hedgeSpecies)
 if(sd.front){
  const gHalf=gateW/2
  if(-gHalf-x0>1.05)drawFenceRun(kit,o,x0,z1,-gHalf,z1,style,paleCols,seed+4,y,'end',hedgeSpecies)
  if(x1-gHalf>1.05)drawFenceRun(kit,o,gHalf,z1,x1,z1,style,paleCols,seed+5,y,'start',hedgeSpecies)
  if(yard.walkFrom!=null)drawSteppingWalk(kit,o,yard.walkFrom,z1+.25,seed+7,y)
 }
 if(yard.woodpile)drawWoodpile(kit,o,yard.woodpile,seed+11,y)
 if(yard.privy)drawPrivy(kit,o,yard.privy,seed+17,y)
 if(yard.garden)drawGarden(kit,o,yard.garden,seed+23,y)
 if(yard.washing)drawWashing(kit,o,yard.washing,seed+29,y)
 for(const [i,sh] of (yard.shrubs||[]).entries())drawShrub(kit,o,sh,seed+37+i*13,y)
 for(const t of yard.tools||[]){
  if(!has(t.kind))continue
  const p=from(o,t.x,t.z),gy=ground(p.x,p.z)
  if(gy+site.y<.35||abs(gy-y)>3.2)continue
  const sc=t.kind==='bucket'?.9:t.kind==='basket'?.85:t.kind==='hay'?.88:1
  b.put(t.kind,p.x,gy,p.z,a+(t.a||0),sc)
 }
}
