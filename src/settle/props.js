import {brokenChain} from './remains.js'
import {tornNet} from './corkwater.js'
import {size} from '../props.js'
import {graves} from './quietAcre.js'
import {whitefish} from './saltStair.js'
// Reuses backwoods.js, farmYard.js, animated washing/flag/green materials,
// and single-draw library meshes via Mason.put so draw counts stay low.
import {birch} from '../birch.js'
import {net} from '../peoples/gralWreck.js'
import {sides,iron,brass,tau} from '../portsMason.js'
import {
 log,boulder,dock,rowboat as makeRowboat,
 campfire,bench as logBench,sign,peeled,grey
} from '../backwoods.js'
import {well as stoneWell,wheel,singles} from '../farmYard.js'

const {sin,cos,PI,max,abs,hypot,atan2,round}=Math

const propSeed=pr=>Array.from(String(pr.id||pr.type)).reduce((n,c)=>(n*31+c.charCodeAt(0))%65521,round((pr.x||0)*7+(pr.z||0)*13))

// Keep the vessel on the shelf after a player takes its contents.
// A square of linen folds over the rim and hangs down at the corners.
export function drawFind({b,ground,site},{x,y,z,find:{model,cover,on,y:lift}}){
 // drawProp uses the finished ground, which includes the house apron.
 const support=on&&site.settle.props?.find(p=>p.id===on)
 if(support)y=(support._y??ground(support.x,support.z))+(lift||0)
 const m=b.at(x,y,z,.18)
 m.put(model,0,0,0)
 if(!cover)return
 const [w,h,d]=size(model)
 const cloth=(u,v)=>{
  const r=hypot(u,v),fold=.012*sin(7*u+v)*cos(6*v)+.009*sin(4*u-3*v)
  const drop=max(0,r-.79),scale=(1+fold*.9)/(1+drop*.82)
  return [u*w*.62*scale,max(.008,h+.036+fold-drop*drop*.27),v*d*.63*scale]
 }
 for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){
  const a=i/5,c=j/5
  m.face('plain',i===-4||i===3?0x783e2c:cover,cloth(a,c),cloth(a,c+.2),cloth(a+.2,c+.2),cloth(a+.2,c))
 }
}

