// The S.S. Monarch Drydock & Bell-Foundry Barge (Lower French River Narrows, -18200, 19600).
// Pass 2 in full colour: 35 m U-shaped floating timber-crib drydock cradling a true 26.2 m
// lake passenger side-wheeler (riveted red-oxide iron hull strakes, painted burgundy-and-cream
// S.S. MONARCH port paddle-box, exposed rocking red-iron starboard paddlewheel, riveted
// soot-streaked copper steam dome with readable brass 0-PSI pressure gauge, towering 11.8 m
// twin-stripe funnel & swallowtail burgee, walkable midships engine room with live rocking
// paddle-crank & flywheel, and walkable aft passenger saloon featuring Gilles's Trial Bell #4
// strapped into the Captain's dining chair beside a framed "MONDAY: DRYDOCK" sailing timetable).
// Forward-mounted starboard bell-foundry (crucible derrick, live molten-bronze pour stream &
// green-sand mould completely unobstructed from the bow approach; charcoal cupola & twin leather
// bellows just aft; bell-testing gallows amidships), clanking port bilge pump with curved frothy
// water arc, 7 shared-throng shipyard hands (2 unmistakably pretending: a bow angler beside an
// untouched paint pail and a saloon reader across from the seated fog-bell), real WebGPU
// firelight/lamps, delicate daytime halos, and dusk-cooled lacy Ice-Hut wave foam.
import * as T from 'three/webgpu'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {registerProp} from './registry.js'
import {onKitClose} from '../wonders/stopArt.js'
import {seeded} from '../../shared/rules.js'
import {outfit} from '../wardrobe.js'
import {women} from '../throng.js'

const PI=Math.PI,sinM=Math.sin,cosM=Math.cos,atan2=Math.atan2,min=Math.min,maxM=Math.max

function makeCanvas(w,h,draw){
 if(typeof document==='undefined')return null
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.needsUpdate=true
 return tex
}

function makePlankTex(base,seam,grain,count=10){
 return makeCanvas(256,256,(ctx,w,h)=>{
  ctx.fillStyle=base
  ctx.fillRect(0,0,w,h)
  const step=h/count
  for(let i=0;i<count;i++){
   const y=i*step
   ctx.fillStyle=i%2?'rgba(255,255,255,0.04)':'rgba(0,0,0,0.06)'
   ctx.fillRect(0,y,w,step)
   ctx.fillStyle=grain
   for(let k=0;k<5;k++){
    ctx.fillRect(0,y+3+((i*17+k*13)%Math.max(4,Math.floor(step-5))),w,1.4)
   }
   ctx.fillStyle=seam
   ctx.fillRect(0,y,w,2)
   const bx=((i*83+41)%210)+22
   ctx.fillRect(bx,y,2,step)
   ctx.fillStyle='rgba(20,16,12,0.55)'
   ctx.fillRect(bx-5,y+step*.26,2.5,2.5)
   ctx.fillRect(bx+4,y+step*.70,2.5,2.5)
  }
 })
}

// Tarred heavy drydock crib timbers with waterline pitch band & green river algae skirt
function makeDrydockHullTex(){
 return makeCanvas(256,256,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#5c4530')
  g.addColorStop(.30,'#423122')
  g.addColorStop(.52,'#24201c')
  g.addColorStop(.82,'#191715')
  g.addColorStop(1,'#182518')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<11;i++){
   const y=i*(h/11)
   ctx.fillStyle='rgba(0,0,0,0.48)'
   ctx.fillRect(0,y,w,2.3)
   ctx.fillStyle='rgba(255,240,210,0.04)'
   ctx.fillRect(0,y+2.5,w,1.2)
  }
  for(let i=0;i<24;i++){
   ctx.fillStyle='rgba(44,78,40,0.36)'
   ctx.fillRect((i*43)%w,h*.74+(i%5)*4,18+(i%4)*8,24)
  }
 })
}

// True horizontal riveted iron hull strakes with brushed red-oxide primer & rust streaks (zero brick pattern!)
function makeMonarchHullTex(){
 return makeCanvas(512,256,(ctx,w,h)=>{
  const rng=seeded(1884)
  // Upper dark iron sheerstrake transitioning down into weathered red-oxide primer & tarred bilge
  const g=ctx.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#26292e')
  g.addColorStop(.34,'#2f3338')
  g.addColorStop(.38,'#7c3020')
  g.addColorStop(.78,'#8c3420')
  g.addColorStop(.84,'#522116')
  g.addColorStop(1,'#271b16')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)

  // Continuous long horizontal riveted iron strake plates (6 courses)
  const courses=6,ch=h/courses
  for(let r=0;r<courses;r++){
   const y=r*ch
   // Subtle sheet-to-sheet tone variation along strake
   ctx.fillStyle=r%2?'rgba(255,215,190,0.045)':'rgba(0,0,0,0.07)'
   ctx.fillRect(0,y,w,ch)
   // Brushed red-oxide / iron rolling grain streaks along plate length
   for(let k=0;k<8;k++){
    const sy=y+4+rng()*(ch-8)
    ctx.fillStyle=r<2?'rgba(140,152,165,0.06)':'rgba(175,72,42,0.12)'
    ctx.fillRect(0,sy,w,2+rng()*3)
   }
   // Lapped plate horizontal shadow seam + highlight lip
   ctx.fillStyle='rgba(10,8,8,0.62)'
   ctx.fillRect(0,y,w,2.6)
   ctx.fillStyle='rgba(230,180,150,0.16)'
   ctx.fillRect(0,y+2.6,w,1.4)
   // Double rows of crisp iron rivet heads running along every horizontal strake lap!
   for(let rx=6;rx<w;rx+=12){
    ctx.fillStyle='rgba(16,12,10,0.52)'
    ctx.beginPath();ctx.arc(rx+.8,y+7.2,1.9,0,PI*2);ctx.fill()
    ctx.fillStyle='rgba(225,186,162,0.34)'
    ctx.beginPath();ctx.arc(rx,y+6.5,1.6,0,PI*2);ctx.fill()
    ctx.fillStyle='rgba(16,12,10,0.44)'
    ctx.beginPath();ctx.arc(rx+6.8,y+ch-5.4,1.7,0,PI*2);ctx.fill()
    ctx.fillStyle='rgba(220,178,154,0.28)'
    ctx.beginPath();ctx.arc(rx+6,y+ch-6,1.5,0,PI*2);ctx.fill()
   }
   // Sparse vertical butt-straps (only 1 or 2 per 512px sheet so plates read as long 4m iron strakes!)
   const vx=((r*197+90)%380)+60
   ctx.fillStyle='rgba(12,10,10,0.48)'
   ctx.fillRect(vx,y,2.2,ch)
   for(let ry=y+6;ry<y+ch-4;ry+=9){
    ctx.fillStyle='rgba(225,185,160,0.32)'
    ctx.fillRect(vx-5,ry,2,2)
    ctx.fillRect(vx+4,ry,2,2)
   }
  }
  // Vertical weeping rust trails from rivets & scuppers
  for(let i=0;i<56;i++){
   const rx=rng()*w,ry=rng()*h*.75
   const gr=ctx.createLinearGradient(rx,ry,rx,ry+24+rng()*42)
   gr.addColorStop(0,'rgba(118,40,14,0.34)')
   gr.addColorStop(1,'rgba(118,40,14,0)')
   ctx.fillStyle=gr
   ctx.fillRect(rx,ry,2+rng()*3.5,24+rng()*42)
  }
 })
}

// Detailed hammered, riveted, soot-streaked Copper Steam Dome texture!
function makeCopperDomeTex(){
 return makeCanvas(512,256,(ctx,w,h)=>{
  const rng=seeded(1874)
  // Warm hammered copper vertical gradient with heat-tarnished dark bronze base & soot crown
  const g=ctx.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#4c3024')
  g.addColorStop(.16,'#8d4c2c')
  g.addColorStop(.45,'#ba6636')
  g.addColorStop(.78,'#9d4e2a')
  g.addColorStop(.92,'#5e3422')
  g.addColorStop(1,'#32201a')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  // Hammered copper planishing mottling
  for(let i=0;i<180;i++){
   const cx=rng()*w,cy=rng()*h,rad=6+rng()*16
   ctx.fillStyle=i%2?'rgba(240,165,110,0.08)':'rgba(48,22,12,0.10)'
   ctx.beginPath();ctx.arc(cx,cy,rad,0,PI*2);ctx.fill()
  }
  // Circumferential riveted copper band seams
  for(const sy of [h*.24,h*.54,h*.82]){
   ctx.fillStyle='rgba(24,12,8,0.68)'
   ctx.fillRect(0,sy,w,3)
   ctx.fillStyle='rgba(255,204,154,0.28)'
   ctx.fillRect(0,sy+3,w,1.5)
   for(let rx=6;rx<w;rx+=11){
    ctx.fillStyle='rgba(28,14,8,0.62)'
    ctx.beginPath();ctx.arc(rx+1,sy-5,2.2,0,PI*2);ctx.fill()
    ctx.fillStyle='rgba(245,178,120,0.52)'
    ctx.beginPath();ctx.arc(rx,sy-5.6,1.8,0,PI*2);ctx.fill()
    ctx.fillStyle='rgba(28,14,8,0.58)'
    ctx.beginPath();ctx.arc(rx+5.5,sy+8,2.2,0,PI*2);ctx.fill()
    ctx.fillStyle='rgba(245,178,120,0.46)'
    ctx.beginPath();ctx.arc(rx+4.5,sy+7.4,1.8,0,PI*2);ctx.fill()
   }
  }
  // Vertical riveted lap seams around the cylinder/dome
  for(const vx of [w*.16,w*.50,w*.84]){
   ctx.fillStyle='rgba(22,12,8,0.66)'
   ctx.fillRect(vx,0,3,h)
   ctx.fillStyle='rgba(255,198,146,0.25)'
   ctx.fillRect(vx+3,0,1.5,h)
   for(let ry=8;ry<h-6;ry+=10){
    ctx.fillStyle='rgba(26,12,8,0.58)'
    ctx.beginPath();ctx.arc(vx-5,ry+1,2.0,0,PI*2);ctx.fill()
    ctx.fillStyle='rgba(245,178,120,0.48)'
    ctx.beginPath();ctx.arc(vx-5.6,ry,1.6,0,PI*2);ctx.fill()
    ctx.fillStyle='rgba(26,12,8,0.54)'
    ctx.beginPath();ctx.arc(vx+8,ry+1,2.0,0,PI*2);ctx.fill()
    ctx.fillStyle='rgba(245,178,120,0.44)'
    ctx.beginPath();ctx.arc(vx+7.4,ry,1.6,0,PI*2);ctx.fill()
   }
  }
  // Heavy coal-soot & verdigris drizzle streaks cascading down from the funnel stack
  for(let i=0;i<36;i++){
   const sx=rng()*w
   const len=48+rng()*140
   const sg=ctx.createLinearGradient(sx,0,sx,len)
   sg.addColorStop(0,'rgba(18,16,16,0.56)')
   sg.addColorStop(.6,'rgba(26,22,20,0.24)')
   sg.addColorStop(1,'rgba(26,22,20,0)')
   ctx.fillStyle=sg
   ctx.fillRect(sx,0,4+rng()*12,len)
  }
  // Subtle turquoise verdigris patina tucked around the lower rivet ring
  for(let i=0;i<18;i++){
   ctx.fillStyle='rgba(72,138,112,0.24)'
   ctx.fillRect(rng()*w,h*.80+rng()*28,6+rng()*12,8+rng()*18)
  }
 })
}

