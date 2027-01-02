// Everything that grows in a town: trees in stone tubs, flower boxes, ivy on
// the walls. The leaves are cards from the garden sheet, laid out one by one.
import {bough} from './foliage.js'
import {onHarbourPaving} from '../shared/courtWalks.js'
import {streetRandom} from '../shared/streets.js'
import {tau,honey,granite,lime,iron} from './portsMason.js'
const {sin,cos,PI,floor,hypot,min,max}=Math
const geranium=0,blush=1,marigold=2,snapdragon=3,daisy=4,petunia=5,ivy=6,trailing=7,foxglove=9,hosta=10,nasturtium=11
const linden=12,cherry=13,box=14,rowan=15
// The tree, its height, and what flowers at its foot.
const beds={
 abbey:[cherry,[daisy,blush,foxglove,hosta]],
 forge:[rowan,[marigold,nasturtium,hosta]],
 fort:[box,[daisy,hosta,blush]],
}
const everywhere=[linden,[geranium,daisy,petunia,hosta,marigold,snapdragon]]
const unit=(x,y,z)=>{const l=hypot(x,y,z)||1;return [x/l,y/l,z/l]}

// Two crossed cards of one plant, h tall and w wide, leaning by lean towards a.
export function plant(b,kind,x,y,z,h,w,a,{lean=0,shade=1,color=0xffffff,cross=true}={}){
 if(b.style?.winter)return
 const top=[x+sin(a)*lean,y+h,z+cos(a)*lean]
 for(let i=0;i<(cross?2:1);i++){
  const q=a+i*PI/2,k=i?.8:1
  b.spray(kind,[x,y,z],i?[x+(top[0]-x)*.6,y+h*.93,z+(top[2]-z)*.6]:top,[cos(q)*w*k,0,-sin(q)*w*k],
   p=>unit((p[0]-x)*1.2+sin(a)*.35,.9*h+(p[1]-y)*.7,(p[2]-z)*1.2+cos(a)*.35),{steps:1,shade,color,flip:i?-1:1})
 }
}