import {press,tender} from './lessonThings.js'
export function drawProp(kit,pr,boats){
 const {b,ground,site}=kit
 const y=pr._y??ground(pr.x,pr.z),a=pr.a||0,m=b.at(pr.x,y,pr.z,a),seed=propSeed(pr)

 switch(pr.type){
  case 'sawhorse':{
   // Crossed timber sawhorse holding a half-sawn cedar log + crosscut saw
   for(const fx of [-.65,.65]){
    m.beam('oak',peeled[1],[fx,-.05,-.45],[fx,.82,.25],.07)
    m.beam('oak',peeled[1],[fx,-.05,.45],[fx,.82,-.25],.07)
   }
   m.beam('oak',peeled[2],[-.85,.62,0],[.85,.62,0],.09)
   log(m,[-1.15,.82,0],[1.1,.82,0],.14,{tint:peeled[0],end:0xe3c798,sides:8})
   m.put('saw',.35,.92,.1,.15,1,null,0,.3)
   break
  }
  case 'pump':{
   // Cast-iron hand pitcher pump on timber platform with wooden bucket
   m.box('boardwood',grey[1],0,0,0,1.1,.12,1.1,.85)
   m.round('plain',0x2f3533,0,.12,0,.1,.92,.08,10)
   m.round('plain',0x2a302e,0,1.02,0,.13,.12,.06,10)
   m.beam('plain',iron,[0,.82,0],[0,.72,.42],.055)
   m.beam('plain',iron,[0,.92,-.08],[0,.45,-.55],.032)
   m.put('bucket',0,.12,.45,.2,.95)
   break
  }
  case 'still':{
   // Stone firebox, copper pot still, swan-neck condenser coil & mash barrel
   m.box('rock',0x8d8578,-.35,0,0,.9,.55,.9,.82)
   m.effect('ember',-.35,.22,.46,.2,.12)
   m.round('plain',0xb86d3b,-.35,.55,0,.38,.62,.32,12)
   m.round('plain',0xc47743,-.35,1.16,0,.22,.32,.09,10)
   m.tube('plain',0xb86d3b,[[-.35,1.44,0],[.15,1.6,0],[.55,1.25,0],[.55,.85,0]],.04,6)
   m.put('barrel',.62,0,0,.2,1)
   m.put('jug',.62,.05,.65,.4,1)
   break
  }
  case 'telescope':{
   for(const f of [-1,0,1]){const ang=f*2.1;m.beam('oak',0x6c4c30,[.45*sin(ang),0,.45*cos(ang)],[0,1.35,0],.035)}
   m.beam('plain',brass,[0,1.32,-.42],[0,1.55,.68],.065)
   break
  }
  case 'harp':{
   const wood=0x643820
   m.box('oak',wood,0,0,0,1.5,.16,.58)
   m.beam('oak',wood,[-.64,.12,0],[.62,1.4,0],.19,.3)
   m.beam('oak',wood,[-.64,.12,0],[-.64,1.66,0],.1,.13)
   m.tube('oak',wood,[[-.69,1.66,0],[-.3,1.52,0],[.2,1.55,0],[.65,1.41,0]],.08,9)
   for(let i=0;i<18;i++){
    const x=-.53+i*.061,h=1.52-.17*x+.032*sin(i*.54)
    m.beam('brass',brass,[x,x+.82,0],[x,h,0],.008)
    m.round('brass',brass,x,h,.078,.024,.04)
   }
   m.put('stool',0,0,.8,0,1)
   break
  }
  case 'canoe':{
   birch(m.at(0,.28,0))
   break
  }
  case 'rowboat':{
   const wy=ground(pr.x,pr.z),afloat=wy+site.y<.15
   const boat=makeRowboat(kit,pr.x,pr.z,a,{
    L:4.4,B:1.5,paint:0x684732,trim:0x966a40,
    y:afloat?(-site.y):y+.05,rest:!afloat,oars:true
   })
   boats.push(boat)
   break
  }
  case 'jetty':{
   if(!Array.isArray(pr.to))break
   const [x1,z1]=pr.to,jy=pr._y??max(.45-site.y,ground(pr.x,pr.z)-.05),w=pr.w||2.2
   if(pr.id==='sick-ship'){tender(kit,jy);break}
   dock(b,[pr.x,pr.z],[x1,z1],w,jy,ground,{cribs:3.6,seed:abs(seed)+1,worn:grey})
   // Mooring cleats, coiled line, lantern post at outer end,
   const ang=atan2(x1-pr.x,z1-pr.z),end=b.at(x1,jy,z1,ang)
   if(site.id==='shanty-bay'&&site.settle.ruin)brokenChain(end,w)
   end.put('coil',-w*.32,.02,-.5,.4,1)
   end.box('oak',0x5a4633,w*.42,0,-.4,.12,2.15,.12,.85)
   end.lamp(w*.42,2.05,-.2,.58,{glow:3.8})
   const lp=end.point(w*.42,1.8,-.2)
   kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb066,power:8.5,on:g=>(g.day??1)<.75})
   break
  }
  case 'footbridge':{
   if(!Array.isArray(pr.to))break
   const [x1,z1]=pr.to,by=pr._y??(max(ground(pr.x,pr.z),ground(x1,z1))+.15),w=pr.w||1.6
   dock(b,[pr.x,pr.z],[x1,z1],w,by,ground,{posts:2.4,rail:1,seed:abs(seed)+3,worn:peeled,skip:kit.site.id==='half-bridge'&&pr.id==='span'?40:-1})
   break
  }
  case 'fire':{
   const sc=pr.scale||1
   campfire(b,pr.x,y,pr.z,sc,{lit:true,smoke:.35})
   for(let i=0;i<8;i++){const ang=i*PI/4+seed*.3;m.box('rock',i%2?0x8a8275:0x787065,.76*sc*sin(ang),-.02,.76*sc*cos(ang),.26,.2,.22,.82)}
   kit.lights.push({x:pr.x,y:y+.65,z:pr.z,colour:0xff9c4a,power:11,on:()=>true})
   // Cooking tripod & pot beside campfire
   for(const f of [-1,0,1]){
    const ang=f*2.1+.4
    log(m,[.85*sin(ang),-.04,.85*cos(ang)],[0,1.45,0],.03,{tint:peeled[1],sides:6})
   }
   m.cord([[0,1.42,0],[0,.82,0]],.012,iron,4)
   m.put('cauldron',0,.48,0,0,.65)
   break
  }
  case 'well':{
   stoneWell(m)
   break
  }
  case 'woodpile':{
   // Layered rick of split logs between end stakes + chopping block with stuck axe
   const L=2.4,rows=5
   for(const f of sides)for(const g of [-.28,.28])log(m,[f*(L/2+.08),-.1,g],[f*(L/2+.08),1.15,g],.045,{tint:peeled[2],sides:6})
   for(let j=0;j<rows;j++){
    const ry=.09+j*.18,cols=6-(j%2)
    for(let i=0;i<cols;i++){
     const lx=-L/2+.22+i*(L-.44)/max(1,cols-1)+(j%2?.1:0)
     log(m,[lx,ry,-.36],[lx,ry,.36],.085,{tint:peeled[(i+j)%4],end:0xdec092,sides:6})
    }
   }
   m.put('stump',L/2+.75,0,.35,.2,.85)
   m.put('axe',L/2+.75,.52,.35,.5,.95,null,.35)
   break
  }
  case 'ropewalk':{
   const L=(pr.w||7)/2
   for(const f of sides){
    for(const g of sides)m.beam('oak',grey[2],[f*L,-.21,g*.35],[f*L,1.54,0],.14)
    m.box('oak',peeled[1],f*L,1.26,0,.23,.15,.93)
    m.box('oak',grey[0],f*L,.41,0,.16,.1,.62)
   }
   for(let j=-1;j<=1;j++){
    const pts=[]
    for(let i=0;i<=60;i++){
     const t=i/60,a=t*34+j*tau/3
     pts.push([L*(2*t-1),1.35-.72*t*(1-t)+.032*sin(a),.03*cos(a)+j*.28*max(0,1-2*t)])
    }
    m.cord(pts,.024,j?0xc49c60:0xe1c285,5)
   }
   m.box('oak',peeled[2],0,1.06,0,.29,.21,.22)
   m.beam('oak',peeled[1],[L+.17,1.36,0],[L+.17,.89,0],.086)
   m.box('oak',peeled[2],L+.37,.85,0,.45,.074,.074)
   m.put('coil',L-.72,0,.31,.3,1.19)
   break
  }
  case 'nets':case 'fishrack':{
   // Forked cedar drying frame with draped hemp nets & hanging fish
   const W=2.6,H=1.75
   for(const f of sides){
    log(m,[f*W/2,-.12,-.35],[f*W/2,H,.04],.055,{tint:grey[1],sides:6})
    log(m,[f*W/2,-.12,.35],[f*W/2,H,-.04],.055,{tint:grey[2],sides:6})
   }
   log(m,[-W/2-.25,H,0],[W/2+.25,H,0],.05,{tint:grey[0],sides:6})
   if(pr.torn)tornNet(m,W,H)
   else if(pr.type==='nets'){
    for(const f of [0,PI])net(m.at(0,H,0,f),W,1.36,.19)
    m.put('netheap',-W*.45,0,.5,.4,.9)
   }else{
    for(let i=-3;i<=3;i++){
     const fx=i*.32
     m.cord([[fx,H,0],[fx,H-.22,0]],.008,0x7a684e,4)
     const h=H-.2,k=1+.15*cos(i*3)
     m.facets('plain',i%2?0xa89874:0x91877c,fx,h-.55*k,0,.039,.21*k,.088,6)
     m.facets('plain',0xb5a587,fx,h-.34*k,0,.088,.23*k,.026,6)
     m.facets('plain',0x7d6e56,fx,h-.11*k,0,.024,.11*k,.066,5)
     m.box('plain',iron,fx,h-.46*k,.059,.025,.023,.013)
    }
    m.put('fishbasket',W*.45,0,.45,.3,1)
   }
   break
  }
  case 'garden':{
   // Raised timber kitchen-garden beds with dark earth, rows of leafy greens & bean poles
   const W=3.6,D=2.8
   for(const [x,z,w,d] of [[0,D/2,W,.14],[0,-D/2,W,.14],[W/2,0,.14,D],[-W/2,0,.14,D]]){
    m.box('oak',grey[1],x,-.04,z,w,.26,d,.82)
   }
   m.box('plain',0x3f3124,0,-.02,0,W-.16,.18,D-.16,.75)
   // Swaying garden foliage strips + vegetables
   for(let r=-1;r<=1;r++){
    const rz=r*.72
    for(let i=-2;i<=2;i++){
     const gx=i*.62
     m.face('green',0x5c7d3c,[gx-.28,.16,rz],[gx+.28,.16,rz],[gx+.24,.64,rz],[gx-.24,.64,rz],.92)
     m.face('green',0x4f6f34,[gx,.16,rz-.26],[gx,.16,rz+.26],[gx,.64,rz+.22],[gx,.64,rz-.22],.86)
    }
   }
   m.put('cabbage',-1.0,.18,.7,.2,1);m.put('pumpkin',1.0,.18,-.7,.6,.9);m.put('bucket',W/2+.45,0,.6,.2,.9)
   break
  }
  case 'fence':{
   if(Array.isArray(pr.to)){
    const [x1,z1]=pr.to,dx=x1-pr.x,dz=z1-pr.z,L=hypot(dx,dz)||1,ang=atan2(dx,dz)
    const f=b.at(pr.x,0,pr.z,ang),spans=max(1,round(L/2.6)),step=L/spans
    for(let i=0;i<=spans;i++){
     const sz=i*step,gy=ground(pr.x+sin(ang)*sz,pr.z+cos(ang)*sz)
     log(f,[0,gy-.18,sz],[0,gy+1.16,sz],.06,{tint:grey[i%4],sides:6})
    }
    for(let i=0;i<spans;i++){
     const z0=i*step,z1s=(i+1)*step
     const y0=ground(pr.x+sin(ang)*z0,pr.z+cos(ang)*z0),y1=ground(pr.x+sin(ang)*z1s,pr.z+cos(ang)*z1s)
     for(const ry of [.38,.72,1.02])log(f,[0,y0+ry,z0],[0,y1+ry,z1s],.042,{tint:grey[(i+round(ry*3))%4],sides:5})
    }
   }else{
    for(const fx of [-1.4,0,1.4])log(m,[fx,-.15,0],[fx,1.15,0],.06,{tint:grey[1],sides:6})
    for(const ry of [.38,.72,1.02])log(m,[-1.45,ry,0],[1.45,ry,0],.042,{tint:grey[2],sides:5})
   }
   break
  }
  case 'cart':{
   // Two-wheeled wooden farm/supply cart with spoked wheels, shafts & load
   m.box('oak',0x735235,0,.64,0,1.42,.1,2.2,.84)
   for(const f of sides){
    m.box('oak',0x7e5a3a,f*.68,.72,0,.07,.54,2.2,.86)
    wheel(m,f*.82,.56,0,.56,0)
    m.beam('oak',0x7a5738,[f*.52,.66,1.05],[f*.48,.52,2.45],.07)
   }
   m.box('oak',0x6c4c30,0,.72,-1.06,1.38,.54,.07,.82)
   m.put('barrel',-.24,.74,-.3,.4,.9);m.put('sack',.28,.74,.35,1.1,.95)
   break
  }
  case 'sledge':{
   // Heavy timber winter logging/supply sledge with curved runners & lashed cargo
   for(const f of sides){
    m.box('oak',0x6b4d32,f*.55,.08,0,.1,.14,2.4,.85)
    m.beam('oak',0x6b4d32,[f*.55,.14,1.18],[f*.55,.52,1.62],.09,.1)
    for(const z of [-.75,.75])m.box('oak',0x5c422a,f*.55,.18,z,.09,.32,.09,.8)
   }
   for(const z of [-.75,.75])m.box('oak',0x7c5a3b,0,.46,z,1.32,.1,.14,.88)
   m.box('oak',0x8a6744,0,.54,0,1.26,.06,2.2,.86)
   m.put('crate',0,.6,-.25,.1,.95);m.put('sack',0,.6,.55,.8,.9)
   break
  }
  case 'barrels':{
   m.put('barrel',-.42,0,-.22,.3,1);m.put('barrel',.4,0,-.15,1.2,.95);m.put('keg',0,0,.48,.7,1)
   break
  }
  case 'crates':{
   m.put('crate',-.45,0,-.15,.2,1);m.put('crate',.42,0,.2,-.35,.9);m.put('sack',-.05,.62,-.1,.6,.9)
   break
  }
  case 'trough':{
   // Hollowed-log watering trough with shimmering water
   m.box('oak',0x6c5138,0,0,0,2.1,.52,.78,.82)
   m.box('oak',0x58402b,0,.44,.34,2.1,.12,.1,.86)
   m.box('oak',0x58402b,0,.44,-.34,2.1,.12,.1,.86)
   m.box('pane',0x2c5652,0,.46,0,1.9,.04,.58,.9)
   break
  }
  case 'hitch':{
   // Peeled-log horse hitching rail
   for(const f of sides)log(m,[f*1.3,-.18,0],[f*1.3,1.08,0],.075,{tint:peeled[1],sides:7})
   log(m,[-1.5,1.02,0],[1.5,1.02,0],.065,{tint:peeled[0],sides:7})
   break
  }
  case 'bench':{
   logBench(b,pr.x,y,pr.z,a,1.85)
   break
  }
  case 'table':{
   m.put('trestle',0,0,0,0,1)
   m.put('bench',0,0,.78,PI,1);m.put('bench',0,0,-.78,0,1)
   if(site.id==='herbarium-camp'&&pr.id==='press')press(m)
   else{m.put('bowl',-.35,.78,.05,.2,1);m.put('jug',.3,.78,-.08,.5,1)}
   break
  }
  case 'washing':{
   // Twin forked poles, sagging hemp line, and wind-animated fluttering linen ('washing')!
   const W=4.2,H=2.15
   for(const f of sides)log(m,[f*W/2,-.15,0],[f*W/2,H,0],.055,{tint:grey[1],sides:6})
   const pts=[];for(let i=0;i<=8;i++){const t=i/8;pts.push([-W/2+t*W,H-.28*4*t*(1-t),0])}
   m.cord(pts,.012,0x7a684e,4)
   const cols=[0xf0e8d6,0x7c97a6,0xd9bfa0,0xb35d4c,0xebe3d0]
   for(let i=0;i<5;i++){
    const t=(i+.5)/5,x=-W/2+t*W,top=H-.28*4*t*(1-t)-.02,w=.52+.12*(i%2),h=.78+.18*((i+1)%2),c=cols[(i+abs(seed))%cols.length]
    m.face('washing',c,[x-w/2,top-h,0],[x+w/2,top-h,0],[x+w/2,top,0],[x-w/2,top,0],.95,[0,1,1,1,1,0,0,0])
    m.face('washing',c,[x+w/2,top-h,0],[x-w/2,top-h,0],[x-w/2,top,0],[x+w/2,top,0],.82,[1,1,0,1,0,0,1,0])
   }
   break
  }
  case 'sign':{
   // Where a lit roadStop entrance sign already stands at the road, skip duplicate
   // outer road-edge default signs and keep authored text signs and inner-square signs.
   if(site.roadStop&&!pr.text&&!pr.label&&hypot(pr.x,pr.z)>10){
    const wp=kit.toWorld(pr.x,pr.z)
    if(hypot(wp.x-site.roadStop.x,wp.z-site.roadStop.z)<28)break
   }
   log(m,[0,-.18,0],[0,2.15,0],.065,{tint:grey[1],sides:7})
   m.beam('oak',0x5c422a,[0,2.08,0],[1.68,2.08,0],.068)
   m.beam('oak',0x5c422a,[0,1.76,0],[.24,2.08,0],.045)
   for(const hx of [.5,1.42])m.box('plain',iron,hx,1.94,0,.025,.14,.025,.7)
   const pt=m.point(.96,1.7,0)
   sign(kit,pr.text||pr.label||site.name,{x:pt[0],y:pt[1],z:pt[2],a,w:1.36,h:.46})
   break
  }
  case 'lantern':{
   m.box('rock',0x8d8578,0,-.22,0,.38,.36,.38,.82)
   log(m,[0,.05,0],[0,2.75,0],.085,{tint:grey[1],top:.058,sides:7})
   m.box('oak',0x5c4734,0,2.74,0,.22,.08,.22,.9)
   m.beam('plain',iron,[0,2.62,0],[0,2.62,.5],.038)
   m.beam('plain',iron,[0,2.24,0],[0,2.62,.36],.024)
   m.lamp(0,2.56,.46,.76,{glow:4.2})
   const lp=m.point(0,2.28,.46)
   kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb066,power:12,on:g=>(g.day??1)<.75})
   break
  }
  case 'grindstone':{
   m.put('grindstone',0,0,0,0,1.05)
   break
  }
  case 'stump':{
   m.put('stump',0,0,0,0,1.1)
   m.put('axe',0,.62,0,.4,1,null,.32)
   break
  }
  case 'beehives':{
   singles.skep(m.at(-.52,0,0,0))
   singles.skep(m.at(.52,0,.05,.15))
   break
  }
  case 'scarecrow':{
   singles.scarecrow(m)
   break
  }
  case 'swing':{
   // Timber A-frame rope swing with plank seat
   const W=2.2,H=2.55
   for(const f of sides){
    log(m,[f*W/2,-.1,-.75],[f*(W/2-.2),H,0],.065,{tint:peeled[1],sides:6})
    log(m,[f*W/2,-.1,.75],[f*(W/2-.2),H,0],.065,{tint:peeled[2],sides:6})
   }
   log(m,[-W/2-.1,H,0],[W/2+.1,H,0],.075,{tint:peeled[0],sides:7})
   for(const fx of [-.34,.34])m.cord([[fx,H,0],[fx,.54,0]],.014,0x7a684e,4)
   m.box('oak',0x8a643d,0,.5,0,.78,.06,.32,.9)
   m.seat(0,.56,0,0,.7,'bench')
   break
  }
  case 'hemp':{
   for(let i=0;i<4;i++){
    const t=m.at(.31*(i-1.5),0,.16*sin(i*3),i)
    for(let j=0;j<17;j++){
     const x=.17*cos(j*2.4),z=.17*sin(j*2.4)
     t.beam('oak',j%2?0xc8a869:0xb19057,[x,-.1,z],[x*.42,.67,z*.42],.055)
     t.beam('oak',0xd9b574,[x*.42,.67,z*.42],[x*.84,1.19+.18*cos(j),z*.84],.045)
    }
    t.facets('oak',0x574631,0,.62,0,.12,.085,.11,9)
   }
   break
  }
  case 'flag':{
   // Tapered cedar flagpole + wind-animated waving flag ('flag')!
   const H=6.2
   log(m,[0,-.2,0],[0,H,0],.08,{tint:0xded5c4,top:.035,sides:8})
   m.round('plain',brass,0,H+.08,0,.07,.12,.07,8)
   const col=pr.colour||[0x9e3228,0x2b4e73,0x355f44][abs(seed)%3]
   m.face('flag',col,[0,H-1.0,0],[1.55,H-1.0,0],[1.55,H-.1,0],[0,H-.1,0],1,[0,0,1,0,1,1,0,1])
   break
  }
  case 'graves':return graves(kit,pr)
  case 'whitefish':return whitefish(m)
  case 'stones':{
   if(pr.id==='stone'&&site.id==='listening-stone')return listeningStone(m)
   boulder(m,0,.35,0,1.5,1.1,1.3,{seed:abs(seed)+1,fine:2})
   boulder(m,.95,.18,.45,.95,.65,.85,{seed:abs(seed)+5,fine:2})
   boulder(m,-.82,.15,-.38,.85,.58,.75,{seed:abs(seed)+9,fine:2})
   break
  }
  case 'raft':{
   // Lashed cedar-log raft with sweep oar & coiled rope
   const n=8,W=2.4,L=3.6
   for(let i=0;i<n;i++){
    const lx=-W/2+(i+.5)*W/n
    log(m,[lx,.14,-L/2],[lx,.14,L/2],.145,{tint:peeled[i%4],sides:7})
   }
   for(const fz of [-L*.32,L*.32])log(m,[-W/2-.05,.32,fz],[W/2+.05,.32,fz],.065,{tint:grey[1],sides:6})
   m.put('coil',.4,.28,.5,.3,.9);m.put('crate',-.45,.28,-.4,.2,.9)
   m.beam('oak',peeled[1],[.38,.44,-1.41],[.57,.44,.74],.052)
   m.beam('oak',peeled[0],[.57,.44,.73],[.64,.44,1.32],.19,.041)
   break
  }
  case 'trap':{
   m.put('trap',0,0,0,0,1.1)
   m.put('woodpile',.7,0,-.3,.5,.55)
   break
  }
  case 'hides':{
   // Cedar fur-stretching frame with tanned hides
   for(const f of sides)log(m,[f*.95,-.12,0],[f*.95,1.8,0],.05,{tint:peeled[1],sides:6})
   for(const hy of [.45,1.68])log(m,[-1.05,hy,0],[1.05,hy,0],.045,{tint:peeled[2],sides:6})
   m.face('canvas',0x7a5435,[-.75,.52,.04],[.75,.52,.04],[.68,1.62,.04],[-.68,1.62,.04],.9)
   m.face('canvas',0x66442a,[.75,.52,-.04],[-.75,.52,-.04],[-.68,1.62,-.04],[.68,1.62,-.04],.8)
   m.put('pelt',.9,0,.45,.6,1)
   break
  }
  case 'kettle':{
   campfire(b,pr.x,y,pr.z,.72,{lit:true,smoke:.25})
   for(let i=0;i<7;i++){const ang=i*tau/7+seed*.2;m.box('rock',i%2?0x8a8275:0x787065,.58*sin(ang),-.02,.58*cos(ang),.22,.16,.2,.8)}
   for(const f of [-1,0,1]){const ang=f*2.1;log(m,[.68*sin(ang),-.03,.68*cos(ang)],[0,1.25,0],.028,{tint:peeled[1],sides:6})}
   m.put('cauldron',0,.36,0,0,.72)
   break
  }
  case 'pitchpot':{
   campfire(m,0,0,0,.58,{smoke:.18})
   m.put('cauldron',0,.24,0,0,.86)
   m.beam('oak',grey[1],[0,.5,0],[.42,1.31,0],.048)
   break
  }
  case 'spindle':{
   for(let i=0;i<3;i++){
    const t=m.at(.39*(i-1),0,0)
    t.facets('oak',peeled[1],0,0,0,.045,.87,.035,7)
    t.facets('oak',0xc5ab84,0,.17,0,.17,.52,.075,11)
    t.facets('oak',grey[1],0,.12,0,.19,.06,.19,9)
   }
   break
  }
  case 'easel':{
   // Artist's wooden A-frame easel with painted Nipissing shore canvas & stool
   for(const f of sides)m.beam('oak',0x7a5738,[f*.42,0,.22],[0,1.82,-.1],.04)
   m.beam('oak',0x7a5738,[0,0,-.62],[0,1.82,-.1],.04)
   m.box('oak',0x6b4b30,0,.92,.14,.86,.06,.12,.88)
   m.box('canvas',0x96a8b2,0,.98,.12,.78,.62,.03,.95)
   m.box('plain',0x466144,0,.98,.14,.76,.22,.02,.88)
   m.put('stool',0,0,.92,.3,.9)
   break
  }
  case 'loom':{
   for(const f of sides)m.beam('oak',grey[1],[f*.75,-.2,.29],[f*.75,2,-.23],.12)
   for(const h of [1,1.84])m.box('oak',peeled[1],0,h,.29-h*.26,1.72,.12,.14)
   for(let i=-12;i<=12;i++){
    const x=i*.05
    m.cord([[x,1.85,-.1],[x,1,.12],[x,.36,.12]],.012,i%3?0xd2bc91:0x913f29,4)
    if(!(i%2))m.facets('rock',grey[1],x,.28,.12,.047,.12,.036,6)
   }
   for(let i=0;i<14;i++)m.box('oak',i%5?0xa9845f:0x813a29,0,1+i*.06,.06-.016*i,1.24,.06,.07)
   break
  }
 }
}

