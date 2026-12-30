// Automatic house yards: terrain-hugging rail/paling fences or clipped hedges,
// stacked woodpile with chopping block, board-and-batten privy, raised kitchen
// garden bed, fluttering laundry line, flowering yard shrubs, stepping stones,
// and yard tools. Everything batches into kit.b (zero per-yard draw calls).
import {from} from '../../shared/plan.js'
import {sides} from '../portsMason.js'
import {hash} from '../timbers.js'
import {log,peeled,grey} from '../backwoods.js'
import {has} from '../props.js'

const {PI,min,max,abs,hypot,atan2,round,floor,sin,cos}=Math
const PALE_COLS=[0xe8e0cf,0xdfd5c0,0xece5d5,0xd7ccb6]
const WOOD_PALES=[0x9c8c76,0x8f806c,0xa5957f,0x847663]
const HEDGE_COLS=[0x3b582c,0x476734,0x314a24,0x41602f]
const BLOOM_COLS=[0xb55d66,0xd6ae48,0x7d6b9c,0xe8dfd0,0xb55742]
const WASH_COLS=[0xf0e8d6,0x7c97a6,0xd9bfa0,0xb35d4c,0xebe3d0]

const yardSeed=b=>Array.from(String(b.id||b.type)).reduce((n,c)=>(n*31+c.charCodeAt(0))%65521,b.seed||13)

function drawFenceRun(kit,o,x0,z0,x1,z1,style,paleCols,seed,baseY,gateEnd=null){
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
 const f=b.at(p0.x,0,p0.z,ang)
 if(style==='hedge'){
  const segs=max(1,round(L/1.35)),step=L/segs
  for(let i=0;i<segs;i++){
   const um=(i+.5)/segs,gy=sampleY(um)
   if(gy===null)continue
   const h=.92+hash(seed+i,7)*.22,w=.62+hash(seed+i,11)*.14
   const c=HEDGE_COLS[(seed+i)%HEDGE_COLS.length],c2=HEDGE_COLS[(seed+i+1)%HEDGE_COLS.length]
   const zm=um*L
   // Woody base stem + dense clipped greenery body + leafy crown tuft
   f.box('oak',0x5a4736,0,gy-.18,zm,.24,.34,step*.86,.74)
   f.box('green',c,0,gy+.06,zm,w,h*.82,step+.06,.86)
   f.box('green',c2,(hash(seed+i,13)-.5)*.08,gy+h*.72,zm,w*.84,h*.34,step*.92,.92)
   for(const s of sides){
    f.face('green',c2,[s*w*.44,gy+.28,zm-step*.48],[s*w*.44,gy+.28,zm+step*.48],[s*w*.34,gy+h+.12,zm+step*.42],[s*w*.34,gy+h+.12,zm-step*.42],.9)
   }
  }
  return
 }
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
   f.box('oak',paleCols[i%paleCols.length],0,gy-.22,sz,isGate?.12:.09,ph+.22,isGate?.12:.09,.84)
   if(isGate)f.box('oak',paleCols[0],0,gy+ph,sz,.17,.06,.17,.92)
  }else{
   const ph=isGate?1.26:1.08
   log(f,[0,gy-.2,sz],[0,gy+ph,sz],isGate?.064:.052,{tint:grey[(seed+i)%4],sides:5})
  }
 }
 for(let i=0;i<spans;i++){
  const y0=ys[i],y1=ys[i+1]
  if(y0===null||y1===null)continue
  const zA=i*step,zB=(i+1)*step
  if(style==='pale'){
   for(const ry of [.26,.76])f.beam('oak',paleCols[1],[0,y0+ry,zA],[0,y1+ry,zB],.055,.04)
   const count=max(3,round(step/.24))
   for(let k=1;k<count;k++){
    const u=k/count,pz=zA+step*u,py=y0+(y1-y0)*u
    const ph=.88+hash(seed+i*17+k,3)*.08
    f.box('oak',paleCols[(i+k)%paleCols.length],.04,py+.08,pz,.025,ph,.11,.88)
   }
  }else{
   for(const ry of [.36,.72,1.0])log(f,[0,y0+ry,zA],[0,y1+ry,zB],.036,{tint:grey[(seed+i+round(ry*3))%4],sides:5})
  }
 }
}