// An open-grown crown. Limbs climb from the bole; sprays follow the limbs
// and fill the shell between them, so the middle stays dark and airy.
export function crown(b,rand,kind,h,girth){
 const mid=h*.68,reach=h*.32,tall=h*.33
 const bend=(rand()-.5)*.3,way=rand()*tau
 const bole=t=>[sin(way)*bend*t*t,t*mid*1.12,cos(way)*bend*t*t]
 b.tube('bark',0xffffff,Array.from({length:9},(_,i)=>bole(i/8)),t=>girth*(1.32-.95*t+.5*max(0,.12-t)),12,(p)=>.62+.38*min(1,p[1]*1.4))
 const normal=p=>unit(p[0],(p[1]-mid)*.9+reach*.42,p[2])
 const lit=p=>.5+.5*min(1,hypot(p[0]/reach,(p[1]-mid)/tall,p[2]/reach))
 const size=h*.163
 const leaf=(from,out,rise,roll,s)=>{
  const to=from.map((v,k)=>v+(k===1?rise:out[k?1:0])*s)
  const d=unit(to[0]-from[0],to[1]-from[1],to[2]-from[2])
  // Across the card, rolled about its own length.
  const f=unit(d[2],0,-d[0]),g=[d[1]*f[2]-d[2]*f[1],d[2]*f[0]-d[0]*f[2],d[0]*f[1]-d[1]*f[0]]
  const side=f.map((v,k)=>(v*cos(roll)+g[k]*sin(roll))*s*1.04)
  const shade=lit(to)*(.72+.31*rand()),flip=rand()<.5?-1:1
  if(!b.style?.winter&&(kind===cherry||kind===rowan)){
   b.spray(kind,from,to,side,normal,{bow:-.06*s,shade:kind===cherry?1.3*shade:shade,color:kind===cherry?0xffdcd2:0xcbd6a5,flip})
   return
  }
  // The harbour elms use the same cut branches as the lake. Dip the
  // tip and give the underside a little of the light off the road.
  let last
  for(let j=0;j<=2;j++){
   const t=j/2,pair=[-1,1].map(e=>{
    const p=from.map((v,k)=>v+(to[k]-v)*t+side[k]*e*.53)
    p[1]-=.16*s*t*t
    return b.vertex('bough',0xd2d1b1,p,normal(p),...bough(b.style?.winter?13:14,.5+.5*e*flip,t),shade*(.67+.33*t))
   })
   if(j)b.link('bough',last[0],last[1],pair[1],last[0],pair[1],pair[0])
   last=pair
  }
 }
 const limbs=11
 for(let i=0;i<limbs;i++){
  const a=i*2.399+rand()*.5,f=i/(limbs-1),t=.56+.4*f,start=bole(t*.94)
  const r=reach*(.93-.54*f)*(.64+.59*rand()),end=[start[0]+sin(a)*r,min(h*.96,start[1]+tall*(.55+.5*rand())),start[2]+cos(a)*r]
  const pt=u=>[start[0]+(end[0]-start[0])*u,start[1]+(end[1]-start[1])*(u**1.25),start[2]+(end[2]-start[2])*u]
  b.tube('bark',0xe8e2da,[0,.33,.66,1].map(pt),u=>girth*(.44-.36*u)*(1-.3*f),6,()=>.7)
  for(let j=0;j<4;j++){
   const u=.34+.18*j,q=a+(j%2?-1:1)*(.44+rand()*.94),tip=pt(u)
   const length=size*(.51+.38*rand()),rise=length*(.27+rand()*.74)
   const fork=t=>[tip[0]+sin(q)*length*t,tip[1]+rise*t*t,tip[2]+cos(q)*length*t]
   b.tube('bark',0xa89779,[tip,fork(.58),fork(1)],t=>girth*(.129-.104*t),4)
   for(let l=0;l<3;l++){
    const bearing=q+.91*(l-1)
    leaf(fork(.46+.22*l),[sin(bearing),cos(bearing)],rand()*.98-.27,(rand()-.5)*2.7,size*(.75+.49*rand()))
   }
  }
  leaf(end,[sin(a),cos(a)],.87,(rand()-.5)*2.3,size)
 }
}
// Clipped box: a ball on a stem, or a tall cone.
export function clipped(b,rand,h,girth){
 const cone=rand()<.5,mid=cone?h*.12:h*.68,reach=cone?h*.24:h*.27
 b.tube('bark',0xffffff,[[0,0,0],[.03,h*.35,0],[0,h*(cone?.7:.68),.02]],t=>girth*(1.1-.5*t),10,()=>.75)
 const n=cone?230:170
 for(let i=0;i<n;i++){
  const a=i*2.39996,f=(i+.5)/n
  let from,out
  if(cone){
   const t=1-Math.sqrt(1-f*.985),r=reach*(1-t)
   out=unit(sin(a),.42,cos(a));from=[sin(a)*r*.8,mid+(h-mid)*t*.97,cos(a)*r*.8]
  }else{
   const y=1-1.94*f,r=Math.sqrt(1-y*y)
   out=[sin(a)*r,y,cos(a)*r];from=[out[0]*reach*.7,mid+y*reach*.7,out[2]*reach*.7]
  }
  const s=.34+.09*rand(),to=from.map((v,k)=>v+out[k]*s*.55+(k===1?s*.5:0))
  const q=rand()*tau,d=unit(sin(q),(rand()-.5)*1.2,cos(q)),k=d[0]*out[0]+d[1]*out[1]+d[2]*out[2]
  const side=unit(d[0]-k*out[0],d[1]-k*out[1],d[2]-k*out[2]).map(v=>v*s*1.05)
  b.spray(box,from,to,side,out,{steps:1,shade:.61+.31*rand(),color:0xb8ba94,flip:rand()<.5?-1:1})
 }
}

