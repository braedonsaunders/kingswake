import {nextTask} from './landing.js'
import {warmLayout} from './webgpu/warmLayout.js'
import {seeded} from '../shared/rules.js'
import {enqueue,PRI,isCurtain} from './streamQueue.js'
import {PointLight} from 'three'
import {bell,dens,ringStones,ringClear} from '../shared/greatBeasts.js'
import {Mason} from './portsMason.js'
const {sin,cos,PI,hypot}=Math
const slate=0x51646a,pale=0xb5b19b,old=0x498478,gold=0xe9b662

function wrack(m,x,y,z,length,seed,strands=4){
 for(let i=0;i<strands;i++){
  const a=i*2.4+seed,r=.07*sin(a),k=length*(.75+.25*cos(17*a))
  const path=Array.from({length:13},(_,j)=>{
   const t=j/12
   return [x+r*t+.036*sin(7*t+a)*t,y-k*t,z+t*(.12+.08*cos(a))+sin(9*t+a)*.049*t]
  })
  m.tube('plain',i%2?0x696732:0x404722,path,t=>.018*(1.13-t),4)
 }
}

function oldHooks(m){
 // A broken shank in the cheek and the remains of a line under the hinge.
 for(const s of [-1,1]){
  const a=m.at(s*.48,s>0?-.203:-.132,s>0?-1.42:-1.71)
  const rust=0x9b582c
  a.tube('brass',rust,[[0,0,0],[s*.074,-.01,0],[s*.105,-.052,.013],[s*.114,-.128,.043],[s*.097,-.178,.092],[s*.058,-.18,.129],[s*.018,-.138,.138]],.016,7)
  a.tube('brass',0xb48658,[[s*.018,-.138,.138],[s*.056,-.117,.123]],t=>.016*(1-t),6)
  a.tube('brass',rust,Array.from({length:12},(_,i)=>[s*.105,-.21+.039*cos(i*2*PI/11),.082+.039*sin(i*2*PI/11)]),.01,5)
  a.tube('plain',0x88754b,[[s*.105,-.239,.082],[s*.131,-.286,.11],[s*.127,-.377,.264],[s*.079,-.39,.42]],.009,5)
  wrack(a,s*.105,-.225,.082,s>0?.33:.16,s)
 }
}

// The larger teeth on the lower jaw point back into the palate. Thin
// enough to disappear in the reduced skin, so carry these on the hinge.
function fangs(m){
 for(const s of [-1,1])for(let i=0;i<14;i++){
  if(i===3+s||i===9-s)continue
  const a=i*7.9+s,x=s*(.264+.018*cos(a)),z=-.69-.078*i-.014*sin(a)
  const y=-.322+.04*i/13,h=.14+.072*sin(13*a)**2
  m.tube('plain',i%3?0xd8cc9c:0xb2a17b,[[x,y,z],[x*.98,y+h*.63,z+.012],[x*.90,y+h,z+.048]],t=>.022*(1-t),6)
 }
}

