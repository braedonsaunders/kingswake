import {sides,brass,iron} from '../portsMason.js'
const white=0xffedcc,red=0xa33425,blue=0x1b3948

function house(m,w,d,h,n,far){
 m.box('plain',white,0,0,0,w,h,d)
 m.box('plain',red,0,h-.25,0,w+.12,.24,d+.12)
 m.box('plain',white,0,h,0,w+.58,.14,d+.52)
 for(const f of sides){
  const side=m.at(f*w/2,0,0,f*Math.PI/2),end=m.at(0,0,f*d/2,f<0?Math.PI:0)
  for(const [b,count,len] of [[side,n,d],[end,3,w]])for(let i=0;i<count;i++){
   const x=((i+.5)/count-.5)*len,W=len/count*.73
   b.box('plain',blue,x,.74,.017,W,1.18,.054)
   if(far)continue
   b.box('plain',0x688b90,x,.84,.05,W-.14,.94,.04)
   b.box('plain',white,x,1.45,.08,W,.058,.054)
   b.box('plain',white,x,.82,.08,.055,1,.055)
   b.box('oak',0x8c4830,x,.71,.055,W+.06,.06,.12)
  }
 }
}

export function bright(m,far){
 // Each strake comes to a point on the stem. The after deck is square.
 const ribs=[[-6.65,1.6],[-5.42,2.48],[-3,2.7],[3,2.7],[5,2.29],[6.5,1.28],[7.71,.045]]
 for(let i=1;i<ribs.length;i++){
  const [z,w]=ribs[i-1],[Z,W]=ribs[i]
  m.face('plain',0xb07849,[-w,2.8,z],[-W,2.8,Z],[W,2.8,Z],[w,2.8,z])
  for(const f of sides){
   for(const [y,h,r,t,c] of [[-.65,1.14,.45,.82,red],[1.14,2.38,.82,1,blue],[2.38,2.51,1,1,white],[2.51,2.8,1,1,blue]]){
    const p=[[f*w*r,y,z],[f*w*t,h,z],[f*W*t,h,Z],[f*W*r,y,Z]]
    m.face('plain',c,...(f===1?p:p.reverse()))
   }
   if(far)continue
   for(const y of [2.78,3.21,3.64])if(y<3||f<0||z!==-3)m.beam('plain',y>3?white:0x764027,[f*w,y,z],[f*W,y,Z],.062)
   if(f<0||z!==-3)for(let j=0;j<Math.ceil(Z-z);j++){
    const t=j/Math.ceil(Z-z)
    m.round('plain',white,f*(w+(W-w)*t),2.8,z+t*(Z-z),.036,.88)
   }
  }
 }
 m.box('plain',blue,0,-.38,-6.64,3.18,3.17,.11)
 house(m.at(0,2.8,-.7),3,7.5,2.38,7,far)
 house(m.at(0,5.31,1.57),2.84,2.6,2.26,3,far)
 m.round('plain',iron,0,5.28,-1.72,.65,5.2,.56)
 m.round('plain',red,0,8.6,-1.72,.63,1.17,.63)
 m.round('plain',iron,0,10.42,-1.72,.69,.2,.69)
 m.round('plain',white,0,2.8,5.64,.104,6.65,.054)
 if(far)return
 m.effect('smoke',0,10.61,-1.72,.62,.08)
 for(const f of sides){
  const b=m.at(f*2.72,0,0,f*Math.PI/2)
  for(const x of [-1.45,1.45])b.box('oak',0x8b6742,x,-.6,0,.11,3.46,.13)
  for(let j=0;j<10;j++)b.box('oak',0xb48350,0,j*.28,.14,2.91,.088,.19)
  for(const x of [-4.3,-3.18,3.65,4.62])b.box('plain',iron,x,1.8,-.18,.46,.36,.16)
  m.beam('plain',iron,[0,9.34,5.64],[f*2.6,2.86,1.75],.03)
  m.beam('plain',iron,[0,9.34,5.64],[f*1.53,2.86,-6.4],.03)
  m.round('brass',brass,f*.77,7.7,1.74,.094,.89)
  m.round('brass',brass,f*.77,8.59,1.74,.22,.2,.2)
  m.round('plain',red,f*1.02,5.29,-3.26,.25,1.4)
 }
 m.beam('plain',iron,[0,9.19,5.6],[0,9.19,1.23],.04)
 m.face('plain',red,[0,9.19,5.58],[0,8.37,5.58],[0,9.19,1.23])
 m.face('plain',red,[0,9.19,1.23],[0,8.37,5.58],[0,9.19,5.58])
 m.round('brass',brass,0,4.7,3.34,.2,.3,.08)
 m.beam('plain',iron,[0,5.05,3.28],[0,5.05,3.64],.058)
}
