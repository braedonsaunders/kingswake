// Above the street the upper floors can reach across the surveyed way.
// Anchor both ends to the inner row of houses, including the small offsets
// between lots. The open road below remains clear for the player and crew.
import {sides,soot,oak,honey,iron,brass,lime,gilt,granite} from './portsMason.js'
import {bridgeLights,marketLights} from './portsCraft.js'
import {banner} from './portsStreet.js'
const {PI,sin,cos,ceil}=Math

function lantern(b,l,x,y,z,r,c){
 b.box('plain',iron,x,y-.39,z,.043,.42,.043)
 if(l.candle)return l.candle(b,x,y-.36,z,r*7)
 b.lamp(x,y-.36,z,r*6,{glow:r*7,tint:c})
}
function rope(m,l,r,h,dip,type,tilt=0){
 const n=ceil(r*1.91)
 const pt=(u,y=0)=>[r*(u*2/n-1),h-dip*sin(PI*u/n)+y,tilt*(u/n-.5)]
 m.cord(Array.from({length:n+1},(_,i)=>pt(i)),.021,0xb9a68c)
 for(let i=0;i<n;i++){
  const a=pt(i),c=pt(i+1),col=[l.dye,l.trim,lime][i%3]
  if(l.port.id==='west'&&type==='pennant'&&i%4===1)marketLights(m.at(...a),l.port.id,i)
  if(l.port.id==='kiln'&&i%5===1)marketLights(m.at(...a),l.port.id,i)
  if(l.port.id==='tarn'&&i%4===2)marketLights(m.at(...a),l.port.id,i)
  if(type==='pennant'){
   if(i%2===0)m.face('flag',col,a,pt(i+.5,-.61-.28*sin(i*3)),c,null,1,[0,0,.5,1,1,0])
  }else if(type==='signal'){
   const k=i%4===1?.44:.91
   m.face('flag',col,a,pt(i,-k),pt(i+1,-k),c,1,[0,0,.73,0,.73,1,0,1])
   if(i%4===1)m.face('flag',col,pt(i,-k),pt(i+.5,-1.16),pt(i+1,-k),null,1,[.73,0,1,.5,.73,1])
  }else if(type==='chime'){
   const u=pt(i+.5),v=pt(i+.5,-.56-.61*(i%3))
   m.beam('plain',soot,u,v,.034)
   m.round('brass',i%3===1?brass:0x7ea4af,...v,.145,.65,.078,6)
   m.round('brass',gilt,v[0],v[1]-.16,v[2],.22,.21,.14,6)
  }else if(i%2===0){
   lantern(m,l,...pt(i+.5),i%4?.24:.33,type==='wick'&&i%4?0x4ec899:0xffac4a)
  }
 }
}
function walk(m,l,r,h,roof){
 const w=r*2,n=ceil(w/2.94),bay=w/n,stone=l.port.id==='elm'
 if(l.port.id==='rook'||l.port.id==='ash')bridgeLights(m,h-.19,r,l.port.id==='ash')
 const mat=stone?'stone':'oak',color=stone?l.rock:oak
 m.box(mat,color,0,h,0,w,.43,2.54)
 for(const f of sides){
  const b=m.at(0,h,0,f<0?PI:0)
  b.box(mat,stone?granite:soot,0,-.17,1.22,w,.46,.32)
  b.box(mat,stone?lime:honey,0,1.46,1.21,w,.21,.35)
  for(let i=0;i<=n;i++){
   const x=i*bay-r
   b.box(mat,color,x,.38,1.2,.22,roof?2.94:1.25,.25)
   b.box(mat,color,x,-.42,1.22,.26,.51,.59)
   if(i===n)break
   for(const k of sides){
    b.beam(mat,color,[x+bay*.5,.47,1.22],[x+bay*(.5+k*.49),1.44,1.22],.14)
    if(roof)b.beam(mat,color,[x+bay*(.5+k*.49),2.53,1.25],[x+.5*bay,3.33,1.25],.144)
   }
   if(i%2===0)banner(b,x+bay*.5,1.47,1.48,1.2,1.71,i%4?l.trim:l.dye,l.port.id)
  }
  for(const k of sides){
   b.beam(mat,color,[k*(r-.46),-2.24,1.04],[k*(r-5.31),0,1.04],.44)
   b.beam(mat,color,[k*(r-.51),-2.23,1.04],[k*(r-1.29),0,1.04],.31)
  }
  if(roof){
   b.box('oak',soot,0,3.19,1.25,w,.28,.41)
   b.beam('slate',l.roof,[0,4.77,0],[0,3.15,1.86],w,.29)
  }
 }
 if(roof)m.box('brass',brass,0,h+4.73,0,w,.18,.29)
 for(const f of sides)lantern(m,l,f*r*.56,h-.22,0,.38,0xff953c)
}
function shade(m,l,r,h,depth,sag,skew){
 const n=18
 for(let i=0;i<n;i++){
  const pt=(k,v)=>[r*(2*k/n-1),h-sag*sin(PI*k/n)+.48*v,depth*v+skew*(k/n-.5)]
  const a=pt(i,0),c=pt(i+1,0),u=pt(i+1,1),v=pt(i,1)
  const col=i===1||i===n-2?l.port.id==='drift'?0x803827:0x39586a:l.style?.cloth??lime
  m.face('canvas',col,a,c,u,v,.74)
  m.face('canvas',col,v,u,c,a,.71)
  m.beam('oak',soot,a,c,.073)
  if(i%3===1)lantern(m,l,...a,.234,0xe9993b)
 }
}
// A passage reads differently from the opposite end. Keep the far half
// of the court open so that the monument is visible above the audience.
export function lanes(b,p,l,stage){
 if(stage!==1)return
 const {id}=l.port
 const r=p.w/2+.34
 switch(id){
  case 'thorn':walk(b,l,r,5.53,true);break
  case 'elm':walk(b,l,r,6.42,false);break
  case 'rook':walk(b,l,r,7.1,true);break
  case 'ash':walk(b,l,r,5.47,false);break
  case 'west':
   rope(b,l,r,6.71,1.09,'pennant',2.3)
   rope(b.at(0,0,-10.1),l,r,6.41,1.42,'light',-1.49)
   break
  case 'lamp':
   for(let j=0;j<4;j++)rope(b.at(0,0,-j*4.73),l,r,7.13+.43*cos(j*2),1.83,'wick',j%2?1:-1)
   break
  case 'bell':
   rope(b,l,r,7.35,1.48,'chime')
   rope(b.at(0,0,-9.37),l,r,6.45,1.21,'light')
   break
  case 'drift':
   shade(b,l,r,6.68,2.78,2.02,3.3)
   rope(b.at(0,0,-9.11),l,r,6.52,1.24,'signal',-2.39)
   break
  case 'veil':case 'tarn':case 'pine':case 'oak':{
   // The single-storey shops carry their own rope posts.
   const h=id==='pine'?8.16:5.8
   for(const f of sides){
    b.round('oak',honey,f*r,0,0,.168,h+.37,.088,7)
    b.beam('oak',oak,[f*r,h-1.38,0],[f*(r-.91),h-.13,0],.115)
   }
   if(id==='veil')shade(b,l,r,5.8,1.52,1.17,0)
   else rope(b,l,r,h,id==='pine'?2.47:1.02,id==='tarn'||id==='oak'?'signal':'light')
   break
  }
  case 'cairn':
   for(let i=0;i<3;i++)shade(b.at(0,0,-i*7.84),l,r,8.7+i*.25,2.71,1.86,i%2?2.21:-2.21)
   break
  case 'saint':rope(b,l,r,7.31,1.43,'light');break
  case 'kiln':rope(b,l,r,6.25,1.16,'chime',-1.41);break
  // The white abbey, palace and brine pans look best with an open axis.
  // Crown Shore already shades the feasting tables with three long awnings.
 }
}

export function berth(b,p,l,stage){
 if(stage!==1)return
 const {id,kind}=l.port
 const f=Math.sign(p.x)
 if(kind==='fort'||id==='crown'||id==='white'){
  // A projecting standard hangs over the water, outboard of the rail.
  const m=b.at(0,0,0,f===1?0:PI)
  m.round('oak',soot,0,2.96,0,.085,3.89,.064,6)
  m.box('brass',brass,1,6.27,0,2.42,.087,.099)
  m.beam('oak',honey,[0,5.27,0],[.83,6.26,0],.117)
  m.round('brass',gilt,0,6.74,0,.19,.54,0,6)
  for(const k of sides)banner(m.at(1.18,6.21,k*.03,k<0?PI:0),0,0,0,1.58,2.44,l.dye,id)
 }else if(kind==='glass'||kind==='abbey'){
  b.beam('oak',oak,[0,3,0],[f*1.56,4.46,0],.11)
  b.box('oak',honey,f*.74,4.29,0,1.91,.104,.096)
  b.box('oak',oak,0,3,0,.13,1.37,.14)
  lantern(b,l,f*1.32,4.27,0,.41,id==='lamp'?0x47c389:0xffbe50)
 }
}
