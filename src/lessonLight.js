import {ironBank,crossingLight} from '../shared/stillPool.js'
import {siteById,toWorld} from '../shared/sites.js'
import {GLOW} from './vapour.js'

const {sin,cos,PI,hypot,min,max}=Math
const amber=[3.6,1.9,.53],blue=[.53,2.2,3.5],green=[.91,2.98,1.94]
const fade=u=>max(0,min(1,u))
function loop(mist,at,r,c,k,vertical=false){
 let last
 for(let i=0;i<=32;i++){
  const a=PI*i/16,q={x:at.x+r*cos(a),y:at.y+(vertical?r*sin(a):0),z:at.z+(vertical?0:r*sin(a))}
  if(last)mist.line(last,q,.013,c,k)
  last=q
 }
}
export function heldLight(mist,g,eye,t){
 const p=g.p,{outline:o,sounding:s,relief:l}=p
 const near=q=>hypot(eye.x-q.x,eye.z-q.z)<55
 const point=(q,c,r,k)=>mist.add(GLOW,q.x,q.y,q.z,r,0,0,k,c)
 const pin=p.earthPin,hush=p.hushed
 if(pin?.until>t&&near(pin)){
  loop(mist,pin,.22,blue,.68)
  for(let i=0;i<9;i++){
   const u=(i/9+t*.35)%1
   mist.line({...pin,y:pin.y+.04},{...pin,x:pin.x+.07*sin(i*83),z:pin.z+.07*cos(i*83),y:pin.y+.49*u},.009,blue,1-u)
  }
 }
 if(hush?.until>t&&near(hush)){
  const k=fade(hush.until-t)
  loop(mist,hush,3.45,green,.22*k)
  loop(mist,hush,1-(t%1),green,.48*k)
 }
 for(const f of g.w.province.fields||[]){
  if(!f.spell||f.until<=t||!near(f))continue
  if(f.spell==='watch'){
   const k=fade(f.until-t)
   loop(mist,{...f,y:f.y+.09},1.53,green,k*.68)
   for(let i=0;i<16;i++)point({x:f.x+1.51*cos(i*2.4),y:f.y+.16+.44*((i*.341+t*.49)%1),z:f.z+1.51*sin(i*2.4)},green,.111,k*.5)
  }
  if(f.spell==='shore'){
   if(f.by===p.id&&p.jobs?.open?.['tide.other']?.s===4&&hypot(f.x+7900,f.z-10086)<30){
    for(let i=0;i<3;i++){
     const u=(.47*(t-f.land)+i/3)%1
     loop(mist,{...f,y:.094},.16+u*1.71,amber,.55*(1-u))
    }
    continue
   }
   for(let i=1;i<f.trace.length;i++)mist.line(f.trace[i-1],f.trace[i],.029,amber,fade(f.until-t)*.85)
  }
  if(f.spell==='homeward'){
   const u=fade((t-f.land)*.67)
   const q={x:f.x+u*(f.to.x-f.x),y:f.y+u*(f.to.y-f.y),z:f.z+u*(f.to.z-f.z)}
   mist.line(f,q,.02,amber,1-u)
   point(q,amber,.54,1-u)
  }
  if(f.spell==='unclasp'){
   const age=t-f.land
   for(const sign of [-1,1])loop(mist,{...f,x:f.x+sign*.41*fade(age)},.18,blue,fade(2-age),true)
  }
  if(f.spell==='ember'){
   point(f,amber,.52,.65+.11*sin(8*t))
   for(let i=0;i<19;i++){
    const a=i*2.4+t*.37
    point({x:f.x+.19*sin(a),y:f.y+.04+.06*sin(i+t),z:f.z+.19*cos(a)},amber,.056,.85)
   }
  }
  if(f.spell==='run'){
   mist.line(f.pin,f,.018,blue,.71)
   for(let i=0;i<7;i++){
    const k=(t*.56+i/7)%1
    point({x:f.x+k*(f.pin.x-f.x),y:f.y+k*(f.pin.y-f.y)+.033*sin(t*11+i),z:f.z+k*(f.pin.z-f.z)},blue,.101,.68)
   }
  }
  if(f.spell==='breakwater'){
   const s=sin(f.yaw),c=cos(f.yaw),left=f.until-t
   for(let i=-17;i<=17;i++){
    const x=i*.105,z=-.17*x*x
    const foot={x:f.x+c*x+s*z,y:f.y,z:f.z+s*x-c*z}
    const h=fade((6-left)*6)*(1.86-.18*x*x+.16*sin(i*74))
    const crest={...foot,y:f.y+h}
    mist.line(foot,crest,.026,blue,.13)
    point(crest,blue,.13,.71)
    if(left<2)point({...foot,y:f.y+h*(.51+.06*sin(i))},blue,.085,.91)
    if(left<1)point({...foot,y:f.y+h*(.26+.04*sin(i*3))},blue,.074,.98)
   }
  }
 }
 const answering=p.jobs?.open?.['tide.other']?.s>=3&&o&&hypot(o.x+7900,o.z-10086)<30
 if(answering&&o.until>t&&near(o)){
  for(let j=0;j<3;j++){
   const u=((t+45-o.until)*.34+j/3)%1
   loop(mist,{...o,y:.12},.29+u*1.35,amber,.44*(1-u))
  }
 }else if(o?.until>t&&near(o)){
  const k=fade(o.until-t)
  point(o,amber,.39,.43*k)
  for(let i=1;i<o.trace?.length;i++)mist.line(o.trace[i-1],o.trace[i],.021,amber,.82*k)
 }
 const sick=p.jobs?.open?.['tide.tender']?.s
 if(sick===3){
  const site=siteById.get('stop-barge-keel')
  if(near(site))mist.line({...toWorld(site,7.3,29),y:1.4},{...toWorld(site,8.7,29),y:1.4},.033,blue,.94)
 }
 const linen=p.jobs?.open?.['tide.linen']?.s
 if(linen>=5&&near(siteById.get('still-pool'))){
  for(const x of [-4.4,-2.65,-.9,.9,2.65,4.4]){
   if(x>4&&linen===5)continue
   point({x:ironBank.x+x,y:ironBank.y+1.81,z:ironBank.z+6.36},amber,.59,.61+.049*sin(t*10+x))
  }
 }
 if(l?.last&&near(l.stone)){
  for(let i=0;i<19;i++){
   const u=(t*1.48+i*.433)%1,a=t+i*17
   const base={x:l.stone.x+.56*cos(a),z:l.stone.z+.56*sin(a),y:l.stone.y-.77+1.43*u}
   point(base,p.earthPin?blue:amber,.064,.78*(1-u))
  }
  if(l.open)for(let i=0;i<3;i++)loop(mist,{...crossingLight,y:.11},1.8*((t+i/3)%1),blue,.65)
 }
 const wick=p.jobs?.open?.['tide.wick']?.s
 if(wick>=1&&wick<=3){
  const site=siteById.get('stop-lighthouse-lens')
  if(near(site)){
   const a={...toWorld(site,0,0),y:site.y+1.4},b={...toWorld(site,0,19),y:.13}
   const k=wick===1?.36:.86
   mist.line(a,b,.068,amber,k)
   for(let i=0;i<48;i++){
    const u=(t*.27+i/48)%1
    point({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z+(b.z-a.z)*u},amber,.08,k*sin(u*PI))
   }
   if(wick===3){
    const cuts={...b,y:g.shore.height(b.x,b.z)+.44}
    mist.line(b,cuts,.029,amber,.83)
    loop(mist,cuts,.78,amber,.56)
   }
  }
 }
 if(s?.until>t&&near(s)){
  const k=fade(s.until-t),u=1-(s.until-t)/15
  const end={...s,y:-s.depth}
  mist.line(s,end,.028,blue,k)
  for(let i=1;i<s.depth&&i<=28;i++)mist.line({...s,y:-i,x:s.x-.14},{...s,y:-i,x:s.x+.14},.022,blue,k)
  for(let i=0;i<3;i++){
   const v=(u*5+i/3)%1
   loop(mist,{...s,y:.1-v*s.depth},.32+.45*v,blue,k*(1-v))
  }
  if(s.shelf){
   const q={...s.shelf,y:max(.08,s.shelf.y+.08)}
   mist.line({...s,y:.09},q,.022,blue,.6*k)
   loop(mist,q,.83,blue,k)
   point(q,blue,.28,k)
  }
 }
 if(l?.until>t){
  const friend=g.players.find(o=>o.id===l.other)?.travel
  const end=l.stone||friend&&{...friend,y:friend.y+1.22}
  if(end&&near(end)){
   const k=fade(l.until-t)
   loop(mist,end,.24,green,k,true)
   for(let i=0;i<19;i++){
    const u=(t*.46+i/19)%1
    point({x:eye.x+(end.x-eye.x)*u,y:eye.y+(end.y-eye.y)*u-.32*sin(u*PI),z:eye.z+(end.z-eye.z)*u},green,.033,k)
   }
  }
 }
 if(p.cold?.until>t&&g.swing){
  const q=p.travel
  for(let i=-9;i<=9;i++){
   const a=q.yaw+i*.078
   point({x:q.x+sin(a)*1.3,y:q.y+1.21+i*.025,z:q.z-cos(a)*1.3},blue,.049,.66)
  }
 }
}