export function planter(b,seed,l){
 const rand=streetRandom(seed)
 const [kind,flowers]=beds[l.port.kind]||everywhere
 // A tub of cut stone: plinth, battered bowl, rolled rim, black earth.
 b.round('stone',granite,0,0,0,1.34,.13,1.34,28)
 b.round('stone',granite,0,.13,0,1.2,.42,1.36,28,false)
 b.round('stone',lime,0,.55,0,1.4,.035,1.47,28,true)
 b.round('stone',lime,0,.585,0,1.47,.1,1.47,28,false)
 b.round('stone',lime,0,.685,0,1.47,.035,1.42,28,false,1)
 b.round('stone',lime,0,.72,0,1.42,.004,1.2,28,false,1)
 b.round('plain',0x2a2019,0,.6,0,1.21,.075,.2,18)
 const m=b.at(0,.62,0,rand()*tau)
 if(kind===box)clipped(m,rand,3+rand()*.7,.075)
 else crown(m,rand,kind,4.5+rand()*1.3,.13)
 for(let ring=0;ring<2;ring++)for(let i=0,n=ring?17:10;i<n;i++){
  const a=(i+rand()*.6)*tau/n,r=ring?1.06:.68
  const what=flowers[floor(rand()*flowers.length)],low=what===hosta
  const h=(low?.36:what===foxglove?.95:what===snapdragon?.6:.44)*(.85+.35*rand())
  plant(m,what,sin(a)*r,-.02,cos(a)*r,h,h*(what===foxglove?.7:low?1.75:1.25),a+(rand()-.5),{lean:ring?.16:.05,shade:.78+.3*rand()})
 }
}

// Cut tips from the same spruce as the forest and leave a few dry
// seed heads among them. The needles lie out over the snowy rim.
export function winterSprigs(b,rng,w){
 const n=max(3,Math.round(w*4))
 for(let i=0;i<n;i++){
  const x=w*((i+.5)/n-.5),s=i%2?1:-1
  const h=.39+.18*rng(),dx=s*(.08+.21*rng()),dz=.05+.21*rng()
  const stem=[x,-.041,0],tip=[x+dx,h,dz]
  b.beam('oak',0x69523b,stem,tip,.021)
  for(const angle of [0,1.22]){
   const edge=(q,u,t)=>b.vertex('bough',0xb5c7b4,[q[0]+u*.26*cos(angle),q[1]-u*dx*.31,q[2]+u*.26*sin(angle)],
    [0,.85,.53],...bough(3,(u+1)/2,t),t?.96:.64)
   const a=edge(stem,-1,0),c=edge(stem,1,0),d=edge(tip,1,1),e=edge(tip,-1,1)
   b.link('bough',a,c,d,a,d,e)
  }
  if(i%2){
   const twig=[x-.13*s,h+.15,.06]
   b.beam('oak',0x97734a,stem,twig,.014)
   b.facets('oak',0xb79a64,...twig,.029,.096,.012,5)
  }
 }
}

// A box under a window, w wide, its front towards positive z.
export function windowBox(b,rng,l,w){
 b.box('oak',l.dye,0,0,0,w,.26,.34)
 b.box('oak',honey,0,.225,.02,w+.06,.045,.37)
 for(const f of [-1,1])b.box('plain',iron,f*w*.36,-.13,0,.035,.15,.26)
 if(b.style?.winter){
  b.box('plain',0xced9df,0,.264,.01,w-.04,.062,.31)
  return winterSprigs(b.at(0,.32,0),rng,w-.09)
 }
 const main=[geranium,petunia,blush,marigold,nasturtium][floor(rng()*5)],second=[daisy,blush,geranium,hosta][floor(rng()*4)]
 const n=max(3,Math.round(w*4.4))
 for(let i=0;i<n;i++){
  const x=((i+.5)/n-.5)*(w-.14),what=i%3===1?second:main,h=.34+rng()*.12
  plant(b,what,x,.2,-.05+rng()*.06,h,h*1.3,(rng()-.5)*.6,{lean:.07,shade:.86+.24*rng(),cross:false})
  plant(b,i%2?main:second,x+.05,.17,.1,h*.74,h*1.05,(rng()-.5)*.7,{lean:.13,shade:.84+.24*rng(),cross:false})
 }
 for(let i=0;i<n*.62;i++){
  const x=((i+.5)/(n*.62)-.5)*(w-.1),d=.34+rng()*.26
  b.spray(i%3?trailing:ivy,[x,.27,.16],[x+(rng()-.5)*.1,.27-d,.24+rng()*.04],[.36,0,(rng()-.5)*.1],[0,.45,.9],{bow:.05,shade:.86+.2*rng()})
 }
}

