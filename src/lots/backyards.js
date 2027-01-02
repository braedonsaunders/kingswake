import {courtDetail} from './workCourts.js'
import {backlot,yardEnd,yardHeight,behind} from '../../shared/backlots.js'
import {streetRandom} from '../../shared/streets.js'
import {bed,woodpile,washing} from '../portsYards.js'
import {plant} from '../portsGreens.js'
import {profile} from './kits/profile.js'

const {PI,sin,cos,hypot}=Math
const lumber=0x785232,grey=0x988878,iron=0x403632
const sides=[-1,1]

function fence(m,o,{start,end,y},near,wood){
 const a=start-y,b=end-y,L=o.d/2,rise=b-a,low=(a+b)/2
 const rail=(k,c,h,t,w)=>m.box(k,c,0,low+h,0,w,t,o.d,.81,null,null,rise)
 if(o.type==='wall'){
  rail(near?'stone':'plain',grey,-.6,1.49,.32)
  if(near)rail('stone',0xbcb0a0,.89,.15,.38)
 }else if(near){
  for(const z of sides)m.box('oak',wood,0,(z>0?a:b)-.24,z*L,.148,1.38,.152)
  for(const h of [.34,.84])rail('oak',lumber,h,.14,.086)
  m.beam('oak',wood,[0,a+.42,L],[0,b+.93,-L],.08)
 }else{
  for(const s of sides){
   const u=s>0?b:a,v=s>0?a:b
   const f=m.at(0,0,0,s*PI/2)
   f.face('plain',wood,[-L,u+.32,0],[L,v+.32,0],[L,v+.95,0],[-L,u+.95,0])
  }
 }
}

function hut(m,o,p,near){
 const {wood,rim}=p.l.style,h=o.h-.53,U=o.w/2,V=o.d/2
 const slates=p.roofColor,pen=o.type==='run'
 const board=near?'oak':'plain',tile=near?'slate':'plain'
 if(pen)m.box(near?'stone':'plain',grey,0,-.5,-.58,o.w,.9,1.03)
 m.box(board,wood,0,pen?.36:-.46,pen?-.58:0,o.w,pen?1.14:h+.46,pen?1.03:o.d)
 const Z=pen?-.05:V,Y=pen?1.48:h
 for(const k of sides){
  const a=m.at(0,Y,pen?-.58:0,k*PI/2),length=pen?1.39:o.d+.36
  a.face(tile,slates,[-length/2,-.09,U+.19],[length/2,-.09,U+.19],[length/2,.53,0],[-length/2,.53,0])
  const b=m.at(0,0,k>0?Z:-V,k>0?0:PI)
  b.face(board,wood,[-U,Y,0],[U,Y,0],[0,Y+.53,0],[-U,Y,0])
  if(near){
   a.box('oak',rim,0,-.17,U+.17,length,.15,.12)
   b.box('oak',rim,0,Y-.13,.02,o.w+.14,.13,.1)
   for(const s of sides)b.beam('oak',rim,[0,Y+.53,.1],[s*(U+.16),Y-.1,.1],.098)
  }
 }
 if(!near)return
 m.box('oak',rim,0,Y+.47,pen?-.58:0,.105,.12,pen?1.51:o.d+.44)
 if(pen){
  for(const s of sides){
   m.box('oak',wood,s*(U-.07),-.31,V,.12,1.16,.12)
   for(const h of [.1,.44,.74])m.box('oak',wood,s*(U-.07),h,.56,.056,.071,1.12)
  }
  for(const h of [.1,.44,.74])m.box('oak',wood,0,h,V,o.w,.071,.056)
  m.panel('plain',0x271f1a,0,.39,0,.44,.55)
  m.beam('oak',rim,[0,.42,0],[0,0,.85],.32,.07)
  for(const s of sides)m.put('hen',s*.57,0,.49+s*.16,s*1.7,.89)
 }else{
  m.panel('plain',iron,0,-.12,V+.012,1.05,h-.12)
  for(let i=-2;i<=2;i++)m.box('oak',lumber,i*.205,-.17,V+.04,.197,h-.02,.05)
  for(const v of [.24,h-.54])m.box('oak',rim,0,v,V+.07,1.06,.126,.06)
  m.beam('oak',rim,[-.46,.29,V+.09],[.46,h-.51,V+.09],.107,.06)
  m.box('plain',iron,.32,.83,V+.118,.092,.17,.075)
 }
}

function well(m,near,wood){
 m.facets(near?'stone':'plain',grey,0,-.46,0,.7,1.38,.73,near?14:7,false)
 if(!near)return
 m.round('plain',0x352f25,0,.87,0,.71,.03,.71)
 for(let i=0;i<14;i++)m.at(0,0,0,i*PI/7).box('stone',0xc8b79c,0,.86,.64,.29,.17,.21)
 for(const k of sides)m.box('oak',wood,.61*k,.74,0,.12,1.49,.12)
 m.beam('oak',wood,[-.77,2.14,0],[.77,2.14,0],.14)
 for(let i=-2;i<=2;i++)m.at(i*.046,2.14,0).box('hemp',0xc7a777,0,-.088,0,.04,.176,.176)
 m.beam('hemp',0xb49466,[0,2.16,.072],[0,.76,.072],.027)
 m.put('bucket',.18,1.03,.58,.83,.69)
}

