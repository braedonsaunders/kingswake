import {Mason,iron,oak} from './portsMason.js'
import {lathe,band} from './timbers.js'
import {yard} from './shipwright.js'
import {burning,blaze} from './flames.js'
// Dinner for a whole street: an open iron pot on a chain under three poles, with
// a real fire below it and something worth queuing for inside.
const {sin,cos,PI,sqrt}=Math,tau=2*PI
export function stewpot(){
 const b=new Mason(),top=1.62,feet=.78
 for(let i=0;i<3;i++){const a=i/3*tau+PI/6;b.tube('oak',0x6a4a33,[[feet*sin(a),0,feet*cos(a)],[.36*sin(a),top*.55,.36*cos(a)],[-.07*sin(a),top+.13,-.07*cos(a)]],t=>.034-.008*t,7)}
 for(let k=0;k<3;k++)lathe(b,'canvas',0xb99a6b,0,top-.05+k*.026,0,[[.052,0],[.064,.013],[.052,.026]],10)
 // The chain, and the bail it is hooked to.
 for(let i=0;i<9;i++){const y=.94+i*.074,s=i%2;b.tube('plain',iron,Array.from({length:7},(_,k)=>{const a=k/6*tau;return [s?.02*cos(a):0,y+.044*sin(a),s?0:.02*cos(a)]}),()=>.0065,5)}
 b.tube('plain',iron,Array.from({length:13},(_,k)=>{const a=k/12*PI;return [.335*cos(a),.6+.33*sin(a),0]}),()=>.011,6)
 // The pot: a round belly, a rolled lip, three stub feet, and the inside of it.
 lathe(b,'plain',0x2c2a2b,0,.3,0,[[.0001,.0],[.16,.012],[.27,.07],[.335,.17],[.345,.25],[.315,.325],[.3,.345],[.325,.366],[.327,.38],[.3,.388],[.283,.372],[.287,.33],[.3,.27]],36)
 for(let i=0;i<3;i++){const a=i/3*tau;b.tube('plain',0x2c2a2b,[[.2*sin(a),.36,.2*cos(a)],[.235*sin(a),.23,.235*cos(a)]],()=>.026,7)}
 for(const f of [-1,1])b.tube('plain',iron,Array.from({length:7},(_,k)=>{const a=k/6*tau;return [f*.335,.6+.03*sin(a),.03*cos(a)]}),()=>.009,5)
 const R=.292,Y=.632
 for(let k=0;k<8;k++)band(b,'spring',36,(i,e)=>{const a=i/36*tau,r=(k+e)/8*R;return [[r*cos(a),Y+.004*sin(r*60+a*3),r*sin(a)],[.06*sin(a*5),1,.06*cos(r*40)],0,0,0x8a4a1c,.85+.15*sin(r*34+a*2)]})
 const bits=[[0xd9862f,.036],[0x7a3d22,.042],[0xe3cf94,.04],[0x6b8b3a,.026],[0x8a4426,.045],[0xe9d9b0,.038]]
 for(let i=0;i<40;i++){const a=i*2.39996,r=.043*sqrt(i),[c,s]=bits[(i*5+(i>>2))%6];if(r>R-.02)break;const m=b.at(r*cos(a),Y-.008,r*sin(a),a*3);lathe(m,'plain',c,0,0,0,[[s*.9,-.005],[s,.008],[s*.86,.02],[s*.4,.027],[.0001,.026]],6+i%3)}
 for(let i=0;i<9;i++){const a=i*1.7,r=.05+.2*((i*7%10)/10);b.at(r*cos(a),Y+.016,r*sin(a),a).face('plain',0x4f7a30,[-.008,0,0],[.008,0,0],[.011,.008,.03],[-.011,.008,.03])}
 // Hearth stones and what is burning.
 for(let i=0;i<10;i++){const a=i/10*tau+.2,s=.16+.05*((i*7%5)/5);b.put(['boulder3','stone2','boulder1'][i%3],.52*sin(a),-.03,.52*cos(a),i*1.9,s)}
 b.put('embers',0,.02,0,.4,.72);for(let i=0;i<4;i++){const a=i/4*tau+.5;b.tube('bark',0x6b5442,[[.4*sin(a),.05,.4*cos(a)],[.02*sin(a),.17,.02*cos(a)]],()=>.043,8)}
 return b.finish(yard())
}
// The part that is only there while somebody is cooking.
export const kindled=(x,y,z)=>burning([...blaze(x,y+.08,z,.62,.5,{n:7}),['smoke',x,y+.72,z,.17,.05],['halo',x,y+.42,z,3]])
