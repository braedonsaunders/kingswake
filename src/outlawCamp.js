import {seatGate,gateMark,seatKinds} from './clanGates.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {weathered,rockMaterial} from './wildRocks.js'
import {factions} from '../shared/factions.js'
import {bridgeRise} from '../shared/outlaws.js'
import {oak} from './portsMason.js'
const {sin,cos}=Math
// A few glacial blocks, cut and weathered like the granite on the shore.
// Fit their faces inside the same footprint used by movement and arrows.
let granite
function* outcrop(root,c,ground){
 const stones=[]
 for(const [kind,u,v,w,d,h] of c.objects||[]){
  if(kind!=='rock')continue
  const across=Math.ceil(w/3.4),along=Math.ceil(d/3.4),dx=w/across,dz=d/along
  for(let j=0;j<along;j++)for(let i=0;i<across;i++){
   const x=u+dx*(i+.5)-w/2,z=v+dz*(j+.5)-d/2
   const g=weathered(13+stones.length%7,false,4)
   g.computeBoundingBox()
   const span=g.boundingBox.getSize(new T.Vector3())
   g.center().scale(dx*1.19/span.x,h*1.23/span.y,dz*1.19/span.z)
   g.translate(x,ground(x,z)+h*.365,z)
   stones.push(g)
   yield
  }
 }
 if(!stones.length)return
 const mesh=new T.Mesh(mergeGeometries(stones),granite??=rockMaterial())
 mesh.castShadow=mesh.receiveShadow=true
 root.add(mesh)
}
// A pollarded tree marks the alarm. The rope and the runner meet here.
export function* furnish(b,c,ground,line,cloth=0xc79a8b,ridgeTent,base,root){
 yield* outcrop(root,c,ground)
 const wood=(a,d,r)=>b.tube('bark',0x72543b,[a,d],r,8)
 if(c.bell){
  const [x,z]=c.bell,h=ground(x,z)
  wood([x,h-.18,z],[x+.21,h+3.8,z],t=>.22-.14*t)
  wood([x+.16,h+2.28,z],[x-1.34,h+2.66,z-.12],t=>.11-.065*t)
  wood([x+.2,h+2.9,z],[x+.74,h+3.52,z+.26],.068)
  wood([x-1.16,h+2.6,z-.11],[x-1.62,h+3.15,z],.042)
  wood([x+.12,h+2.43,z],[x+.46,h+2.96,z-.59],.053)
  for(let n=0;n<6;n++)wood([x,h+.31,z],[x+.66*sin(n),h-.05,z+.66*cos(n)],.088)
  b.put('bell',x-.85,h+1.93,z-.09,0,1.55)
  if(line){
   line.cord([[x-.85,h+2,z-.09],[x-.76,h+1.55,z-.07],[x-.78,h+.74,z]],.019,0xe5c996)
   line.box('oak',oak,x-.78,h+.72,z,.17,.063,.063)
  }
  for(let n=0;n<7;n++)b.cord([[x-.07,h+2.18+n*.04,z-.22],[x+.26,h+2.19+n*.04,z-.19],[x+.33,h+2.18+n*.04,z+.09],[x+.11,h+2.16+n*.04,z+.19],[x-.07,h+2.18+n*.04,z-.22]],.021,0xad8b5b)
  yield
 }
 for(const [kind,u,v,w,d,height] of c.objects||[]){
  if(kind==='tent'&&ridgeTent){
   yield* ridgeTent(b,ground,cloth,u,v,height||0)
   continue
  }
  const y=ground(u,v),a=b.at(u,y,v)
  if(kind==='cover'){
   a.put('crate',0,0,0,Math.PI/2,1.45)
   a.put('sack',.34,.65,0,1.3,.68)
   a.put('crate',-.35,.66,0,Math.PI/2,.68)
  }
  if(kind==='awning'){
   for(const f of [-1,1])for(const k of [-1,1])a.box('oak',oak,f*w*.48,-.28,k*d*.48,.125,2.17,.125)
   a.box('oak',oak,0,2.28,0,w,.16,.17)
   for(const f of [-1,1]){
    a.beam('canvas',c.faction?cloth:0x99432e,[0,2.5,0],[0,1.86,f*(d*.5+.22)],w+.28,.05)
    a.box('oak',oak,0,1.79,f*d*.48,w+.12,.14,.12)
   }
   a.put('barrel',-w*.31,0,0,0,1.27)
   a.put('crate',.48,0,0,1.44,1.13)
   a.lamp(.51,1.81,d*.48,1.04)
  }
  if(kind==='logs'||kind==='toll'){
   for(let i=0;i<(kind==='logs'?3:1);i++){
    const q=y+(kind==='logs'?i===2?.59:.21:.53),s=v+(kind==='logs'?(i===2?0:i?.22:-.22):0)
    wood([u-w/2,q,s],[u+w/2,q,s],kind==='logs'?.218:.267)
   }
   if(kind==='toll')for(const f of [-1,1]){
    const x=u+f*2.35
    for(const k of [-1,1])wood([x,y-.2,v+k*.54],[x,y+1.04,v-k*.29],.096)
    b.cord([[x-.13,y+.7,v+.24],[x,y+.75,v-.24],[x+.13,y+.43,v-.29]],.024,0xccb98f)
   }
  }
  if(kind==='ale'||kind==='cards'){
   a.put('barrel',0,0,0,.7,1.2)
   if(kind==='ale'){
    a.put('barrel',.88,0,.1,0,.91);a.put('sack',-.85,0,0,.6,1.2)
    a.put('bottle',0,1.045,0,1,1.54)
   }else{
    a.box('oak',oak,0,1.036,0,1.65,.07,1.04)
    for(const f of [-1,1]){
     a.put('barrel',f*.94,0,f*.33,.3,.58)
     a.put('bottle',f*.63,1.1,0,2,1.1)
     for(let j=-1;j<=1;j++){
      const hand=a.at(f*.3+.12*j,1.11,f*.27,j*.12)
      hand.box('plain',0xe7ce9e,0,0,0,.107,.007,.157)
      hand.box('plain',j?0x8a2925:0x191918,0,.005,0,.039,.005,.05)
     }
    }
    a.put('candle',-.37,1.1,.24,0,1.2)
   }
  }
  if(kind==='rack'||kind==='rail'||kind==='lamps'){
   const l=(w||6)*.5
   for(const k of [-l,l])wood([u+k,y-.26,v],[u+k,y+(height||3)+.16,v],.083)
   if(kind==='rail'){
    for(let i=1;i<=3;i++)a.box('oak',0x996842,0,.38*i,0,w,.14,.09)
   }else{
    const H=kind==='rack'?2:3
    wood([u-l-.24,y+H,v],[u+l+.24,y+H,v],.076)
    for(let i=-1;i<=1;i++){
     if(kind==='rack'){
      a.put('pelt',i*.9,1.35,.06,i*.1,.81,i?0xa6744c:0x593727,-1.57)
      a.cord([[i*.9,1.7,.11],[i*.9,2.08,0],[i*.9,1.68,-.12]],.017,0xb28b56)
     }else{
      const h=2.15+.41*Math.abs(i)
      a.cord([[i*2,3.06,0],[i*2,h,0]],.016,0x7e6745)
      a.lamp(i*2,h,0,1.36)
     }
    }
   }
  }
  if(kind==='cart'){
   a.put('wheelbarrow',0,0,0,1.2,1.31);a.put('sack',-.25,.43,0,-.45,.8)
   a.put('woodpile',0,0,-1,.38,1.12)
  }
  if(kind==='skiff'){
   a.put('fishbasket',0,0,0,0,1.4);a.put('fishbasket',1.05,0,0,1,1.1);a.put('deadwood',0,0,-1,0,.9)
  }
  if(kind==='still'){
   a.round('brick',0x844431,0,0,0,.86,.67,.86,14)
   a.round('brass',0xbe6f3b,0,.66,0,.71,1,.71,18)
   a.round('brass',0xab6029,0,1.65,0,.75,.11,.75,18)
   a.tube('brass',0xb87333,[[0,1.75,0],[0,2.43,0],[.3,2.61,0],[1.47,2.38,0],[1.49,.82,0]],.089,10)
   for(let j=0;j<6;j++)a.round('brass',0xbe763a,1.5,1.2+j*.14,0,.32,.064,.32,12)
   a.put('bucket',1.5,0,0,1,1.55);a.fire(0,.21,.79,.61,.48,{smoke:.4,halo:2})
  }
  if(kind==='kennel'){
   for(const f of [-1,1]){
    a.box('oak',0x643a25,.79*f,-.2,0,.18,1.2,2)
    a.beam('oak',oak,[0,1.61,0],[f,1,0],.14,2.52)
   }
   a.box('oak',oak,0,-.2,-1,1.7,1.26,.14)
   for(let i=0;i<5;i++)a.box('oak',oak,0,1.04+.1*i,-1,1.68-.32*i,.105,.14)
   a.put('bucket',-1.04,0,1.3,0,.87)
  }
  if(kind==='wall'||kind==='ruin'){
   const along=w>d
   for(let i=0;i<Math.ceil(height/.24);i++){
    const len=Math.max(w,d)*(kind==='ruin'&&i>4?1-(i-4)*.093:1)
    a.box('oak',i%2?0x644133:0x58372a,0,.24*i-.11,0,along?len:w,.23,along?d:len)
   }
  }
  if(kind==='pale'||kind==='char'){
   const along=w>d,L=Math.max(w,d),n=Math.ceil(L/.32),step=L/n,black=kind==='char'
   const frame=a.at(0,0,0,along?0:Math.PI/2)
   for(let i=0;i<n;i++){
    const k=step*(i+.5)-L/2,h=height+(black?-1.63:.16)*sin(7*i+v)**2
    const shade=black?[0x292324,0x412f25,0x52433b]:[0x80502d,0x71442f,0x92643f]
    frame.round('bark',shade[i%3],k,-.58,0,step*.57,h+.58,step*.51,7)
    frame.round('oak',black?0x221c1a:0xb88757,k,h,0,step*.51,black?.1:.46,.015,7)
    if(i%20===19)yield
   }
   if(black){
    for(let i=0;i<L-1;i+=2)frame.box('oak',0x48362d,i-L*.5+.7,-.36,.23,.17,3.6,.19)
    frame.beam('oak',0x413328,[-L*.5,.3,.32],[L*.21,2.76,.32],.17,.15)
   }
   for(const h of [.36,1.46])frame.box('oak',black?0x43372f:oak,0,h,-.19,L,.17,.13)
  }
  if(kind==='tower'){
   for(const f of [-1,1])for(const k of [-1,1]){
    a.box('oak',0x65412a,1.43*f,-.33,1.43*k,.29,6.11,.29)
    a.beam('oak',oak,[1.43*f,0,1.43*k],[-1.43*f,3.38,1.43*k],.18,.2)
    a.beam('oak',oak,[1.43*f,0,1.43*k],[1.43*f,3.38,-1.43*k],.17,.19)
   }
   for(let i=-5;i<=5;i++)a.box('oak',oak,.32*i,3.56,0,.31,.2,3.63)
   for(const f of [-1,1]){
    for(let j=0;j<4;j++){
     a.box('oak',0x855c42,0,3.76+.219*j,f*1.54,3.24,.21,.12)
     a.box('oak',oak,f*1.53,3.76+.219*j,0,.12,.21,3.07)
    }
    a.beam('oak',0x493028,[0,6.72,0],[0,5.57,2*f],4.08,.21)
    a.box('oak',oak,f*.4,-.44,-1.77,.08,4.32,.1)
   }
   for(let i=0;i<12;i++)a.box('oak',oak,0,.31*i,-1.86,.91,.086,.07)
   a.box('oak',oak,0,5.67,0,3.36,.24,3.34)
   a.lamp(0,5.55,1.67,1.56)
   a.put('barrel',0,0,0,1,1.6)
  }
  if(kind==='adit'){
   for(const k of [-4,-1.3,1.3,4]){
    for(const f of [-1,1])a.beam('oak',oak,[f*1.89,-.45,k],[f*1.65,2.96,k],.34,.36)
    a.box('oak',0x593724,0,2.91,k,4.4,.38,.39)
   }
   for(let j=-8;j<=8;j++)a.box('bark',0x533729,.27*j,3.25,0,.26,.32,8.5)
   for(const f of [-1,1]){
    a.box('brass',0x4b4842,f*.67,.085,1,.082,.09,10)
    a.lamp(f*1.28,2.8,4.32,1.4)
   }
   for(let i=-5;i<=7;i++)a.box('oak',0x473422,0,.01,i*.75,1.81,.1,.2)
   if(c.kind==='mine')seatGate(a,c.kind,factions[c.faction])
   for(let j=c.kind==='mine'?3:0;j<8;j++)a.put('boulder'+(1+j%4),.25*sin(j),3.1,3.47-j,2*j,1.13,0x665e58)
  }
  if(kind==='mill'){
   for(const f of [-1,1]){
    for(let j=-2;j<=2;j++)a.box('oak',oak,f*2.24,-.26,j*2.85,.27,4.42,.26)
    a.box('oak',oak,f*2.25,3.99,0,.32,.29,12.5)
    for(let j=-5;j<=5;j++)a.beam('oak',j%2?0x503329:0x6a4e36,[0,5.32,1.17*j],[2.89*f,3.96,1.17*j],.19,1.14)
    for(let j=0;j<8;j++)a.box('oak',j%2?0xc78852:0xab784f,1.27*f,.13+j*.22,-2,1.69,.21,7.31)
   }
   for(let j=0;j<3;j++)a.box('oak',oak,0,2.91,5.73-j*5.73,4.84,.31,.29)
   for(let j=0;j<14;j++){
    const pt=(k,r,z)=>[r*sin(k*.449),1.77+r*cos(k*.449),z]
    for(const z of [5.05,5.83]){
     a.beam('oak',oak,pt(j,1.48,z),pt(j+1,1.48,z),.18,.14)
     if(j%2===0)a.beam('oak',oak,pt(j,0,z),pt(j,1.49,z),.14,.14)
    }
    a.beam('oak',0x95623a,pt(j,1.4,5.44),pt(j,1.76,5.44),.15,1.22)
   }
   wood([u,y+1.77,v+3],[u,y+1.77,v+6.3],.24)
   a.lamp(1.86,3.79,5.97,1.5)
  }
  if(kind==='chimney'){
   for(let j=0;j<16;j++){
    const l=j<7?1.84:1.2
    a.box('brick',j%3?0x514337:0x584638,0,.32*j,0,l,.311,l)
   }
   a.box('brick',0x302b25,0,5.09,0,1.44,.24,1.43)
   for(const f of [-1,1])a.beam('oak',0x302424,[0,3.3,0],[2.8*f,1.96,1.55],.22,.2)
  }
  if(kind==='crane'){
   a.box('oak',oak,0,-.39,0,.46,5.88,.46)
   a.beam('oak',0x68442f,[0,.59,0],[-4.5,5,0],.31,.36)
   a.beam('oak',oak,[0,2.96,0],[-2.41,3,0],.27,.28)
   for(const z of [-.12,.12])a.cord([[0,.23,z],[0,5.32,z],[-4.47,5.14,z],[-4.47,2.87,z]],.046,0x7b593d)
   for(const f of [-1,1])a.cord([[-4.47,2.87,0],[-4.47+f*.65,1.79,.5],[-4.47+f*.65,1.79,-.5],[-4.47,2.87,0]],.038,0xad9264)
   a.box('brick',0x766d68,-4.47,2,0,1.55,.48,1)
  }
  if(kind==='bridge'){
   const h=bridgeRise
   for(let i=-22;i<=22;i++){
    const t=i*.5
    a.beam('oak',i%3?0x996843:0x805538,[0,h(t-.24)-.09,t-.24],[0,h(t+.24)-.09,t+.24],2.03,.17)
    if(i%2===0)for(const f of [-1,1])a.cord([[f,h(t),t],[f,h(t)+1,t]],.026,0x785543)
   }
   for(const f of [-1,1]){
    for(const n of [-5,5]){
     wood([u+f,y-.32,n],[u+f,y+h(n)+1.49,n],.126)
     a.lamp(.81*f,h(n)+1.34,n,1.14)
    }
    for(const k of [-.14,1])a.cord(Array.from({length:45},(_,i)=>[f,h(i*.5-11)+k,i*.5-11]),.052,0xab865f)
   }
  }
  if(kind==='gate'){
   for(const f of [-1,1]){
    for(const k of [-1,1])a.box('oak',oak,2.32*f,-.52,.74*k,.35,4.74,.34)
    a.beam('oak',0x905936,[2.3*f,2.44,.72],[1.1*f,3.79,.72],.24,.25)
    // Fold the outer gates back against the stockade to clear the brass gun.
    const door=a.at(f*2.25,0,-.34,f*(c.kind==='depot'&&v>0?-2.74:-.92)).at(-f*1.12,0,0)
    for(let j=0;j<9;j++)door.box('oak',j%2?0x804c30:0x865537,.248*j-.99,0,0,.241,3.08,.22)
    for(const h of [.36,1.7,2.7])door.box('brass',0x362b22,0,h,.14,2.28,.164,.09)
    door.beam('oak',oak,[-f,2.65,.14],[f,.45,.14],.15,.15)
    a.lamp(1.88*f,3.29,.91,1.41)
   }
   a.box('oak',0x573828,0,3.98,0,6.4,.49,2.11)
   for(let j=-9;j<=9;j++)a.round('bark',0x95623c,.3*j,4.2,.52,.165,.66,.016,6)
   if(c.kind==='gate')a.put('shield',0,3.52,1.11,0,.78,0xb34531)
   else if(v>0&&seatKinds.has(c.kind))seatGate(a,c.kind,factions[c.faction])
   else if(factions[c.faction])gateMark(a,factions[c.faction])
  }
  if(kind==='block'){
   for(let j=0;j<19;j++)a.box('oak',c.kind==='keep'&&j>4?0xb6a585:j%2?0x653d29:0x704831,0,j*.244-.29,0,w,.24,d)
   for(const f of [-1,1])a.box('oak',oak,w>.5?f*w*.45:0,-.38,w>.5?0:f*d*.45,.52,4.74,.52)
  }
  if(kind==='jetty'){
   const top=.28-y-base
   for(let i=-3;i<=5;i++){
    const px=i*2.4,gy=Math.min(ground(u+px,v-1.5),ground(u+px,v+1.5))-y
    const bot=Math.min(gy-.6,top-2.8)
    for(const f of [-1,1]){
     a.round('bark',0x583c2a,px,bot,f*1.45,.16,top-bot+.85,.16,8)
     a.round('oak',0x9a7450,px,top+.85,f*1.45,.14,.06,.14,8)
    }
    a.box('oak',0x6b472d,px,top-.16,0,.22,.22,3.4)
   }
   for(const f of [-1,1])a.box('oak',0x724c30,2.4,top-.04,f*1.15,20.2,.16,.18)
   for(let j=0;j<42;j++)a.box('oak',j%3?0x8a5f3c:0x785032,-7.6+j*.48,top+.06,0,.43,.1,3.3)
   for(const px of [6.5,11.5]){
    a.round('brass',0x363432,px,top+.1,1.35,.16,.48,.16,10)
    a.cord([[px-.22,top+.16,1.35],[px,top+.18,1.58],[px+.22,top+.16,1.35],[px,top+.18,1.12],[px-.22,top+.16,1.35]],.035,0xb99d6e)
   }
   a.put('crate',3.2,top+.11,-.9,.4,1.05)
   a.put('barrel',4.5,top+.11,-.8,0,1.08)
   a.put('sack',2.1,top+.11,-.85,1.2,.95)
   wood([u+11.5,y+top,v-1.45],[u+11.5,y+top+2.9,v-1.45],.095)
   wood([u+11.5,y+top+2.65,v-1.45],[u+11.5,y+top+2.65,v-.35],.065)
   a.lamp(11.5,top+2.35,-.6,1.35)
   if(c.kind==='mouth'){
    const f=factions[c.faction]
    for(const side of [-1,1]){
     const post=a.at(7.2,top,side*1.45,-Math.PI/2)
     post.round('oak',oak,0,.3,0,.131,4.18,.096,8)
     post.round('brass',f.trim,0,4.38,0,.15,.25,.03,7)
     post.box('oak',oak,side*.67,4.11,0,1.72,.083,.089)
     for(let j=0;j<6;j++){
      const h=4.15-.37*j
      post.box('canvas',j===1||j===4?f.trim:f.colour,side*.76,h-.38,.054,.97,.38,.05)
     }
     post.lamp(0,1.45,.23,1.23)
    }
   }
  }
  if(kind==='fieldgun'){
   for(const f of [-1,1]){
    a.box('oak',0x5c3c28,f*1.45,-.1,1.35,1.35,.88,.48)
    a.put('sack',f*1.1,.78,1.32,f*.2,.72)
    a.put('sack',f*1.7,.78,1.32,-f*.15,.68)
   }
   a.box('oak',0x6d472e,0,-.1,1.42,1.6,.68,.44)
   a.box('oak',0x4e3222,0,.64,.05,1.76,.14,.16)
   for(const f of [-1,1]){
    a.beam('oak',0x5a3a26,[f*.26,.78,.28],[f*.11,.14,-1.88],.14,.18)
    for(let k=0;k<10;k++){
     const ang=k/10*Math.PI*2,nx=(k+1)/10*Math.PI*2
     a.beam('oak',0x6c4830,[f*.86,.64+.62*sin(ang),.05+.62*cos(ang)],[f*.86,.64+.62*sin(nx),.05+.62*cos(nx)],.07,.09)
     if(k%2===0)a.beam('oak',0x7a5438,[f*.86,.64,.05],[f*.86,.64+.6*sin(ang),.05+.6*cos(ang)],.05,.05)
    }
    a.round('brass',0x322f2c,f*.86,.64,.05,.12,.14,.12,8)
   }
   a.box('oak',0x4b3020,0,.22,-1.52,.38,.12,.42)
   a.tube('brass',0xc79a40,[[0,.98,-.82],[0,1.01,-.15],[0,1.03,.55],[0,1.04,1.32]],t=>.19-.065*t,12)
   // The dark bore and turned lip are visible before a shot comes down the road.
   for(const z of [-.63,.11,1.19])a.tube('brass',0xefd178,[[0,1.015,z],[0,1.015,z+.114]],.197,14)
   a.tube('brass',0xd29b39,[[0,1.04,1.28],[0,1.04,1.48]],.194,16)
   a.tube('plain',0x160f0e,[[0,1.04,1.48],[0,1.04,1.493]],.127,16)
   a.round('brass',0xa97e2f,0,.97,-.88,.11,.1,.11,10)
   a.box('brass',0x997028,0,.98,.05,.62,.1,.1)
   a.put('crate',-1.45,0,-.4,.3,.95)
   a.put('barrel',1.45,0,-.5,.9,.92)
   for(let j=0;j<3;j++)a.round('brass',0x2a2a2c,-1.35+.14*j,.78,-.35,.07,.12,.07,8)
  }
  if(kind==='chute'){
   for(const f of [-1,1]){
    for(const z of [-2.1,-.4,1.3,2.8]){
     const h=1.8-(z+2.1)*.26,gy=ground(u+f*1.45,v+z)-y
     a.box('oak',0x5c3c27,f*1.45,gy-.25,z,.24,h-gy+.25,.24)
    }
    a.beam('oak',0x805638,[f*1.45,1.72,-2.2],[f*1.45,.45,2.9],.22,.22)
   }
   for(const z of [-1.8,-.3,1.2,2.5]){
    const h=1.66-(z+2.1)*.26
    a.box('oak',0x6c462d,0,h-.1,z,3.2,.18,.2)
   }
   a.box('oak',0x5a3a26,-1.65,-.2,-2.1,.22,2.2,.22)
   a.beam('plain',0xb43222,[-1.65,1.35,-2.1],[-2.15,2.25,-2.1],.1,.1)
   a.cord([[-1.65,1.4,-2.1],[1.45,1.5,-2.1]],.032,0xcab080)
  }
  if(kind==='forgeHull'){
   const hull=a.at(0,0,0,-.14)
   hull.box('brass',0x4b2c22,0,-.35,.2,4.8,1.15,11.2)
   hull.box('brass',0x31363b,0,.78,.2,5.0,1.65,11.4)
   hull.box('brass',0x262a2e,0,2.42,.2,5.15,.22,11.6)
   for(let j=0;j<4;j++){
    const z=5.8+j*.75,bw=4.6-j*1.05
    hull.box('brass',j%2?0x33383d:0x4b2c22,0,-.2+j*.06,z,bw,2.55-j*.05,.82)
   }
   for(let j=-5;j<=5;j++)hull.box('oak',j%2?0x7d583c:0x6d4a31,j*.42,2.52,.2,.4,.1,11.2)
   hull.box('brass',0x2c3136,2.42,2.62,.2,.16,.85,11.2)
   hull.box('brass',0x2c3136,-2.42,2.62,3.4,.16,.85,4.8)
   hull.box('brass',0x2c3136,-2.42,2.62,-3.6,.16,.85,3.8)
   hull.beam('oak',0x8d613e,[-2.35,2.52,-.2],[-4.65,.05,-.2],1.35,.16)
   hull.box('plain',0x744330,0,2.62,-2.9,3.1,2.2,3.2)
   hull.box('oak',0x3b2c24,0,4.82,-2.9,3.5,.22,3.6)
   for(const f of [-1,1])hull.box('brass',0x1d252b,f*1.56,3.75,-2.9,.08,.62,2.1)
   hull.box('brass',0x1d252b,0,3.75,-1.28,2.2,.62,.08)
   // Copper seams and split mountain marks of the dwarven forge fleet.
   for(const side of [-1,1]){
    const plate=hull.at(side*2.51,1.01,0,side*Math.PI/2)
    for(let j=-3;j<=3;j++){
     const x=j*1.5
     plate.box('brass',0x99522e,x-.74,0,0,.07,1.4,.064)
     for(const h of [.12,1.17])plate.box('brass',0xe1b672,x-.74,h,.035,.09,.09,.056)
     for(const s of [-1,1]){
      plate.beam('brass',0xcf9153,[x,.18,.045],[x+s*.42,.72,.045],.057)
      plate.beam('brass',0xcf9153,[x+s*.42,.72,.045],[x,1.22,.045],.057)
     }
     plate.beam('brass',0xe5bd70,[x,.44,.045],[x,1.22,.045],.052)
    }
    hull.cord([[0,6.72,1.5],[side*1.21,4,2.29],[side*2.3,2.61,3.32]],.049)
   }
   hull.round('brass',0x222224,0,2.58,1.5,.68,4.6,.68,14)
   hull.round('plain',0x8f2e22,0,5.35,1.5,.7,.9,.7,14)
   hull.round('brass',0x1a1a1c,0,6.25,1.5,.72,.6,.72,14)
   hull.round('oak',0x724e34,0,2.58,4.4,.14,4.8,.14,8)
   hull.beam('oak',0x80583a,[0,3.6,4.4],[-2.1,5.2,2.4],.12,.12)
   hull.cord([[0,7.1,4.4],[-2.1,5.2,2.4]],.025,0xb99d6e)
   // A broken yard caught in the stack stays. Keep the ladder and the
   // gangway to port clear. The torn purple sail shows above the stockade.
   hull.beam('oak',oak,[0,7,4.4],[0,10.42,4.4],.161)
   hull.beam('oak',oak,[0,10.28,1.5],[0,9.78,6.8],.154)
   hull.cord([[0,7,1.5],[0,10.42,4.4],[0,2.61,7.12]],.043)
   const f=factions[c.faction]
   for(let j=0;j<11;j++){
    const z=1.55+.46*j,y=10.21-.044*j
    const at=(k,down)=>[.37*down+.09*sin(j+k),y-.044*k-down*(1.52+.58*cos((j+k)*2)+.95*sin((j+k)*.49)),z+k*.46]
    for(const e of [0,1])hull.face('canvas',j===2||j===8?f.trim:f.colour,at(e,0),at(1-e,0),at(1-e,1),at(e,1))
   }
   for(let j=0;j<5;j++){
    const z=j*2.22-4.32
    hull.box('brass',0x69493f,2.52,.28,z,.16,2.31,.16)
    for(let k=0;k<5;k++)hull.box('brass',0xb69366,2.61,.46+.37*k,z,.07,.079,.086)
    hull.box('brass',0x947044,2.54,2.93,z+.21,.13,.14,1.74)
   }
   for(const y of [3.38,4.77,6.71])hull.round('brass',0x92643c,0,y,1.5,.766,.118,.766,16)
   hull.put('crate',1.2,2.58,3.6,.3,1.1)
   hull.put('barrel',-1.2,2.58,3.9,0,1.05)
   hull.lamp(-2.1,4.9,2.4,1.45)
  }
  if(kind==='hall'){
   const company=c.kind==='keep'
   for(let j=-12;j<=12;j++){
    const x=j*.4
    b.beam('oak',j%2?0x93623c:0x865733,[x,ground(x,v-3.8)-.02,v-3.8],[x,ground(x,v+3.8)-.02,v+3.8],.398,.125)
   }
   yield
   for(const f of [-1,1]){
    const shelf=a.at(3.26*f,0,-3.28)
    for(let j=-1;j<=1;j++)shelf.box('oak',0x482c23,j*1.23,0,0,.12,2.8,.72)
    for(let j=0;j<4;j++){
     shelf.box('oak',oak,0,.18+.8*j,0,2.67,.12,.74)
     if(j<3)for(let k=0;k<4;k++)shelf.put(company?'bottle':j?'mug':'sack',k*.61-.91,.30+.8*j,.1,j+k,company?1.4:.86)
    }
    a.box('canvas',company?0x215865:0x902718,1.31*f,1.14,-3.69,.98,2.6,.06)
    a.box('brass',0xe8ac58,1.31*f,3.72,-3.58,1.3,.094,.11)
    for(const j of [1.28,1.41,3.53])a.box('brass',0xd6ac6b,1.31*f,j,-3.62,.98,.056,.046)
    a.put('shield',1.31*f,1.82,-3.57,0,.86,company?0x204852:0xc77841)
    if(company){
     a.box('oak',0x2a3938,0,4.46,f*4.2,11.84,1.24,.36)
     for(let i=-3;i<=3;i++){
      a.box('fire',0xffb04b,i*1.51,4.76,f*4.39,1.21,.66,.05)
      a.box('oak',oak,i*1.51,4.74,f*4.43,.092,.73,.074)
     }
    }
   }
   yield
   const roof=a.at(0,company?1.3:0,0)
   for(const f of [-1,1]){
    for(let j=-5;j<=5;j++)roof.beam('oak',j%2?0x47362e:0x53372b,[1.13*j,7.15,0],[1.13*j,4.26,5.2*f],1.12,.23)
    for(let j=0;j<11;j++)roof.box('oak',0x56382b,5.52*f,4.35+j*.242,0,.38,.25,9.9-.82*j)
    a.box('oak',oak,0,4.23,4*f,12,.42,.49)
    if(f===1)roof.box('oak',oak,0,6.96,0,12.1,.42,.44)
    a.box('oak',oak,4*f,4.05,0,.37,company?4.3:3,.39)
    a.lamp(f*2.41,3.64,-2.8,1.51)
    for(const j of [-1,1]){
     a.put('barrel',4.63*f,0,j*2,1,1.46)
     a.put('crate',3.45*f,0,j*2,.13*j,1.26)
    }
   }
  }
  yield
 }
}
