import {sides,brass,gilt,oak,tau} from './portsMason.js'
import {band,lathe,moulding,norm} from './timbers.js'
import {wrought,worn,stud} from './portsIronwork.js'
import {has} from './props.js'

// An iron-bound coffer: the box, its lid and what is heaped in it.
const {sin,cos,PI}=Math
export const chest={W:.54,D:.36,H:.4}
const {W,D,H}=chest,walnut=0x5d3a24

// Boards and straps of the box, open at the top so that the hoard can be seen.
export function box(b){
 const edge=[[-.02,-.03],[.02,-.03],[.026,-.022],[.026,.022],[.02,.03],[-.02,.03]]
 b.box('oak',walnut,0,.02,0,W*2-.02,.05,D*2-.02)
 for(let k=0;k<4;k++){
  const y=.04+k*H/4,h=H/4-.006
  for(const f of sides){
   b.box('oak',k%2?oak:0x744a2d,0,y,f*(D-.022),W*2,h,.044)
   b.box('oak',k%2?0x744a2d:oak,f*(W-.022),y,0,.044,h,D*2-.08)
  }
 }
 for(const f of sides)for(const g of sides)moulding(b,'brass',wrought,[[f*W,.03,g*D],[f*W,.04+H,g*D]],[f,0,g],[[-.05,-.05],[.012,-.05],[.014,0],[.012,.05],[-.05,.05]],{up:[-g,0,f],size:1})
 for(const y of[.06,.02+H])for(const f of sides){
  moulding(b,'brass',wrought,[[-W-.006,y,f*(D+.004)],[W+.006,y,f*(D+.004)]],[0,0,f],[[-.004,-.028],[.007,-.028],[.009,0],[.007,.028],[-.004,.028]],{size:1})
  moulding(b,'brass',wrought,[[f*(W+.004),y,-D],[f*(W+.004),y,D]],[f,0,0],[[-.004,-.028],[.007,-.028],[.009,0],[.007,.028],[-.004,.028]],{size:1})
 }
 for(const x of[-.3,.3]){
  moulding(b,'brass',wrought,[[x,.03,D+.006],[x,.04+H,D+.006]],[0,0,1],[[-.004,-.034],[.008,-.034],[.01,0],[.008,.034],[-.004,.034]],{up:[1,0,0],size:1})
  for(let k=0;k<5;k++)stud(b,x,.09+k*.08,D+.016,.013)
 }
 // Lock plate, keyhole and hasp.
 b.box('brass',brass,0,.21,D+.008,.15,.17,.014)
 lathe(b,'brass',gilt,0,.3,D+.01,[[.0001,0],[.024,.002],[.024,.01],[.0001,.012]],10)
 b.box('plain',0x060504,0,.24,D+.016,.012,.045,.002)
 for(const f of[-1,1])for(const y of[.2,.36])stud(b,f*.06,y,D+.015,.009,gilt)
 for(const f of sides)b.tube('brass',worn,Array.from({length:9},(_,k)=>{const a=k/8*PI;return [f*(W+.02+.045*sin(a)),.3-.07*sin(a),.09*cos(a)]}),.011,6)
 for(const x of[-W+.09,W-.09])for(const z of[-D+.08,D-.08])lathe(b,'brass',wrought,x,-.0,z,[[.035,0],[.045,.01],[.03,.03]],8)
}
// A coopered lid about its hinge at the back, y up and z forward.
export function lid(b){
 const n=9,arc=(a,r)=>[D+r*-cos(a)*1.0,r*.62*sin(a)]
 for(let k=0;k<n;k++){
  const a=k/n*PI,c=(k+1)/n*PI
  for(const [r,f]of[[D+.006,1],[D-.034,-1]])band(b,f<0?'canvas':'oak',1,(i,e)=>{const t=f<0?(e?c:a):e?c-.012:a+.012,[z,y]=arc(t,r),N=norm([0,sin(t)*1.6,-cos(t)]);return [[i?W:-W,y,z],f>0?N:N.map(v=>-v),i*W*2/1.5,(k+e*.94)*.13,f<0?0x8f2a22:k%2?oak:0x7c5030]})
 }
 for(const f of sides)for(let k=0;k<n;k++){const a=arc(k/n*PI,D),c=arc((k+1)/n*PI,D),p=[f*W,a[1],a[0]],q=[f*W,c[1],c[0]],m=[f*W,0,D];b.face('oak',walnut,...(f>0?[m,p,q]:[m,q,p]));for(const v of[p,q,m])v[0]-=f*.03;b.face('oak',0x4a2e1d,...(f>0?[m,q,p]:[m,p,q]))}
 const strap=(x,w)=>{
  for(let k=0;k<14;k++)band(b,'brass',1,(i,e)=>{const [z,y]=arc((k+e)/14*PI,D+.018),t=(k+e)/14*PI;return [[x+(i?w:-w),y,z],norm([0,sin(t)*1.6,-cos(t)]),0,0,wrought]})
  for(const f of sides)for(let k=0;k<14;k++)band(b,'brass',1,(i,e)=>{const [z,y]=arc((k+i)/14*PI,e?D+.018:D+.004);return [[x+f*w,y,z],[f,0,0],0,0,wrought,.8]})
  for(let k=1;k<7;k++){const t=k/7*PI,[z,y]=arc(t,D+.02);lathe(b,'brass',worn,x,y,z,[[.012,-.004],[.01,.006],[.0001,.01]],6)}
 }
 strap(-.3,.036);strap(.3,.036);strap(-W+.03,.03);strap(W-.03,.03)
 b.tube('brass',brass,[[0,.02,D*2+.012],[0,-.03,D*2+.03],[0,-.09,D*2+.026]],t=>.03-.008*t,8)
 for(const x of[-.3,.3])b.tube('brass',worn,[[x-.045,0,-.01],[x+.045,0,-.01]],.014,8)
}
export function hoard(b){
 // Coin heaped to the brim, with cups and a roll of parchment in it.
 const lift=(x,z)=>.3+.13*Math.exp(-(x*x*7+z*z*11))+.02*sin(x*23)*cos(z*19)
 band(b,'brass',1,(i,e)=>[[i?W-.05:-W+.05,.27,e?D-.05:-D+.05],[0,1,0],0,0,0x7a4f14])
 for(let k=0;k<130;k++){
  const a=k*2.39996,r=Math.sqrt(k/130),x=r*cos(a)*(W-.09),z=r*sin(a)*(D-.08),y=lift(x,z),t=sin(k*7.3)*.5,u=cos(k*4.1)*.5
  const n=norm([t,1,u]),s=norm([1,-t,0]),q=[n[1]*s[2]-n[2]*s[1],n[2]*s[0]-n[0]*s[2],n[0]*s[1]-n[1]*s[0]],R=.027
  const at=(g,h,l=1)=>[0,1,2].map(i=>[x,y,z][i]+(s[i]*cos(g)+q[i]*sin(g))*R*l+n[i]*h)
  band(b,'brass',9,(i,e)=>{const g=i/9*tau;return [at(g,e*.006),[0,1,2].map(j=>s[j]*cos(g)+q[j]*sin(g)),0,0,k%5?gilt:0xd9dde0,.8]})
  const c=b.vertex('brass',k%5?0xffd27a:0xe8ecef,at(0,.006,0),n,0,0);let last
  for(let i=0;i<=9;i++){const v=b.vertex('brass',k%5?gilt:0xcfd5d9,at(i/9*tau,.006),n,0,0);if(i)b.link('brass',c,last,v);last=v}
 }
 if(has('goblet'))b.put('goblet',-.27,.31,-.06,1,.9,null,0,.7)
 if(has('chalice'))b.put('chalice',.29,.3,.02,2,.8,null,.5,-.4)
 b.tube('lime',0xeadbb5,[[-.13,.45,-.12],[.02,.465,-.08],[.17,.45,-.03]],.028,10)
 b.tube('plain',0x9a1f18,[[.01,.465,-.084],[.035,.465,-.076]],.0305,10)
}
