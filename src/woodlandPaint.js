// Drawings are in metres relative to the trunk, y up. A shared palette
// keeps the small tree portraits, twig sprays and entire copses in register.
import {paint,stroke,tau} from './wildPlants.js'
import {streetRandom} from '../shared/streets.js'

const {sin,cos,floor,max}=Math
const ink=[
 ['#10201e','#1b322b','#254034','#355536','#46643d','#587744','#789048','#94a859'],
 ['#101e1b','#1d3024','#2d4026','#465a2a','#647838','#7b8b3e','#9faa4b','#c5be69'],
 ['#381c1a','#58241a','#783020','#973823','#b75424','#d37229','#e89531','#fabb41'],
 ['#0e2020','#162e2e','#203b37','#274738','#355942','#486949','#688457','#8da462']
]
function twig(ctx,x,y,u,v,w,tone){
 ctx.strokeStyle=tone;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
}
const pigment=(family,value)=>ink[family][max(0,Math.min(7,floor(value)))]
function blot(ctx,x,y,w,h,c){
 ctx.fillStyle=c
 ctx.beginPath()
 ctx.ellipse(x,y,w,h,0,0,tau)
 ctx.fill()
}

// Resolve each limb into shaded sprays before rasterization. Individual
// crown outlines matter at 50–150 m, especially against a low evening sky.
function crown(ctx,r,kind,variant){
 const pine=kind===0,spruce=kind===3,conifer=pine||spruce
 const drift=(variant?1:-1)*(pine?.09:.022)
 const fir=spruce&&variant
 const X=t=>drift*t*t+t*.014*sin(t*8.4)
 const fork=pine?(variant?.45:.34):fir?.103:spruce?.19:.21
 const trunk=pine?.042:kind===1?.019:.031
 for(let j=0;j<34;j++){
  const t=j/34
  const w=trunk*(1.04-t*.97)
  const x=X(t),u=X(t+.032)
  const paper=kind===1&&t<.65
  twig(ctx,x,t-.006,u,t+.031,w,paper?'#b6ae91':'#4d3c31')
  twig(ctx,x+w*.24,t,u+w*.24,t+.031,w*.37,paper?'#938675':'#342b26')
  if(paper||j%3===1)twig(ctx,x-w*.4,t,u+w*.14,t+.003,.0035,'#30291c')
 }
 const count=pine?73:spruce?104:46
 for(let j=0;j<count;j++){
  const f=j/count
  const a=2.39*j+.68*r(),dx=cos(a),z=sin(a)
  const y=fork+(.983-fork)*f+(r()-.5)*.045+(pine&&variant?.027*sin(32.2*f):0)
  const radius=pine?.225-.18*f**3:fir?.213-.186*f:spruce?.157-.14*f:.187-.069*f*f
  const l=radius*(.54+.5*r())*(pine&&variant?.91+.26*dx:1)
  const h=conifer?(pine?.015:fir?.009:-.048)+.045*f+(r()-.5)*.08:.138-.073*f+r()*.112
  const x=X(y),b=l*dx,c=(pine?.137:.112)*(1-f)
  const n=conifer?16:21
  const light=(fir?1.3:.65)+f*1.97+r()*1.6+.41*z+.51*dx
  for(let i=0;i<n;i++){
   const t=i/n,u=t+1/n
   const px=x+b*t,py=y+h*t-c*t*(1-t)
   const q=x+b*u,v=y+h*u-c*u*(1-u)
   twig(ctx,px,py,q,v,(conifer?.0056:.009)*(1.01-t),kind===1?'#8e8064':'#49372a')
   if(t<.21||t<.43&&f<.36||r()<.084)continue
   const size=(conifer?.027:.056)*(.81+.76*r())*(1-.53*f)
   const angle=r()*tau
   const ox=px+size*.86*cos(angle),oy=py+size*.52*sin(angle)
   const lit=light+1.5*t+sin(angle)*.83+r()*.83
   twig(ctx,px,py,ox,oy,.006,pigment(kind,lit-2.1))
   blot(ctx,ox,oy,size*.51,size*.43,pigment(kind,lit-1.59))
   for(let k=0;k<11;k++){
    const d=r()*tau,R=size*(.25+r()*.97),ex=ox+cos(d)*R,ey=oy+sin(d)*R
    const b=lit+sin(d)*1.42+r()*1.43-1.15
    if(conifer){
     twig(ctx,ox,oy,ex,ey,.0073,pigment(kind,b-.56))
     const yaw=d+(r()-.5)*1.27
     twig(ctx,ex,ey,ex+.016*cos(yaw),ey+.017*sin(yaw),.0038,pigment(kind,b+.58))
    }else{
     const radius=.0046+r()*.009
     blot(ctx,ex,ey,radius*1.23,radius,pigment(kind,b))
     blot(ctx,ex+.009,ey+.007,radius*.57,radius*.76,pigment(kind,b+.84))
    }
   }
  }
 }
}

