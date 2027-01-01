import {rankOf} from '../../shared/orders.js'
import {birch} from '../birch.js'
const {PI,sin,cos,ceil}=Math
const gold=0xd69c42,blue=0x174557,red=0x9d3423,tar=0x402b23,beam=0x805131,ash=0xbc905d
const sides=[-1,1]

// A bell pierced by a single long slot of daylight is the mark the crews
// look for from the water. Build both faces so it reads on the way out too.
function gate(m,high,far){
 const top=high?8:5.15
 for(const s of sides){
  m.box('rock',0x847568,3.2*s,-1,0,1.3,3.65,2.6)
  for(const f of sides){
   m.box('oak',tar,3.12*s,2.1,f,.48,top-2,.47)
   m.beam('oak',beam,[s*3.1,2.1,f],[s*1.45,4.05,f],.29,.29)
   if(!far){
    for(const y of [2.5,3.9,top-.5])m.box('plain',0x413c36,3.12*s,y,f,.51,.17,.51)
    m.lamp(2.74*s,3.07,f*1.37,1.35)
    m.box('oak',ash,s*3,3.04,f*1.25,.64,.1,.52)
   }
  }
  m.box('oak',beam,0,3.98,s,7.46,.46,.5)
  m.box('oak',tar,0,top-.38,s,8.05,.39,.54)
  m.beam('oak',beam,[3.1*s,top-2.3,0],[s*.93,top-.25,0],.27,.3)
  for(const f of sides)m.beam('oak',ash,[4*s,top,f*1.6],[0,top+2.23,f*1.6],.22,.25)
  for(const f of sides)m.face('oak',blue,[0,top+2.32,-1.7*f],[4.21*s,top,-1.7*f],[4.21*s,top,1.7*f],[0,top+2.32,1.7*f],.7)
  m.box('oak',blue,0,4.34,s*1.1,6.7,.56,.15)
  m.box('brass',gold,0,4.38,s*1.21,6.7,.05,.05)
  if(!far)for(let i=-7;i<=7;i++)m.box('brass',gold,i*.42,4.64,s*1.21,.07,.07,.06)
 }
 m.box('oak',beam,0,top-.48,0,4.6,.33,.38)
 m.box('brass',gold,0,top+2.22,0,.16,.19,3.75)
 if(high){
  // Rolled lip, waist, shoulder and a separate striker below the mouth.
  m.facets('plain',tar,0,5.14,0,.074,2.55,.074,8)
  m.facets('brass',gold,0,5.05,0,.16,.3,.10,8)
  m.facets('brass',gold,0,5.48,0,1.02,.17,.96,18)
  m.facets('brass',0x9e6331,0,5.65,0,.97,.41,.66,18)
  m.facets('brass',gold,0,6.06,0,.66,.92,.54,18)
  m.facets('brass',0xdeaf65,0,6.98,0,.54,.32,.12,18)
  for(const f of sides){
   m.box('oak',red,f*2.23,1.01,1.1,.89,2.94,.075)
   m.box('oak',red,f*2.23,1.01,-1.1,.89,2.94,.075)
   for(const side of sides){
    m.box('brass',gold,f*2.23,1.27,side*1.15,.89,.117,.07)
    m.box('brass',gold,f*2.23,1.51,side*1.15,.89,.071,.07)
   }
  }
  if(!far){
   m.beam('oak',ash,[.88,top-.4,0],[2.87,1.24,0],.053,.053)
   m.put('coil',2.6,.05,-.8,.1,1.25)
  }
 }
}
function colour(m,y,long){
 m.facets('oak',beam,0,y,0,.105,4.45,.064,7)
 m.facets('brass',gold,0,y+4.4,0,.16,.37,.018,7)
 for(const f of sides){
  const a=m.at(0,y+4.27,f*.025,f<0?PI:0)
  a.face('flag',long?red:blue,[0,0,0],[2.6,-.1,0],[2,-.63,0],[0,-.66,0],1,[0,0,1,0,1,1,0,1])
  a.face('flag',gold,[0,-.66,0],[2,-.63,0],[2.65,-1.07,0],[0,-1.12,0],1,[0,0,1,0,1,1,0,1])
 }
}
// The mess serves both watches out here. The last place stays set.
function yard(b,ground){
 const soup=b.at(-5.8,ground(-5.8,-4.5),-4.5,0)
 for(const f of sides){
  soup.box('oak',tar,f*1.52,-.38,0,.16,3.57,.16)
  soup.beam('oak',ash,[f*1.52,2,0],[f*.7,3,0],.12,.12)
  soup.put('bowl',.72*f,.79,.14,0,1.3)
  soup.put('bowl',.63*f,.79,-.19,0,1.1)
  soup.put('barrel',f*1.94,-.07,0,.2,1.06)
  for(let i=0;i<7;i++){
   const x=(i-3)*.51,c=i%2?red:0xe6b771
   for(const v of sides)soup.face('oak',c,[x-.26*v,3.25,0],[x+.26*v,3.25,0],[x+.26*v,2.64,f*1.64],[x-.26*v,2.64,f*1.64],.55)
   soup.box('oak',c,x,2.45,f*1.63,.51,.2,.044)
  }
  soup.box('oak',beam,0,2.59,f*1.6,3.62,.12,.12)
  soup.beam('oak',beam,[-1.53*f,2.56,-1.64],[-1.53*f,2.56,1.64],.11,.1)
  soup.lamp(f*1.52,2.22,.22,1.22)
 }
 soup.box('oak',tar,0,3.13,0,3.85,.15,.15)
 // Spare oars by the two slips. Paint the ends so the hand picking
 // them up in a hurry can tell the long stroke from the short.
 for(const f of sides){
  const m=b.at(-5*f,ground(-5*f,16*f),16*f,PI/2*f)
  for(const t of sides){
   m.box('oak',beam,t*1.35,-.28,0,.18,2.48,.18)
   m.box('oak',tar,0,t>0?1.93:.45,0,3.08,.16,.18)
  }
  for(let i=-3;i<=3;i++){
   const x=.36*i,c=i%2?blue:red,h=i%2?3:3.48
   m.facets('oak',ash,x,.03,.14,.06,h,.047,7)
   m.box('oak',c,x,h-.77,.14,.27,.92,.09)
   m.box('brass',gold,x,h-.18,.14,.28,.12,.1)
  }
  m.put('coil',0,.045,.57,.2,1.36)
  m.put('keg',1,.03,.56,0,.93)
 }
}
export function secondBell(b,site,far=false,ground){
 if(!far)yard(b,ground)
 for(const {x,z,a,w} of site.settle.walls){
  const m=b.at(x,0,z,a)
  m.box('rock',0x837567,0,-2,0,w,3.37,.79)
  m.box('oak',tar,0,1.32,0,w,2.48,.44)
  if(!far){
   const n=ceil(w/.48),d=w/n
   for(let i=0;i<n;i++){
    const u=(i+.5)*d-w/2,y=3.93+.11*sin(i*9.1),c=[0x835735,0x795237,0x67462f,0x775136][i%4]
    m.facets('oak',c,u,1.25,0,d*.59,y-1.25,d*.53,7)
    m.facets('oak',ash,u,y,0,d*.53,.42,.024,7)
   }
   for(const f of sides){
    for(const h of [1.37,3.48])m.box('oak',beam,0,h,f*.25,w,.2,.19)
    const count=ceil(w/4)
    for(let i=0;i<count;i++){
     const u=(i+.5)*w/count-w/2
     m.beam('oak',tar,[u-1.7,1.52,f*.33],[u+1.7,3.45,f*.33],.13,.15)
     m.put('shield',u,2.45,f*.46,f<0?PI:0,1.16,i%2?red:blue)
    }
   }
  }
 }
 for(const f of sides)gate(b.at(0,0,24*f),f<0,far)
 for(const t of site.settle.buildings)if(t.type==='lookout'){
  const m=b.at(t.x,t._y||0,t.z,t.a)
  colour(m,t.h+4.6,t.h>7)
  for(let i=0;i<4;i++){
   const a=m.at(0,t.h,0,i*PI/2)
   a.box('oak',blue,0,-.55,2.23,4.63,.48,.19)
   a.box('oak',gold,0,-.55,2.33,4.64,.06,.08)
   if(i){
    a.box('oak',beam,0,.88,2.11,4.35,.12,.14)
    for(const f of sides)a.beam('oak',tar,[2*f,-4.2,2.1],[-2*f,-.48,2.1],.24,.18)
    if(!far)for(let j=-3;j<=3;j++)a.box('oak',beam,j*.53,0,2.12,.1,.88,.1)
   }
  }
 }
}
export function watchKit(kit){
 const {site,ground,moving}=kit
 if(!moving)return
 const hull=moving(m=>birch(m),-5,-site.y+.23,-74,.35)
 hull.rotation.z=PI
 const rack=moving(m=>{
  for(const side of sides)m.box('oak',beam,side*.7,0,0,.12,1.94,.11)
  m.box('oak',tar,0,1.9,0,1.83,.11,.15)
  m.put('shield',0,.35,.14,PI,1.24,blue)
  for(let i=0;i<18;i++){
   const t=j=>[.49*sin(j*.305),1+.49*cos(j*.305),.37]
   m.beam('brass',gold,t(i),t(i+1),.056,.056)
  }
 },5,ground(5,-13.65),-13.65,-PI/2)
 const flags=moving(m=>{
  m.box('oak',tar,0,2.59,0,1.9,.12,.18)
  for(const f of sides){
   m.box('oak',blue,f*.38,1.05,0,.72,1.58,.1)
   m.box('brass',gold,f*.38,1.2,0,.74,.1,.12)
   m.beam('oak',red,[f*.27,2.49,0],[f*.72,1.54,.08],.28,.18)
  }
 },8.9,ground(8.9,7.65),7.65,-PI/2)
 kit.turn=({g,t})=>{
  const p=g.p,rank=rankOf(p,'cutwardens')
  flags.visible=rank>0
  rack.visible=rank>=2
  const end=p?.jobs?.done?.['bell.coats']?.e
  hull.visible=!end||end==='tow'
  hull.position.y=-site.y+(end?0:.23)+.056*sin(t*1.7)
  hull.rotation.z=(end?0:PI)+.048*sin(t*1.35)
 }
}