// A weathered slab with a sheltered, flat face. Keep the fingers life size.
function listeningStone(m){
 const rim=[[-.57,-.25],[.61,-.25],[.49,.97],[.4,1.86],[.12,2.16],[-.35,2.09],[-.51,1.63],[-.45,.84]]
 for(let i=0;i<rim.length;i++){
  const at=(j,f)=>{const [x,y]=rim[j%rim.length];return [x*f,y,f===1?.28:f<1?-.26:.14+.08*sin(j)]}
  const a=at(i,1),b=at(i+1,1),c=at(i,1.23),d=at(i+1,1.23),e=at(i,.86),g=at(i+1,.86)
  m.face('rock',0x979695,a,b,[0,1,.28])
  m.face('rock',0x878481,b,a,c,d)
  m.face('rock',0x777773,d,c,e,g)
  m.face('rock',0x868584,g,e,[0,1,-.26])
 }
 // Small islands with scalloped edges, flush with the stone.
 for(let i=0;i<230;i++){
  const a=2.4*i,r=.008+.046*(1+cos(i*7)),x=.25*sin(a)*(1+sin(i*17)*.58),y=1+cos(a)*(.48+.4*sin(i*3))
  const z=.281+i*.000011
  const edge=j=>[x+r*cos(tau*j/9)*(.76+.23*sin(j*13+i)),y+r*sin(tau*j/9)*(.73+.36*cos(j*4+i)),z]
  for(let j=0;j<9;j++)m.face('rock',i%3?0xa1a15c:0xccc480,[x,y,z],edge(j),edge(j+1))
 }
 // Pigment only. The four fingers splay slightly. The thumb turns out.
 for(const [z,r,c] of [[.285,1.15,0x844a25],[.286,1,0x211b17]]){
  const dot=(x,y,w,h)=>{
   const at=i=>[x+w*r*cos(i*tau/13),y+h*r*sin(i*tau/13),z]
   for(let i=0;i<13;i++)m.face('plain',c,[x,y,z],at(i),at(i+1))
  }
  dot(0,.994,.034,.027)
  dot(-.002,.974,.027,.024)
  for(const [x,u,y] of [[-.026,-.046,1.047],[-.01,-.021,1.068],[.006,.005,1.076],[.024,.036,1.066],[.02,.056,1.011]]){
   const v=x===.02?.972:1.007
   for(let i=0;i<=14;i++)dot(x+(u-x)*i/14,v+(y-v)*i/14,.0085-i*.00019,.0088)
  }
 }
}