function crown(m){
 for(const s of [-1,1]){
  m.tube('fire',0x59ffff,[[s*1.838,2.07,-2.78],[s*1.936,2.07,-2.78]],.203,16)
  m.tube('brass',0x0c241e,[[s*1.939,1.91,-2.8],[s*1.943,2.065,-2.8],[s*1.939,2.222,-2.8]],t=>.012+.054*sin(t*PI),10)
  for(const [x,y,z] of [[1.43,2.749,-2.94],[1.86,2.708,-2.23],[2.38,3.83,.35],[1.49,.914,-2.78],[2.994,2.376,.28],[3.18,1.332,.824]]){
   const rock=m.at(s*x,y-.059,z)
   for(let i=0;i<13;i++){
    const r=.041+.089*cos(7.4*i)**2,t=i*2.4,u=.079*Math.sqrt(i)
    const a=rock.at(u*sin(t),-.045-.062*sin(5*i),u*cos(t))
    const lip=r*(.94+.31*sin(7*i)),dx=.31*r*cos(t),dz=.31*r*sin(t)
    a.tube('plain',i%2?pale:0x8b8559,[[0,-.096,0],[0,0,0],[dx,lip,dz]],t=>r*(1.12-.78*t*t),7)
    a.facets('plain',0x3d4537,dx,lip-.011,dz,r*.32,.012,r*.31,6)
   }
   if(x>1.7||y<1)wrack(rock,s*.093,0,-.109,1.06+x*.26,s*x)
  }
  // Water threads draining from the beard and the lower edge of each fan.
  for(let i=0;i<8;i++){
   const fan=i>4,x=s*(fan?2.6+.27*(i-5):.63+i*.23),z=fan?.12+i*.08:-2.98+i*.127
   const y=fan?1.2:1.02-.11*i
   m.tube('spring',0xd7ffff,[[x,y,z],[x*1.074,y-.59,z-.15],[x*1.09,y-1.55,z-.23],[x*1.1,y-2.76-.35*cos(i*17),z-.26]],t=>(.023+.037*sin(7*i)**2)*(1-.88*t),5)
  }
 }
}

const trimmings=new Map()
export function trimOf(kind,palette){
 if(!trimmings.has(kind)){
  const m=new Mason()
  if(kind==='ironjaw'){
   oldHooks(m)
   const teeth=new Mason()
   fangs(teeth)
   trimmings.set('teeth',teeth.finish(palette))
  }
  else crown(m)
  trimmings.set(kind,m.finish(palette))
 }
 return trimmings.get(kind)
}

export function dressDeep(body,palette){
 const head=body.bones.head,warden=body.kind==='drowned'
 const trim=trimOf(body.kind,palette).clone()
 head.add(trim)
 if(!warden){
  body.teeth=trimmings.get('teeth').clone()
  body.bones.jaw.add(body.teeth)
 }
 if(warden)for(const s of [-1,1]){
  const light=new PointLight(0x76ffee,10,5.6)
  light.position.set(s*2.48,2.71,-3.35)
  head.add(light)
 }
 body.trim=trim
}

function carving(m){
 // Seven hands joined round a hole. The gilding stops on the broken lip.
 const hoop=(x,y,r,c,w,z)=>m.tube('brass',c,Array.from({length:29},(_,i)=>[x+r*sin(i*PI/14),y+r*cos(i*PI/14),z]),w,6)
 hoop(0,0,.89,old,.062,.03)
 hoop(0,0,.83,gold,.019,.065)
 hoop(0,0,.21,old,.072,.056)
 for(let i=0;i<7;i++){
  const a=i*2*PI/7,pt=(x,y)=>[x*cos(a)+y*sin(a),y*cos(a)-x*sin(a),.046]
  const [x,y]=pt(0,.694)
  hoop(x,y,.066,gold,.033,.06)
  for(const path of [[[0,.601],[0,.434]],[[.112,.34],[0,.434],[-.112,.34]],[[-.239,.5],[0,.574],[.239,.5]]])
   m.tube('brass',pale,path.map(([x,y])=>pt(x,y)),.033,5)
 }
}