// Ivy over a wall in the plane z, from x0 to x1, rising to h at its middle.
export function creeper(b,rng,x0,x1,h,z=.03){
 if(b.style?.winter)return
 const w=x1-x0,n=Math.round(w*h*1.5)
 for(let i=0;i<n;i++){
  const u=rng(),edge=Math.sin(PI*u)**.6,x=x0+w*u,y=.75+(h*edge-.4)*rng()
  const s=.75+.5*rng(),lean=(rng()-.5)*.35
  b.spray(ivy,[x,y,z+.03+.05*rng()],[x+lean*s,y-s,z+.05+.07*rng()],[s*1.05,lean*s,0],[lean*.4,.36,.86],{steps:1,shade:.74+.36*rng()})
 }
}

// A verge is cropped by feet on the path side and grows long against
// stone. Root the plants separately so a tuft can straddle a slope.
export function verge(b,d,rng,x,z,width,tall){
 const at=(u,v)=>{
  const [a,,c]=b.point(u,0,v)
  if(d.paved(a,c))return
  const p=d.world?.(a,c)
  if(p&&onHarbourPaving(d.port.id,p.x,p.z))return
  const y=d.height(a,c)
  if(y>.38)return [u,y-b.y,v]
 }
 const p=at(x,z)
 if(!p)return
 // White clover. Three round leaflets open from each joint. The small
 // cream heads stand above the mat on stems turned towards the light.
 const phase=rng()*tau
 for(let j=0;j<4;j++){
  const a=phase+j*2.4
  const base=at(x+sin(a)*width,z+cos(a)*width)
  if(!base)continue
  const [u,y,v]=base
  plant(b,j===1?daisy:hosta,u,y-.07,v,(tall?.27:.19)+.105*cos(a),width*(1.13+.29*sin(a)),a,{lean:.12*width,color:0xbabe76})
 }
 for(let i=0;i<7;i++){
  const a=i*2.4+phase,r=width*rng()
  const base=at(x+sin(a)*r,z+cos(a)*r)
  if(!base)continue
  const [u,y,v]=base,h=.046+.07*rng(),l=.035+rng()*.042
  for(let j=0;j<3;j++){
   const q=a+j*tau/3,c=cos(q)*l,s=sin(q)*l
   const leaf=(k,w,t)=>[u+s*k+c*w,y+h+l*t,v+c*k-s*w]
   b.face('oak',i%2?0x779747:0x668243,leaf(.04,0,-.17),leaf(.66,-.52,.3),leaf(1.18,0,.18),leaf(.66,.52,.42),.52)
  }
  if(i%3===1){
   b.beam('oak',0x71803c,[u,y-.05,v],[u,y+h+.05,v],.009)
   b.facets('lime',0xf7e9b9,u,y+h+.037,v,.031,.048,.018,5)
  }
 }
 // Splayed fescue, with a few seed heads among the blades.
 const [u,y,v]=p,H=tall?.35+.25*rng():.14+.14*rng()
 for(let i=0;i<15;i++){
  const a=phase+i*2.4,s=sin(a),c=cos(a),r=rng()*.095
  const tip=H*(.52+.48*rng()),lean=tip*(.09+.19*rng())
  const foot=[u+s*r,y-.065,v+c*r],end=[u+s*(r+lean),y+tip,v+c*(r+lean)]
  const edge=[foot[0]+c*.031,y-.04,foot[2]-s*.031]
  b.face('oak',i%3?0x879047:0xa49654,foot,edge,end,null,.31)
  if(tall&&i%6===0)b.beam('oak',0xc2a05c,end,[end[0]+s*.023,end[1]+.076,end[2]+c*.023],.013)
 }
}
