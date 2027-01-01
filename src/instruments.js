import {Mason} from './portsMason.js'

const {sin,cos,sqrt,max,PI}=Math

// An instrument small enough to be held, strung along +Y.
export function fiddle(palette){
 const b=new Mason(),c=0x8a4a26,shape=[];for(let i=0;i<=28;i++){const t=i/28*PI,y=-.17*cos(t),w=.1*sqrt(max(0,sin(t)))*(1-.34*Math.exp(-((y-.01)**2)/.0022))*(y<0?1.08:.9);shape.push([w,y])}
 for(let i=0;i<28;i++){const [w,y]=shape[i],[v,z]=shape[i+1];b.face('oak',c,[-w,y,.022],[w,y,.022],[v,z,.022],[-v,z,.022]);b.face('oak',c,[w,y,-.022],[-w,y,-.022],[-v,z,-.022],[v,z,-.022]);for(const f of [-1,1]){const q=[[f*w,y,-.022],[f*w,y,.022],[f*v,z,.022],[f*v,z,-.022]];b.face('oak',0x6b371b,...(f>0?q.reverse():q))}}
 b.box('oak',0x2a1a12,0,.05,.028,.026,.3,.012);b.box('oak',0x6b371b,0,.17,.0,.024,.2,.02);b.round('oak',0x2a1a12,0,.36,.0,.022,.05,.02,10);b.box('oak',0xc9a06a,0,-.05,.034,.05,.012,.02)
 for(let i=0;i<4;i++)b.beam('brass',0xe8dcc0,[-.012+i*.008,-.13,.04],[-.009+i*.006,.36,.036],.0016,.0016)
 return b.finish(palette)
}
export function bowstick(palette){const b=new Mason();b.tube('oak',0x6b371b,[[0,0,.05],[0,.012,-.3],[0,0,-.66]],.0055,6);b.beam('canvas',0xeae0c8,[0,-.022,.03],[0,-.012,-.64],.009,.002);return b.finish(palette)}
