import {Mason,sides,brass,tau} from './portsMason.js'
import {band,lathe,norm} from './timbers.js'
import {worn} from './portsIronwork.js'
import {yard} from './shipwright.js'

// What goes in the pack besides tools: oil, wedges, bandages and stew. Drawn
// about a metre across and scaled to suit whoever is looking.
const {sin,cos,PI,sqrt}=Math
const linen=0xeadfc4,copper=0xb4582c

const make={
 oil(b){
  // A copper oil flask in a netting of cord, corked and sealed with wax.
  lathe(b,'brass',copper,0,-.5,0,[[.0001,.02],[.2,.0],[.3,.03],[.37,.13],[.385,.27],[.35,.42],[.24,.54],[.13,.6],[.095,.66],[.09,.76],[.115,.78],[.115,.81],[.085,.82]],36)
  for(const [y,r]of[[-.44,.335],[-.05,.33],[.1,.118]])lathe(b,'brass',brass,0,y,0,[[r,0],[r+.012,.01],[r+.012,.024],[r,.034]],32)
  lathe(b,'oak',0xb98a5c,0,.3,0,[[.075,0],[.082,.09],[.07,.12],[.0001,.125]],16);lathe(b,'plain',0x7c1712,0,.33,0,[[.088,-.02],[.09,.03],[.084,.095],[.05,.112],[.0001,.115]],16)
  const at=(a,y)=>{const t=(y+.5),r=t<.27?.3+.095*sin(t/.27*PI/2):.392-.27*((t-.27)/.36)**1.7;return [r*cos(a),y,r*sin(a)]}
  for(const f of sides)for(let i=0;i<9;i++)b.cord(Array.from({length:15},(_,k)=>at(i/9*tau+f*k/14*1.25,-.44+k/14*.53)),.0095,0xc9a565)
  b.cord(Array.from({length:19},(_,i)=>{const a=PI*(i/18);return [.3*cos(a),.1+.34*sin(a)+.05*sin(a*3),.04*sin(a*2)]}),.017,0xc9a565)
 },
 wedge(b){
  // Three hand-forged wedges, heads mushroomed by the maul, tied together.
  for(const [x,z,a,rise]of[[-.17,.02,.12,0],[.17,-.02,-.1,.04],[0,.21,.02,-.03]]){
   const m=b.at(x,rise,z,a),rows=[[-.6,.006,.1],[-.2,.06,.115],[.25,.115,.13],[.36,.12,.135],[.42,.155,.17],[.47,.15,.165],[.49,.1,.12]]
   for(let k=1;k<rows.length;k++){const [y0,d0,w0]=rows[k-1],[y1,d1,w1]=rows[k],lit=k>3?1:.8+.2*k/4,c=k>3?0x8d9297:k===1?0x9aa1a6:0x4a4b4e
    for(const f of sides){m.face('brass',c,...(f>0?[[-w0,y0,d0],[w0,y0,d0],[w1,y1,d1],[-w1,y1,d1]]:[[w0,y0,-d0],[-w0,y0,-d0],[-w1,y1,-d1],[w1,y1,-d1]]),lit);m.face('brass',c,...(f>0?[[w0,y0,d0],[w0,y0,-d0],[w1,y1,-d1],[w1,y1,d1]]:[[-w0,y0,-d0],[-w0,y0,d0],[-w1,y1,d1],[-w1,y1,-d1]]),lit*.85)}}
   const [y,d,g]=rows.at(-1);m.face('brass',0xa9aeb2,[-g,y,d],[g,y,d],[g,y,-d],[-g,y,-d])
  }
  for(let i=0;i<6;i++)b.cord(Array.from({length:33},(_,k)=>{const a=k/32*tau;return [.335*cos(a)*(1-.12*sin(a)),.02+i*.032+.012*sin(a+i),.07+.27*sin(a)]}),.0175,0xcfa968)
  b.cord([[.08,.1,.34],[.16,.06,.39],[.2,-.08,.38],[.17,-.22,.36]],.016,0xcfa968);b.cord([[.08,.1,.34],[.03,.02,.4],[.05,-.14,.39]],.016,0xcfa968)
 },
 dressing(b){
  // A rolled bandage, its loose end hanging, bound with a strip of red wool.
  const turns=9,n=turns*28,r=t=>.1+.36*t
  band(b,'canvas',n,(j,e)=>{const t=j/n,a=t*turns*tau;return [[r(t)*cos(a),(e?.5:-.5)+.006*sin(j*.7),r(t)*sin(a)],[cos(a),0,sin(a)],a*.4,e*1.1,linen,.94+.06*sin(j*.3)]})
  for(const f of sides){band(b,'canvas',n,(j,e)=>{const t=j/n,a=t*turns*tau,q=Math.max(.02,r(t)-(e?0:.043));return [[q*cos(a),f*(.5-(e?0:.018)),q*sin(a)],[0,f,0],q*cos(a),q*sin(a),linen,e?1:.45]})}
  band(b,'canvas',14,(i,e)=>{const t=i/14;return [[.462+.02*sin(t*4)-.12*t*t,(e?.5:-.5)+.05*t*(e?-1:1),-.0-t*.5],norm([1,.1,-.15]),t*.5,e*1.1,linen,.96]});band(b,'canvas',14,(i,e)=>{const t=i/14;return [[.458+.02*sin(t*4)-.12*t*t,(e?.5:-.5)+.05*t*(e?-1:1),-.0-t*.5],norm([-1,.1,.15]),t*.5,e*1.1,linen,.7]})
  for(const k of[0,1])band(b,'canvas',40,(i,e)=>{const a=i/40*tau;return [[(.474+k*.006)*cos(a),(e?.12:-.12)+.016*sin(a*2+k),(.474+k*.006)*sin(a)],[cos(a),0,sin(a)],a*.45,e*.24,0x9b2f22]})
  const m=b.at(.0,0,.49);for(const f of sides){m.tube('canvas',0x9b2f22,[[0,0,0],[f*.12,.08,.05],[f*.2,.02,.06],[f*.12,-.05,.04],[0,0,.02]],.026,8);m.tube('canvas',0x9b2f22,[[0,0,.02],[f*.1,-.12,.05],[f*.13,-.25,.02]],.024,8)}
  lathe(m.at(0,0,.0,0),'canvas',0xb23a2b,0,-.05,.03,[[.0001,0],[.05,.02],[.055,.05],[.045,.085],[.0001,.1]],12)
 },
 stew(b){
  // A turned bowl of hunter's stew with a horn spoon standing in it.
  lathe(b,'oak',0xa9764a,0,-.42,0,[[.0001,.03],[.2,.03],[.23,.0],[.27,.0],[.28,.05],[.42,.11],[.56,.24],[.62,.4],[.63,.5],[.605,.525],[.575,.5],[.555,.4]],44)
  for(const y of[.38,.41])lathe(b,'oak',0x5b3a26,0,-.42,0,[[.617+(y-.38)*.3,y],[.624+(y-.38)*.3,y+.006],[.618+(y-.38)*.3,y+.012]],44)
  for(let k=0;k<8;k++)band(b,'spring',44,(i,e)=>{const a=i/44*tau,r=(k+e)/8*.572;return [[r*cos(a),-.0+.006*sin(r*30+a*3),r*sin(a)],[.05*sin(a*5),1,.05*cos(r*20)],0,0,0x8a4a1c,.85+.15*sin(r*17+a*2)]})
  const bits=[[0xd9862f,.075],[0x7a3d22,.09],[0xe3cf94,.085],[0x6b8b3a,.05],[0x8a4426,.1],[0xd97b26,.06]]
  for(let i=0;i<34;i++){const a=i*2.39996,r=.095*sqrt(i),[c,s]=bits[(i*5+(i>>2))%6];const m=b.at(r*cos(a),-.02,r*sin(a),a*3);lathe(m,'plain',c,0,0,0,[[s*.9,-.01],[s,.02],[s*.86,.045],[s*.4,.06],[.0001,.058]],6+i%3)}
  for(let i=0;i<16;i++){const a=i*1.7,r=.1+.4*((i*7%10)/10);for(const f of[0,1,2]){const q=a+f*2.1;b.at(r*cos(a),.045,r*sin(a),q).face('plain',0x4f7a30,[-.012,0,0],[.012,0,0],[.016,.012,.045],[-.016,.012,.045])}}
  b.tube('lime',0xd9c08a,[[.2,.03,.1],[.34,.26,.02],[.52,.5,-.09],[.62,.62,-.15]],t=>.022+.008*(1-t),9);lathe(b,'brass',worn,.6,.585,-.14,[[.026,0],[.03,.014],[.026,.03]],10)
  b.effect('smoke',0,.1,0,.2,0)
 }
}
export function provision(kind){
 const b=new Mason()
 make[kind]?.(b)
 const root=b.finish(yard())
 return root
}
