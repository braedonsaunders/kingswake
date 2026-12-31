// Bark, end grain and a sawn face on one small sheet, for the timber people carry
// about: bark on the left half, the cut end top right, sawn boards bottom right.
export const size=512
const S=size,{sin,PI,floor,hypot,atan2,min,max,abs}=Math
const hash=(x,y)=>{const v=sin(x*127.1+y*311.7)*43758.5453;return v-floor(v)}
const soft=(x,y,w)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v),h=(a,b)=>hash(((a%w)+w)%w,((b%w)+w)%w);return (h(i,j)*(1-s)+h(i+1,j)*s)*(1-t)+(h(i,j+1)*(1-s)+h(i+1,j+1)*s)*t}
export function timberFields(){
 const C=new Uint8ClampedArray(S*S*4),H=new Uint8ClampedArray(S*S*4)
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
  const i=(y*S+x)*4;let r,g,b,k
  if(x<S/2){
   // Long plates, split by dark furrows that wander round the trunk.
   const u=x/S*2,v=y/S,bend=soft(u*8,v*8,8)*.9+soft(u*16,v*24,8)*.35,f=abs(sin((u*9+bend)*PI)),cut=soft(u*24+bend*2,v*16,8),plate=min(1,f*1.7)*(cut>.72?.55:1),fine=soft(u*96,v*48,16)
   k=.12+.7*plate+.18*fine;const m=.32+.62*plate+.24*(fine-.5),lichen=max(0,soft(u*8+3,v*8+5,8)-.68)*1.6*plate
   r=104*m+60*lichen;g=80*m+72*lichen;b=60*m+48*lichen
  }else if(y<S/2){
   const u=(x-S*.75)/(S*.25),v=(y-S*.25)/(S*.25),a=atan2(v,u),q=hypot(u,v)*(1+.05*sin(a*3+1)+.025*sin(a*7)),ring=.5+.5*sin(q*62+2.2*soft(a*2+9,q*5,8)),check=max(0,1-abs(((a/PI*2.5+20+.1*sin(q*9))%1)-.5)*34*max(.18,q))*(q>.12?1:0)
   const m=(q>.9?.42:.8+.18*ring-.12*q)*(1-.6*check)+(hash(x,y)-.5)*.05;k=q>.9?.9:.55+.1*ring-.4*check;r=214*m;g=170*m;b=116*m
  }else{
   const u=(x-S/2)/(S/2),v=(y-S/2)/(S/2),wave=soft(u*8,v*3,8)*1.6+u*13,line=.5+.5*sin(wave*7),fine=soft(u*120,v*7,120)
   const m=.76+.14*line+.16*(fine-.5);k=.4+.15*fine;r=196*m;g=149*m;b=98*m
  }
  C[i]=r;C[i+1]=g;C[i+2]=b;H[i]=H[i+1]=H[i+2]=k*255;C[i+3]=H[i+3]=255
 }
 return [C,H]
}