function drawWoodpile(kit,o,wp,seed,baseY){
 const {b,ground,site}=kit
 const p=from(o,wp.x,wp.z),gy=ground(p.x,p.z)
 if(gy+site.y<.35||abs(gy-baseY)>3.2)return
 const m=b.at(p.x,gy,p.z,o.a+PI/2)
 const L=1.85,rows=4
 for(const f of sides)for(const g of [-.22,.22])log(m,[f*(L/2+.06),-.12,g],[f*(L/2+.06),.96,g],.04,{tint:peeled[2],sides:5})
 for(let j=0;j<rows;j++){
  const ry=.08+j*.17,cols=5-(j%2)
  for(let i=0;i<cols;i++){
   const lx=-L/2+.18+i*(L-.36)/max(1,cols-1)+(j%2?.08:0)
   log(m,[lx,ry,-.3],[lx,ry,.3],.075,{tint:peeled[(seed+i+j)%4],end:0xdec092,sides:5})
  }
 }
 if(has('stump'))m.put('stump',L/2+.58,0,.18,.3,.78)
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
 // Raised timber edging + dark tilled soil bed ('rock' avoids extra 'plain' draw)
 for(const [x,z,w,d] of [[0,D/2,W,.14],[0,-D/2,W,.14],[W/2,0,.14,D],[-W/2,0,.14,D]]){
  m.box('oak',grey[(seed+1)%4],x,-.22,z,w,.48,d,.86)
 }
 m.box('rock',0x443528,0,-.12,0,W-.14,.32,D-.14,.74)
 // Fuller leafy crop rows + bright marigold border tufts along front edge
 const rows=D>2.1?3:2,cols=max(2,min(5,floor(W/.58)))
 for(let r=0;r<rows;r++){
  const rz=-D*.32+(rows>1?r/(rows-1)*D*.64:0)
  for(let c=0;c<cols;c++){
   const gx=-W*.34+(cols>1?c/(cols-1)*W*.68:0)
   const h=.52+hash(seed+r*7+c,5)*.22
   const col=(r+c)%2?0x587c38:0x4a6b2f
   m.face('green',col,[gx-.28,.16,rz],[gx+.28,.16,rz],[gx+.24,.16+h,rz],[gx-.24,.16+h,rz],.92)
   m.face('green',col,[gx,.16,rz-.26],[gx,.16,rz+.26],[gx,.16+h,rz+.22],[gx,.16+h,rz-.22],.86)
  }
 }
 // Delicate marigold & herb tufts along front rim of bed (small crossed sprigs, not blocks)
 for(let i=0;i<cols;i++){
  const fx=-W*.34+(cols>1?i/(cols-1)*W*.68:0)
  const bc=BLOOM_COLS[(seed+i)%2===0?1:3]
  m.face('green',0x4b6e30,[fx-.08,.16,D*.38],[fx+.08,.16,D*.38],[fx+.06,.30,D*.38],[fx-.06,.30,D*.38],.9)
  m.face('green',0x4b6e30,[fx,.16,D*.38-.08],[fx,.16,D*.38+.08],[fx,.30,D*.38+.06],[fx,.30,D*.38-.06],.86)
  for(let k=0;k<3;k++){
   const ox=(k-1)*.045,oz=((k%2)*2-1)*.032
   m.box('oak',bc,fx+ox,.26+(k%2)*.035,D*.38+oz,.048,.042,.048,.96)
  }
 }
 // Bean poles along back edge with climbing vines
 for(let i=0;i<2;i++){
  const bx=-W*.24+i*W*.48,bz=-D*.3
  log(m,[bx-.2,.1,bz-.14],[bx,1.58,bz],.028,{tint:peeled[1],sides:5})
  log(m,[bx+.2,.1,bz-.14],[bx,1.58,bz],.028,{tint:peeled[2],sides:5})
  log(m,[bx,.1,bz+.18],[bx,1.58,bz],.028,{tint:peeled[0],sides:5})
  m.box('green',0x4b6e30,bx,.72,bz,.34,.68,.34,.9)
 }
 if(has('cabbage'))m.put('cabbage',-W*.28,.2,D*.26,.3,1.05)
 if(has('pumpkin')&&seed%2===0)m.put('pumpkin',W*.28,.2,D*.24,.7,.95)
 else if(has('herbs'))m.put('herbs',W*.26,.2,D*.26,.5,1.05)
 if(has('spade'))m.put('spade',W/2+.22,0,D*.2,.4,.95,null,.18)
}