const basalt=0x60615b,ash=0xa9a391,lichen=0x999745,mould=0x465029
// A block has the same fractures all the way down. The broken corners
// are deep at the coping, half gone by the black band under the water.
function block(b,w,d,base,top,seed,{r=Infinity,lean=0,tilt=0,tone=ash,rag=.11}={}){
 const rand=seeded(seed+8823),rim=[]
 for(const [x,z] of [[1,-1],[-1,-1],[-1,1],[1,1]]){
  const chip=.1+rand()*.19
  for(const [u,v] of [[1,1-chip],[1-chip,1],[.22+rand()*.52,1]]){
   const a=x*z<0?u:v,c=x*z<0?v:u
   rim.push([x*a,z*c,rand(),rand()])
  }
 }
 let last
 const cap=Math.min((top-base)*.28,.26),bevel=Math.min(w,d)*.13
 for(const [y,cut,col] of [[base,.035,base<0?slate:basalt],[top-cap,.01,top<.6?0x505535:tone],[top-.36*cap,bevel*.39,tone],[top,bevel,tone]]){
  const t=(y-base)/(top-base)
  const next=rim.map(([a,c,f,g])=>{
   const z=c*(d-cut-g*rag*.6),x=a*(w-cut-f*rag)*(1+z/r)+lean*t
   return [x,y+(tilt*a+rag*(g-.72))*t,z]
  })
  if(last)for(let j=0;j<rim.length;j++){
   const k=(j+1)%rim.length
   b.face('dressed',col,last[j],last[k],next[k],next[j],.83+.17*rim[j][2])
  }
  last=next
 }
 for(let j=0;j<rim.length;j++)b.face('dressed',tone,last[j],last[(j+1)%rim.length],[lean,top,0])
}

const post=i=>({rise:3.68+2.3*sin(i*6.76)+.62*cos(i),lean:.36*sin(i*18.5)})
async function stones(m){
 for(const [i,o] of ringStones.entries()){
  const b=m.at(o.x,0,o.z,o.a),d=o.width*.5
  if(i%8===7)await nextTask()
  const tone=[ash,0x858879,0x9a9284,0x837d70,0xb1b0a2][i%5]
  block(b,o.w*.5,d,-15,o.y,i,{r:o.r,tilt:.124*sin(i*5),tone,rag:.156})
  // The outside skin has sheared off along the bedding, leaving ledges
  // just below the water and high shoulders against the standing stones.
  const h=o.high?o.y+.52:o.y-.32+.49*sin(i*2.57)
  block(b.at(.13,0,d+.052),o.w*.43,.39,-3.9,h,2*i+47,{tilt:.28*cos(i),tone:basalt,lean:.15})
  if(!o.high)continue
  const col=b.at(0,o.y,d-.56),{rise,lean}=post(i)
  block(col,.94,.82,-.39,.52,i+72,{tone:basalt})
  block(col,.759,.674,.38,rise,i+151,{tilt:.33*sin(i),lean,tone})
  const head=col.at(lean,rise,0)
  if(i%3!==1){
   block(head,.886,.814,-.56,.55,i+210,{tilt:.13,tone:basalt})
   for(const s of [-1,1]){
    const height=1.46+.65*sin(i+s)
    head.tube('dressed',tone,[[s*.24,.41,0],[s*.47,height*.63,0],[s*.36,height,.18]],t=>.326-.275*t,7)
   }
  }
  // The old hand sign survives on both faces, green down in the cut.
  if(rise<1.9)continue
  for(const s of [-1,1]){
   const face=col.at(0,0,s*.584)
   for(let j=-1;j<=1;j++){
    const x=j*.241
    const end=rise-.47-Math.abs(j)*.36
    const cut=[[0,.49,0],[lean*.19,1.14,.018*s],[x+lean*.28,1.44,.026*s],[x+lean*.49,1.98,.021*s],[x+lean*.87,end,.009*s]]
    face.tube('dressed',mould,cut,.069,5)
    const leaf=face.at(x+lean*.87,end-.15,.029*s)
    leaf.tube('dressed',mould,[[0,0,0],[.095,.139,0],[0,.286,0],[-.095,.139,0],[0,0,0]],.046,5)
   }
  }
 }
 // Slipped stones in the old gaps. Keep the swim through to the bell.
 for(const [r,n,i,h] of [[21,35,1,-.31],[21,35,16,.01],[21,35,17,-.58],[21,35,24,-.58],[21,35,25,-1.2],[11,21,5,-.36],[11,21,6,-1.06]]){
  const a=i*2*PI/n,b=m.at(r*sin(a),0,r*cos(a),a+.12)
  block(b,1.58,1.46,-8,h,i+42,{tilt:.28,lean:.48,tone:slate})
 }
}

