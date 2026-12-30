import {Mason,sides,soot,oak,honey,iron,brass,lime,granite,gilt} from './portsMason.js'
import {streetRandom} from '../shared/streets.js'
import {finishes,joinery} from './portsJoinery.js'
import {harborMark} from './portsRoofscape.js'
import {leaves,doorstep,shutter,awning,shopSign} from './portsIronwork.js'
import {towns} from '../shared/realm.js'
const {PI,sin,cos,max,min,floor}=Math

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
 drift:[0xaf481b,0x516d7b,0x82482d,0x355364],
 ash:[0xaa3822,0x343539,0x483d38,0x6b3524]
}
export function livery(d){
 const [dye,trim,roof,tile]=colours[d.port.id]||colours.west
 const rustic=['wood','marsh'].includes(d.port.kind)
 const [pitch,setback,rock,wash,accent,finish]=finishes[d.port.id]||finishes.west
 return {dye,trim,roof,tile,rustic,rock,pitch,setback,wash,accent,finish,port:d.port}
}

export function flag(b,x,y,z,h,w,dye){
 const mast=.046*w
 b.round('oak',soot,x,y,z,mast,h,mast*.68,6)
 b.round('brass',gilt,x,y+h,z,mast*1.6,mast*5,0,6)
 const m=b.at(x,y+h-.1,z,.16)
 for(let i=0;i<10;i++){
  const u=i*.1,v=u+.1
  const point=(u,t)=>[u*w,-w*(t*(.56-u*.19)+.12*sin(3*u)),w*.08*sin(u*8)]
  for(const [j,k,c]of [[0,.075,brass],[.075,.92,i===2?gilt:dye],[.92,1,brass]])
   m.face('flag',c,point(u,k),point(v,k),point(v,j),point(u,j),.94,[u,k,v,k,v,j,u,j])
 }
}
export function banner(b,x,y,z,w,h,dye,id){
 const r=.03+.008*w
 b.tube('brass',brass,[[x-w*.66,y,z+r],[x-w*.63,y,z+r],[x-w*.61,y,z+r],[x+w*.61,y,z+r],[x+w*.63,y,z+r],[x+w*.66,y,z+r]],t=>t<.02||t>.98?r*.3:t<.035||t>.965?r*1.7:r,9)
 // Heavy cloth, hanging in shallow folds from its rings and hemmed in gold.
 const deep=.012+.012*w,fold=(u,t)=>deep*(.25+.75*t)*(sin(u*8.4+x*3)+.5*sin(u*17+1.7*t+y))
 const at=(u,t)=>[x+u*w,y-t*(h+w*.53*(1-2*Math.abs(u))),z+.016+deep+fold(u,t)]
 const hem=.044,cols=[-.5,-.5+hem,-.31,-.155,0,.155,.31,.5-hem,.5],rows=[0,.2,.45,.7,1-hem*w/h,1]
 for(let j=0;j<cols.length-1;j++)for(let i=0;i<rows.length-1;i++){
  const c=!j||j===cols.length-2||i===rows.length-2?gilt:dye,uv=(u,t)=>[u*w/.9+.5,t*h/.9]
  const q=[[cols[j],rows[i+1]],[cols[j+1],rows[i+1]],[cols[j+1],rows[i]],[cols[j],rows[i]]].map(([u,t])=>{
   const e=.02,du=(fold(u+e,t)-fold(u-e,t))/(2*e*w),dt=(fold(u,t+e)-fold(u,t-e))/(2*e*h),n=[-du,dt,1],l=Math.hypot(...n)
   return b.vertex('canvas',c,at(u,t),n.map(v=>v/l),...uv(u,t),1-.12*t)
  })
  b.link('canvas',q[0],q[1],q[2],q[0],q[2],q[3])
 }
 const v=y-h*.51
 if(id){
  const lie=z+.02+deep*2.1,point=(u,t)=>[x+w*u,v+w*t,lie]
  const line=(a,b1,c,d,r=.048)=>b.beam('canvas',gilt,point(a,b1),point(c,d),w*r,.01)
  const field=(...xy)=>b.face('canvas',gilt,...xy.map(([u,t])=>point(u,t)))
  if(id==='crown'){
   for(let i=-1;i<=1;i++)field([i*.16-.103,-.16],[i*.16+.103,-.16],[i*.293,i?.179:.407])
   line(-.27,-.252,.27,-.252,.081)
  }else if(towns[id]?.house==='keel'){
   field([-.164,-.324],[.163,-.324],[.32,-.18],[-.32,-.18])
   line(0,-.218,0,.402,.038)
   field([-.284,-.108],[-.063,-.108],[-.063,.341])
   field([.059,-.108],[.271,-.108],[.059,.199])
  }else if(towns[id]?.house==='march'){
   for(const f of sides){
    line(-.239*f,-.34,.181*f,.215)
    line(.027*f,.19,.198*f,.051)
    const tip=point(f*.311,.381),a=point(.184,.121),c=point(.085,.196)
    if(f<0)b.face('canvas',gilt,point(-.184,.121),point(-.085,.196),tip)
    else b.face('canvas',gilt,a,tip,c)
   }
  }else{
   for(let i=0;i<8;i++){
    const x=cos(i*PI/4),y=sin(i*PI/4)
    line(x*.187,y*.187,x*.328,y*(i%2?.328:.47))
   }
   field([0,-.142],[.122,0],[0,.142],[-.122,0])
  }
  return
 }
 const k=z+.02+deep*2.1
 b.face('canvas',gilt,[x,v-w*.47,k],[x+w*.29,v,k],[x,v+w*.47,k],[x-w*.29,v,k])
 b.face('canvas',dye,[x,v-w*.25,k+.006],[x+w*.14,v,k+.006],[x,v+w*.25,k+.006],[x-w*.14,v,k+.006])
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
  b.panel('plain',soot,x,0,z,w+.35,h+.18)
  if(home){
   // A dark recess stays behind the hinged leaf. The chain keeps it ajar.
   const hinge=b.at(x-w/2,0,z+.04),homes=b.fx.homes??=new Map()
   if(!homes.has('home')){
    const leaf=new Mason()
    leaf.box('oak',0xffffff,w/2,0,0,w,h,.074,.64)
    leaves(leaf,w/2,-.028,w,h,0xffffff,0,false)
    homes.set('home',{leaf,list:[]})
   }
   homes.get('home').list.push({home,colour,x:hinge.x,y:hinge.y,z:hinge.z,a:hinge.a})
   doorstep(b,x,z+.012,w)
   b.panel('plain',0x140e0b,x,0,z+.009,w,h)
   b.box('oak',soot,x+w*.45,.03,z+.018,.075,h-.04,.017)
   for(let i=0;i<6;i++)b.box('brass',brass,x+w*.41+i*.026,1.54-.025*sin(i*.65),z+.033,.029,.019,.017)
  }else b.box('oak',colour,x,0,z+.028,w,h,.074,.64)
  for(const f of sides)b.box('stone',lime,x+f*(w+.22)/2,0,z+.11,.21,h+.17,.32)
  b.box('stone',lime,x,h,z+.12,w+.67,.28,.45)
 }else if(stage===2&&!home){
  leaves(b,x,z,w,h,colour,x+w)
 }
}
export function house(b,p,l,stage){
 const rng=streetRandom(p.seed),{w,d,use}=p
 // Break up the straight rows with high shoulders on one bank, dropping
 // towards the water or the steps. Only storeys above the survey change.
 const id=l.port.id,bank=p.x>0?1:-1
 const highBank=['cairn','bell','crown','elm','west','pine','ash','tarn','white'].includes(id)?1:-1
 const tall=use==='shop'||use==='inn'&&!p.inside||use==='hall'
 const floors=p.floors+(tall&&bank===highBank?1:0)
 const shop=p.shop||use==='shop'||use==='inn',warehouse=use==='warehouse'
 const floorH=2.83+.44*rng(),h=1+floors*floorH
 const col=rng()<.38?l.tile:l.roof
 const timber=(l.rustic&&rng()<.69)||warehouse&&!['arch','step','guard'].includes(l.finish)
 const paint=rng()<.5?l.wash:rng()<.73?l.accent:timber?honey:lime
 const rise=warehouse?min(3.4,w*.28):min(7.4,w*l.pitch*(.87+.24*rng()))
 const hip=warehouse?min(d*.33,2):l.setback&&(l.setback>.26||rng()<.61)?min(d*l.setback,rise*.82):0
 const base=min(-.12,(p.base??p.y)-p.y-.08),rail=h-1.33
 const shade=rng()<.5?l.dye:l.trim
 const chimneyX=(rng()<.5?1:-1)*w*.27,chimneyZ=d*(rng()-.5)*.67
 if(use!=='outskirts'||(p.seed>>>3)%5<3)joinery(b,p,l,h,rise,hip,floorH,floors,stage)
 if(stage===0){
  const wall=p.shop?p.shop.ceiling:floors>1?floorH+.39:.9
  if(!p.inside)b.box('stone',l.rock,0,base,0,w,wall-base,d,.48)
  b.box(timber?'oak':'lime',paint,0,wall,0,w+.21,h-wall,d+.21,.77)
  for(const f of sides){
   const z=f*(d/2+.096)
   if(!hip)b.face(timber?'oak':'lime',paint,[-f*(w/2+.37),h,z],[f*(w/2+.37),h,z],[0,h+rise,z])
  }
  if(!warehouse)b.flue=[chimneyX,chimneyZ]
  roof(b,h,w,d,rise,col,hip)
  delete b.flue
  if(warehouse)harborMark(b,l,h+rise-.52)
  else{
   b.box('stone',granite,chimneyX,h+.13,chimneyZ,.94,rise*.95+1.15,.95)
   b.box('stone',l.rock,chimneyX,h+rise*.95+1.05,chimneyZ,1.21,.26,1.22)
   if(rng()<.49||use==='inn')b.effect('smoke',chimneyX,h+rise*.95+1.36,chimneyZ,.74)
  }
  if(use==='outskirts'){
   // The whole ward reads from a league out. Keep the rhythm of the
   // windows on the skyline mesh even while the detailed layer streams in.
   for(let k=0;k<4;k++){
    const m=b.at(0,0,0,k*PI/2),len=k%2?d:w,z=(k%2?w:d)/2
    const n=max(2,floor(len/2.43)),dx=(len-.34)/n
    for(let j=0;j<floors;j++){
     const zf=z+(j||floors===1?.119:.016)
     for(let i=0;i<n;i++){
      const x=dx*(i+.5-n/2)
      if(!k&&!j&&Math.abs(x)<1.49)continue
      if(j>0&&(i===0||i===n-1)&&n>=4&&k!==0)continue
      m.panel('plain',soot,x,.99+j*floorH,zf,1.28,1.73)
     }
     if(j>0)m.panel('plain',oak,0,.28+j*floorH,z+.143,len,.24)
    }
   }
  }
  return
 }
 const detailed=stage===2,outer=use==='outskirts'
 const front=d/2+.023
 for(let k=0;k<4;k++){
  const u=k%2?d:w,z=(k%2?w:d)/2
  const m=b.at(0,0,0,k*PI/2)
  const n=max(2,floor(u/2.43)),dx=(u-.34)/n
  if(!detailed){
   if(!k){
    // The plinth stops either side of the way in.
    const gap=p.inside?p.inside.door:(warehouse?2.97:1.64)+.35,width=(u-gap)*.5
    for(const f of sides)m.panel('stone',granite,f*(u-width)*.5,base,z+.12,width,.48-base)
    if(!p.inside&&base<0)m.panel('stone',granite,0,base,z+.12,gap,-base)
   }else m.panel('stone',granite,0,base,z+.12,u+.17,.48-base)
   for(const f of sides)m.panel('oak',soot,f*(u/2-.084),.4,z+.17,.24,h-.4)
   m.box('oak',soot,0,h-.27,z+.14,u+.46,.32,.29)
   for(let j=1;j<floors;j++)m.panel('oak',soot,0,.26+j*floorH,z+.19,u+.22,.28)
   if(k%2===0&&!hip){
    m.box('oak',oak,0,h,z+.122,.24,rise-.12,.17)
    for(const f of sides){
     m.beam('oak',oak,[0,h+rise-.51,z+.18],[f*(u/2-.23),h,z+.18],.22)
     m.box('oak',soot,f*u*.22,h,z+.12,.17,rise*.46,.14)
    }
   }
  }
  for(let j=0;j<floors;j++){
   const zf=z+(j||floors===1?.127:.023),y=.45+j*floorH
   const main=k===0&&j===0
   for(let i=0;i<n;i++){
    const x=dx*(i+.5-n/2),lit=rng()<.32||main&&!!p.inside
    if(p.room&&main&&i===0){
     // The stairs to the rooms have a separate street entrance.
     if(!detailed){
      m.box('oak',soot,x,0,z+.19,1.5,2.5,.17)
      for(let j=0;j<7;j++)m.box('oak',j%2?0x74502f:0x805638,x+(j-3)*.16,.1,z+.29,.155,2.18,.06)
      for(const f of sides){
       m.box('oak',oak,x+f*.64,0,z+.3,.14,2.42,.2)
       m.box('oak',honey,x,1.14+f*.91,z+.33,1.11,.115,.04)
       m.box('plain',iron,x-.35,1.14+f*.91,z+.36,.51,.056,.028)
      }
      m.box('stone',granite,x,-.04,z+.34,1.59,.14,.44)
      m.box('brass',brass,x+.41,1,z+.38,.084,.11,.09)
     }
     continue
    }
    if(p.room&&!j&&k%2&&p.room.endWall!==(k===1?1:-1)){
     if(!detailed){
      const a=Math.sign(x)*1.33
      m.panel('oak',oak,a,.94,z+.031,1.36,.1)
      m.panel('oak',soot,a,2.43,z+.031,1.36,.12)
      for(const f of sides)m.panel('oak',oak,a+f*.59,1.03,z+.03,.1,1.4)
     }
     continue
    }
    if(main&&Math.abs(x)<(warehouse?2.1:p.inside?1.96:1.49))continue
    if(!detailed&&main&&use==='shop'&&i===n-1)m.box('oak',oak,x,y+.45,z+.26,1.46,.13,.53)
    if(!detailed&&i>0)m.panel('oak',soot,x-dx*.5,y-.04,zf+.074,.151,floorH)
    if(j>0&&(i===0||i===n-1)&&n>=4&&!warehouse&&k!==0){
     if(!detailed)m.beam('oak',oak,[x-dx*.44,y,zf+.025],[x+dx*.44,y+floorH-.05,zf+.025],.16)
     continue
    }
    if(detailed&&(outer||k!==0&&j>0)){
     m.panel('oak',oak,x,y+.61,zf+.09,.075,1.53)
     m.panel('oak',oak,x,y+1.44,zf+.091,1.05,.082)
    }else light(m,x,y+.61,zf,1.03,1.54,lit,stage,dx>2.54&&j?shade:0)
   }
  }
 }
 if(!p.inside)entry(b,0,front+(floors===1?.1:0),warehouse?2.97:1.64,warehouse?2.97:2.43,stage,warehouse?oak:shade,warehouse?null:p)
 if(!detailed){
  if(!hip)light(b,0,h+.36,front+.24,.85,min(1.37,rise*.44),warehouse,stage)
  if(!p.shop&&(use==='inn'||use==='warehouse')){
   const sign=d/2+.33
   for(const f of sides){
    miter(b,f,w,sign,h,rise,hip)
   }
  }
  if(shop){
   // The struts come down on the piers, never across somebody's window.
   const n=max(2,floor(w/2.43)),bay=(w-.34)/n,piers=n%2?[1.5*bay,.5*bay]:[bay]
   awning(b,0,3.18,front,min(5,w-.6),shade,1.12,.5,piers.find(v=>v<w/2-.25)??piers.at(-1))
   // The name goes on the front of the awning, where it can be read from the street.
   if(p.inside&&!p.shop&&use==='inn'){
    b.box('oak',0x2a1b13,0,2.7,front+1.13,2.72,.36,.05)
    for(const f of sides)b.box('oak',0x4a3426,f*1.36,2.66,front+1.13,.07,.44,.075)
   }
  }
  if(warehouse){
   b.box('oak',soot,0,h+.48,front+1.16,.23,.21,2.6)
   b.box('plain',iron,0,2.68,front+2.25,.038,h-2.18,.04)
   b.beam('oak',oak,[0,h-.37,front+.13],[0,h+.5,front+1.35],.19)
  }
  return
 }
 if(p.shop)shopSign(b,w*.39,4.08,front,l.trim,p.shop.kind)
 else if(shop)shopSign(b,w*.37,3.95,front,shade,use==='inn'?'inn':['cloth','book','trade'][p.seed%3])
 if(p.hall)shopSign(b,w*.37,3.95,front,shade,{scales:'trade',press:'book'}[p.hall.kind]||p.hall.kind)
 if(outer)return
 if(floors>1)for(let i=0;i<=floor(w/1.45);i++){
  const x=(i/floor(w/1.45)-.5)*(w-.66)
  b.beam('oak',oak,[x,floorH-.19,front],[x,floorH+.31,front+.47],.16)
 }
 if(use==='inn'&&!p.shop){
  const width=w*.76
  b.box('oak',oak,0,rail-1.74,front+.56,width,.22,1.26)
  b.box('oak',honey,0,rail-.74,front+1.15,width,.12,.14)
  for(let i=0;i<=12;i++)b.box('oak',soot,(i/12-.5)*width,rail-1.68,front+1.15,.095,1,.095)
  for(const f of sides){
   b.box('oak',honey,f*width/2,rail-.74,front+.58,.14,.12,1.16)
   b.beam('oak',oak,[f*width*.46,rail-2.56,front],[f*width*.46,rail-1.77,front+1],.16)
  }
 }
}

function miter(b,f,w,z,h,rise,hip){
 if(hip)return
 b.beam('oak',oak,[f*(w/2-.19),h+.06,z],[f*.57,h+.57*rise,z],.19)
 b.beam('oak',honey,[f*.61,h+.57*rise,z],[f*1.62,h+.17*rise,z],.127)
 for(let j=0;j<3;j++){
  b.box('oak',oak,f*(1.89+j*w*.074),h,z,.118,rise*(.43-j*.127),.14)
 }
}