// A fringe of dark cedar and alder under some mature trees interrupts
// the bright band of daylight between trunks on thin wooded islands.
function fringe(ctx,r){
 for(let i=0;i<24;i++){
  const x=(r()-.5)*.47,h=(.043+.112*r())*(1-1.67*Math.abs(x))
  const slope=(r()-.5)*.073
  twig(ctx,x,0,x+slope,h,.006,'#352c23')
  for(let j=0;j<18;j++){
   const t=r()
   const px=x+t*slope+(r()-.5)*.079*(1-t*t)
   const y=h*t
   const l=.004+r()*.012
   blot(ctx,px,y,l,l*1.12,pigment(3,1.19+1.7*t+1.59*r()))
   blot(ctx,px+.009,y+.005,l*.41,l*.5,pigment(1,t*3+1.6*r()))
  }
 }
}

// A dense shaded centre and broken, lit outer feathering. Very small
// portraits use fewer, broader brush marks to keep their coverage in mips.
function portrait(ctx,r,kind){
 const conifer=kind===0||kind===3,pine=kind===0
 const lean=(r()-.5)*(pine?.135:.077)
 const X=y=>lean*y+.012*sin(y*6)*y
 const fork=pine?.39:kind===3?.12:.24
 for(let i=0;i<9;i++){
  const t=i*.11
  twig(ctx,X(t),t-.024,X(t+.11),t+.11,(1.13-t)*(pine?.033:.024),kind===1&&t<.59?'#adaba0':'#453933')
 }
 if(conifer){
  const levels=pine?11:18
  for(let j=0;j<levels;j++){
   const f=j/levels,y=fork+(.98-fork)*f,spread=(pine?.24-.138*f*f:.185-.15*f)*(.74+r()*.46)
   for(let k=0;k<3;k++){
    const dir=k===0?-1:k===1?1:r()>.5?1:-1
    const b=spread*dir*(k===2?.29:.47+.53*r()),a=X(y)
    const dy=(pine?.05:-.038)+.068*f+r()*.065-.041
    twig(ctx,a,y,a+b,y+dy,.006*(1.27-f),'#392d24')
    const steps=5,shade=r()*2+f*2+(k===2?-.8:0)
    for(let i=0;i<=steps;i++){
     const t=i/steps,px=a+b*t,py=y+dy*t-.11*t*(1-t)*(1-f)
     const l=(.6+.51*r())*(1-.48*f)*(.066+.044*r())*(1-.4*t)
     const width=.036*(1-.48*f)
     blot(ctx,px,py,width,l*.41,pigment(kind,shade+t-.82))
     for(let u=0;u<2;u++){
      const dx=(r()-.23)*dir*.046*(1-.54*f),h=l*(r()-.32)
      twig(ctx,px,py,px+dx,py+h,.018*(1.26-.57*f),
       pigment(kind,shade+2*t+h*26+r()*1.6-.76))
     }
    }
   }
  }
  twig(ctx,X(.93),.93,X(1),.995,.008,pigment(kind,5))
 }else{
  const count=kind===1?29:36
  for(let i=0;i<count;i++){
   const f=i/count,y=fork+(.85-fork)*f
   const b=(kind===1?.168:.23)*(1-.64*f**3)*(r()*.81+.21)*(i%2?1:-1)
   const a=X(y),py=y+.05+r()*.106
   twig(ctx,a,y,a+b,py,.007,kind===1&&f<.33?'#827766':'#45352a')
   const shade=f*1.9+r()*1.73
   for(let j=0;j<6;j++){
    const t=r(),x=a+b*t+(r()-.48)*.094,h=y+(py-y)*t+(r()-.45)*.112
    const l=(.021+r()*.052)*(1-.44*f)
    blot(ctx,x,h,l,l*.84,pigment(kind,shade+t*1.26-1))
    for(let u=0;u<3;u++){
     const d=r()*tau,m=l*(r()*.81+.42)
     blot(ctx,x+cos(d)*m,h+sin(d)*m,l*.53,l*.29,
      pigment(kind,shade+sin(d)*1.56+t*1.45+r()*2))
    }
   }
  }
 }
}

