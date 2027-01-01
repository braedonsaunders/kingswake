import {PointLight} from 'three'
import {bell,dens,ringStones,ringClear} from '../shared/greatBeasts.js'
import {Mason} from './portsMason.js'
const {sin,cos,PI,hypot}=Math
const slate=0x51646a,pale=0xb5b19b,old=0x498478,gold=0xe9b662

function wrack(m,x,y,z,length,seed){
 for(let i=0;i<4;i++){
  const a=i*2.4+seed,r=.07*sin(a),k=length*(.75+.25*cos(17*a))
  const path=Array.from({length:7},(_,j)=>{
   const t=j/6
   return [x+r*t+.036*sin(8*t+a)*t,y-k*t,z+t*(.12+.08*cos(a))+sin(12*t+a)*.049*t]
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

function crown(m){
 for(const s of [-1,1]){
  m.tube('fire',0x59ffff,[[s*1.838,2.07,-2.78],[s*1.936,2.07,-2.78]],.203,16)
  m.round('brass',0x0c241e,s*1.921,1.915,-2.808,.087,.3,.087,10)
  for(const [x,y,z] of [[1.43,2.749,-2.94],[1.86,2.708,-2.23],[2.38,3.83,.35],[1.49,.914,-2.78],[2.994,2.376,.28],[3.18,1.332,.824]]){
   const rock=m.at(s*x,y,z)
   for(let i=0;i<13;i++){
    const r=.067+.072*cos(7.4*i)**2,t=i*2.4,u=.087*Math.sqrt(i)
    const a=rock.at(u*sin(t),-.045-.062*sin(5*i),u*cos(t))
    a.facets('plain',i%2?pale:0x8b8559,0,0,0,r,r*1.72,r*.58,6,false)
    a.facets('plain',0x3d4537,0,r*1.72,0,r*.36,.003,r*.36,6)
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
  if(kind==='ironjaw')oldHooks(m)
  else crown(m)
  trimmings.set(kind,m.finish(palette))
 }
 return trimmings.get(kind)
}

export function dressDeep(body,palette){
 const head=body.bones.head,warden=body.kind==='drowned'
 const trim=trimOf(body.kind,palette).clone()
 head.add(trim)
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

function build(palette){
 const m=new Mason()
 for(const [i,o] of ringStones.entries()){
  const b=m.at(o.x,0,o.z,o.a),d=o.width*.5
  // Wedge-shaped steps with a broken bevel and dark tidal staining.
  const course=(y,s)=>[-1,1].flatMap(f=>[-f,f].map(g=>[g*(o.w*.5-.02-s)*(1+f*d/o.r),y,f*(d-s)]))
  let last
  for(const [y,s,col] of [[-15,.14,slate],[-.68,.14,slate],[o.y-.18,0,old],[o.y-.049,0,pale],[o.y,.066,pale]]){
   const row=course(y,s)
   if(last)for(let k=0;k<4;k++){
    const j=(k+1)%4
    b.face('rock',col,last[k],last[j],row[j],row[k])
   }
   last=row
  }
  b.face('rock',i%3?pale:0x8b9691,...last)
  if(!o.high)continue
  const col=b.at(0,o.y,d-.56),h=1.67+.83*sin(i*6.76)+.74*(o.r>12)
  col.facets('rock',slate,0,0,0,.84,.26,.68,8)
  col.facets('stone',pale,0,.245,0,.62,h,.43,8)
  for(const u of [.29,h+.07])col.facets('brass',old,0,u,0,u<1?.68:.52,.14,u<1?.68:.52,8)
  col.facets('rock',slate,0,h+.24,0,.56,.4,.72,8)
  for(let j=0;j<8;j++){
   const c=col.at(0,.4,0,(j+.5)*PI/4)
   c.tube('brass',old,[[0,0,.567],[0,h*.55,.47],[0,h-.3,.416]],.036,5)
  }
  for(const s of [-1,1])if((i+s)%4!==0)col.tube('rock',pale,[[s*.21,h+.45,0],[s*.51,h+1.03,.09],[s*.43,h+1.57+.28*sin(i),.34]],t=>.31-.26*t,7)
 }
 // The bell hangs in open water between the two lowest steps.
 for(const s of [-1,1]){
  m.facets('stone',slate,2.52*s,-3,11,.88,6.44,.68,9)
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
 let group,near=false
 return (q,v)=>{
  const {x,z}=dens.drowned,d=hypot(x-q.x,z-q.z)
  if(d>760&&!group)return
  if(!group){group=build(palette);root.add(group)}
  group.visible=d<510&&ringClear(v)
  if(!group.visible)return
  const at=hypot(bell.x-q.x,bell.z-q.z)
  if(at<5&&!near){
   near=true
   g.note?.('Seven hands round a hole. Dive under the arch.  ·  E  Ring bell')
  }
  if(at>10)near=false
 }
}
