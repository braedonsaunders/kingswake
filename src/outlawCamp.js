import {bridgeRise} from '../shared/outlaws.js'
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
   for(const f of [-1,1])for(const k of [-1,1])a.box('oak',oak,f*w*.48,-.28,k*d*.48,.125,2.17,.125)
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
   for(let j=0;j<8;j++)a.put('boulder'+(1+j%4),.25*sin(j),3.1,3.47-j,2*j,1.13,0x665e58)
  }
  if(kind==='rock'){
   const n=Math.ceil(d/1.3),m=Math.ceil(w/1.45)
   for(let j=0;j<n;j++){
    for(let i=0;i<m;i++){
     const k=i*7+j*3,x=w*((i+.5)/m-.5),z=d*((j+.5)/n-.5)
     const h=height*(.87+.12*sin(k))
     a.put('boulder'+(1+k%4),x,-.49,z,k,1.39,0x665e56)
     if(height>2)a.put('boulder'+(1+(k+2)%4),x*.78,h*.48-.48,z*.83,k,1.23,0x736860)
    }
    yield
   }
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
  yield
 }
}
