import {band,norm,barrel,WOOD,DARK,PALE,RED,CREAM,GREEN,GLASS,NAVY} from './echoKit.js'
const {PI,min,max,hypot,pow,round}=Math

// The two lake hulls at their original scale. Bow at -Z.
const shape=(L,B,{free=1.1,rise=.9,full=.3,stern=.7,low=-.6}={})=>({
 half:t=>B/2*min(1,pow(t/full,.6))*(1-(1-stern)*pow(max(0,(t-.76)/.24),2)),
 sheer:t=>free+rise*pow(max(0,1-t/.4),2)+rise*.4*pow(max(0,(t-.7)/.3),2),low,Z:t=>(t-.5)*L})
function hull(b,s,{colour=CREAM,below=RED,trim=GREEN,deck=WOOD,wall=.55,n=30}={}){
 const {half,sheer,low,Z}=s,rows=[[low,.5,below],[0,.93,below],[.02,.93,colour],['m',.98,colour],['s',1,colour],['w',1,trim]]
 const at=(t,[y,w],f)=>[half(t)*w*f,y==='s'?sheer(t):y==='w'?sheer(t)+wall:y==='m'?sheer(t)*.5:y,Z(t)]
 for(const f of [-1,1])for(let j=0;j<rows.length-1;j++)band(b,'g',n,(i,e)=>{const t=max(.0015,i/n),r=rows[j+e],p=at(t,r,f),q=at(min(1,t+.02),r,f),o=at(max(.001,t-.02),r,f),dz=q[2]-o[2],dx=q[0]-o[0];return [p,norm([f*dz,-.2,-dx*f]),0,0,rows[j+1][2],.8+.2*e]})
 const w=half(1);b.face('g',colour,[-w*.93,low*.4,Z(1)],[w*.93,low*.4,Z(1)],[w,sheer(1)+wall,Z(1)],[-w,sheer(1)+wall,Z(1)])
 b.beam('g',trim,[0,low,Z(0)+.2],[0,sheer(0)+wall+.1,Z(0)-.1],.16,.22)
 band(b,'g',n,(i,e)=>{const t=max(.0015,i/n);return [[(e?1:-1)*half(t),sheer(t),Z(t)],[0,1,0],0,0,deck]})
 for(const f of [-1,1])b.tube('g',trim,Array.from({length:n+1},(_,i)=>{const t=max(.0015,i/n);return [f*half(t)*1.02,sheer(t)+wall,Z(t)]}),.06,5)
}
function rail(b,p,h=.95,colour=CREAM){
 for(let i=0;i<p.length-1;i++){const [a,c]=[p[i],p[i+1]],n=max(1,round(hypot(c[0]-a[0],c[2]-a[2])/1.6)),at=(t,y)=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t+y,a[2]+(c[2]-a[2])*t];b.beam('g',colour,at(0,h),at(1,h),.07);b.beam('g',colour,at(0,h*.5),at(1,h*.5),.04);for(let k=0;k<=n;k++)b.beam('g',colour,at(k/n,0),at(k/n,h),.05)}
}