// Readable white-enamel Brass Boiler Pressure Gauge dial (pinned at 0 PSI!)
function makeGaugeTex(){
 const tex=makeCanvas(256,256,(ctx,w,h)=>{
  const cx=w*.5,cy=h*.5,R=w*.46
  ctx.fillStyle='#2a2016'
  ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#f4ebd6'
  ctx.beginPath();ctx.arc(cx,cy,R,0,PI*2);ctx.fill()
  ctx.strokeStyle='#b8882e'
  ctx.lineWidth=14
  ctx.beginPath();ctx.arc(cx,cy,R,0,PI*2);ctx.stroke()
  // Red high-pressure danger arc
  ctx.strokeStyle='#b82c1e'
  ctx.lineWidth=10
  ctx.beginPath();ctx.arc(cx,cy,R*.78,-PI*.15,PI*.24);ctx.stroke()
  // Tick marks & numbers 0 .. 120 PSI
  ctx.strokeStyle='#1c1814'
  ctx.fillStyle='#1c1814'
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold 18px Georgia, serif'
  for(let i=0;i<=12;i++){
   const a=PI*.76+(i/12)*PI*1.48
   const r0=R*(i%2===0?.68:.74),r1=R*.84
   ctx.lineWidth=i%2===0?3.5:2
   ctx.beginPath()
   ctx.moveTo(cx+cosM(a)*r0,cy+sinM(a)*r0)
   ctx.lineTo(cx+cosM(a)*r1,cy+sinM(a)*r1)
   ctx.stroke()
   if(i%3===0){
    ctx.fillText(String(i*10),cx+cosM(a)*R*.53,cy+sinM(a)*R*.53)
   }
  }
  ctx.font='bold 17px Georgia, serif'
  ctx.fillText('STEAM PSI',cx,cy-R*.18)
  ctx.fillStyle='#8c281c'
  ctx.font='bold 15px Georgia, serif'
  ctx.fillText('COLD SINCE 84',cx,cy+R*.44)
  // Heavy black iron needle sitting dead on 0 PSI!
  const na=PI*.76
  ctx.strokeStyle='#181412'
  ctx.lineWidth=6
  ctx.beginPath()
  ctx.moveTo(cx-cosM(na)*18,cy-sinM(na)*18)
  ctx.lineTo(cx+cosM(na)*R*.72,cy+sinM(na)*R*.72)
  ctx.stroke()
  ctx.fillStyle='#c49232'
  ctx.beginPath();ctx.arc(cx,cy,12,0,PI*2);ctx.fill()
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

// Painted 1880s side-wheeler paddlewheel housing: burgundy & cream sunburst with S.S. MONARCH gold script!
function makePaddleBoxTex(){
 const tex=makeCanvas(512,256,(ctx,w,h)=>{
  ctx.fillStyle='#7b2422'
  ctx.fillRect(0,0,w,h)
  const cx=w*.5,cy=h*.98,R=h*.94
  for(let i=0;i<18;i++){
   const a0=PI+(i/18)*PI,a1=PI+((i+1)/18)*PI
   ctx.fillStyle=i%2===0?'#7b2422':'#e4d3aa'
   ctx.beginPath()
   ctx.moveTo(cx,cy)
   ctx.arc(cx,cy,R,a0,a1)
   ctx.closePath()
   ctx.fill()
  }
  ctx.strokeStyle='#261712'
  ctx.lineWidth=12
  ctx.beginPath();ctx.arc(cx,cy,R,PI,PI*2);ctx.stroke()
  ctx.strokeStyle='#e4b84e'
  ctx.lineWidth=7
  ctx.beginPath();ctx.arc(cx,cy,R*.88,PI,PI*2);ctx.stroke()
  ctx.fillStyle='#221915'
  ctx.fillRect(w*.15,h*.62,w*.70,h*.28)
  ctx.strokeStyle='#e6bc54'
  ctx.lineWidth=4
  ctx.strokeRect(w*.165,h*.64,w*.67,h*.24)
  ctx.fillStyle='#fae090'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.font='bold 36px Georgia, serif'
  ctx.fillText('S.S. MONARCH',w*.5,h*.76)
  const rng=seeded(411)
  for(let i=0;i<90;i++){
   ctx.fillStyle='rgba(40,32,24,0.12)'
   ctx.fillRect(rng()*w,rng()*h,4+rng()*10,2+rng()*5)
  }
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

// Soot-blackened terracotta firebrick masonry for the charcoal bell-foundry cupola
function makeFirebrickTex(){
 return makeCanvas(256,256,(ctx,w,h)=>{
  const rng=seeded(613)
  ctx.fillStyle='#5c2f22'
  ctx.fillRect(0,0,w,h)
  const rows=12,rh=h/rows,bw=44
  for(let r=0;r<rows;r++){
   const off=(r%2)*(bw*.5)
   for(let x=-bw;x<w+bw;x+=bw){
    const tone=rng()
    ctx.fillStyle=tone<.33?'#6e3828':tone<.66?'#50281e':'#7c412c'
    ctx.fillRect(x+off+2,r*rh+2,bw-4,rh-4)
   }
  }
  const g=ctx.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'rgba(12,10,10,0.68)')
  g.addColorStop(.55,'rgba(22,16,14,0.22)')
  g.addColorStop(1,'rgba(255,110,30,0.12)')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
 })
}

function makeEmberTex(){
 return makeCanvas(128,128,(ctx,w,h)=>{
  const rng=seeded(709)
  const g=ctx.createRadialGradient(w*.5,h*.5,4,w*.5,h*.5,w*.55)
  g.addColorStop(0,'#fff6c4')
  g.addColorStop(.38,'#ff9624')
  g.addColorStop(.75,'#c8340c')
  g.addColorStop(1,'#3a1208')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<36;i++){
   ctx.fillStyle=i%2?'rgba(255,236,156,0.48)':'rgba(46,16,8,0.44)'
   ctx.beginPath();ctx.arc(rng()*w,rng()*h,4+rng()*8,0,PI*2);ctx.fill()
  }
 })
}

function makeBellTex(cracked=false){
 return makeCanvas(256,256,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,0,h)
  if(cracked){
   g.addColorStop(0,'#5d563c')
   g.addColorStop(.5,'#877344')
   g.addColorStop(1,'#4d5a46')
  }else{
   g.addColorStop(0,'#d4a240')
   g.addColorStop(.45,'#f4ca68')
   g.addColorStop(1,'#b57f2c')
  }
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  ctx.fillStyle='rgba(255,244,200,0.22)'
  ctx.fillRect(0,h*.22,w,6)
  ctx.fillRect(0,h*.78,w,8)
  if(cracked){
   ctx.strokeStyle='#14100c'
   ctx.lineWidth=7
   ctx.beginPath()
   ctx.moveTo(w*.48,h*.98)
   ctx.lineTo(w*.52,h*.76)
   ctx.lineTo(w*.45,h*.56)
   ctx.lineTo(w*.53,h*.38)
   ctx.lineTo(w*.49,h*.22)
   ctx.stroke()
   ctx.strokeStyle='rgba(218,195,120,0.40)'
   ctx.lineWidth=2
   ctx.stroke()
  }
 })
}

// Clean wide-margin painted dockyard signboard (zero text clipping!)
function makeDrydockSignTex(){
 const tex=makeCanvas(512,256,(ctx,w,h)=>{
  ctx.fillStyle='#241c15'
  ctx.fillRect(0,0,w,h)
  ctx.strokeStyle='#d4b882'
  ctx.lineWidth=6
  ctx.strokeRect(20,20,w-40,h-40)
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle='#f6ecd6'
  ctx.font='bold 25px Georgia, serif'
  ctx.fillText('S.S. MONARCH DRYDOCK',w*.5,74)
  ctx.fillStyle='#f0b440'
  ctx.font='bold 20px Georgia, serif'
  ctx.fillText('SIXTH SUMMER OF REPAIRS',w*.5,134)
  ctx.fillStyle='#d4c4a6'
  ctx.font='italic 17px Georgia, serif'
  ctx.fillText('(DO NOT LEAN ON STARBOARD)',w*.5,190)
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

// Framed funny saloon sailing timetable inside the aft passenger saloon!
function makeTimetableTex(){
 const tex=makeCanvas(512,320,(ctx,w,h)=>{
  ctx.fillStyle='#f2e5c6'
  ctx.fillRect(0,0,w,h)
  ctx.strokeStyle='#4a231c'
  ctx.lineWidth=10
  ctx.strokeRect(16,16,w-32,h-32)
  ctx.strokeStyle='#b88832'
  ctx.lineWidth=3
  ctx.strokeRect(26,26,w-52,h-52)
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle='#6c1e1a'
  ctx.font='bold 24px Georgia, serif'
  ctx.fillText('S.S. MONARCH SAILINGS',w*.5,64)
  ctx.fillStyle='#261c16'
  ctx.font='bold 18px Georgia, serif'
  ctx.fillText('MONDAY  ......  DRYDOCK',w*.5,120)
  ctx.fillText('TUESDAY  .....  DRYDOCK',w*.5,158)
  ctx.fillText('WEDNESDAY  ...  STILL DRYDOCK',w*.5,196)
  ctx.fillStyle='#7c241c'
  ctx.font='italic bold 17px Georgia, serif'
  ctx.fillText('FARE: FREE IF YOU BRING OAKUM',w*.5,254)
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

function makeWaterArcTex(){
 const tex=makeCanvas(128,256,(ctx,w,h)=>{
  ctx.clearRect(0,0,w,h)
  const g=ctx.createLinearGradient(0,0,w,0)
  g.addColorStop(0,'rgba(210,238,248,0.18)')
  g.addColorStop(.5,'rgba(244,252,255,0.82)')
  g.addColorStop(1,'rgba(210,238,248,0.18)')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  const rng=seeded(919)
  for(let i=0;i<44;i++){
   ctx.fillStyle=i%2?'rgba(255,255,255,0.52)':'rgba(175,218,236,0.34)'
   ctx.fillRect(rng()*w,rng()*h,4+rng()*10,24+rng()*46)
  }
 })
 if(tex){tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1,2.5)}
 return tex
}

function makeCabinClapTex(){
 return makeCanvas(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#e5dcc4'
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<14;i++){
   const y=i*(h/14)
   ctx.fillStyle='rgba(255,255,255,0.14)'
   ctx.fillRect(0,y+2,w,3)
   ctx.fillStyle='rgba(54,44,32,0.34)'
   ctx.fillRect(0,y,w,2.5)
  }
 })
}

function makePennantTex(){
 const tex=makeCanvas(256,128,(ctx,w,h)=>{
  ctx.fillStyle='#9c2b22'
  ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#efe4c8'
  ctx.fillRect(0,h*.34,w,h*.32)
  ctx.fillStyle='#243648'
  ctx.fillRect(0,0,w*.32,h)
  ctx.fillStyle='#f0c452'
  ctx.beginPath();ctx.arc(w*.16,h*.5,20,0,PI*2);ctx.fill()
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

function makeFoamTex(seed=73){
 const tex=makeCanvas(256,256,(ctx,w,h)=>{
  ctx.clearRect(0,0,w,h)
  const rng=seeded(seed)
  for(let i=0;i<62;i++){
   const ang=rng()*PI*2
   const dist=w*(.10+rng()*.33)
   const cx=w*.5+cosM(ang)*dist
   const cy=h*.5+sinM(ang)*dist
   const rad=w*(.032+rng()*.072)
   const g=ctx.createRadialGradient(cx,cy,0,cx,cy,rad)
   const peak=.14+rng()*.24
   g.addColorStop(0,'rgba(244,250,255,'+peak.toFixed(2)+')')
   g.addColorStop(.45,'rgba(226,240,250,'+(peak*.38).toFixed(2)+')')
   g.addColorStop(1,'rgba(220,238,248,0)')
   ctx.fillStyle=g
   ctx.beginPath();ctx.arc(cx,cy,rad,0,PI*2);ctx.fill()
  }
  for(let i=0;i<24;i++){
   const ang=rng()*PI*2
   const dist=w*(.12+rng()*.29)
   const cx=w*.5+cosM(ang)*dist
   const cy=h*.5+sinM(ang)*dist
   ctx.save()
   ctx.translate(cx,cy)
   ctx.rotate(ang+PI*.5+(rng()-.5)*.7)
   const lw=w*(.07+rng()*.11),lh=w*(.012+rng()*.018)
   const g=ctx.createRadialGradient(0,0,0,0,0,lw*.55)
   g.addColorStop(0,'rgba(248,252,255,0.34)')
   g.addColorStop(.55,'rgba(232,244,252,0.10)')
   g.addColorStop(1,'rgba(225,240,248,0)')
   ctx.fillStyle=g
   ctx.scale(1,lh/lw)
   ctx.beginPath();ctx.arc(0,0,lw*.55,0,PI*2);ctx.fill()
   ctx.restore()
  }
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

function makeHaloTex(){
 const tex=makeCanvas(128,128,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.5)
  g.addColorStop(0,'rgba(255,246,204,0.88)')
  g.addColorStop(.26,'rgba(255,198,108,0.36)')
  g.addColorStop(.58,'rgba(255,146,54,0.09)')
  g.addColorStop(1,'rgba(255,120,32,0)')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

function makeSmokeTex(){
 const tex=makeCanvas(128,128,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(w*.5,h*.5,4,w*.5,h*.5,w*.48)
  g.addColorStop(0,'rgba(236,232,226,0.58)')
  g.addColorStop(.5,'rgba(216,214,208,0.22)')
  g.addColorStop(1,'rgba(200,200,198,0)')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

function makeSparkTex(){
 const tex=makeCanvas(64,64,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.5)
  g.addColorStop(0,'rgba(255,252,214,1.0)')
  g.addColorStop(.35,'rgba(255,176,56,0.78)')
  g.addColorStop(1,'rgba(255,90,16,0)')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

// Geometry helpers
function normalizeGeo(raw){
 const g=raw.index?raw.toNonIndexed():raw
 if(!g.attributes.normal)g.computeVertexNormals()
 if(!g.attributes.uv){
  const n=g.attributes.position.count
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))
 }
 const keep=new Set(['position','normal','uv'])
 for(const k of Object.keys(g.attributes))if(!keep.has(k))g.deleteAttribute(k)
 return g
}

function pushBox(list,w,h,d,x,y,z,rx=0,ry=0,rz=0){
 const g=new T.BoxGeometry(w,h,d)
 if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz)
 g.translate(x,y,z)
 list.push(normalizeGeo(g))
}

function pushDeckBox(list,w,h,d,x,y,z,alongX=false){
 const g=new T.BoxGeometry(w,h,d)
 const pos=g.attributes.position,u=g.attributes.uv
 for(let i=0;i<pos.count;i++){
  const px=pos.getX(i),pz=pos.getZ(i)
  u.setXY(i,(alongX?pz:px)*.34,(alongX?px:pz)*.34)
 }
 g.translate(x,y,z)
 list.push(normalizeGeo(g))
}

function pushCyl(list,rt,rb,h,seg,x,y,z,rx=0,ry=0,rz=0){
 const g=new T.CylinderGeometry(rt,rb,h,seg)
 if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz)
 g.translate(x,y,z)
 list.push(normalizeGeo(g))
}

function pushCone(list,r,h,seg,x,y,z,rx=0,ry=0,rz=0){
 const g=new T.ConeGeometry(r,h,seg)
 if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz)
 g.translate(x,y,z)
 list.push(normalizeGeo(g))
}

function pushSphere(list,r,ws,hs,x,y,z,sx=1,sy=1,sz=1){
 const g=new T.SphereGeometry(r,ws,hs)
 g.scale(sx,sy,sz)
 g.translate(x,y,z)
 list.push(normalizeGeo(g))
}

function pushBeam(list,a,b,r1,r2=r1,seg=7){
 const vA=new T.Vector3(...a),vB=new T.Vector3(...b)
 const dir=vB.clone().sub(vA)
 const len=dir.length()
 if(len<1e-4)return
 const g=new T.CylinderGeometry(r2,r1,len,seg)
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
 g.applyQuaternion(q)
 g.translate((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5)
 list.push(normalizeGeo(g))
}

function finishParts(list,mat,disposables,cast=true){
 if(!list.length)return null
 const merged=mergeGeometries(list,false)
 for(const g of list)g.dispose()
 disposables.push(merged)
 const mesh=new T.Mesh(merged,mat)
 mesh.castShadow=cast
 mesh.receiveShadow=true
 return mesh
}

function buildBellMesh(matBronze,matIron,disposables,scale=1){
 const pts=[
  new T.Vector2(.01,.58),
  new T.Vector2(.15,.54),
  new T.Vector2(.21,.44),
  new T.Vector2(.24,.28),
  new T.Vector2(.30,.12),
  new T.Vector2(.40,.02),
  new T.Vector2(.37,0),
  new T.Vector2(.27,.10),
  new T.Vector2(.19,.42),
  new T.Vector2(.01,.48)
 ]
 const g=new T.LatheGeometry(pts,18)
 g.scale(scale,scale,scale)
 g.translate(0,-.58*scale,0)
 disposables.push(g)
 const grp=new T.Group()
 const m=new T.Mesh(g,matBronze)
 m.castShadow=true
 grp.add(m)
 const clapper=new T.Mesh(new T.SphereGeometry(.07*scale,8,6),matIron)
 disposables.push(clapper.geometry)
 clapper.position.set(0,-.56*scale,0)
 grp.add(clapper)
 return grp
}

function buildMonarchDrydock(kit){
 const host=new T.Group()
 host.name='monarch-drydock'
 kit.root.add(host)
 const disposables=[]
 const track=x=>{disposables.push(x);return x}

 // Procedural textures
 const deckTex=track(makePlankTex('#8a6e4d','#3c2c1d','rgba(44,30,18,0.22)',10))
 const darkWoodTex=track(makePlankTex('#483828','#1e1610','rgba(18,12,8,0.32)',8))
 const dockHullTex=track(makeDrydockHullTex())
 const monarchHullTex=track(makeMonarchHullTex())
 const copperDomeTex=track(makeCopperDomeTex())
 const gaugeTex=track(makeGaugeTex())
 const paddleBoxTex=track(makePaddleBoxTex())
 const firebrickTex=track(makeFirebrickTex())
 const emberTex=track(makeEmberTex())
 const bellCrackedTex=track(makeBellTex(true))
 const bellFreshTex=track(makeBellTex(false))
 const signTex=track(makeDrydockSignTex())
 const timetableTex=track(makeTimetableTex())
 const cabinTex=track(makeCabinClapTex())
 const pennantTex=track(makePennantTex())
 const foamTexA=track(makeFoamTex(73))
 const foamTexB=track(makeFoamTex(197))
 const haloTex=track(makeHaloTex())
 const smokeTex=track(makeSmokeTex())
 const sparkTex=track(makeSparkTex())
 const waterArcTex=track(makeWaterArcTex())

 // Materials
 const matDeck=track(new T.MeshStandardMaterial({map:deckTex,roughness:.86,metalness:.03}))
 const matDarkWood=track(new T.MeshStandardMaterial({map:darkWoodTex,roughness:.90,metalness:.04}))
 const matMahogany=track(new T.MeshStandardMaterial({color:0x4a2218,roughness:.58,metalness:.06}))
 const matVelvet=track(new T.MeshStandardMaterial({color:0x7e1e22,roughness:.92,metalness:.02}))
 const matLinen=track(new T.MeshStandardMaterial({color:0xf2ebda,roughness:.88,metalness:.01}))
 const matDockHull=track(new T.MeshStandardMaterial({map:dockHullTex,roughness:.85,metalness:.05}))
 const matMonarchHull=track(new T.MeshStandardMaterial({map:monarchHullTex,roughness:.66,metalness:.46}))
 const matCopperDome=track(new T.MeshStandardMaterial({map:copperDomeTex,roughness:.44,metalness:.72}))
 const matGauge=track(new T.MeshStandardMaterial({map:gaugeTex,roughness:.35,metalness:.10}))
 const matPaddleBox=track(new T.MeshStandardMaterial({map:paddleBoxTex,roughness:.78,metalness:.04,side:T.DoubleSide}))
 const matFirebrick=track(new T.MeshStandardMaterial({map:firebrickTex,roughness:.92,metalness:.05}))
 const matEmber=track(new T.MeshStandardMaterial({
  map:emberTex,color:0xffb844,emissive:0xff6a12,emissiveMap:emberTex,emissiveIntensity:1.55,roughness:.45,metalness:0
 }))
 const matMolten=track(new T.MeshBasicMaterial({color:0xffc248,transparent:true,opacity:.94}))
 const matIronRed=track(new T.MeshStandardMaterial({color:0x9e3222,roughness:.66,metalness:.18}))
 const matOchre=track(new T.MeshStandardMaterial({color:0xd19b38,roughness:.76,metalness:.06}))
 const matBurgundy=track(new T.MeshStandardMaterial({color:0x6d2220,roughness:.78,metalness:.06}))
 const matCabin=track(new T.MeshStandardMaterial({map:cabinTex,roughness:.84,metalness:.02}))
 const matTrimGreen=track(new T.MeshStandardMaterial({color:0x2b5040,roughness:.78,metalness:.04}))
 const matBrass=track(new T.MeshStandardMaterial({color:0xdca942,roughness:.28,metalness:.86}))
 const matCopper=track(new T.MeshStandardMaterial({color:0xc4693a,roughness:.38,metalness:.76}))
 const matIron=track(new T.MeshStandardMaterial({color:0x272a2e,roughness:.56,metalness:.70}))
 const matSteel=track(new T.MeshStandardMaterial({color:0x8e969e,roughness:.34,metalness:.84}))
 const matLeather=track(new T.MeshStandardMaterial({color:0x5e341e,roughness:.86,metalness:.04}))
 const matRope=track(new T.MeshStandardMaterial({color:0xa88f64,roughness:.92,metalness:.02}))
 const matSand=track(new T.MeshStandardMaterial({color:0x5c5746,roughness:.96,metalness:.01}))
 const matCoal=track(new T.MeshStandardMaterial({color:0x1b1c1f,roughness:.88,metalness:.12}))
 const matBellCracked=track(new T.MeshStandardMaterial({map:bellCrackedTex,roughness:.46,metalness:.72,side:T.DoubleSide}))
 const matBellFresh=track(new T.MeshStandardMaterial({map:bellFreshTex,roughness:.24,metalness:.88,side:T.DoubleSide}))
 const matSign=track(new T.MeshStandardMaterial({map:signTex,roughness:.82,metalness:.02}))
 const matTimetable=track(new T.MeshStandardMaterial({map:timetableTex,roughness:.80,metalness:.02}))
 const matPennant=track(new T.MeshStandardMaterial({map:pennantTex,roughness:.82,metalness:.02,side:T.DoubleSide}))
 const matSplash=track(new T.MeshBasicMaterial({map:waterArcTex,color:0xe8f6fb,transparent:true,opacity:.76,depthWrite:false}))
 const matFoamA=track(new T.MeshBasicMaterial({map:foamTexA,color:0xf2f7fc,transparent:true,opacity:.40,depthWrite:false,side:T.DoubleSide}))
 const matFoamB=track(new T.MeshBasicMaterial({map:foamTexB,color:0xecf4fa,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide}))

 // Static geometry buckets
 const gDeck=[],gDark=[],gMahog=[],gVelvet=[],gLinen=[],gDockHull=[],gMonarch=[]
 const gRed=[],gOchre=[],gBurg=[],gCabin=[],gGreen=[],gBrass=[],gCopper=[],gIron=[],gSteel=[]
 const gLeather=[],gRope=[],gBrick=[],gSand=[],gCoal=[]

 // ── 1. 35-METRE U-SHAPED FLOATING TIMBER-CRIB DRYDOCK PONTOON & STERN CAISSON GATE ──
 // Exact alignment with site.decks (local y = 0 => world y = +0.72; stern wharf y = -0.32 => world y = +0.40)
 // Port Wing-Wall (x: -7.6..-4.8, z: -16.6..+16.6)
 pushDeckBox(gDeck,2.8,.18,33.2,-6.2,-.09,0,false)
 pushBox(gDockHull,2.76,1.38,33.1,-6.2,-.85,0)
 // Starboard Foundry Wing-Wall (x: +4.8..+8.4, z: -16.6..+16.6)
 pushDeckBox(gDeck,3.6,.18,33.2,6.6,-.09,0,false)
 pushBox(gDockHull,3.56,1.38,33.1,6.6,-.85,0)
 // Bow Cross-Bulkhead Timber Bridge (x: -7.6..+8.4, z: -17.6..-15.4)
 pushDeckBox(gDeck,16.0,.18,2.2,.4,-.09,-16.5,true)
 pushBox(gDockHull,15.9,1.38,2.16,.4,-.85,-16.5)
 // Stern Hinged Iron-Strapped Caisson Gate Bridge (x: -7.6..+8.4, z: +15.8..+17.6)
 pushDeckBox(gDeck,16.0,.18,1.8,.4,-.09,16.7,true)
 pushBox(gDark,9.6,1.42,1.15,.2,-.84,16.7)
 for(const gx of [-4.2,-2.1,0,2.1,4.2]){
  pushBox(gIron,.14,1.46,1.22,gx,-.82,16.7)
 }
 // Twin brass caisson sluice-valve handwheels
 for(const sx of [-3.6,3.6]){
  pushCyl(gIron,.05,.06,.75,7,sx,.36,16.05)
  pushCyl(gBrass,.28,.28,.05,12,sx,.76,16.05)
  pushCyl(gIron,.08,.08,.08,8,sx,.76,16.05)
 }
 // Pumped drydock basin floor & heavy oak keel-blocks running 25 m beneath the S.S. Monarch!
 pushDeckBox(gDark,9.6,.18,31.4,0,-.72,0,false)
 for(let kz=-12.2;kz<=11.6;kz+=2.15){
  pushBox(gDark,1.65,.52,.44,0,-.38,kz)
  pushBox(gOchre,1.28,.18,.36,0,-.04,kz)
 }

 // Outer rubbing fenders, vermilion strake & yellow-ochre cap-rail along all 35 m
 for(const fx of [-7.64,8.44]){
  pushBox(gRed,.16,.18,34.4,fx,-.14,0)
  pushBox(gOchre,.12,.12,33.8,fx,.08,0)
  for(let fz=-16.0;fz<=16.0;fz+=2.66){
   pushBox(gDark,.20,1.48,.22,fx,-.72,fz)
  }
 }
 pushBox(gRed,16.3,.18,.18,.4,-.14,-17.64)
 pushBox(gOchre,16.1,.12,.14,.4,.08,-17.60)
 // Stern Skiff-Boarding Wharf (x: -3.2..+3.2, z: +17.6..+20.6, local y = -0.32 => world y = +0.40)
 pushDeckBox(gDeck,6.4,.18,3.0,0,-.41,19.1,false)
 pushBox(gDockHull,6.3,.82,2.95,0,-.90,19.1)
 pushBox(gRed,6.5,.14,.16,0,-.40,20.62)
 for(const sx of [-1,1]){
  pushBox(gRed,.16,.14,3.0,sx*3.24,-.40,19.1)
  for(const bz of [18.1,20.1]){
   pushCyl(gDark,.12,.14,.52,8,sx*2.85,-.08,bz)
   pushCyl(gRope,.18,.18,.10,9,sx*2.85,-.24,bz)
  }
 }
 // Wide low oak step bridging stern wharf (-0.32) up onto caisson crossing (0.0)
 pushDeckBox(gDeck,4.0,.16,.72,0,-.24,17.52,true)

 // Outer safety stanchions & double hemp hawser rails (open at stern wharf & bow angler spot!)
 const railSegs=[
  [[-7.45,-17.35],[-3.3,-17.35]],
  [[-1.5,-17.35],[8.15,-17.35]],
  [[-7.45,-17.35],[-7.45,17.05]],
  [[8.15,-17.35],[8.15,17.05]],
  [[-7.45,17.05],[-2.2,17.05]],
  [[2.2,17.05],[8.15,17.05]]
 ]
 for(const [a,b] of railSegs){
  const d=Math.hypot(b[0]-a[0],b[1]-a[1])
  const n=Math.max(1,Math.round(d/3.4))
  for(let k=0;k<=n;k++){
   const u=k/n
   const px=a[0]+(b[0]-a[0])*u,pz=a[1]+(b[1]-a[1])*u
   pushCyl(gDark,.055,.065,.94,6,px,.47,pz)
   pushSphere(gOchre,.065,7,6,px,.95,pz)
  }
  pushBeam(gRope,[a[0],.86,a[1]],[b[0],.86,b[1]],.030,.030,6)
  pushBeam(gRope,[a[0],.46,a[1]],[b[0],.46,b[1]],.022,.022,5)
 }

 // ── 2. RED-OXIDE TIMBER SCAFFOLDING, SHORING BEAMS & TWIN BOARDING GANGPLANKS ──
 // Port Gangplank (x: -5.1..-2.8, z: +3.2..+5.6, local y = +0.36)
 pushDeckBox(gDeck,2.3,.14,2.4,-3.95,.29,4.4,true)
 pushBeam(gRed,[-5.0,0,3.35],[-2.9,.72,3.35],.06,.06,6)
 pushBeam(gRed,[-5.0,0,5.45],[-2.9,.72,5.45],.06,.06,6)
 pushBeam(gRed,[-5.0,.95,3.35],[-2.9,1.62,3.35],.038,.038,6)
 pushBeam(gRed,[-5.0,.95,5.45],[-2.9,1.62,5.45],.038,.038,6)
 for(const gx of [-4.95,-2.95])for(const gz of [3.35,5.45]){
  pushCyl(gRed,.045,.05,.98,6,gx,gx<-3.8?.48:1.18,gz)
 }
 // Starboard Gangplank (x: +2.8..+5.1, z: -8.7..-6.5, local y = +0.36)
 pushDeckBox(gDeck,2.3,.14,2.2,3.95,.29,-7.6,true)
 pushBeam(gRed,[5.0,0,-8.6],[2.9,.72,-8.6],.06,.06,6)
 pushBeam(gRed,[5.0,0,-6.6],[2.9,.72,-6.6],.06,.06,6)
 pushBeam(gRed,[5.0,.95,-8.6],[2.9,1.62,-8.6],.038,.038,6)
 pushBeam(gRed,[5.0,.95,-6.6],[2.9,1.62,-6.6],.038,.038,6)
 for(const gx of [4.95,2.95])for(const gz of [-8.6,-6.6]){
  pushCyl(gRed,.045,.05,.98,6,gx,gx>3.8?.48:1.18,gz)
 }
 // Red-oxide drydock scaffolding towers & angled timber shores propping up the 26 m Monarch!
 for(const [sx,sz] of [
  [-4.5,-10.8],[-4.5,-5.4],[-4.5,1.8],[-4.5,9.6],
  [4.5,-11.4],[4.5,3.2],[4.5,9.6]
 ]){
  pushCyl(gRed,.07,.08,3.9,6,sx,1.32,sz)
  pushBeam(gOchre,[sx,-.55,sz],[sx>0?2.85:-2.85,.45,sz],.09,.09,6)
 }
 // Port bow painter's scaffold catwalk, X-braces, hanging paint pail & wooden ladder!
 pushBeam(gRed,[-4.5,2.55,-10.8],[-4.5,2.55,-5.4],.055,.055,6)
 pushBeam(gRed,[-4.5,.85,-10.8],[-4.5,2.55,-5.4],.035,.035,5)
 pushBeam(gRed,[-4.5,2.55,-10.8],[-4.5,.85,-5.4],.035,.035,5)
 pushBox(gDeck,.78,.08,5.5,-4.32,1.68,-8.1)
 pushCyl(gRed,.16,.13,.28,9,-4.32,1.85,-9.2)
 pushBeam(gOchre,[-4.35,0,-11.8],[-2.75,2.35,-11.2],.04,.04,5)
 pushBeam(gOchre,[-4.35,0,-11.3],[-2.75,2.35,-10.7],.04,.04,5)
 for(let r=1;r<=6;r++){
  const u=r/7
  pushBeam(gOchre,[-4.35+u*1.60,u*2.35,-11.8+u*.6],[-4.35+u*1.60,u*2.35,-11.3+u*.6],.022,.022,5)
 }

 // ── 3. THE 26.2-METRE SIDE-WHEELER S.S. MONARCH (cradled at main deck y = +0.72!) ──
 // Riveted iron & red-oxide 26.2 m passenger steamer hull + matching tapered clipper-bow oak deck!
 {
  const hs=new T.Shape()
  hs.moveTo(0,-13.6)
  hs.quadraticCurveTo(2.95,-10.8,3.14,-6.2)
  hs.lineTo(3.14,8.6)
  hs.quadraticCurveTo(3.02,12.2,0,12.6)
  hs.quadraticCurveTo(-3.02,12.2,-3.14,8.6)
  hs.lineTo(-3.14,-6.2)
  hs.quadraticCurveTo(-2.95,-10.8,0,-13.6)
  const deckGeo=new T.ExtrudeGeometry(hs,{depth:.16,bevelEnabled:false})
  deckGeo.rotateX(PI*.5)
  deckGeo.translate(0,.72,0)
  const dpos=deckGeo.attributes.position,du=deckGeo.attributes.uv
  for(let i=0;i<dpos.count;i++){
   du.setXY(i,dpos.getX(i)*.34,dpos.getZ(i)*.34)
  }
  gDeck.push(normalizeGeo(deckGeo))
  const hullGeo=new T.ExtrudeGeometry(hs,{depth:1.22,bevelEnabled:true,bevelThickness:.09,bevelSize:.11,bevelSegments:2})
  hullGeo.rotateX(PI*.5)
  hullGeo.translate(0,.54,0) // top bevel finishes at y = 0.63, zero z-fighting with oak deck at y = 0.72!
  const pos=hullGeo.attributes.position,u=hullGeo.attributes.uv
  for(let i=0;i<pos.count;i++){
   // Long horizontal iron strake UVs along ship length (one 512px sheet = 7.2 m, full hull height = 1.0 V!)
   u.setXY(i,(pos.getZ(i)+14)*.14,1-(pos.getY(i)+.78)/1.45)
  }
  gMonarch.push(normalizeGeo(hullGeo))
 }
 // Physical 3D bolted copper & raw-steel emergency hull patch plates (with visible bolt heads!)
 for(const [px,py,pz,pw,ph,pd,ry,rz,bucket] of [
  [3.18,.04,-8.2,.10,.78,2.10,-.05,.04,gCopper],
  [3.20,-.08,-4.4,.10,.64,1.65,0,-.03,gSteel],
  [-3.20,.08,7.4,.10,.72,1.85,0,.04,gRed],
  [-3.18,-.06,-6.2,.10,.68,1.95,0,-.03,gCopper]
 ]){
  pushBox(bucket,pw,ph,pd,px,py,pz,0,ry,rz)
  for(let bz=-pd*.42;bz<=pd*.42;bz+=.38){
   pushSphere(gIron,.026,5,4,px+(px>0?.05:-.05),py+ph*.38,pz+bz)
   pushSphere(gIron,.026,5,4,px+(px>0?.05:-.05),py-ph*.38,pz+bz)
  }
 }
 // Waist-high steamer deck bulwarks (open at both boarding gangplanks!)
 for(const [bx,bz,bw,bd] of [
  [-3.02,-5.0,.14,13.6],[-3.02,8.7,.14,6.2],
  [3.02,-10.2,.14,3.4],[3.02,2.8,.14,17.8],
  [0,11.75,6.12,.14]
 ]){
  pushBox(gCabin,bw,.72,bd,bx,1.08,bz)
  pushBox(gBurg,bw+.06,.09,bd+.06,bx,1.46,bz)
 }
 // Forward clipper bow anchor windlass, coiled anchor chain & raked 4.6 m timber bowsprit!
 pushBox(gDark,1.35,.55,.52,0,.99,-11.0)
 pushCyl(gIron,.22,.22,1.05,10,0,1.22,-11.0,0,0,PI*.5)
 pushCyl(gIron,.36,.36,.08,10,-.58,1.22,-11.0,0,0,PI*.5)
 pushCyl(gIron,.36,.36,.08,10,.58,1.22,-11.0,0,0,PI*.5)
 pushBeam(gOchre,[0,1.25,-12.4],[0,2.55,-17.0],.12,.06,8)
 pushBeam(gRope,[0,2.50,-16.8],[0,6.8,-8.3],.024,.024,5)
 // Stern white-and-red life-ring buoy & jackstaff on counter stern
 pushCyl(gRed,.38,.38,.12,14,1.65,1.25,11.82,PI*.5,0,0)
 pushCyl(gLinen,.24,.24,.14,12,1.65,1.25,11.82,PI*.5,0,0)
 pushBeam(gOchre,[0,1.45,11.8],[0,4.2,12.5],.045,.03,6)

 // PORT PAINTED PADDLEWHEEL BOX (2.05 m radius sunburst with crisp gold S.S. MONARCH script!)
 {
  const R=2.05
  const pb=new T.CylinderGeometry(R,R,1.05,22,1,false,0,PI)
  pb.rotateZ(PI*.5)
  pb.rotateX(PI*.5)
  pb.translate(-3.55,1.16,-.20)
  gBurg.push(normalizeGeo(pb))
  const faceGeo=track(new T.CircleGeometry(R-.01,26,0,PI))
  {
   const pos=faceGeo.attributes.position,u=faceGeo.attributes.uv
   for(let i=0;i<pos.count;i++){
    u.setXY(i,pos.getX(i)/(2*(R-.01))+.5,pos.getY(i)/(R-.01))
   }
  }
  faceGeo.rotateY(-PI*.5)
  const faceMesh=new T.Mesh(faceGeo,matPaddleBox)
  faceMesh.position.set(-4.09,1.16,-.20)
  host.add(faceMesh)
  pushBox(gDeck,1.05,.14,4.3,-3.55,.72,-.20)
 }

 // EXPOSED UNFINISHED STARBOARD PADDLEWHEEL (raw iron-red spoked rims & missing buckets! Rocks slowly!)
 const stbdWheel=new T.Group()
 stbdWheel.position.set(3.62,1.18,-.20)
 host.add(stbdWheel)
 {
  const wr=[],ww=[],wi=[]
  const R=1.82,W=1.02
  for(const sx of [-W*.46,W*.46]){
   for(let i=0;i<18;i++){
    const a0=i/18*PI*2,a1=(i+1)/18*PI*2,am=(a0+a1)*.5
    const segLen=2*R*sinM(PI/18)+.03
    pushBox(wr,.085,.13,segLen,sx,sinM(am)*R,cosM(am)*R,am,0,0)
   }
   for(let i=0;i<8;i++){
    const a=i/8*PI*2
    pushBeam(wr,[sx,0,0],[sx,sinM(a)*R,cosM(a)*R],.048,.040,5)
   }
  }
  for(let i=0;i<16;i++){
   if(i===1||i===2||i===7||i===11||i===13)continue
   const a=i/16*PI*2
   pushBox(ww,W+.08,.07,.25,0,sinM(a)*(R-.04),cosM(a)*(R-.04),a+.45,0,0)
  }
  pushCyl(wi,.16,.16,W+.55,10,0,0,0,0,0,PI*.5)
  pushCyl(wi,.28,.28,.14,10,-W*.46,0,0,0,0,PI*.5)
  pushCyl(wi,.28,.28,.14,10,W*.46,0,0,0,0,PI*.5)
  const m1=finishParts(wr,matIronRed,disposables)
  const m2=finishParts(ww,matDeck,disposables)
  const m3=finishParts(wi,matIron,disposables)
  if(m1)stbdWheel.add(m1)
  if(m2)stbdWheel.add(m2)
  if(m3)stbdWheel.add(m3)
 }

 // OPEN FORWARD STEAMER PILOTHOUSE (z = -8.3, white clapboard + green sash + brass ship wheel + engine telegraph!)
 {
  const px=0,pz=-8.3,pw=3.05,pd=2.55,baseY=.72
  pushBox(gCabin,pw,1.04,.14,px,baseY+.52,pz-pd*.5)
  pushBox(gCabin,.14,1.04,pd,px-pw*.5,baseY+.52,pz)
  pushBox(gCabin,.14,1.04,pd,px+pw*.5,baseY+.52,pz)
  pushBox(gCabin,.92,1.04,.14,px-1.06,baseY+.52,pz+pd*.5)
  pushBox(gCabin,.92,1.04,.14,px+1.06,baseY+.52,pz+pd*.5)
  for(const sx of [-1,1])for(const sz of [-1,1]){
   pushBox(gGreen,.14,2.45,.14,px+sx*(pw*.5-.02),baseY+1.22,pz+sz*(pd*.5-.02))
  }
  pushBox(gGreen,.10,1.40,.10,px,baseY+1.72,pz-pd*.5)
  pushBox(gDark,pw+.58,.12,pd+.58,px,baseY+2.48,pz)
  pushBox(gRed,pw+.64,.08,pd+.64,px,baseY+2.40,pz)
  pushCyl(gBrass,.16,.14,.42,9,px,baseY+2.74,pz)
  // Visible oak-and-brass ship's wheel & binnacle compass inside pilothouse
  pushCyl(gDark,.10,.14,.92,8,px,baseY+.46,pz-.45)
  pushCyl(gBrass,.42,.42,.06,12,px,baseY+1.08,pz-.35,PI*.5,0,0)
  for(let k=0;k<8;k++){
   const a=k*PI/4
   pushBeam(gOchre,[px,baseY+1.08,pz-.35],[px+cosM(a)*.54,baseY+1.08+sinM(a)*.54,pz-.35],.020,.016,5)
  }
  // Capt. Alistair's brass Engine-Room Telegraph outside the pilothouse!
  const tx=1.08,tz=-6.35
  pushCyl(gBrass,.08,.14,1.02,8,tx,baseY+.51,tz)
  pushCyl(gBrass,.22,.22,.12,12,tx,baseY+1.12,tz,0,0,PI*.5)
  pushBeam(gIron,[tx,baseY+1.12,tz],[tx+.04,baseY+1.36,tz+.18],.018,.018,5)
  pushSphere(gOchre,.045,6,6,tx+.04,baseY+1.38,tz+.19)
 }

 // ── 3B. WALKABLE MIDSHIPS ENGINE ROOM (z = -5.6..+1.8, 2.9 m headroom, live rocking crank!) ──
 const engineCrank=new T.Group()
 engineCrank.position.set(0,1.22,-.20)
 host.add(engineCrank)
 {
  const baseY=.72,ez0=-5.6,ez1=1.8,ew=4.70,eh=2.88
  // Open-arched side walls with wide framed engine-room windows & generous fore/aft portals!
  for(const sx of [-1,1]){
   const wx=sx*ew*.5
   for(const pz of [ez0,ez0+2.5,ez0+5.0,ez1]){
    pushBox(gGreen,.15,eh,.15,wx,baseY+eh*.5,pz)
   }
   pushBox(gCabin,.12,.88,ez1-ez0,wx,baseY+.44,(ez0+ez1)*.5)
   pushBox(gGreen,.14,.12,ez1-ez0,wx,baseY+.92,(ez0+ez1)*.5)
   pushBox(gGreen,.16,.14,ez1-ez0,wx,baseY+eh-.08,(ez0+ez1)*.5)
  }
  // Open fore & aft archway headers (player walks cleanly underneath at y = 0.72..3.52!)
  for(const fz of [ez0,ez1]){
   pushBox(gCabin,1.25,eh,.14,-ew*.5+.62,baseY+eh*.5,fz)
   pushBox(gCabin,1.25,eh,.14,ew*.5-.62,baseY+eh*.5,fz)
   pushBox(gGreen,ew,.30,.16,0,baseY+eh-.15,fz)
  }
  // Hurricane deck roof over the engine room (with clerestory skylight hatch & vermilion trim!)
  pushBox(gDark,ew+.48,.12,(ez1-ez0)+.44,0,baseY+eh+.06,(ez0+ez1)*.5)
  pushBox(gRed,ew+.54,.07,(ez1-ez0)+.50,0,baseY+eh-.02,(ez0+ez1)*.5)
  pushBox(gGreen,1.8,.28,2.4,0,baseY+eh+.24,.1)

  // Centerpiece horizontal steam engine cylinder, cast-iron A-frame bearings, flywheel & crank!
  // Horizontal iron paddlewheel crankshaft spanning straight through the hull to both paddlewheels!
  pushCyl(gSteel,.13,.13,6.9,10,0,1.22,-.20,0,0,PI*.5)
  // Twin heavy cast-iron A-frame main bearing pedestals straddling the crank pit
  for(const ax of [-.92,.92]){
   pushBox(gIron,.22,.16,1.35,ax,baseY+.08,-.20)
   pushBeam(gIron,[ax,baseY+.12,-.78],[ax,1.22,-.20],.09,.08,6)
   pushBeam(gIron,[ax,baseY+.12,.38],[ax,1.22,-.20],.09,.08,6)
   pushCyl(gBrass,.21,.21,.28,10,ax,1.22,-.20,0,0,PI*.5) // brass journal caps!
  }
  // Horizontal cast-iron steam cylinder & brass steam chest just aft of the boiler (z = -1.6..-.9)
  pushCyl(gIron,.42,.42,1.25,12,0,1.22,-1.75,PI*.5,0,0)
  pushCyl(gBrass,.46,.46,.10,12,0,1.22,-1.14,PI*.5,0,0)
  pushCyl(gBrass,.46,.46,.10,12,0,1.22,-2.36,PI*.5,0,0)
  pushBox(gBrass,.56,.34,.92,0,1.62,-1.75) // brass slide-valve chest!
  // Curved copper main steam supply pipe flanking port side of dome into brass valve chest (keeps 0-PSI gauge clear!)
  pushBeam(gCopper,[-.56,2.45,-2.85],[-.68,2.15,-2.15],.075,.075,8)
  pushBeam(gCopper,[-.68,2.15,-2.15],[-.24,1.65,-1.75],.075,.075,8)
  // Spoked cast-iron flywheel on starboard crank end
  pushCyl(gIron,.68,.68,.12,16,.68,1.35,-.20,0,0,PI*.5)
  pushCyl(gSteel,.50,.50,.14,14,.68,1.35,-.20,0,0,PI*.5)
  // Brass grease cups & oil-can bench along the port engine rail
  pushBox(gDark,.46,.68,1.25,-2.05,baseY+.34,.25)
  pushCyl(gCopper,.10,.12,.26,8,-2.05,baseY+.82,.0)
  pushCyl(gBrass,.08,.10,.22,8,-2.05,baseY+.80,.48)

  // Live rocking crank-webs, crank-pin & polished steel connecting rod inside engineCrank!
  const ci=[],cs=[],cb=[]
  pushBox(ci,.12,.56,.18,-.28,.22,0)
  pushBox(ci,.12,.56,.18,.28,.22,0)
  pushCyl(cs,.07,.07,.68,10,0,.44,0,0,0,PI*.5) // crank pin
  pushBeam(cs,[0,.44,0],[0,.02,-1.18],.06,.055,8) // connecting rod toward steam cylinder!
  pushCyl(cb,.11,.11,.22,9,0,.44,0,0,0,PI*.5) // brass big-end bearing!
  const m1=finishParts(ci,matIron,disposables)
  const m2=finishParts(cs,matSteel,disposables)
  const m3=finishParts(cb,matBrass,disposables)
  if(m1)engineCrank.add(m1)
  if(m2)engineCrank.add(m2)
  if(m3)engineCrank.add(m3)
 }

 // ── 3C. WALKABLE AFT PASSENGER SALOON (z = +3.2..+9.6, 2.86 m headroom, funny bell at table!) ──
 const haloSprites=[]
 function addLanternHalo(x,y,z,nightScale,col=0xffdf96,parent=host,isFire=false){
  const sm=track(new T.SpriteMaterial({
   map:haloTex,color:col,transparent:true,opacity:.08,
   blending:T.AdditiveBlending,depthWrite:false
  }))
  const sp=new T.Sprite(sm)
  sp.position.set(x,y,z)
  sp.scale.set(nightScale*.24,nightScale*.24,1)
  parent.add(sp)
  const rec={sp,mat:sm,nightScale,isFire}
  haloSprites.push(rec)
  return rec
 }
 {
  const baseY=.72,sz0=3.2,sz1=9.6,sw=4.55,sh=2.86
  // Cream clapboard exterior & mahogany wainscoting, wide panoramic open saloon windows!
  for(const sx of [-1,1]){
   const wx=sx*sw*.5
   pushBox(gCabin,.14,.92,sz1-sz0,wx,baseY+.46,(sz0+sz1)*.5)
   pushBox(gMahog,.06,.88,sz1-sz0-.2,wx-sx*.06,baseY+.45,(sz0+sz1)*.5)
   pushBox(gGreen,.16,.14,sz1-sz0,wx,baseY+sh-.08,(sz0+sz1)*.5)
   for(const pz of [sz0,sz0+1.6,sz0+3.2,sz0+4.8,sz1]){
    pushBox(gGreen,.15,sh,.15,wx,baseY+sh*.5,pz)
   }
  }
  // Wide open front & stern doorways (centred at x = -0.8 so the port aisle walks straight through!)
  for(const fz of [sz0,sz1]){
   pushBox(gCabin,.82,sh,.14,-sw*.5+.41,baseY+sh*.5,fz)
   pushBox(gCabin,2.25,sh,.14,sw*.5-1.12,baseY+sh*.5,fz)
   pushBox(gGreen,sw,.34,.16,0,baseY+sh-.17,fz)
   pushBox(gBrass,1.52,.08,.18,-.72,baseY+sh-.36,fz)
  }
  // Saloon hurricane deck roof with decorative brass rail & vermilion trim
  pushBox(gDark,sw+.50,.12,(sz1-sz0)+.48,0,baseY+sh+.06,(sz0+sz1)*.5)
  pushBox(gRed,sw+.56,.07,(sz1-sz0)+.54,0,baseY+sh-.02,(sz0+sz1)*.5)

  // Framed "S.S. MONARCH SAILINGS: MON DRYDOCK / TUE DRYDOCK / WED STILL DRYDOCK" timetable!
  const ttBoard=new T.Mesh(
   track(new T.BoxGeometry(1.48,.92,.06)),
   [matMahogany,matMahogany,matMahogany,matMahogany,matTimetable,matTimetable]
  )
  ttBoard.position.set(1.05,baseY+1.68,sz0+.14)
  host.add(ttBoard)

  // Bolted-down mahogany passenger dining table (starboard side x = +0.55, leaving wide walkable port aisle!)
  const tx=.55,tz=6.45
  pushBox(gMahog,1.18,.09,3.35,tx,baseY+.82,tz)
  pushBox(gLinen,1.02,.02,3.12,tx,baseY+.875,tz) // crisp white saloon table runner!
  for(const lz of [tz-1.2,tz+1.2]){
   pushCyl(gMahog,.11,.15,.78,8,tx,baseY+.39,lz)
   pushBox(gMahog,.78,.08,.24,tx,baseY+.04,lz)
  }
  // Tilted brass soup tureen shimmed level with wooden wedges against Gilles's starboard list!
  pushBox(gOchre,.32,.07,.32,tx+.10,baseY+.91,tz+.25,0,0,.09)
  pushSphere(gBrass,.20,10,8,tx+.08,baseY+1.06,tz+.25,1.15,.80,1.15)
  pushSphere(gBrass,.05,6,6,tx+.08,baseY+1.24,tz+.25)
  // Mismatched pewter plates & tin coffee mugs along the table
  for(const [px,pz] of [[tx,tz-1.22],[tx-.34,tz-.22],[tx+.34,tz-.22],[tx-.34,tz+.85],[tx+.34,tz+.85]]){
   pushCyl(gSteel,.14,.12,.025,10,px,baseY+.895,pz)
   pushCyl(gCopper,.055,.055,.12,8,px+(px>tx?.16:-.16),baseY+.94,pz+.12)
  }
  // Six burgundy-velvet passenger dining chairs (4 along sides + 2 end chairs)
  const addChair=(cx,cz,ry)=>{
   const c=cosM(ry),s=sinM(ry)
   const at=(lx,lz)=>[cx+lx*c+lz*s,cz-lx*s+lz*c]
   pushBox(gMahog,.48,.06,.48,cx,baseY+.46,cz,0,ry,0)
   pushBox(gVelvet,.44,.07,.44,cx,baseY+.52,cz,0,ry,0)
   for(const [lx,lz] of [[-.20,-.20],[.20,-.20],[-.20,.20],[.20,.20]]){
    const [wx,wz]=at(lx,lz)
    pushBox(gMahog,.05,.46,.05,wx,baseY+.23,wz,0,ry,0)
   }
   const [bx,bz]=at(0,-.21)
   pushBox(gMahog,.48,.58,.06,bx,baseY+.78,bz,0,ry,0)
   pushBox(gVelvet,.38,.42,.05,bx+s*.02,baseY+.78,bz+c*.02,0,ry,0)
  }
  addChair(tx,tz-1.98,0)      // Head chair holding Gilles's Trial Bell #4!
  addChair(tx,tz+1.98,PI)     // Foot chair
  addChair(tx-.88,tz-.22,PI*.5)  // Port chair #1 (where Pretender #2 sits reading!)
  addChair(tx-.88,tz+.85,PI*.5)  // Port chair #2
  addChair(tx+.88,tz-.22,-PI*.5) // Starboard chair #1
  addChair(tx+.88,tz+.85,-PI*.5) // Starboard chair #2

  // FUNNY SALOON CENTREPIECE: Gilles's Cracked Trial Bell #4 strapped upright into the head chair
  // with a white linen dinner napkin draped over its front lip & rope lashed around its waist!
  const seatedBell=buildBellMesh(matBellCracked,matIron,disposables,1.24)
  seatedBell.position.set(tx,baseY+1.34,tz-1.90)
  seatedBell.rotation.z=-.05
  host.add(seatedBell)
  pushBox(gLinen,.46,.28,.12,tx,baseY+.96,tz-1.62,-.22,0,0) // crisp white dinner napkin bib!
  pushCyl(gRope,.34,.34,.065,12,tx,baseY+.88,tz-1.90)       // lashing strap holding bell in chair!
  // Open novel lying flat on the saloon table right in front of Pretender #2!
  pushBox(gBurg,.34,.04,.24,tx-.32,baseY+.90,tz+.85,0,.18,0)
  pushBox(gLinen,.30,.045,.20,tx-.32,baseY+.91,tz+.85,0,.18,0)

  // Overhead brass gimbal saloon lantern casting warm interior glow!
  pushCyl(gBrass,.04,.04,.46,6,tx,baseY+sh-.28,tz)
  pushCyl(gBrass,.18,.14,.08,8,tx,baseY+sh-.50,tz)
  const salBulbMat=track(new T.MeshStandardMaterial({
   color:0xffe6a8,emissive:0xffb242,emissiveIntensity:.65,roughness:.3,metalness:0
  }))
  const salBulb=new T.Mesh(track(new T.SphereGeometry(.11,8,6)),salBulbMat)
  salBulb.position.set(tx,baseY+sh-.60,tz)
  host.add(salBulb)
  addLanternHalo(tx,baseY+sh-.60,tz,1.35)
  host.userData.salBulbMat=salBulbMat
 }

 // ── 3D. TOWERING 11.8 m FUNNEL, RIVETED COPPER STEAM DOME WITH 0-PSI GAUGE & JACKSTAFF ──
 {
  const fx=0,fz=-3.55
  // Riveted iron boiler casing beneath the funnel
  pushBox(gIron,1.92,1.22,2.55,fx,1.32,fz)
  // RIVETED, SOOT-STREAKED COPPER STEAM DOME (no longer a smooth orange capsule!)
  const domeX=fx,domeZ=fz+.72
  const domeCyl=new T.Mesh(track(new T.CylinderGeometry(.56,.60,.78,20)),matCopperDome)
  domeCyl.position.set(domeX,2.30,domeZ)
  domeCyl.castShadow=true
  host.add(domeCyl)
  const domeCap=new T.Mesh(track(new T.SphereGeometry(.56,20,12,0,PI*2,0,PI*.52)),matCopperDome)
  domeCap.position.set(domeX,2.68,domeZ)
  domeCap.castShadow=true
  host.add(domeCap)
  // Physical 3D bolted cast-iron base flange collar with 12 hex bolt heads!
  pushCyl(gIron,.68,.70,.12,16,domeX,1.94,domeZ)
  for(let k=0;k<12;k++){
   const a=k/12*PI*2
   pushCyl(gSteel,.032,.032,.08,6,domeX+cosM(a)*.63,2.02,domeZ+sinM(a)*.63)
  }
  // Brass safety pop-valve & whistle pipe rising off the dome apex!
  pushCyl(gBrass,.11,.14,.28,10,domeX,3.34,domeZ)
  pushBeam(gIron,[domeX,3.44,domeZ],[domeX+.42,3.52,domeZ],.024,.020,6)
  pushSphere(gIron,.08,7,6,domeX+.44,3.50,domeZ) // counterweight ball on safety lever!
  // Readable white-faced BRASS PRESSURE GAUGE (pinned at 0 PSI - COLD SINCE 84!) facing aft into engine room!
  pushCyl(gBrass,.22,.22,.09,16,domeX,2.38,domeZ+.61,PI*.5,0,0)
  const gaugeFace=new T.Mesh(track(new T.CircleGeometry(.19,16)),matGauge)
  gaugeFace.position.set(domeX,2.38,domeZ+.662)
  host.add(gaugeFace)
  pushCyl(gCopper,.032,.032,.26,6,domeX,2.14,domeZ+.60)

  // Towering 11.8 m black-iron smokestack with wide vermilion & gold twin bands!
  pushCyl(gIron,.56,.62,9.8,16,fx,6.80,fz)
  pushCyl(gRed,.59,.59,1.55,16,fx,8.95,fz)
  pushCyl(gOchre,.60,.60,.28,16,fx,8.05,fz)
  pushCyl(gOchre,.60,.60,.28,16,fx,9.85,fz)
  pushCyl(gIron,.68,.58,.38,16,fx,11.75,fz)
  // Brass steamer whistle pipe bolted up the front of the funnel
  pushCyl(gBrass,.065,.065,6.6,8,fx,6.1,fz-.66)
  pushCyl(gBrass,.12,.12,.58,10,fx,9.55,fz-.66)
  // Tall 13.8 m signal jackstaff rising above pilothouse with masthead lantern & fluttering pennant!
  pushBeam(gDark,[fx,3.15,-8.3],[fx,13.8,-8.3],.11,.055,8)
  pushBeam(gOchre,[-1.8,11.4,-8.3],[1.8,11.4,-8.3],.045,.040,6)
  for(const [gx,gz] of [[-6.8,-8.0],[7.4,-8.0],[-6.8,1.2],[7.4,1.2]]){
   pushBeam(gRope,[fx,10.6,fz],[gx,.15,gz],.022,.022,5)
  }
  const mastBulbMat=track(new T.MeshStandardMaterial({
   color:0xffe6a2,emissive:0xffb848,emissiveIntensity:.50,roughness:.3,metalness:0
  }))
  const mastBulb=new T.Mesh(track(new T.CylinderGeometry(.14,.14,.40,8)),mastBulbMat)
  mastBulb.position.set(.44,13.4,-8.3)
  host.add(mastBulb)
  pushBeam(gIron,[0,13.68,-8.3],[.44,13.68,-8.3],.03,.03,5)
  pushCyl(gBrass,.18,.18,.08,8,.44,13.60,-8.3)
  pushCyl(gBrass,.17,.18,.08,8,.44,13.18,-8.3)
  addLanternHalo(.44,13.4,-8.3,2.35)
  host.userData.mastBulbMat=mastBulbMat

  // Fluttering swallowtail Monarch burgee pennant
  const penGroup=new T.Group()
  penGroup.position.set(0,13.62,-8.3)
  host.add(penGroup)
  const penGeo=track(new T.PlaneGeometry(2.65,.96,8,2))
  penGeo.translate(1.32,0,0)
  const penBase=new Float32Array(penGeo.attributes.position.array)
  penGroup.add(new T.Mesh(penGeo,matPennant))
  host.userData.pennant={group:penGroup,geo:penGeo,base:penBase}
 }

 // ── 4. FORWARD-MOUNTED STARBOARD BELL-FOUNDRY (100% VISIBLE FROM BOW APPROACH!) ──
 // 4A. Green-Sand Bell-Mould Flask & Swinging Molten-Bronze Crucible Derrick at FORWARD BOW (z = -11.4)!
 const mouldX=6.45,mouldZ=-11.4
 pushCyl(gIron,.82,.86,.72,14,mouldX,.36,mouldZ)
 pushCyl(gIron,.88,.88,.08,14,mouldX,.16,mouldZ)
 pushCyl(gIron,.88,.88,.08,14,mouldX,.56,mouldZ)
 pushCyl(gSand,.76,.76,.12,14,mouldX,.70,mouldZ)
 pushCone(gIron,.24,.18,10,mouldX,.80,mouldZ,PI,0,0) // pouring sprue funnel!
 const mouldGlowMesh=new T.Mesh(track(new T.CircleGeometry(.22,12)),matMolten)
 mouldGlowMesh.rotation.x=-PI*.5
 mouldGlowMesh.position.set(mouldX,.79,mouldZ)
 mouldGlowMesh.visible=false
 host.add(mouldGlowMesh)

 // Swinging Red-Iron Crucible Derrick anchored at (x = +7.35, z = -9.9) swinging forward over the bow mould!
 const derrickPivot=new T.Group()
 derrickPivot.position.set(7.35,0,-9.9)
 host.add(derrickPivot)
 {
  const dr=[],di=[]
  pushCyl(dr,.13,.15,4.6,8,0,2.3,0)
  pushBeam(dr,[0,4.25,0],[0,4.25,-1.95],.095,.085,7)
  pushBeam(dr,[0,2.65,0],[0,4.25,-1.45],.068,.068,6)
  pushCyl(di,.042,.042,2.15,6,0,3.20,-1.75)
  const m1=finishParts(dr,matIronRed,disposables)
  const m2=finishParts(di,matIron,disposables)
  if(m1)derrickPivot.add(m1)
  if(m2)derrickPivot.add(m2)
 }
 // Hanging iron yoke & glowing molten-bronze crucible pot
 const crucibleGroup=new T.Group()
 crucibleGroup.position.set(0,1.98,-1.75)
 derrickPivot.add(crucibleGroup)
 {
  const ci=[]
  pushCyl(ci,.31,.22,.50,12,0,0,0)
  pushBeam(ci,[-.38,.02,0],[.38,.02,0],.032,.032,6)
  pushBeam(ci,[-.38,.02,0],[0,.52,0],.026,.026,6)
  pushBeam(ci,[.38,.02,0],[0,.52,0],.026,.026,6)
  const m1=finishParts(ci,matIron,disposables)
  if(m1)crucibleGroup.add(m1)
  const moltenTop=new T.Mesh(track(new T.CircleGeometry(.26,12)),matEmber)
  moltenTop.rotation.x=-PI*.5
  moltenTop.position.set(0,.26,0)
  crucibleGroup.add(moltenTop)
 }
 // Live animated molten-bronze liquid pour stream from tilted crucible lip straight into bow bell mould!
 const pourStream=new T.Mesh(track(new T.CylinderGeometry(.052,.088,1.32,10)),matMolten)
 pourStream.position.set(mouldX,1.36,mouldZ)
 pourStream.visible=false
 host.add(pourStream)

 // 4B. Firebrick & Iron-Banded Charcoal Cupola Furnace JUST AFT of the mould (x = +7.15, z = -7.2)
 // Firebox faces forward-and-inboard so the blazing hearth AND pour stream both greet bow approaches!
 const cupX=7.15,cupZ=-7.2
 {
  pushBox(gBrick,2.15,.38,2.15,cupX,.19,cupZ)
  pushCyl(gBrick,.88,.96,2.55,14,cupX,1.62,cupZ)
  for(const by of [.80,1.56,2.32]){
   pushCyl(gIron,.96,.96,.09,14,cupX,by,cupZ)
  }
  pushCone(gIron,1.00,.98,12,cupX,3.35,cupZ)
  pushCyl(gIron,.36,.40,2.85,10,cupX,5.10,cupZ)
  pushCone(gIron,.58,.24,10,cupX,6.58,cupZ)
  // Blazing charcoal firebox angled toward bow-port (-x, -z) so it shines clearly on bow approach!
  const emberMesh=new T.Mesh(track(new T.BoxGeometry(.32,.78,.94)),matEmber)
  emberMesh.position.set(cupX-.68,.92,cupZ-.56)
  emberMesh.rotation.y=.68
  host.add(emberMesh)
  pushBox(gIron,.16,.14,1.08,cupX-.76,1.34,cupZ-.62,0,.68,0)
  addLanternHalo(cupX-.88,.98,cupZ-.74,2.65,0xff8e2c,host,true)
  // Overflowing timber charcoal bunker right behind the furnace
  pushBox(gDark,1.45,.78,1.55,cupX,.39,cupZ+1.95)
  pushSphere(gCoal,.62,8,6,cupX,.82,cupZ+1.95,1.1,.52,1.2)
 }

 // Animated Twin Oak-and-Leather Forge Bellows (x = +5.75, z = -7.2)
 const bellowsTop=new T.Group()
 bellowsTop.position.set(cupX-.98,.85,cupZ+.15)
 host.add(bellowsTop)
 {
  pushCyl(gIron,.08,.09,.55,7,cupX-1.10,.76,cupZ+.15,0,0,PI*.5)
  pushBox(gDark,1.05,.09,.78,cupX-1.54,.66,cupZ+.15)
  pushCyl(gDark,.06,.07,.66,6,cupX-1.94,.33,cupZ+.15)
  const bt=[],bl=[],bh=[]
  pushBox(bt,1.06,.09,.76,-.54,.24,0)
  pushBox(bl,.92,.32,.68,-.52,.06,0)
  pushBeam(bh,[-.95,.28,0],[-1.52,.62,0],.032,.028,6)
  const m1=finishParts(bt,matDarkWood,disposables)
  const m2=finishParts(bl,matLeather,disposables)
  const m3=finishParts(bh,matOchre,disposables)
  if(m1)bellowsTop.add(m1)
  if(m2)bellowsTop.add(m2)
  if(m3)bellowsTop.add(m3)
 }

 // 4C. TIMBER BELL-TESTING GALLOWS (x = +6.65, z = +2.6) holding Cracked 1879 Bell & Gleaming Fresh Cast #7!
 {
  const gx=6.65,gz=2.6
  pushBeam(gDark,[gx-1.05,0,gz-.78],[gx-.92,3.25,gz],.10,.09,6)
  pushBeam(gDark,[gx-1.05,0,gz+.78],[gx-.92,3.25,gz],.10,.09,6)
  pushBeam(gDark,[gx+1.05,0,gz-.78],[gx+.92,3.25,gz],.10,.09,6)
  pushBeam(gDark,[gx+1.05,0,gz+.78],[gx+.92,3.25,gz],.10,.09,6)
  pushBox(gDark,2.35,.22,.22,gx,3.25,gz)
  pushBox(gRed,2.45,.08,.28,gx,3.38,gz)
  const oldBell=buildBellMesh(matBellCracked,matIron,disposables,1.22)
  oldBell.position.set(gx-.50,3.15,gz)
  oldBell.rotation.z=.09
  host.add(oldBell)
  const newBell=buildBellMesh(matBellFresh,matIron,disposables,1.30)
  newBell.position.set(gx+.50,3.15,gz)
  host.add(newBell)
  host.userData.oldBell=oldBell
  host.userData.newBell=newBell
  // Bronze slag skimming tray & ore chunks beside gallows (find.bronze-dross-box at 6.6, 5.2)
  pushBox(gDark,1.08,.38,.82,6.6,.19,5.2)
  pushBox(gCopper,.90,.08,.64,6.6,.41,5.2)
 }

 // ── 5. PORT WING-WALL: SIGNBOARD, CLANKING BILGE PUMP, BOW ANGLER PROPS & STERN LANTERNS ──
 // Painted dockyard signboard facing visitors stepping up from the stern skiff wharf!
 pushCyl(gDark,.06,.07,1.95,6,-7.05,.98,13.78)
 pushCyl(gDark,.06,.07,1.95,6,-5.40,.98,13.42)
 const signBoard=new T.Mesh(
  track(new T.BoxGeometry(2.08,1.04,.08)),
  [matDarkWood,matDarkWood,matDarkWood,matDarkWood,matSign,matSign]
 )
 signBoard.position.set(-6.22,1.62,13.60)
 signBoard.rotation.set(0,.20,0)
 signBoard.castShadow=true
 host.add(signBoard)

 // Tall Red-Iron Caisson Bilge Pump (x = -6.85, z = -4.8) + Animated Rocker Beam & Frothy Curved Discharge Arc!
 pushBox(gDark,.88,.22,.92,-6.85,.11,-4.8)
 pushCyl(gRed,.22,.26,1.18,10,-6.85,.78,-4.8)
 pushCyl(gIron,.14,.14,.85,8,-7.32,.86,-4.8,0,0,PI*.5)
 const bilgeBeam=new T.Group()
 bilgeBeam.position.set(-6.85,1.38,-4.8)
 host.add(bilgeBeam)
 {
  const br=[],bi=[]
  pushBeam(br,[-.25,0,0],[.95,.22,0],.045,.040,6)
  pushCyl(bi,.05,.05,.52,6,0,-.22,0)
  pushCyl(bi,.04,.04,.34,6,.95,.22,0,PI*.5,0,0)
  const m1=finishParts(br,matIronRed,disposables)
  const m2=finishParts(bi,matIron,disposables)
  if(m1)bilgeBeam.add(m1)
  if(m2)bilgeBeam.add(m2)
 }
 const bilgeSplash=new T.Group()
 bilgeSplash.visible=false
 host.add(bilgeSplash)
 const arcCurve=new T.QuadraticBezierCurve3(
  new T.Vector3(-7.72,.84,-4.8),
  new T.Vector3(-8.32,.56,-4.8),
  new T.Vector3(-8.74,-.72,-4.8)
 )
 bilgeSplash.add(new T.Mesh(track(new T.TubeGeometry(arcCurve,16,.056,8,false)),matSplash))
 const bilgeRingMat=track(new T.MeshBasicMaterial({map:foamTexA,color:0xeef8fc,transparent:true,opacity:.68,depthWrite:false,side:T.DoubleSide}))
 const bilgeRing=new T.Mesh(track(new T.PlaneGeometry(1.45,1.45)),bilgeRingMat)
 bilgeRing.rotation.x=-PI*.5
 bilgeRing.position.set(-8.74,-.67,-4.8)
 bilgeSplash.add(bilgeRing)
 const bilgeDrops=[]
 const dropMat=track(new T.SpriteMaterial({map:smokeTex,color:0xe8f6fb,transparent:true,opacity:.62,depthWrite:false}))
 for(let i=0;i<8;i++){
  const sp=new T.Sprite(dropMat)
  sp.scale.set(.18,.18,1)
  bilgeSplash.add(sp)
  bilgeDrops.push({m:sp,ph:i/8,ang:(i/8)*PI*2})
 }

 // Shipwright oak knees, pitch barrels & rivet keg (find.rivet-keg at -6.5, 10.2)
 pushBox(gDark,1.95,.82,.74,-6.85,.41,1.6)
 pushCyl(gDark,.26,.24,.66,10,-6.65,.33,10.2)
 pushCyl(gCopper,.27,.27,.06,10,-6.65,.66,10.2)
 pushCyl(gDark,.30,.28,.76,10,-6.85,.38,9.25)
 pushCyl(gIron,.31,.31,.05,10,-6.85,.56,9.25)
 pushCyl(gIron,.31,.31,.05,10,-6.85,.22,9.25)
 // Bow bridge stacked spare oak planks + Pretender #1's UNTOUCHED red-oxide paint pail, brush & fishing rod!
 for(let k=0;k<3;k++)pushBox(gDeck,3.6,.10,.36,-4.4,.05+k*.11,-16.05+(k%2)*.06)
 pushBox(gDark,.72,.44,.52,-1.55,.22,-16.35) // crate beside Pretender #1 holding his untouched paint pail!
 pushCyl(gRed,.18,.15,.30,9,-1.55,.59,-16.35) // untouched red-oxide paint pail!
 pushBeam(gOchre,[-1.55,.72,-16.35],[-1.32,1.08,-16.25],.018,.014,5) // dry paintbrush sticking out!
 // Cane fishing pole & dangling hemp line drooping off the bow bridge into the river!
 pushBeam(gOchre,[-2.40,.98,-17.16],[-2.40,1.56,-19.95],.020,.008,6)
 pushBeam(gRope,[-2.40,1.56,-19.95],[-2.40,-.72,-20.02],.006,.006,4)
 pushSphere(gRed,.055,6,5,-2.40,-.70,-20.02) // red fishing bobber floating on the river!

 // Stern Skiff-Wharf Lantern Posts (quarter-size halos by day, soft warm glow at dusk!)
 const postBulbMats=[]
 for(const lx of [-2.5,2.5]){
  pushCyl(gDark,.065,.08,2.15,7,lx,.72,20.1)
  pushBeam(gIron,[lx,1.76,20.1],[lx-(lx>0?.32:-.32),1.76,20.1],.03,.03,5)
  const bx=lx-(lx>0?.28:-.28)
  pushCyl(gBrass,.11,.12,.06,7,bx,1.68,20.1)
  pushCyl(gBrass,.10,.11,.06,7,bx,1.40,20.1)
  const bm=track(new T.MeshStandardMaterial({
   color:0xffe49a,emissive:0xffad42,emissiveIntensity:.45,roughness:.35,metalness:0
  }))
  postBulbMats.push(bm)
  const bmesh=new T.Mesh(track(new T.CylinderGeometry(.082,.082,.25,7)),bm)
  bmesh.position.set(bx,1.54,20.1)
  host.add(bmesh)
  addLanternHalo(bx,1.54,20.1,1.30)
 }

 // ── 6. NON-STACKING LACY WAVE-MOVING ICE-HUT FOAM (COOLED & DIMMED AT DUSK!) ──
 const foamSpots=[
  {x:-7.8,z:-15.2,yaw:.2},{x:8.6,z:-15.2,yaw:1.1},
  {x:-7.8,z:-8.4,yaw:.8},{x:8.6,z:-8.4,yaw:2.2},
  {x:-7.8,z:-1.6,yaw:1.5},{x:8.6,z:-1.6,yaw:.4},
  {x:-7.8,z:5.2,yaw:2.1},{x:8.6,z:5.2,yaw:.9},
  {x:-7.8,z:12.0,yaw:.5},{x:8.6,z:12.0,yaw:1.8},
  {x:-7.8,z:16.8,yaw:1.3},{x:8.6,z:16.8,yaw:2.6},
  {x:-3.8,z:-17.8,yaw:.4},{x:4.2,z:-17.8,yaw:1.9},
  {x:-3.4,z:20.4,yaw:1.2},{x:3.4,z:20.4,yaw:2.5}
 ]
 const foamPartsA=[],foamPartsB=[]
 for(let i=0;i<foamSpots.length;i++){
  const f=foamSpots[i]
  const pA=new T.PlaneGeometry(2.55,2.55)
  pA.rotateX(-PI*.5);pA.rotateY(f.yaw+(i%5)*.9);pA.translate(f.x,-.69,f.z)
  foamPartsA.push(normalizeGeo(pA))
  const pB=new T.PlaneGeometry(2.85,2.85)
  pB.rotateX(-PI*.5);pB.rotateY(f.yaw+1.7+(i%4)*.7);pB.translate(f.x,-.71,f.z)
  foamPartsB.push(normalizeGeo(pB))
 }
 const foamMeshA=finishParts(foamPartsA,matFoamA,disposables,false)
 const foamMeshB=finishParts(foamPartsB,matFoamB,disposables,false)
 if(foamMeshA)host.add(foamMeshA)
 if(foamMeshB)host.add(foamMeshB)

 // Finish & add all static batched meshes
 const addMesh=(parts,mat,shadow=true)=>{
  const m=finishParts(parts,mat,disposables,shadow)
  if(m)host.add(m)
 }
 addMesh(gDeck,matDeck)
 addMesh(gDark,matDarkWood)
 addMesh(gMahog,matMahogany)
 addMesh(gVelvet,matVelvet)
 addMesh(gLinen,matLinen)
 addMesh(gDockHull,matDockHull)
 addMesh(gMonarch,matMonarchHull)
 addMesh(gRed,matIronRed)
 addMesh(gOchre,matOchre)
 addMesh(gBurg,matBurgundy)
 addMesh(gCabin,matCabin)
 addMesh(gGreen,matTrimGreen)
 addMesh(gBrass,matBrass)
 addMesh(gCopper,matCopper)
 addMesh(gIron,matIron)
 addMesh(gSteel,matSteel)
 addMesh(gLeather,matLeather)
 addMesh(gRope,matRope,false)
 addMesh(gBrick,matFirebrick)
 addMesh(gSand,matSand)
 addMesh(gCoal,matCoal)

 // ── 7. CHARCOAL CUPOLA SMOKE PLUME & RISING ORANGE FOUNDRY EMBER SPARKS ──
 const smokePuffs=[]
 for(let i=0;i<9;i++){
  const smat=track(new T.SpriteMaterial({map:smokeTex,color:0xe8e4de,transparent:true,opacity:.40,depthWrite:false}))
  const sp=new T.Sprite(smat)
  host.add(sp)
  smokePuffs.push({m:sp,mat:smat,phase:i/9})
 }
 const emberSparks=[]
 const sparkMat=track(new T.SpriteMaterial({
  map:sparkTex,color:0xffb844,transparent:true,opacity:.85,
  blending:T.AdditiveBlending,depthWrite:false
 }))
 const spRng=seeded(1879)
 for(let i=0;i<28;i++){
  const sp=new T.Sprite(sparkMat)
  const sc=.09+spRng()*.13
  sp.scale.set(sc,sc,1)
  host.add(sp)
  emberSparks.push({
   m:sp,ph:spRng(),spd:.38+spRng()*.45,
   ox:(spRng()-.5)*1.0,oz:(spRng()-.5)*1.0,
   fromMould:i<14
  })
 }

 // ── 8. SHARED GPU CROWD (g.towns.throng) - 7 LIVED-IN SHIPYARD HANDS (2 CLEARLY PRETENDING!) ──
 let crowdList=null
 const crowdSpot=new T.Vector3(),crowdDir=new T.Vector3()
 function initDrydockCrowd(throng){
  const list=[]
  const addWorker=(spec,seed)=>{
   const r=seeded(seed%99991+1);r()
   const who=throng.add({
    as:spec.as,look:outfit(spec.as,r),
    size:women.has(spec.as)?.95+r()*.04:.99+r()*.05,
    thing:spec.prop||null
   })
   who.offset=0
   who.shotId=false
   list.push({...spec,who,seed})
  }
  // 1. Starboard bow riveter hammering bolted copper emergency hull patch from starboard gangplank
  addWorker({as:'smith',x:3.95,y:.36,z:-7.6,tx:2.9,tz:-7.8,clip:'hammer',alt:'tend'},41101)
  // 2. Foundry bellows hand pumping the forward cupola forge
  addWorker({as:'deckhand',x:5.35,y:0,z:-8.55,tx:6.6,tz:-7.3,clip:'heave',alt:'tend'},41143)
  // 3. Foundry mould skimmer tending the forward bow bell-mould pouring sprue
  addWorker({as:'smith',x:5.45,y:0,z:-11.4,tx:6.45,tz:-11.4,clip:'tend',alt:'tally'},41167)
  // 4. Port oakum caulker working along the riveted red-oxide hull below S.S. MONARCH
  addWorker({as:'clerk',x:-5.65,y:0,z:-.25,tx:-3.5,tz:-.25,clip:'caulk',alt:'hammer'},41189)
  // 5. Engine-room oiler inside the walkable midships engine room inspecting the steam cylinder & valve chest
  addWorker({as:'deckhand',x:-1.55,y:.72,z:-1.35,tx:0,tz:-1.55,clip:'tend',alt:'mend'},41213)
  // 6. PRETENDER #1: Bow angler fishing off the bow cross-bridge beside his untouched red paint pail!
  addWorker({as:'merchant',x:-2.4,y:0,z:-16.95,tx:-2.4,tz:-20.0,clip:'angle',alt:'angle'},41251)
  // 7. PRETENDER #2: Saloon shirker seated comfortably in the aft port velvet chair across from Trial Bell #4!
  addWorker({as:'clerk',x:-.33,y:.72,z:7.30,tx:.55,tz:7.30,clip:'sit',alt:'sit'},41283)
  return list
 }

 // Real WebGPU point lights (colour/power/reach schema!)
 let furnacePower=1.0
 if(kit.lights){
  kit.lights.push(
   {x:cupX-1.05,y:1.25,z:cupZ-.85,colour:0xff7e24,power:18,reach:18,on:()=>furnacePower},
   {x:mouldX,y:1.55,z:mouldZ,colour:0xffa834,power:18,reach:16,on:()=>furnacePower>1.15?1.25:0},
   {x:.55,y:3.0,z:6.45,colour:0xffb858,power:9,reach:10,on:g=>(g.day??1)<.8?1-(g.day??1)*.75:.28},
   {x:0,y:1.4,z:20.1,colour:0xffad50,power:10,reach:14,on:g=>(g.day??1)<.75?1-(g.day??1)*.85:0},
   {x:0,y:13.4,z:-8.3,colour:0xffca68,power:15,reach:28,on:g=>(g.day??1)<.75?1-(g.day??1)*.88:0}
  )
 }

 // ── 9. LIVE PER-FRAME ANIMATION TICK ──
 const mastBulbMat=host.userData.mastBulbMat
 const salBulbMat=host.userData.salBulbMat
 const pennant=host.userData.pennant
 const oldBell=host.userData.oldBell
 const newBell=host.userData.newBell
 const prevTurn=kit.turn
 kit.turn=env=>{
  prevTurn?.(env)
  const {t=0,g,state,night=0}=env||{}
  const wTime=g?.w?.time??t
  const dusk=maxM(0,min(1,night*1.25))
  const stMap=state?.state??g?.w?.province?.sites?.state

  // Live two-player / solo bell-foundry pour animation!
  const pourSt=stMap?.['monarch-drydock.bellPour']
  const pourActive=!!(pourSt&&pourSt.until>wTime)
  const pourFrac=pourActive?min(1,maxM(0,(wTime-(pourSt.at||wTime))/maxM(1,(pourSt.until-(pourSt.at||wTime))))):0
  const pouring=pourActive&&pourFrac>.16&&pourFrac<.84

  // Live solo caisson bilge pump animation (20 s timed window)
  const pumpAt=stMap?.['monarch-drydock.monarch-bilge-pump.at']
  const pumpAge=pumpAt!=null?wTime-pumpAt:999
  const pumping=pumpAge>=0&&pumpAge<20

  // Furnace firelight & pulsing charcoal embers
  const firePulse=.88+.16*sinM(t*5.4)+.08*cosM(t*9.1)
  furnacePower=(.62+dusk*.68+(pourActive?.90:0))*firePulse
  matEmber.emissiveIntensity=(1.40+(pourActive?1.65:0))*firePulse

  // Twin leather forge bellows pump steadily (faster during pour!)
  const belRate=pourActive?5.8:1.6
  bellowsTop.rotation.z=.08+(.5+.5*sinM(t*belRate))*(pourActive?.24:.11)

  // Swinging forward iron crucible derrick & blazing molten-bronze pour stream (unobstructed from bow!)
  if(pourActive){
   const swing=min(1,pourFrac*4.5)*(pourFrac>.85?maxM(0,(1-pourFrac)/.15):1)
   derrickPivot.rotation.y=.50+swing*.05 // aligns crucible at (6.45, -11.4) directly over bow mould!
   const tilt=pouring?sinM((pourFrac-.16)/.68*PI)*1.08:0
   crucibleGroup.rotation.z=-tilt
   pourStream.visible=pouring&&tilt>.22
   mouldGlowMesh.visible=pouring&&tilt>.22
   if(pourStream.visible){
    const sc=.86+.26*sinM(t*18)
    pourStream.scale.set(sc,1,sc)
   }
  }else{
   derrickPivot.rotation.y=.34+sinM(t*.38)*.08
   crucibleGroup.rotation.z=sinM(t*.7)*.04
   pourStream.visible=false
   mouldGlowMesh.visible=false
  }

  // Bell-testing gallows: fresh casting #7 swings vigorously during & right after pour!
  if(oldBell)oldBell.rotation.z=.09+sinM(t*.9)*.025
  if(newBell){
   const ringAmp=pourActive&&pourFrac>.62?.36:(.03)
   newBell.rotation.z=sinM(t*(pourActive?4.6:1.1))*ringAmp
  }

  // Port caisson bilge pump rocker beam & curved frothy overboard discharge arc!
  if(pumping){
   bilgeBeam.rotation.z=sinM(t*5.4)*.32
   bilgeSplash.visible=true
   if(waterArcTex)waterArcTex.offset.y=-t*3.2
   const sp=.92+.18*sinM(t*9)
   bilgeRing.scale.set(sp,sp,1)
   bilgeRing.rotation.z=t*.9
   for(const d of bilgeDrops){
    const u=(t*1.6+d.ph)%1
    const r=.12+u*.58
    d.m.position.set(-8.74+cosM(d.ang)*r,-.64+sinM(u*PI)*.42,-4.8+sinM(d.ang)*r)
    const sc=.14+u*.24
    d.m.scale.set(sc,sc,1)
   }
  }else{
   bilgeBeam.rotation.z=-.12+sinM(t*.5)*.02
   bilgeSplash.visible=false
  }

  // Exposed starboard paddlewheel & interior midships engine crank rock gently in unison!
  const wheelRock=sinM(t*.72)*.07
  stbdWheel.rotation.x=wheelRock
  engineCrank.rotation.x=wheelRock*1.6

  // Fluttering swallowtail Monarch burgee pennant
  if(pennant){
   const bp=pennant.geo.attributes.position
   for(let i=0;i<bp.count;i++){
    const bx=pennant.base[i*3],by=pennant.base[i*3+1],bz=pennant.base[i*3+2]
    const u=maxM(0,bx/2.65)
    bp.setXYZ(i,bx,by+sinM(t*4.4-u*4.0)*.08*u,bz+cosM(t*3.7-u*3.5)*.16*u)
   }
   bp.needsUpdate=true
   pennant.group.rotation.y=-.18+sinM(t*.6)*.14
  }

  // Charcoal cupola smoke plume rising high into the French River gorge!
  for(const p of smokePuffs){
   const u=(t*.15+p.phase)%1
   p.m.position.set(cupX+u*2.8+sinM(t*1.2+p.phase*6.28)*.32,6.65+u*5.2,cupZ+u*.9)
   const sc=.65+u*2.8
   p.m.scale.set(sc,sc*.88,1)
   p.mat.opacity=sinM(u*PI)*(.38+(pourActive?.18:0))*(1-u*.35)
  }

  // Rising glowing orange foundry ember sparks (visible cleanly from the bow approach!)
  sparkMat.opacity=.48+dusk*.42+(pourActive?.32:0)
  for(const e of emberSparks){
   const u=(t*e.spd+e.ph)%1
   const useMould=e.fromMould&&pourStream.visible
   const bx=useMould?mouldX:cupX-.45
   const by=useMould?.86:6.45
   const bz=useMould?mouldZ:cupZ
   e.m.position.set(
    bx+e.ox*u*(useMould?1.2:.90)+sinM(t*3.5+e.ph*6.28)*.24*u,
    by+u*(useMould?3.2:3.6),
    bz+e.oz*u*(useMould?1.2:.90)
   )
   e.m.visible=!e.fromMould||pourStream.visible
  }

  // Lacy broken Ice-Hut-style river foam that drifts with waves & dims/cools smoothly at dusk!
  const fR=.95-dusk*.58,fG=.98-dusk*.52,fB=1.0-dusk*.44
  if(foamMeshA){
   foamMeshA.position.set(sinM(t*1.30)*.16,sinM(t*1.85)*.03,cosM(t*1.12)*.16)
   const sa=1+sinM(t*1.55)*.05
   foamMeshA.scale.set(sa,1,1+cosM(t*1.40)*.05)
   matFoamA.color.setRGB(fR,fG,fB)
   matFoamA.opacity=(.30+.15*(.5+.5*sinM(t*1.65)))*(1-dusk*.45)
  }
  if(foamMeshB){
   foamMeshB.position.set(cosM(t*1.08+1.3)*.20,cosM(t*1.60+.8)*.03,sinM(t*1.25+2.0)*.18)
   const sb=1+cosM(t*1.38+1.0)*.06
   foamMeshB.scale.set(sb,1,1+sinM(t*1.22+.7)*.05)
   matFoamB.color.setRGB(fR*.96,fG*.97,fB)
   matFoamB.opacity=(.24+.15*(.5+.5*cosM(t*1.42+1.8)))*(1-dusk*.45)
  }

  // Delicate quarter-size-by-day lamp halos softening into warm dusk glows!
  if(mastBulbMat)mastBulbMat.emissiveIntensity=.32+dusk*1.55
  if(salBulbMat)salBulbMat.emissiveIntensity=.45+dusk*1.35
  for(const bm of postBulbMats)bm.emissiveIntensity=.25+dusk*1.35
  for(const h of haloSprites){
   if(h.isFire){
    const hs=h.nightScale*(.40+.60*dusk+(pourActive?.40:0))*firePulse
    h.sp.scale.set(hs,hs,1)
    h.mat.opacity=(.20+.38*dusk+(pourActive?.30:0))*firePulse
   }else{
    const hs=h.nightScale*(.24+.76*dusk)
    h.sp.scale.set(hs,hs,1)
    h.mat.opacity=.08+dusk*.34+sinM(t*2.9)*.02*dusk
   }
  }

  // Shared GPU crowd placed in exact absolute floating-deck coordinates!
  const throng=g?.towns?.throng
  if(throng){
   if(!crowdList)crowdList=initDrydockCrowd(throng)
   const deckMat=(kit.root.parent&&kit.root.parent!==kit.scene?kit.root.parent:kit.root).matrix
   const placeWorker=(who,lx,ly,lz,localYaw,clip,runT,prop)=>{
    crowdSpot.set(lx,ly,lz).applyMatrix4(deckMat)
    crowdDir.set(-sinM(localYaw),0,-cosM(localYaw)).transformDirection(deckMat)
    who.put(crowdSpot.x,crowdSpot.y,crowdSpot.z,atan2(-crowdDir.x,-crowdDir.z),clip,runT,prop)
   }
   for(const e of crowdList){
    const yaw=atan2(-(e.tx-e.x),-(e.tz-e.z))
    const turn=((Math.floor(wTime*.18)+e.seed)%3)
    const clip=turn===0&&e.alt?e.alt:e.clip
    placeWorker(e.who,e.x,e.y||0,e.z,yaw,clip,wTime+e.seed*.07,e.prop||null)
   }
  }
 }

 onKitClose(kit,()=>{
  if(crowdList){for(const e of crowdList)e.who.leave();crowdList=null}
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// Ultra-cheap distant horizon silhouette (<= 3 batched draws, readable 1.65 km down the Lower French River gorge!).
export function distantMonarchDrydock(b,s){
 if(s.settle?.id!=='monarch-drydock')return
 // 35 m U-shaped timber drydock pontoon
 b.box('oak',0x3d2e20,-6.2,-.5,0,2.8,1.4,33.2)
 b.box('oak',0x3d2e20,6.6,-.5,0,3.6,1.4,33.2)
 b.box('oak',0x483828,.4,-.5,-16.5,16.0,1.4,2.2)
 b.box('oak',0x483828,.4,-.5,16.7,16.0,1.4,1.8)
 // Cradled 26 m S.S. Monarch riveted hull, pilothouse, engine house, aft saloon, paddle-box & towering funnel!
 b.box('plain',0x7c3020,0,.2,-.2,6.2,1.3,25.6)
 b.box('plain',0x6d2220,-3.5,1.4,-.2,1.1,2.4,4.2)
 b.box('plain',0xe5dcc4,0,1.9,-8.3,3.0,2.5,2.6)
 b.box('plain',0xe5dcc4,0,2.1,-1.9,4.7,2.8,7.4)
 b.box('plain',0xe5dcc4,0,2.1,6.4,4.5,2.8,6.4)
 b.round('plain',0x25282c,0,6.8,-3.55,.60,9.8,.56,8)
 b.round('plain',0x9e3222,0,8.95,-3.55,.63,1.6,.63,8)
 // Forward bow charcoal cupola furnace & masthead beacon
 b.round('plain',0x643224,7.15,2.4,-7.2,.96,3.6,.88,8)
 b.round('lit',0xff9830,6.45,1.2,-11.4,.52,.78,.52,6)
 b.round('lit',0xffc864,.44,13.4,-8.3,.38,.52,.38,6)
}

registerProp('monarch-drydock',buildMonarchDrydock)