function drawShrub(kit,o,sh,seed,baseY){
 const {b,ground,site}=kit
 const p=from(o,sh.x,sh.z),gy=ground(p.x,p.z)
 if(gy+site.y<.35||abs(gy-baseY)>3.2)return
 const m=b.at(p.x,gy,p.z,o.a+(seed%7)*.45)
 const r=sh.r||.78,h=.82+hash(seed,3)*.34
 const c1=HEDGE_COLS[seed%HEDGE_COLS.length],c2=HEDGE_COLS[(seed+1)%HEDGE_COLS.length]
 const bloom=BLOOM_COLS[seed%BLOOM_COLS.length]
 m.box('oak',0x54402e,0,-.15,0,.22,.42,.22,.74)
 m.box('green',c1,0,.1,0,r*1.45,h*.75,r*1.35,.88)
 m.box('green',c2,.14*r,.45*h,-.1*r,r*1.05,h*.55,r*1.05,.94)
 m.box('green',c1,-.18*r,.38*h,.14*r,r*.92,h*.48,r*.88,.9)
 // Delicate wild-rose / lilac flower sprigs tucked into foliage (tiny clustered petals, never big cubes)
 for(let i=0;i<6;i++){
  const a=i*1.05+seed*.5,rad=r*(.36+.26*(i%2)),bx=sin(a)*rad,bz=cos(a)*rad,by=h*(.56+.18*(i%3))
  for(let k=0;k<3;k++){
   const ka=a+k*2.1
   m.box('oak',bloom,bx+sin(ka)*.045,by+(k%2)*.038,bz+cos(ka)*.045,.052,.044,.052,.96)
  }
 }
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

// Draw one building's automatic yard into kit.b.
export function drawYard(kit,bldg,y){
 const yard=bldg._yard
 if(!yard)return
 const {b,ground,site}=kit,a=bldg.a||0,o={x:bldg.x,z:bldg.z,a},seed=yardSeed(bldg)
 const paleCols=(bldg.type==='house'||bldg.type==='inn'||bldg.type==='store'||bldg.type==='school')&&seed%3!==0?PALE_COLS:WOOD_PALES
 const {x0,x1,z0,z1,sides:sd,style,gateW}=yard
 if(sd.back)drawFenceRun(kit,o,x0,z0,x1,z0,style,paleCols,seed+1,y)
 if(sd.left)drawFenceRun(kit,o,x0,z0,x0,z1,style,paleCols,seed+2,y)
 if(sd.right)drawFenceRun(kit,o,x1,z0,x1,z1,style,paleCols,seed+3,y)
 if(sd.front){
  const gHalf=gateW/2
  if(-gHalf-x0>1.05)drawFenceRun(kit,o,x0,z1,-gHalf,z1,style,paleCols,seed+4,y,'end')
  if(x1-gHalf>1.05)drawFenceRun(kit,o,gHalf,z1,x1,z1,style,paleCols,seed+5,y,'start')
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