function school(m){
 // Rows down the stair below the bell. A child's slate and the
 // hollow for a left hand are still set into each tread.
 for(let row=0;row<6;row++){
  const stair=m.at(.09*sin(row),-2.1-row*.39,6.8-row*1.24)
  // Leave a place in the middle that a diver can swim through.
  for(const side of [-1,1]){
   block(stair.at(side*2.01,0,0),1.43,.645,-15,-.52,row+98*side,{tone:basalt,rag:.061})
   for(let i=0;i<2;i++){
    const n=row*7+i*3+side
    const b=stair.at(side*(1.32+i*1.39),0,0,.06*cos(73*n))
    block(b,.59,.31,-.61,-.05,n+814,{tone:slate,rag:.02})
    block(b,.64,.38,-.11,.015,n+54,{tone:0xb2ad92,rag:.014})
    const page=b.at(.16,.02,0,.12*sin(71*n))
    page.box('dressed',mould,0,0,0,.51,.022,.39)
    page.box('dressed',0x283639,0,.014,0,.48,.023,.36)
    for(let j=0;j<=row;j++)page.beam('marble',pale,[-.18+.052*j,.031,-.1],[-.16+.052*j,.031,-.027],.009)
    // Crooked little finger, four other channels and a brass rim.
    b.round('brass',old,-.31,.018,0,.093,.021,.082,12)
    b.round('stone',0x344943,-.31,.027,0,.077,.016,.074,12)
    for(let j=0;j<4;j++){
     const x=-.367+j*.039,z=-.19+.018*(j-2)**2
     b.tube('brass',old,[[x,.036,-.044],[x,.036,-.1],[x+(j?0:-.049),.036,z]],.014,6)
    }
    b.beam('brass',old,[-.259,.036,.021],[-.171,.036,-.047],.028)
    if(i&&row%2)wrack(b,side*.51,.015,.39,.61,n,3)
   }
  }
 }
}

async function growth(m){
 const rand=seeded(791)
 function crust(b,x,y,z,size,c){
  for(let i=0;i<12;i++){
   const t=i*2.4,r=size*Math.sqrt(i)*.27
   b.facets('plain',c,x+r*cos(t),y-.027,z+r*sin(t),size*(.19+.24*rand()),.048,.013,5,false)
  }
 }
 for(const [i,o] of ringStones.entries()){
  const b=m.at(o.x,0,o.z,o.a),d=o.width*.5,s=i%2?-1:1,x=rand()*1.6-.8
  if(i%5===4)await nextTask()
  crust(b,x,o.y-.023,s*.68,.13+.24*rand(),i%4?lichen:0xdcd8b8)
  if(o.high){
   const {rise:h,lean:u}=post(i)
   const ledge=b.at(u,o.y+h,d-.56)
   if(i%3!==1){
    crust(ledge,.04,.55,-.5,.31,0xd7d4be)
    for(let j=0;j<7;j++){
     const a=.35*rand()-.18
     ledge.tube('plain',0xdad7be,[[a,.539,-.56],[a,.423,-.744],[a-.038,.18-.27*rand(),-.77]],t=>.045*(1-t*.91),4)
    }
   }
   wrack(b,.64,o.y+.42,d+.201,1.03,i)
   for(let j=0;j<5;j++)wrack(b,.13+.154*j,o.y+.395+.052*cos(4*j),d+.362,.44+rand()*.67,i+j,2)
  }
  // Clusters of mussels along the wash mark. Keep the long weeds in
  // the crevices, where they hang over the rock instead of growing out.
  const wall=b.at(x,0,-d+.074)
  for(let j=0;j<14;j++){
   const a=j*2.4,r=Math.sqrt(j)*.096
   wall.facets('plain',j%3?0x262425:0x504737,r*sin(a),-.169+.44*r*cos(a),rand()*.08-.064,.039+rand()*.034,.084+rand()*.093,.016,5)
  }
  wrack(wall.at(0,0,0,PI),0,.04,.039,.51+.59*rand(),i,2)
 }
}

