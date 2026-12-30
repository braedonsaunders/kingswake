// Handcrafted builders for all 39 settlement prop types.
// Reuses backwoods.js, farmYard.js, animated washing/flag/green materials,
// and single-draw library meshes via Mason.put so draw counts stay low.
import {sides,iron,brass,tau} from '../portsMason.js'
import {hash} from '../timbers.js'
import {
 log,boulder,dock,rowboat as makeRowboat,canoe as barkCanoe,paddle,
 campfire,bench as logBench,sign,peeled,grey
} from '../backwoods.js'
import {well as stoneWell,wheel,singles} from '../farmYard.js'

const {sin,cos,PI,min,max,abs,hypot,atan2,round,ceil}=Math

const propSeed=pr=>Array.from(String(pr.id||pr.type)).reduce((n,c)=>(n*31+c.charCodeAt(0))%65521,round((pr.x||0)*7+(pr.z||0)*13))

export function drawProp(kit,pr,boats){
 const {b,ground,site}=kit
 const y=pr._y??ground(pr.x,pr.z),a=pr.a||0,m=b.at(pr.x,y,pr.z,a),seed=propSeed(pr)

 switch(pr.type){
  case 'canoe':{
   // Birchbark canoe with cedar ribs, thwarts & red paddle leaning across it
   const c=b.at(pr.x,y+.02,pr.z,a)
   barkCanoe(c,{L:4.9,B:.94,D:.42,bark:seed%2?0xd9bd8c:0xc9ad7e,end:seed%3?0x8f3a2b:0x365b4c})
   paddle(c.at(.25,.38,-.4,a+.4),{L:1.45})
   break
  }
  case 'rowboat':{
   const wy=ground(pr.x,pr.z),afloat=wy+site.y<.15
   const boat=makeRowboat(kit,pr.x,pr.z,a,{
    L:4.4,B:1.5,paint:[0x2f6d5e,0x7d3a2c,0x3a546d,0x6e5b42][abs(seed)%4],
    y:afloat?(-site.y):y+.05,rest:!afloat,oars:true
   })
   boats.push(boat)
   break
  }
  case 'jetty':{
   if(!Array.isArray(pr.to))break
   const [x1,z1]=pr.to,jy=pr._y??max(.45-site.y,ground(pr.x,pr.z)-.05),w=pr.w||2.2
   dock(b,[pr.x,pr.z],[x1,z1],w,jy,ground,{cribs:3.6,seed:abs(seed)+1,worn:grey})
   // Mooring cleats, coiled line, lantern post at outer end, and moored rowboat if water is deep enough
   const ang=atan2(x1-pr.x,z1-pr.z),end=b.at(x1,jy,z1,ang)
   end.put('coil',-w*.32,.02,-.5,.4,1)
   end.box('oak',0x5a4633,w*.42,0,-.4,.12,2.15,.12,.85)
   end.lamp(w*.42,2.05,-.2,.58,{glow:3.8})
   const lp=end.point(w*.42,1.8,-.2)
   kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb066,power:8.5,on:g=>(g.day??1)<.75})
   // Moor a bobbing skiff alongside the outer jetty if over water
   const sidePt=end.point(w/2+1.05,0,-1.4)
   if(ground(sidePt[0],sidePt[2])+site.y<-.25){
    const skiff=makeRowboat(kit,sidePt[0],sidePt[2],ang+.08,{L:4.1,B:1.42,paint:0x365c52,y:-site.y,rest:false,oars:true})
    boats.push(skiff)
    b.cord([end.point(w/2-.05,.18,-1.8),[sidePt[0],-site.y+.36,sidePt[2]]],.016,0x7a684e,5)
   }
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
  case 'nets':case 'fishrack':{
   // Forked cedar drying frame with draped hemp nets & hanging fish
   const W=2.6,H=1.75
   for(const f of sides){
    log(m,[f*W/2,-.12,-.35],[f*W/2,H,.04],.055,{tint:grey[1],sides:6})
    log(m,[f*W/2,-.12,.35],[f*W/2,H,-.04],.055,{tint:grey[2],sides:6})
   }
   log(m,[-W/2-.25,H,0],[W/2+.25,H,0],.05,{tint:grey[0],sides:6})
   if(pr.type==='nets'){
    m.face('lime',0x9a8b72,[-W*.45,.32,.18],[W*.45,.38,.16],[W*.45,H,0],[-W*.45,H,0],.9)
    m.face('lime',0x8d7f67,[W*.45,.38,-.16],[-W*.45,.32,-.18],[-W*.45,H,0],[W*.45,H,0],.82)
    m.put('netheap',-W*.45,0,.5,.4,.9)
   }else{
    for(let i=-3;i<=3;i++){
     const fx=i*.32
     m.cord([[fx,H,0],[fx,H-.22,0]],.008,0x7a684e,4)
     m.put(i%2?'trout':'herring',fx,H-.42,0,0,.95,null,PI/2)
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
   m.put('bowl',-.35,.78,.05,.2,1);m.put('jug',.3,.78,-.08,.5,1)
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
  case 'flag':{
   if(pr.custom==='goose-skein'&&kit.part){
    // Fallback V-formation Canada goose skeins aloft over Goose Island until custom model overrides.
    const drawGoose=p=>{
     // Body, black neck/head, white cheek strap, dark spreading wings.
     p.box('plain',0x6c5d4e,0,0,0,.38,.26,.92,.9)
     p.box('plain',0xe8e0cf,0,-.06,-.32,.32,.14,.32,1)
     p.box('plain',0x1c1a18,0,.08,.62,.16,.16,.48,.85)
     p.box('plain',0x181614,0,.12,.9,.18,.18,.24,.85)
     p.box('plain',0xf4efe4,0,.11,.88,.21,.08,.1,.95)
     for(const f of sides){
      p.box('plain',0x463c33,f*.52,.08,.04,.74,.05,.42,.88)
      p.box('plain',0x2a2520,f*1.12,.14,-.06,.62,.04,.32,.85)
     }
    }
    const mkSkein=(count,alt,rad,speed,phase)=>{
     const birds=[]
     for(let i=0;i<count;i++){
      const row=Math.ceil(i/2),side=i===0?0:(i%2?1:-1)
      const gPart=kit.part(drawGoose,pr.x,y+alt,pr.z,0)
      gPart.scale.setScalar(1.65)
      birds.push({gPart,ox:side*row*2.6,oz:-row*2.4,oy:row*.16})
     }
     return ({t})=>{
      const ang=t*speed+phase,cx=pr.x+sin(ang)*rad,cz=pr.z+cos(ang)*rad,hdg=ang+PI/2
      const sH=sin(hdg),cH=cos(hdg)
      for(const [k,bd] of birds.entries()){
       const flap=sin(t*5.4+k*.7+phase)
       const bx=cx+cH*bd.ox+sH*bd.oz,bz=cz-sH*bd.ox+cH*bd.oz
       bd.gPart.position.set(bx,Math.max(y,0)+alt+bd.oy+flap*.26,bz)
       bd.gPart.rotation.set(flap*.07,hdg,flap*.11,'YXZ')
      }
     }
    }
    const s1=mkSkein(9,12.5,18,.11,0.1),s2=mkSkein(7,17.5,25,.085,2.5)
    s1({t:0});s2({t:0})
    kit.onTick?.(env=>{s1(env);s2(env)})
    break
   }
   // Tapered cedar flagpole + wind-animated waving flag ('flag')!
   const H=6.2
   log(m,[0,-.2,0],[0,H,0],.08,{tint:0xded5c4,top:.035,sides:8})
   m.round('plain',brass,0,H+.08,0,.07,.12,.07,8)
   const col=pr.colour||[0x9e3228,0x2b4e73,0x355f44][abs(seed)%3]
   m.face('flag',col,[0,H-1.0,0],[1.55,H-1.0,0],[1.55,H-.1,0],[0,H-.1,0],1,[0,0,1,0,1,1,0,1])
   break
  }
  case 'stones':{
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
   paddle(m.at(0,.34,0,.2),{L:2.2})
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
   if(pr.custom==='maple-evaporator'){
    // Brick-and-stone maple arch, galvanized sap pan, golden boiling syrup, stovepipe & steam.
    m.box('rock',0x7a4432,0,0,0,1.08,.82,2.24,.88)
    m.box('rock',0x625a50,0,-.04,0,1.18,.14,2.34,.82)
    // Open firebox front arch with iron doors & glowing embers.
    m.box('plain',iron,0,.04,1.13,.66,.54,.06,.9)
    m.box('lit',0xff822a,0,.1,1.11,.46,.32,.05,1)
    m.effect('flame',0,.26,1.18,.26,.36)
    // Galvanized tin boiling pan divided into syrup channels.
    m.box('plain',0xc6cbd0,0,.82,.04,1.14,.26,2.08,.96)
    m.box('plain',0xc87a24,0,.99,.04,1.02,.04,1.96,1)
    for(const pz of [-.42,.15,.68])m.box('plain',0xa8aeb5,0,.96,pz,1.04,.1,.04,.92)
    // Brass draw-off spigot at the front of the pan.
    m.round('brass',brass,.28,.88,1.12,.04,.04,.14,8)
    // Tall galvanized stovepipe chimney at the rear with cap.
    m.round('plain',0x555a60,0,.92,-.95,.18,2.75,.16,12)
    m.round('plain',0x464a50,0,3.68,-.95,.26,.09,.12,10)
    // Rising maple steam from pan + woodsmoke from chimney.
    m.effect('smoke',0,1.15,.2,.55,1.2)
    m.effect('smoke',0,1.15,-.35,.52,1.1)
    m.effect('smoke',0,3.82,-.95,.36,1.4)
    m.put('bucket',.84,0,.62,.2,1.05)
    m.put('bucket',-.82,0,.35,-.4,1.0)
    if(kit.lights){
     const [lx,ly,lz]=m.point(0,.42,1.35)
     kit.lights.push({x:lx,y:ly,z:lz,colour:0xff963a,power:11})
    }
    break
   }
   campfire(b,pr.x,y,pr.z,.72,{lit:true,smoke:.25})
   for(let i=0;i<7;i++){const ang=i*tau/7+seed*.2;m.box('rock',i%2?0x8a8275:0x787065,.58*sin(ang),-.02,.58*cos(ang),.22,.16,.2,.8)}
   for(const f of [-1,0,1]){const ang=f*2.1;log(m,[.68*sin(ang),-.03,.68*cos(ang)],[0,1.25,0],.028,{tint:peeled[1],sides:6})}
   m.put('cauldron',0,.36,0,0,.72)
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
  case 'piano':{
   // Upright parlour piano with music desk, ivory keys, brass pedals, optional open lid & tilt, and stool
   const draw=p=>{
    p.box('oak',0x3d2618,0,0,0,1.48,1.26,.58,.86)
    p.box('oak',0x4d311f,0,.72,.28,1.44,.14,.28,.9)
    p.box('plain',0xf2ead8,0,.84,.32,1.26,.04,.16,1)
    for(let i=-5;i<=5;i++)if(i%3)p.box('plain',0x181412,i*.1,.87,.28,.04,.03,.1,.7)
    p.box('oak',0x4d311f,0,.94,.26,1.32,.04,.06,.92)
    p.box('plain',0xf5eedb,0,.98,.29,.46,.28,.02,1)
    for(const px of [-.12,.12])p.box('brass',0xd8a84e,px,.06,.31,.05,.04,.12,.95)
    if(pr.tilt||pr.open){
     p.box('brass',0xc79942,0,1.22,0,1.32,.05,.46,.95)
     for(let i=-6;i<=6;i++)p.box('plain',0x2a1f18,i*.095,1.25,.02,.015,.03,.42,.8)
     p.box('oak',0x6a442a,.64,1.25,.22,.035,.30,.035,.9)
    }
   }
   if((pr.tilt||pr.open)&&kit.part){
    const body=kit.part(draw,pr.x,y-(pr.tilt?.08:0),pr.z,a)
    body.rotation.order='YXZ'
    body.rotation.y=a
    if(pr.tilt)body.rotation.z=pr.tilt
    const lid=kit.part(p=>{
     p.box('oak',0x4f3220,0,0,.3,1.52,.055,.6,.92)
    },0,1.26,-.28,0)
    lid.rotation.x=-.55
    body.add(lid)
   }else{
    draw(m)
   }
   m.put('stool',0,0,.78,0,.9)
   break
  }
  default:{
   m.put('crate',0,0,0,0,.95)
  }
 }
}
