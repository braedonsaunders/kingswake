import {oak} from './portsMason.js'
const {sin,cos}=Math
// A pollarded tree marks the alarm. The rope and the runner meet here.
export function* furnish(b,c,ground){
 const [x,z]=c.bell,h=ground(x,z)
 const wood=(a,d,r)=>b.tube('bark',0x72543b,[a,d],r,8)
 wood([x,h-.18,z],[x+.21,h+3.8,z],t=>.22-.14*t)
 wood([x+.16,h+2.28,z],[x-1.34,h+2.66,z-.12],t=>.11-.065*t)
 wood([x+.2,h+2.9,z],[x+.74,h+3.52,z+.26],.068)
 wood([x-1.16,h+2.6,z-.11],[x-1.62,h+3.15,z],.042)
 wood([x+.12,h+2.43,z],[x+.46,h+2.96,z-.59],.053)
 for(let n=0;n<6;n++)wood([x,h+.31,z],[x+.66*sin(n),h-.05,z+.66*cos(n)],.088)
 b.put('bell',x-.85,h+1.93,z-.09,0,1.55)
 b.cord([[x-.85,h+2,z-.09],[x-.76,h+1.55,z-.07],[x-.78,h+.74,z]],.019,0xe5c996)
 b.box('oak',oak,x-.78,h+.72,z,.17,.063,.063)
 for(let n=0;n<7;n++)b.cord([[x-.07,h+2.18+n*.04,z-.22],[x+.26,h+2.19+n*.04,z-.19],[x+.33,h+2.18+n*.04,z+.09],[x+.11,h+2.16+n*.04,z+.19],[x-.07,h+2.18+n*.04,z-.22]],.021,0xad8b5b)
 yield
 for(const [kind,u,v,w,d,height] of c.objects){
  const y=ground(u,v),a=b.at(u,y,v)
  if(kind==='cover'){
   a.put('crate',0,0,0,Math.PI/2,1.45)
   a.put('sack',.34,.65,0,1.3,.68)
   a.put('crate',-.35,.66,0,Math.PI/2,.68)
  }
  if(kind==='awning'){
   for(const f of [-1,1])for(const k of [-1,1])a.box('oak',oak,f*w*.48,.81,k*d*.48,.125,2.17,.125)
   a.box('oak',oak,0,2.28,0,w,.16,.17)
   for(const f of [-1,1]){
    a.beam('canvas',0x99432e,[0,2.5,0],[0,1.86,f*(d*.5+.22)],w+.28,.05)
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
    a.box('oak',oak,0,1.065,0,1.65,.07,1.04)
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
    a.box('oak',0x643a25,.79*f,.5,0,.18,1.2,2)
    a.beam('oak',oak,[0,1.61,0],[f,1,0],.14,2.52)
   }
   a.box('oak',oak,0,.5,-1,1.7,1,.14)
   a.put('bucket',-1.04,0,1.3,0,.87)
  }
  if(kind==='wall'||kind==='ruin'){
   const along=w>d
   for(let i=0;i<Math.ceil(height/.24);i++){
    const len=Math.max(w,d)*(kind==='ruin'&&i>4?1-(i-4)*.093:1)
    a.box('oak',i%2?0x644133:0x58372a,0,.24*i,0,along?len:w,.23,along?d:len)
   }
  }
  yield
 }
}