async function build(palette){
 const m=new Mason()
 await stones(m)
 // The bell hangs in open water between the two lowest steps.
 for(const s of [-1,1]){
  m.facets('stone',slate,2.52*s,0,11,.78,3.44,.68,9)
  for(const h of [.57,2.74,3.15])m.facets('brass',old,2.52*s,h,11,.81,.17,.81,9)
 }
 m.arch(0,3.14,11,1.87,1.16,1.56,pale,0,17)
 for(const s of [-1,1])carving(m.at(0,5.33,11+s*.81,s<0?PI:0))
 for(let j=0;j<24;j++){
  const h=4.88-.246*j
  m.at(0,h,11,j%2*PI/2).tube('brass',j%5?old:gold,Array.from({length:13},(_,i)=>[.088*sin(i*PI/6),.163*cos(i*PI/6),0]),.029,5)
 }
 for(let i=0;i<7;i++){
  const a=m.at(0,0,11,i*2*PI/7)
  a.tube('brass',gold,[[-.1,-1.49,.385],[0,-1.29,.36],[.1,-1.49,.385]],.022,6)
  a.round('brass',pale,0,-1.46,.4,.044,.041,.028,6)
 }
 m.round('brass',gold,0,-2.07,11,.145,.132,.145,10)
 for(const [y,r,h,top,col] of [[-.96,.27,.18,.13,old],[-1.58,.42,.62,.29,old],[-1.79,.65,.21,.41,gold],[-1.86,.67,.08,.67,old],[-2.02,.11,.56,.07,gold]])
  m.facets('brass',col,0,y,11,r,h,top,22)
 for(const y of [-1.11,-1.23])m.facets('brass',gold,0,y,11,.35,.045,.35,22)
 const group=m.finish(palette)
 group.position.set(dens.drowned.x,0,dens.drowned.z)
 return group
}

export function saltRing(root,palette,g){
 let group,near=false,detail,desks,building=false,started=false
 return (q,v)=>{
  const {x,z}=dens.drowned,d=hypot(x-q.x,z-q.z)
  if(isCurtain()||d>760&&!group)return
  if(!group){
   if(started)return
   started=true
   // A bell answered at night is the first falling water out here.
   // Ask for the existing fountain layout on approach, well before it rings.
   const sample=new Mason()
   for(const kind of ['spring','dressed'])sample.facets(kind,pale,0,0,0,.1,.1)
   for(const mesh of [...sample.finish(palette).children])warmLayout(root,mesh)
   enqueue({priority:PRI.NEAR,afterCurtain:true,run:async()=>{
    group=await build(palette)
    const m=new Mason()
    school(m)
    desks=m.finish(palette)
    desks.visible=false
    group.add(desks)
    group.visible=false
    root.add(group)
   }})
   return
  }
  if(d<350&&!detail&&!building){
   building=true
   enqueue({priority:PRI.NEAR,afterCurtain:true,run:async()=>{
    const m=new Mason()
    await growth(m)
    detail=m.finish(palette)
    detail.visible=false
    for(const mesh of detail.children)mesh.castShadow=false
    group.add(detail)
   }})
  }
  if(detail)detail.visible=d<87
  group.visible=d<510&&ringClear(v)
  if(!group.visible)return
  // Sounding brings up the stair. A new company ringing the bell
  // always has the full, unobstructed well for the fight.
  const job=g.p?.jobs,step=job?.open?.['tide.stair']?.s
  desks.visible=d<87&&(step>=2||!!job?.done?.['tide.stair'])&&!(v.tracks?.['den:drowned/0']?.hp>0)
  if(step>0||desks.visible)return
  const at=hypot(bell.x-q.x,bell.z-q.z)
  if(at<5&&!near){
   near=true
   g.note?.('Seven hands round a hole. Dive under the arch.  ·  E  Ring bell')
  }
  if(at>10)near=false
 }
}
