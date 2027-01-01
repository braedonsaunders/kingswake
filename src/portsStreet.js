import {Mason,sides,soot,oak,honey,brass,lime,gilt} from './portsMason.js'
import {streetRandom} from '../shared/streets.js'
import {leaves,doorstep,shutter} from './portsIronwork.js'
const {sin}=Math

// Dyers, tile clays and weathered copper differ around the lake.
export const colours={
 west:[0x9e321c,0x244e52,0x34485c,0x9f4929],
 oak:[0x356247,0xd6953f,0x75452b,0x414f47],
 veil:[0x374a6f,0x53a08c,0x36676c,0x536074],
 thorn:[0x802331,0x372932,0x422f34,0x743e32],
 cairn:[0xc35725,0x3b5263,0x954625,0x506470],
 elm:[0x1e5c4c,0xadb65c,0x31464e,0x487468],
 lamp:[0x15717a,0x974c25,0x246164,0x8a4330],
 saint:[0x3a5787,0xd39936,0x395778,0x587989],
 salt:[0x236477,0xd28c36,0xbb5729,0x8b3626],
 kiln:[0x96331c,0x422924,0x9f3822,0x63332b],
 rook:[0x302a3a,0xa42b1e,0x2e3444,0x414858],
 white:[0x4080a1,0xefba59,0x4d7b94,0x769796],
 crown:[0x8b1e2b,0x172f50,0x2d3b56,0x2b515b],
 bell:[0x2f5d81,0xbaa040,0x24586d,0x417674],
 pine:[0x6c3525,0x33634c,0x71422c,0x305342],
 tarn:[0x18635f,0xb96633,0x765439,0x355955],
 powder:[0xa33622,0x27645f,0xd49a3c,0x344957],
 drift:[0xaf481b,0x516d7b,0x82482d,0x355364],
 ash:[0xaa3822,0x343539,0x483d38,0x6b3524]
}
// A sewn panel. Sample both tangents across a seam so the light rolls
// across it without breaking on every triangle. Share vertices within
// each dye, including the hems and the device sewn into the cloth.
export function silk(b,point,cols,rows,colour,hanging){
 const cache=new Map()
 function vertex(i,j,c){
  const key=(c*rows.length+j)*cols.length+i
  if(cache.has(key))return cache.get(key)
  const u=cols[i],v=rows[j],e=.0005
  const tangent=(a,b)=>a.map((x,k)=>x-b[k])
  const [x,y,z]=tangent(point(u+e,v),point(u-e,v))
  const [l,m,n]=tangent(point(u,v-e),point(u,v+e))
  const N=[y*n-z*m,z*l-x*n,x*m-y*l],length=Math.hypot(...N)
  const at=b.vertex('flag',c,point(u,v),N.map(q=>q/length),u,hanging?-1-v:v,1-v*.11)
  cache.set(key,at)
  return at
 }
 for(let i=0;i<cols.length-1;i++)for(let j=0;j<rows.length-1;j++){
  // Turn the diagonal at the two axes of a lozenge. Each half of
  // the square can be cut from a different bolt of cloth.
  const back=(i<cols.length/2-.5)===(j<rows.length/2-.5)
  const a=colour(i,j,0),c=colour(i,j,1)
  const at=(x,y,t)=>vertex(i+x,j+y,t)
  if(back)b.link('flag',at(0,1,a),at(1,1,a),at(1,0,a),at(0,1,c),at(1,0,c),at(0,0,c))
  else b.link('flag',at(0,0,a),at(0,1,a),at(1,1,a),at(0,0,c),at(1,1,c),at(1,0,c))
 }
}
export function flag(b,x,y,z,h,w,dye){
 const mast=.046*w
 b.round('oak',soot,x,y,z,mast,h,mast*.68,6)
 b.round('brass',gilt,x,y+h,z,mast*1.6,mast*5,0,6)
 const m=b.at(x,y+h-.1,z,.16)
 const point=(u,t)=>[u*w,-w*(t*(.56-u*.19)+.12*sin(3*u)),w*u*(.093*sin(u*8+t)+.027*sin(u*17-3*t))]
 const cols=Array.from({length:21},(_,i)=>i/20)
 silk(m,point,cols,[0,.075,.31,.55,.76,.92,1],(i,j)=>!j||j===5?brass:i===4||i===5?gilt:dye,false)
}
export function banner(b,x,y,z,w,h,dye){
 const r=.03+.008*w
 b.tube('brass',brass,[[x-w*.66,y,z+r],[x-w*.63,y,z+r],[x-w*.61,y,z+r],[x+w*.61,y,z+r],[x+w*.63,y,z+r],[x+w*.66,y,z+r]],t=>t<.02||t>.98?r*.3:t<.035||t>.965?r*1.7:r,9)
 const deep=.02+w*.029
 const at=(u,t)=>{
  const v=u-.5,fold=sin(v*12+x*3+t*2)+.42*sin(v*23-3.2*t+y)
  return [x+v*w,y-t*h-w*.53*(1-2*Math.abs(v))*t**4,z+r+deep*(1.6+fold)*Math.min(1,t*6)]
 }
 const cols=Array.from({length:21},(_,i)=>i/20)
 const size=Math.min(.36,.46*w/h)
 const rows=[0,.06,...Array.from({length:13},(_,i)=>.5+size*(i-6)/6),.94,1]
 silk(b,at,cols,rows,(i,j,top)=>{
  const ring=Math.abs(i-9.5)+Math.abs(j-7.5)+(top===(j<8?1:0)?1:0)
  return !i||i===19||j===rows.length-2||ring>3&&ring<=6?gilt:dye
 },true)
}
export function roof(b,y,w,d,rise,col,hip=0){
 const x=w/2+.45,z=d/2+.52,t=y+rise
 for(const f of sides){
  const a=[f*x,y,f*z],c=[0,t,-f*(z-hip)],e=[0,t,f*(z-hip)]
  b.face('slate',col,a,[f*x,y,-f*z],c,e,.79)
  // A narrow rim and a few teeth below it. Their drop shares the slate
  // batch's chimney coordinates so it can thaw with the roof.
  const edge=(u,h=0)=>[f*(x+.151),y+h,f*u]
  b.face('slate',col,[f*x,y,-f*z],[f*x,y,f*z],edge(z),edge(-z),1,[0,0,1,0,1,.003,0,.003])
  b.eave=y
  b.face('slate',col,edge(-z),edge(-z,.039),edge(z,.039),edge(z))
  const drip=streetRandom(Math.floor(937*w+167*d+f*41))
  let u=(drip()-.5)*z
  for(let i=0;i<6;i++){
   const r=.014+.022*drip(),drop=.08+.28*drip()**2
   b.face('slate',col,edge(u+r),edge(u,-drop),edge(u-r))
   u+=.084+.17*drip()
  }
  delete b.eave
  // Underboards close the real eave, including the projecting barge boards.
  b.face('oak',soot,e,c,[f*x,y,-f*z],a)
  b.face('oak',soot,[-f*x,y,f*z],[0,t,f*(z-hip)],[f*x,y,f*z])
  b.beam('oak',soot,[f*x,y-.14,z],[f*x,y-.14,-z],.29,.24)
  if(hip){
   b.face('slate',col,[-f*x,y,f*z],a,e,null,.85)
   b.beam('oak',soot,[-x,y-.11,f*z],[x,y-.11,f*z],.24,.23)
  }
  for(const k of sides)
   b.beam('oak',oak,[k*x,y-.07,f*z],[0,t-.07,f*(z-hip)],.21,.25)
 }
 b.box('slate',col,0,t-.091,0,.32,.23,d+1.24-hip*2)
}
export function light(b,x,y,z,w,h,lit,stage,shutters){
 if(stage===1){
  b.panel('plain',0x291d19,x,y-.12,z,w+.32,h+.26)
  b.panel(lit?'lit':'pane',lit?0xc0d5de:0x496370,x,y,z+.027,w,h,.45)
  b.panel('oak',oak,x,y-.16,z+.075,w+.48,.13)
  b.panel('oak',soot,x,y+h+.02,z+.055,w+.37,.16)
 }else if(stage===2){
  b.box('oak',oak,x,y-.16,z+.08,w+.48,.13,.27)
  b.box('oak',soot,x,y+h+.02,z+.06,w+.37,.16,.22)
  b.panel('oak',honey,x,y,z+.085,.056,h)
  b.panel('oak',honey,x,y+h*.59,z+.074,w,.063)
  for(const f of sides){
   b.panel('oak',oak,x+f*(w+.096)*.5,y,z+.096,.095,h)
   if(shutters){
    const u=x+f*(w*.75+.13)
    shutter(b,u,y,z+.05,w*.48,h,shutters,f)
   }
  }
 }
}
export function entry(b,x,z,w,h,stage,colour=oak,home){
 if(stage===1){
  if(!home?.dwelling)b.panel('plain',soot,x,0,z,w+.35,h+.18)
  if(home){
   // A dark recess stays behind the hinged leaf. The chain keeps it ajar.
   const hinge=b.at(x-w/2,0,z+.04),homes=b.fx.homes??=new Map()
   const key=home.dwelling?'dwelling':'home'
   if(!homes.has(key)){
    const leaf=new Mason()
    leaf.box('oak',0xffffff,w/2,0,0,w,h,.074,.64)
    leaves(leaf,w/2,-.028,w,h,0xffffff,0,false)
    homes.set(key,{leaf,list:[]})
   }
   homes.get(key).list.push({home,colour,x:hinge.x,y:hinge.y,z:hinge.z,a:hinge.a})
   doorstep(b,x,z+.012,w)
   if(!home.dwelling){
    b.panel('plain',0x140e0b,x,0,z+.009,w,h)
    b.box('oak',soot,x+w*.45,.03,z+.018,.075,h-.04,.017)
    for(let i=0;i<6;i++)b.box('brass',brass,x+w*.41+i*.026,1.54-.025*sin(i*.65),z+.033,.029,.019,.017)
   }
  }else b.box('oak',colour,x,0,z+.028,w,h,.074,.64)
  for(const f of sides)b.box('stone',lime,x+f*(w+.22)/2,0,z+.11,.21,h+.17,.32)
  b.box('stone',lime,x,h,z+.12,w+.67,.28,.45)
 }else if(stage===2&&!home){
  leaves(b,x,z,w,h,colour,x+w)
 }
}