// At near range the same species palette is painted along each actual
// branch. The stem runs from the bottom centre of the square to its tip.
function spray(ctx,r,kind,variant){
 const pine=kind===0||kind===3
 const leaf=new Path2D()
 leaf.moveTo(0,0)
 if(kind===2){
  for(const [x,y] of [[-.66,-.16],[-.44,-.24],[-.71,-.61],[-.31,-.55],[-.28,-.79],[-.14,-.74],[0,-1],[.21,-.69],[.37,-.78],[.3,-.51],[.68,-.62],[.49,-.28],[.67,-.21]])leaf.lineTo(x,y)
 }else{
  leaf.bezierCurveTo(-.86,-.17,-.31,-.65,0,-1)
  leaf.bezierCurveTo(.19,-.69,.86,-.22,0,0)
 }
 leaf.closePath()
 stroke(ctx,'#523925',3.2,128,256,128,28)
 const n=pine?21:19
 for(let i=0;i<n;i++){
  const t=(i+r()*.59)/n,s=i%2?1:-1,x=128,y=240-194*t
  const dx=s*(55+r()*43)*(pine?1-.72*t*t:.7+.49*sin(3*t)-.21*t)
  const dy=-Math.min(26+r()*52,y-33)
  twig(ctx,x,y,x+dx,y+dy,1.9,'#64452d')
  const light=variant*.35+r()*2.12+.89*t
  for(let j=0;j<11;j++){
   const f=.05+j*.094,a=Math.atan2(dx,-dy)+(j%2?1:-1)*(1.23-.73*f)*(.57+.63*r())
   const u=x+dx*f,v=y+dy*f
   if(pine){
    const m=16+16*r(),p=sin(a)*m,q=-cos(a)*m
    twig(ctx,u,v,u+p,v+q,1.48,pigment(kind,light+f))
    for(let k=0;k<19;k++){
     const h=k/19,b=a+(k%2?1:-1)*(.19+r()*.98),l=(6+r()*12)*(1-.27*h)
     twig(ctx,u+p*h,v+q*h,u+p*h+l*sin(b),v+q*h-l*cos(b),.72+r()*1.55,pigment(kind,light+f+h*2.6+r()*2.7-.55))
    }
   }else{
    const l=8+r()*15
    ctx.save();ctx.translate(u,v);ctx.rotate(a);ctx.scale(l*(.61+r()*.45),l)
    ctx.fillStyle=pigment(kind,light+f*2.41+2.89*r());ctx.fill(leaf)
    ctx.clip(leaf)
    ctx.fillStyle='#331b1157';ctx.fillRect(0,-1,1,1)
    twig(ctx,0,0,0,-.9,.039,'#f5da8980')
    for(let j=1;j<4;j++)twig(ctx,0,-j*.16,-.44,-j*.16-.24,.022,'#ffda807a')
    ctx.restore()
   }
  }
 }
}

export function portraits(){
 const r=streetRandom(97103)
 const map=paint(2048,1024,ctx=>{
  function cell(x,y,w,h,draw){
   ctx.save()
   ctx.translate(x,y)
   ctx.beginPath();ctx.rect(3,3,w-6,h-6);ctx.clip()
   draw()
   ctx.restore()
  }
  for(let i=0;i<8;i++){
   cell(i*256,0,256,512,()=>{
    ctx.translate(128,505);ctx.scale(382,-452)
    crown(ctx,r,i%4,i>=4)
    if(i===0||i===3||i===5)fringe(ctx,streetRandom(37+i))
   })
   cell(i*256,768,256,256,()=>spray(ctx,r,i%4,i>>2))
  }
  for(let k=0;k<4;k++)cell(k*512,512,512,256,()=>{
   // Stagger the foot of the group below the bank to close backlit gaps
   // over rolling hills. Ragged flanks break the seam between groups.
   for(let j=0;j<27;j++){
    const x=34+(j%9)*54+r()*25
    const h=(.55+.45*r())*(j<9?207:j<18?141:98)*(1-.15*Math.abs(x/256-1))
    ctx.save()
    ctx.translate(x,217+(j/9|0)*15)
    ctx.scale(h*1.14,-h)
    portrait(ctx,r,r()<.45?3:r()<.53?0:k)
    ctx.restore()
   }
  })
 })
 map.name='Nipissing • forest plates'
 return map
}
