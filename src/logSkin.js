import * as T from 'three'
// Bark, end grain and a sawn face on one small sheet, for the timber people carry
// about: bark on the left half, the cut end top right, sawn boards bottom right.
const S=512,{sin,cos,PI,floor,hypot,atan2,min,max,abs}=Math
const hash=(x,y)=>{const v=sin(x*127.1+y*311.7)*43758.5453;return v-floor(v)}
const soft=(x,y,w)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v),h=(a,b)=>hash(((a%w)+w)%w,((b%w)+w)%w);return (h(i,j)*(1-s)+h(i+1,j)*s)*(1-t)+(h(i,j+1)*(1-s)+h(i+1,j+1)*s)*t}
let skin=null
export function timberSkin(){
 if(skin)return skin
 const colour=document.createElement('canvas'),height=document.createElement('canvas');colour.width=colour.height=height.width=height.height=S
 const c=colour.getContext('2d'),h=height.getContext('2d'),C=c.createImageData(S,S),H=h.createImageData(S,S)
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
  C.data[i]=r;C.data[i+1]=g;C.data[i+2]=b;H.data[i]=H.data[i+1]=H.data[i+2]=k*255;C.data[i+3]=H.data[i+3]=255
 }
 c.putImageData(C,0,0);h.putImageData(H,0,0)
 const map=new T.CanvasTexture(colour),bump=new T.CanvasTexture(height);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return skin={map,material:new T.MeshStandardMaterial({name:'Timber',map,bumpMap:bump,bumpScale:2.2,roughness:.88})}
}
// A length of round timber along z: a little crooked, thinner at one end, with a stub or two.
export function logShape(L=1.9,r=.112,n=14,m=9){
 const at=[],uv=[],index=[],axis=t=>[.018*sin(t*5+1),.016*sin(t*4)]
 for(let j=0;j<=m;j++){const t=j/m,[ax,ay]=axis(t),R=r*(1.06-.14*t);for(let i=0;i<=n;i++){const a=i/n*2*PI,k=R*(1+.045*sin(a*3+t*4)+.03*sin(a*5-t*7)+(j===0||j===m?-.04:0));at.push(ax+k*cos(a),ay+k*sin(a),(t-.5)*L);uv.push(.012+.476*(i/n),t*1.6%1===0?t*1.6:t*.98+.01)}}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const p=j*(n+1)+i,q=p+n+1;index.push(p,p+1,q,p+1,q+1,q)}
 for(const end of [0,1]){const o=at.length/3,[ax,ay]=axis(end),R=r*(1.06-.14*end),z=(end-.5)*L;at.push(ax,ay,z);uv.push(.75,.75)
  for(let i=0;i<=n;i++){const a=i/n*2*PI,k=R*(1+.045*sin(a*3+end*4)+.03*sin(a*5-end*7)-.04);at.push(ax+k*cos(a),ay+k*sin(a),z);uv.push(.75+.246*cos(a),.75+.246*sin(a));if(i<n)index.push(...(end?[o,o+1+i,o+2+i]:[o,o+2+i,o+1+i]))}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();return g
}
export function plankShape(L=2.5){
 const list=[]
 for(const [x,y,z,w,h,l,o] of [[0,0,0,.2,.035,L,0],[.012,.037,.05,.19,.035,L-.1,.4]]){
  const g=new T.BoxGeometry(w,h,l),p=g.attributes.position,q=g.attributes.uv,m=g.attributes.normal
  for(let i=0;i<p.count;i++){const s=abs(m.getX(i))>.5?p.getY(i):p.getX(i),end=abs(m.getZ(i))>.5;q.setXY(i,end?.62+p.getX(i)*.5:.52+(p.getZ(i)/l+.5)*.46,end?.7+p.getY(i):.03+o+(s/w+.5)*.17)}
  g.translate(x,y,z);list.push(g)
 }
 const at=[],uv=[],nm=[],index=[];for(const g of list){const o=at.length/3;at.push(...g.attributes.position.array);uv.push(...g.attributes.uv.array);nm.push(...g.attributes.normal.array);index.push(...[...g.index.array].map(i=>i+o))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(nm,3));g.setIndex(index);return g
}
