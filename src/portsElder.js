import {sides,tau} from './portsMason.js'
import {bough} from './foliage.js'
import {hash,mix,norm} from './timbers.js'
// Oakmere's grandfather oak. Two families have gone to law over the two halves
// of it. Anybody who looks up can see what the court has not been told: one half
// goes red in the fall a fortnight before the other. It was always two trees.
const {sin,cos,min,max,hypot,PI}=Math,bark=0xb9a994,H=(i,k=0)=>hash(i+71,k)
const leaves=[10,2],lift=7.4
export function elder(b,stage){
 // Two boles that have been leaning on each other for four hundred years.
 const bole=(f,t)=>{const a=f*PI/2+t*2.3,r=.4+.5*max(0,t-.42)**1.2*2.6;return [r*sin(a),t*6.4,r*cos(a)]}
 const limbs=sides.map((f,k)=>Array.from({length:8},(_,i)=>{
  const t=.5+.47*(i/7)**.8,from=bole(f,t),a=(f>0?PI/2:-PI/2)+(((i*.618+.13*k)%1)-.5)*2.9,L=5.7-2.3*(i/7)+.7*H(i,k),rise=1+3.7*(i/7)**.8+.7*H(i,k+3)
  return u=>[from[0]+sin(a+.35*sin(i*3+u*2.4)*u)*L*u,from[1]+rise*u**.82-.55*u*u+.12*sin(u*9+i),from[2]+cos(a+.35*sin(i*3+u*2.4)*u)*L*u]
 }))
 if(stage===0){
  for(const f of sides){
   b.tube('bark',bark,Array.from({length:15},(_,i)=>bole(f,i/14)),t=>.6-.42*t+.5*max(0,.13-t)*3.2,14,(p,q)=>.66+.34*min(1,p[1]*.8)*(.86+.14*sin(q*21)))
   // Roots that have had the pavement up twice.
   for(let i=0;i<5;i++){const a=(f>0?PI/2:-PI/2)+(i-2)*.6+.3*H(i,4),L=1.35+.8*H(i,5);b.tube('bark',bark,[0,.35,.7,1].map(u=>[sin(a+.3*u*sin(i*4))*(.35+L*u),.62*(1-u)**2.2-.07*u,cos(a+.3*u*sin(i*4))*(.35+L*u)]),u=>.27*(1-u)+.03,8,()=>.66)}
  }
  const mid=[0,lift,0],reach=6.1
  for(const [k,f] of sides.entries()){
   let n=0
   const card=(from,to,w,form=leaves[k])=>{
    const d=norm([to[0]-from[0],to[1]-from[1],to[2]-from[2]]),s=norm([d[2],.5*(H(n,8)-.5),-d[0]]),lit=.52+.48*min(1,hypot((to[0]-mid[0])/reach,(to[1]-mid[1])/4.4,to[2]/reach)),tone=(.82+.3*H(n++,9))*lit;let last
    for(let j=0;j<=2;j++){const t=j/2,q=[-1,1].map(e=>{const p=[0,1,2].map(m=>from[m]+(to[m]-from[m])*t+s[m]*w*.5*e);p[1]-=.16*w*t*t;return b.vertex('bough',0xffffff,p,norm([p[0]-mid[0],(p[1]-mid[1])*.9+2.6,p[2]-mid[2]]),...bough(form,.5+.5*e,t),tone)});if(last)b.link('bough',last[0],last[1],q[1],last[0],q[1],q[0]);last=q}
   }
   for(const [i,at] of limbs[k].entries()){
    b.tube('bark',bark,[0,.2,.4,.6,.8,1].map(at),u=>(.25-.015*i)*(1-u)**.8+.025,8,()=>.72)
    for(let j=0;j<4;j++){
     // Each limb forks, and the leaves are on what comes off the forks.
     const u=.34+.17*j,o=at(u),e=at(min(1,u+.1)),a=Math.atan2(e[0]-o[0],e[2]-o[2])+(j%2?-1:1)*(.55+.5*H(i*5+j,k)),L=1.5+1.1*H(i*7+j,k+1),up=.35+.75*H(i*3+j,k+2),q=v=>[o[0]+sin(a)*L*v,o[1]+up*L*v*.7,o[2]+cos(a)*L*v]
     b.tube('bark',bark,[0,.5,1].map(q),v=>.075*(1-v)+.014,5,()=>.72)
     for(let m=0;m<5;m++){const v=.3+.175*m,p=q(v),c=a+(m%2?-1:1)*(.3+.9*H(i+j*3+m*11,k+5)),S=1.25+.75*H(i*2+j+m*5,k+6);card(p,[p[0]+sin(c)*S,p[1]+(H(m*3+j,i)-.36)*S*.95,p[2]+cos(c)*S],S*1.02)}
    }
    for(let m=0;m<4;m++){const p=at(.82+.06*m),c=m*1.7+i,S=1.5+.5*H(m,i);card(p,[p[0]+sin(c)*S*.8,p[1]+.55*S*(H(m,i+9)+.1),p[2]+cos(c)*S*.8],S)}
   }
   // And the shell of it, all round, so that no sky shows through the middle.
   for(let i=0;i<84;i++){
    const y=1-1.36*(i+.5)/84,r=Math.sqrt(1-y*y),a=(f>0?PI/2:-PI/2)+(((i*.618)%1)-.5)*PI*1.08,q=.66+.2*H(i,k+12),lump=1+.13*sin(a*4+y*5),S=1.5+.6*H(i,k+13)
    const p=[sin(a)*r*reach*q*lump,lift-.4+y*4.5*q,cos(a)*r*reach*q*lump],c=a+(H(i,k+14)-.5)*1.7;card(p,[p[0]+sin(c)*S*(.4+.6*r),p[1]+S*(.55*y+.35*(H(i,k+15)-.4)),p[2]+cos(c)*S*(.4+.6*r)],S)
   }
  }
 }
 if(stage===1){
  // How far out the bark is, this high up, that way.
  const round=(a,y)=>max(...sides.map(f=>{const t=y/6.4,[x,,z]=bole(f,t),along=x*sin(a)+z*cos(a),off=x*cos(a)-z*sin(a),g=.6-.42*t;return along+Math.sqrt(max(0,g*g-off*off))}))+.034
  for(const [k,f] of sides.entries()){
   // A swing to each side. The aunt's is painted.
   const at=limbs[k][1],o=at(.6),x=o[0],z=o[2],Y=o[1]-.1,m=b.at(x,0,z,f*PI/2+.2);for(const e of sides){m.cord([[e*.27,.52,0],[e*.27,Y,0]],.014,0xc9b287);m.cord([[e*.27,Y-.1,.12],[e*.27,Y+.16,0],[e*.27,Y-.1,-.12]],.02,0xc9b287)}
   m.box('oak',k?0x4f7a52:0xe6dcc4,0,.5,0,.66,.045,.26);m.seat(0,.55,0,0,0,'chair')
   for(const e of [-.62,.62]){const a=f*PI/2+e,u=b.at(1.72*sin(a),0,1.72*cos(a),a);u.put('bench',0,0,0,0,1.02);u.seat(0,.46,.06,0,1.1,'bench')}
   // Whose is whose: a band of paint as far round as the line goes.
   for(let i=0;i<9;i++){const a=(f>0?0:PI)+(i+.5)/9*PI,c=k?0x47724b:0xeae2cc,p=(q,y)=>{const t=a+(q-.5)*PI/9,r=round(t,y);return [r*sin(t),y+.02*sin(t*5),r*cos(t)]};b.face('plain',c,p(0,1.18),p(1,1.18),p(1,1.33),p(0,1.33),.9)}
  }
  // The line itself, in whitewashed stones, surveyed twice.
  for(let i=0;i<13;i++)for(const f of sides){const z=f*(2.3+i*.36);b.round('rock',0xe9e4d6,.07*sin(i*2.7+f),-.03,z,.1+.03*H(i,2),.1,.06,7)}
  b.put('basket',-2.6,0,1.7,.4,1);for(let i=0;i<9;i++)b.round('plain',0x8a6236,-2.6+.13*sin(i*2.4),.2,1.7+.13*cos(i*2.4),.022,.03,.012,6)
 }
}