function tree(m,near,winter,rng){
 const H=4.4+rng()*1.25,kind=rng()<.19?13:15
 if(near){
  // Low, open centre on the fruit trees. Six pruned limbs carry
  // sprays from the same cherry and rowan sheet as the quay gardens.
  m.facets('bark',0xd6c6b4,0,-.27,0,.175,H*.55,.1,9,false)
  const normal=([x,y,z])=>{
   const v=y-H*.55,r=hypot(x,v,z)||1
   return [x/r,v/r,z/r]
  }
  for(let i=0;i<6;i++){
   const a=i*2.4+rng()*.38,x=sin(a),z=cos(a),w=(.23-.018*i)*H
   const h=H*(.56+i*.045),tip=[w*x,h,w*z]
   m.beam('bark',0xc8b091,[0,H*(.27+i*.04),0],tip,.124)
   for(const k of sides){
    const d=a+.64*k,X=sin(d),Z=cos(d),end=[tip[0]+.52*X,h+.52+.21*rng(),tip[2]+.52*Z]
    m.beam('bark',0x9e846b,tip,end,.059)
    if(winter)continue
    for(const s of [-1,0,1]){
     const t=d+s*1.14
     m.spray(kind,[tip[0],h-.31,tip[2]],[end[0]+.66*sin(t),end[1]+.51,end[2]+.66*cos(t)],
      [1.48*cos(t),0,-1.48*sin(t)],normal,{bow:.15,shade:.64+rng()*.22,color:kind===13?0xfacabd:0xb6c58b})
    }
    if(i<4&&k===1)m.facets('plain',0xb95028,tip[0]+.24*x,h-.12,tip[2]+.24*z,.079,.135,.06,6)
   }
  }
  return
 }
 m.facets('plain',0x594836,0,-.26,0,.18,H*.76,.093,4,false)
 for(const s of sides){
  if(winter)m.beam('plain',0x594836,[0,H*.39,0],[s,H*.91,s*.63],.095)
  else{
   const a=m.at(0,0,0,s*PI/4)
   for(const k of sides)a.spray(kind,[0,H*.37,-.71*k],[0,H,.89*k],[H*.69,0,0],[0,1,0],{steps:1,shade:.59,color:kind===13?0xc9a694:0x9fb59b})
  }
 }
}

export function backyard(...args){
 const steps=backyardSteps(...args)
 while(!steps.next().done){}
}
export function* backyardSteps(m,q,chart,near,winter){
 const plot=backlot(q)
 if(!plot)return
 const end=yardEnd(chart,q,plot.end)
 const p=profile(q),{wood}=p.l.style,rng=streetRandom(q.seed),line=[]
 m.style={winter}
 for(const o of plot.items){
  yield 'yard'
  const ground=yardHeight(chart,q,o,end)
  if(!ground)continue
  const b=m.at(o.u,ground.y,-q.d/2-o.t)
  const g=(u,z)=>{
   const a=behind(q,o.u+u,o.t-z)
   return (chart.source||chart).height(a.x,a.z)-ground.y
  }
  switch(o.type){
   default:courtDetail(b,o,p,near,winter,g);break
   case 'wall':case 'rail':fence(b,o,ground,near,wood);break
   case 'shed':case 'run':case 'privy':hut(b,o,p,near);break
   case 'apple':tree(b,near,winter,rng);break
   case 'well':well(b,near,wood);break
   case 'pole':
    b.box(near?'oak':'plain',wood,0,-.31,0,.117,2.69,.117)
    line.push([o.u,ground.y+2.28,-q.d/2-o.t])
    break
   case 'logs':
    if(near)woodpile(b,.23,-.98,.98,g,rng)
    else b.box('plain',0x94744c,0,-.51,0,.59,1.44,o.d)
    break
   case 'bed':{
    const x=o.w/2,l=g(-x,0),r=g(x,0)
    if(near){
     bed(b,-x,l,x,r,0,q.seed%29,true,true)
     for(let u=-x+.28;u<x-.15;u+=.47){
      const y=g(u,0)+.115
      if(winter)b.beam('oak',lumber,[u,y,0],[u+.09,y+.18,0],.027)
      else{
       b.put(['pumpkin','herbs','cabbage','carrots'][(q.seed+Math.floor(o.t))%4],u,y,0,u,.74)
       plant(b,10,u+.12,y,.06,.32,.39,u)
      }
     }
    }else if(!winter)b.face('plain',0x51632b,[-x,l+.22,.28],[x,r+.22,.28],[x,r+.22,-.28],[-x,l+.22,-.28])
   }
  }
 }
 if(line.length===2){
  const [a,b]=line,L=b[0]-a[0]
  const at=t=>[a[0]+t*L,a[1]+(b[1]-a[1])*t-.68*t*(1-t),a[2]]
  if(near){
   m.cord(Array.from({length:9},(_,i)=>at(i/8)),.015,0xbfa882,4)
   if(!winter)washing(m,at,L,rng)
  }else if(!winter)for(let x=.7;x<L-.6;x+=1.02){
   const [u,y,z]=at(x/L)
   m.panel('plain',x>2?0xe8daca:0x879296,u,y-.91,z,.94,.91)
  }
 }
}