// The Belle at the quay and the little winter mail boat. Canvas is bent
// to the yards but furled, with the clews hauled in. Both are lying still.
export function sailingShip(kit,to,belle){
 const L=belle?31.7:20,B=belle?6.6:4.4,free=belle?1.3:1.2,s=shape(L,B,{free,rise:belle?1.1:.8,stern:.82})
 const paint=belle?GREEN:NAVY,gold=0xdba952
 kit.part(b=>{
  hull(b,s,{colour:paint,below:0x813f2b,trim:gold,deck:WOOD})
  for(const f of [-1,1]){
   const edge=(t,h)=>[f*s.half(t)*1.012,s.sheer(t)+h,s.Z(t)]
   const points=(h,n=36)=>Array.from({length:n+1},(_,i)=>edge(max(.003,i/n),h))
   for(const h of [-.86,-.61,-.35,-.1,.2,.44])b.tube('g',h===-.1?CREAM:DARK,points(h),h===-.1?.066:.029,5)
   rail(b,points(.54,26),.47,DARK)
   for(let j=1;j<18;j++){
    const [x,y,z]=edge(j/18,.09)
    b.box('g',gold,x,y,z,.07,.21,.16)
    if(j%3===0)b.tube('g',PALE,[[x,y+.84,z],[x+f*.12,y+.38,z],[x+f*.14,y-.42,z]],.112,7)
   }
  }
  // Raised stern, gallery and its leaded windows.
  const a=L*.3,w=B*.71,d=L*.23,h=belle?2.55:1.83
  b.box('g',WOOD,0,free,a,w,h,d)
  for(const f of [-1,1]){
   const m=b.at(f*w/2,free,a,PI*f/2)
   for(let j=0;j<5;j++){
    const x=(j-2)*d/5
    m.box('g',DARK,x,.24,.02,d/5-.07,h-.37,.08)
    m.panel('lit',GLASS,x,h*.32,.075,d/5-.21,h*.5)
    for(const dx of [-.16,.16])m.box('g',paint,x+d/5*dx,h*.32,.09,.05,h*.5,.06)
    m.box('g',gold,x,h*.56,.09,d/5-.15,.048,.04)
   }
  }
  for(let j=0;j<=8;j++)b.box('g',j%2?DARK:WOOD,0,free+h,a+d*(j/8-.5),w+.42,.14,d/8)
  rail(b,[[-w/2,free+h+.14,a-d/2],[-w/2,free+h+.14,a+d/2],[w/2,free+h+.14,a+d/2],[w/2,free+h+.14,a-d/2]],.76,gold)
  for(let i=0;i<5;i++)b.box('g',WOOD,0,free+i*h/5,a-d/2-1.25+i*.25,1.2,.13,.28)
  const prow=[0,free+3,-L*.63]
  b.beam('g',DARK,[0,free,-L*.34],prow,.19)
  for(const f of [-1,1])b.beam('g',PALE,prow,[f*B*.32,free+.84,-L*.34],.046)
  for(const [z,H] of (belle?[[-8,13],[1,17],[10,11]]:[[-3,10],[6,8]])){
   const foot=free+(z>a-d/2?h:0)
   b.tube('g',WOOD,[[0,foot,z],[0,H,z]],.145,10)
   for(const f of [-1,1]){
    const x=f*s.half(z/L+.5)
    for(const offset of [-1,0,1])b.beam('g',DARK,[x,free+.68,z+offset],[0,H-.75,z],.032)
    for(let j=1;j<13;j++){
     const t=j/15,y=free+.68+t*(H-free-1.43)
     b.beam('g',PALE,[x*(1-t),y,z-1+t],[x*(1-t),y,z+1-t],.02)
    }
   }
   b.beam('g',PALE,[0,H-.25,z],z<0?prow:[0,free+1,z-L*.26],.034)
   for(const y of H>12?[H*.59,H*.85]:[H*.78]){
    const r=y*.36
    b.beam('g',WOOD,[-r,y,z],[r,y,z],.14)
    for(let j=0;j<10;j++){
     const x=r*(j-5)/5,q=r/5
     b.tube('g',CREAM,[[x,y-.18,z],[x+q*.5,y-.32,z],[x+q,y-.18,z]],.18,7)
     b.tube('g',DARK,[[x,y+.08,z-.06],[x,y-.34,z-.2],[x,y-.37,z+.15],[x,y+.08,z+.06]],.027,5)
    }
   }
   b.face('g',RED,[0,H,z],[0,H-.83,z],[0,H-.66,z+2.7],[0,H-.23,z+2.2])
  }
  for(const f of [-1,1])for(let i=0;i<4;i++)barrel(b,f*B*.29,free,-L*.18+i*1.15,1.13)
 },{to})
 for(const f of [-1,1])kit.lamp(f*B*.32,free+(belle?3.5:2.8),L*.4,{to,size:2.1})
 return {s,L,B,free}
}
